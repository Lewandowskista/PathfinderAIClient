/**
 * Pathfinder AI DM — Mock WebSocket Server
 * Run with: npm run mock-server
 * Simulates the game server for frontend development without Georgi's backend.
 */

import { WebSocketServer, WebSocket } from "ws";

const PORT = 8765;
const wss = new WebSocketServer({ port: PORT });

console.log(`[mock-server] Listening on ws://localhost:${PORT}`);

const SESSION_DEFAULTS = {
  session_name: "Obsidian_Crown",
  protocol_version: "1.0",
  game_phase: "exploration",
};

const SAMPLE_CHARACTER = {
  player_id: "",
  name: "Elara Moonwhisper",
  race: "Elf",
  class: "Wizard",
  level: 1,
  alignment: "Neutral Good",
  hp_current: 7,
  hp_max: 7,
  ac: 12,
  bab: 0,
  ability_scores: { str: 8, dex: 14, con: 12, int: 18, wis: 12, cha: 10 },
  saves: { fort: 1, ref: 2, will: 3 },
  skills: { Perception: 1, Spellcraft: 8, Knowledge_Arcana: 8 },
  feats: ["Scribe Scroll", "Improved Initiative"],
  traits: ["Classically Schooled", "Reactionary"],
  equipped: [
    { name: "Quarterstaff", slot: "Weapon" },
    { name: "Spellbook", slot: "Pack" },
  ],
  active_effects: [],
  spell_slots: { "1": { total: 3, remaining: 3 } },
  gold: 48.5,
};

const NARRATION_SEQUENCES = [
  [
    "The heavy iron door grinds open, spilling the pale green light of your Continual Flame spell into the darkness beyond. ",
    "The air here is thick, smelling of ancient dust and ozone. ",
    "Before you lies a vast cylindrical chamber. In the center, suspended over a bottomless chasm by thick chains, is a platform of black glass. ",
    "Atop it rests the **Obsidian Crown**, pulsing with a faint, rhythmic heartbeat that you feel in your teeth rather than hear.",
  ],
  [
    "Your Arcane Sight reveals complex weaving of protective enchantments layered over the crown — ",
    "at least three distinct abjuration effects, ",
    "and something else underneath that defies easy identification. ",
    "The runes etched into the glass platform shift as you watch, rearranging themselves into a new configuration.",
  ],
  [
    "A shadow detaches itself from the far wall. ",
    "It moves with unnatural silence, its form vaguely humanoid but too tall, too thin. ",
    "Two points of cold blue light regard you from where eyes should be. ",
    "It speaks in a voice like crumpling parchment: **\"Another comes seeking the Crown. How... tedious.\"**",
  ],
];

let narrationIndex = 0;

const clients = new Map<WebSocket, { playerId: string; playerName: string }>();

wss.on("connection", (ws: WebSocket) => {
  console.log("[mock-server] Client connected");

  ws.on("message", async (data: Buffer) => {
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }

    console.log(`[mock-server] ← ${msg.type}`);

    switch (msg.type) {
      case "join": {
        const pid = msg.player_id as string;
        const pname = msg.player_name as string;
        const sid = (msg.session_id as string) || "default";
        clients.set(ws, { playerId: pid, playerName: pname });

        const SESSION = { ...SESSION_DEFAULTS, session_id: sid };

        // Respond with session_info
        send(ws, {
          type: "session_info",
          ...SESSION,
          players: [{ player_id: pid, player_name: pname, has_character: false }],
        });

        // Broadcast player_joined to all others
        for (const [client, info] of clients) {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            send(client, { type: "player_joined", player_id: pid, player_name: pname });
            // Also send updated session_info to existing clients
            send(client, {
              type: "session_info",
              ...SESSION,
              players: [...clients.entries()].map(([, c]) => ({
                player_id: c.playerId,
                player_name: c.playerName,
              })),
            });
          }
        }
        break;
      }

      case "get_character": {
        const pid = msg.player_id as string;
        const char = { ...SAMPLE_CHARACTER, player_id: pid };
        await delay(300);
        send(ws, { type: "character_update", player_id: pid, character: char });
        break;
      }

      case "ping":
        send(ws, { type: "pong", timestamp: msg.timestamp });
        break;

      case "player_action":
      case "structured_action": {
        const textContent = (msg.text as string) ?? (msg.action as string) ?? "";

        // Check if it's a character finalization
        if (textContent.includes("FINALIZE_BUILD")) {
          await delay(500);
          const pid = (clients.get(ws)?.playerId) ?? (msg.player_id as string);
          const char = {
            ...SAMPLE_CHARACTER,
            player_id: pid,
            hp_current: 8,
            hp_max: 8,
          };
          send(ws, { type: "character_update", player_id: pid, character: char });
          return;
        }

        // Also maybe send a character update occasionally
        const pid = clients.get(ws)?.playerId ?? "";

        // Send roll result as a system message inline with narration
        const roll = Math.floor(Math.random() * 20) + 1;
        const mod = 5;
        const total = roll + mod;

        // Stream narration
        const sequence = NARRATION_SEQUENCES[narrationIndex % NARRATION_SEQUENCES.length];
        narrationIndex++;

        // Add a system log entry
        await delay(400);
        send(ws, {
          type: "narration_chunk",
          text: `SYS.ROLL_RESULT: Arcane Check: 1d20 (${roll}) + ${mod} = ${total} — ${total >= 15 ? "Success" : "Failure"}.\n\n`,
        });

        for (const chunk of sequence) {
          await delay(120);
          send(ws, { type: "narration_chunk", text: chunk });
        }

        send(ws, { type: "narration_end", in_reply_to: msg.message_id as string | undefined });

        // Occasionally push a character update with changed HP
        if (Math.random() > 0.7 && pid) {
          await delay(200);
          const newHp = Math.max(1, Math.min(SAMPLE_CHARACTER.hp_max, SAMPLE_CHARACTER.hp_current - Math.floor(Math.random() * 3)));
          send(ws, {
            type: "character_update",
            player_id: pid,
            character: { ...SAMPLE_CHARACTER, player_id: pid, hp_current: newHp },
          });
        }
        break;
      }
    }
  });

  ws.on("close", () => {
    console.log("[mock-server] Client disconnected");
    clients.delete(ws);
  });
});

function send(ws: WebSocket, data: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    const json = JSON.stringify(data);
    console.log(`[mock-server] → ${(data as Record<string, unknown>).type}`);
    ws.send(json);
  }
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
