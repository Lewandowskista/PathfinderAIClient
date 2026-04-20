import { create } from "zustand";
import type { Player, SessionInfo } from "@/protocol/types";

export type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error";

interface ConnectionState {
  status: ConnectionStatus;
  errorMessage: string | null;
  sessionInfo: SessionInfo | null;
  players: Player[];
  playerId: string;
  playerName: string;
  serverUrl: string;
  sessionId: string;
  gamePhase: SessionInfo["game_phase"];

  setStatus: (status: ConnectionStatus, errorMessage?: string) => void;
  setSessionInfo: (info: SessionInfo) => void;
  setGamePhase: (phase: SessionInfo["game_phase"]) => void;
  setPlayerInfo: (id: string, name: string) => void;
  setServerUrl: (url: string) => void;
  setSessionId: (sessionId: string) => void;
  addPlayer: (player: Player) => void;
  reset: () => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  status: "disconnected",
  errorMessage: null,
  sessionInfo: null,
  players: [],
  playerId: "",
  playerName: "",
  serverUrl: "ws://localhost:8765",
  sessionId: "default",
  gamePhase: "lobby",

  setStatus: (status, errorMessage?) =>
    set({ status, errorMessage: errorMessage ?? null }),

  setSessionInfo: (info) =>
    set({ sessionInfo: info, players: info.players, gamePhase: info.game_phase }),

  setGamePhase: (gamePhase) =>
    set((state) => ({
      gamePhase,
      sessionInfo: state.sessionInfo
        ? { ...state.sessionInfo, game_phase: gamePhase }
        : null,
    })),

  setPlayerInfo: (playerId, playerName) =>
    set({ playerId, playerName }),

  setServerUrl: (serverUrl) =>
    set({ serverUrl }),

  setSessionId: (sessionId) =>
    set({ sessionId }),

  addPlayer: (player) =>
    set((state) => ({
      players: state.players.some((p) => p.player_id === player.player_id)
        ? state.players
        : [...state.players, player],
    })),

  reset: () =>
    set({
      status: "disconnected",
      errorMessage: null,
      sessionInfo: null,
      players: [],
      gamePhase: "lobby",
    }),
}));
