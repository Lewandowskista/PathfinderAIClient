import { useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { decodeMessage } from "@/protocol/codec";
import { useConnectionStore } from "@/stores/connectionStore";
import { useGameStore } from "@/stores/gameStore";
import { useUiStore } from "@/stores/uiStore";
import type { ClientMessage, Player } from "@/protocol/types";

interface StatusPayload {
  status: string;
  error?: string;
}

export function useConnection() {
  const connectionStore = useConnectionStore();
  const gameStore = useGameStore();
  const { setView } = useUiStore();
  const unlistenRefs = useRef<Array<() => void>>([]);
  const prevStatusRef = useRef<string>("disconnected");

  useEffect(() => {
    const setupListeners = async () => {
      // ── WS status changes ──────────────────────────────────────────────────
      const unlistenStatus = await listen<string>("ws-status-change", (event) => {
        let payload: StatusPayload;
        try {
          payload = JSON.parse(event.payload);
        } catch {
          console.error("[ws] Bad status payload:", event.payload);
          return;
        }

        const status = payload.status as typeof connectionStore.status;
        const prev = prevStatusRef.current;
        prevStatusRef.current = status;
        connectionStore.setStatus(status, payload.error ?? undefined);

        if (status === "reconnecting" && prev === "connected") {
          gameStore.addSystemEntry("Connection lost. Attempting to reconnect...", "error");
          gameStore.setActionPending(false);
        } else if (status === "connected" && prev === "reconnecting") {
          gameStore.addSystemEntry("Connection restored.", "system");
          // Re-sync full state after reconnect
          const { playerId } = useConnectionStore.getState();
          if (playerId) {
            sendMessage({ type: "sync", player_id: playerId });
          }
        } else if (status === "error" && payload.error) {
          gameStore.addSystemEntry(`Connection error: ${payload.error}`, "error");
          gameStore.setActionPending(false);
        }
      });

      // ── Incoming WS messages ───────────────────────────────────────────────
      const unlistenMsg = await listen<string>("ws-message", (event) => {
        let msg;
        try {
          msg = decodeMessage(event.payload);
        } catch {
          console.error("[ws] Message decode threw:", event.payload);
          return;
        }
        if (!msg) return;

        try {
          dispatchMessage(msg);
        } catch (e) {
          console.error("[ws] Dispatch error:", e);
        }
      });

      unlistenRefs.current = [unlistenStatus, unlistenMsg];
    };

    setupListeners();

    return () => {
      unlistenRefs.current.forEach((fn) => fn());
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function dispatchMessage(msg: ReturnType<typeof decodeMessage>) {
    if (!msg) return;
    const { playerId, sessionId } = useConnectionStore.getState();

    switch (msg.type) {
      case "player_joined": {
        const player: Player = {
          player_id: msg.player_id,
          player_name: msg.player_name,
        };
        connectionStore.addPlayer(player);

        // When we see our own join confirmed, request full state and go to lobby
        if (msg.player_id === playerId) {
          sendMessage({ type: "sync", player_id: playerId });
          setView("lobby");
        }
        break;
      }

      case "state_update": {
        const { changes } = msg;

        // Full character push (from get_character or sync)
        if (changes.character) {
          gameStore.setCharacter(changes.character);
        }

        // Partial per-character diffs (hp, conditions, inventory, spells)
        if (changes.characters) {
          const { character } = useGameStore.getState();
          if (character) {
            // Apply any diff that matches the current player's character
            for (const [charId, diff] of Object.entries(changes.characters)) {
              // character_id may not be on CharacterSheet; match by any field present
              // The server keys diffs by character_id (UUID), not player_id.
              // We apply diffs optimistically — the next get_character sync will
              // authoratively correct any mismatch.
              void charId;
              if (diff.current_hp !== undefined || diff.max_hp !== undefined) {
                gameStore.setCharacter({
                  ...character,
                  hp_current: diff.current_hp ?? character.hp_current,
                  hp_max: diff.max_hp ?? character.hp_max,
                });
              }
              if (diff.conditions !== undefined) {
                gameStore.setCharacter({
                  ...character,
                  active_effects: diff.conditions.map((c) => ({ name: c })),
                });
              }
              if (diff.inventory !== undefined) {
                gameStore.setCharacter({ ...character, inventory: diff.inventory });
              }
              if (diff.gold !== undefined) {
                gameStore.setCharacter({ ...character, gold: diff.gold });
              }
              if (diff.spell_slots !== undefined) {
                gameStore.setCharacter({ ...character, spell_slots: diff.spell_slots });
              }
            }
          }
        }

        // Combat state (from start_combat, advance_turn, or sync)
        if (changes.combat) {
          if (changes.combat.ended) {
            gameStore.setCombat(null);
          } else if (changes.combat.turn_order) {
            // Full combat state
            gameStore.setCombat({
              round: changes.combat.round ?? 1,
              current_turn: changes.combat.current_turn ?? "",
              turn_order: changes.combat.turn_order,
            });
          } else {
            // Partial advance (round + current_turn update)
            const existing = useGameStore.getState().combat;
            if (existing) {
              gameStore.setCombat({
                ...existing,
                round: changes.combat.round ?? existing.round,
                current_turn: changes.combat.current_turn ?? existing.current_turn,
              });
            }
          }
        }

        // Sync payload: update player list and session info
        if (changes.players) {
          for (const p of changes.players) {
            connectionStore.addPlayer({ player_id: p.player_id, player_name: p.player_name });
          }
        }
        if (changes.phase) {
          connectionStore.setGamePhase(changes.phase as "lobby" | "exploration" | "combat");
        }

        // Session snapshot saved confirmation (non-state, just UI feedback)
        break;
      }

      case "narration_chunk":
        gameStore.appendStreamChunk(msg.text);
        break;

      case "narration_end":
        gameStore.finalizeStream();
        gameStore.setActionPending(false);
        break;

      case "turn_start":
        gameStore.setActionPending(false);
        if (msg.player_id === playerId) {
          gameStore.addSystemEntry(`Your turn — ${msg.prompt}`, "system");
          gameStore.setMyTurn(true);
        } else {
          gameStore.setMyTurn(false);
        }
        break;

      case "turn_wait":
        gameStore.setMyTurn(false);
        gameStore.addSystemEntry(
          msg.message || `Waiting for ${msg.current_player}...`,
          "system",
        );
        break;

      case "combat_started":
        gameStore.setCombat({
          round: 1,
          current_turn: msg.initiative_order[0]?.name ?? "",
          turn_order: msg.initiative_order,
        });
        gameStore.addSystemEntry("Combat begins!", "system");
        break;

      case "combat_ended":
        gameStore.setCombat(null);
        gameStore.setMyTurn(false);
        gameStore.addSystemEntry("Combat ended.", "system");
        break;

      case "session_saved":
        gameStore.addSystemEntry(`Session saved (snapshot: ${msg.snapshot_id})`, "system");
        break;

      case "error":
        gameStore.addSystemEntry(`ERROR: ${msg.message}`, "error");
        gameStore.setActionPending(false);
        break;
    }

    void sessionId; // referenced by reconnect sync above
  }

  async function connect(url: string, playerName: string, sessionId: string) {
    const { playerId } = useConnectionStore.getState();
    connectionStore.setStatus("connecting");
    try {
      await invoke("ws_connect", {
        url,
        playerId,
        playerName,
        sessionId,
      });
    } catch (e) {
      connectionStore.setStatus("error", String(e));
    }
  }

  async function disconnect() {
    try {
      await invoke("ws_disconnect");
      connectionStore.reset();
    } catch (e) {
      console.error("[ws] Disconnect error:", e);
    }
  }

  async function sendMessage(msg: ClientMessage) {
    const json = JSON.stringify(msg);
    try {
      await invoke("ws_send", { message: json });
    } catch (e) {
      console.error("[ws] Send error:", e);
      gameStore.setActionPending(false);
      gameStore.addSystemEntry("Failed to send message — check connection.", "error");
    }
  }

  return { connect, disconnect, sendMessage };
}
