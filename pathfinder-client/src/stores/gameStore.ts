import { create } from "zustand";
import type { CharacterSheet, CombatState } from "@/protocol/types";

export type NarrationEntryType = "narration" | "system" | "error" | "roll";

export interface NarrationEntry {
  id: string;
  text: string;
  type: NarrationEntryType;
  timestamp: number;
}

interface GameState {
  // Narration
  narrationLog: NarrationEntry[];
  currentStream: string;
  isStreaming: boolean;
  // Character
  character: CharacterSheet | null;
  // Combat
  combat: CombatState | null;
  isCombatActive: boolean;
  // Turn state
  isMyTurn: boolean;
  isActionPending: boolean;

  // Mutators
  appendStreamChunk: (text: string) => void;
  finalizeStream: () => void;
  addSystemEntry: (text: string, type?: NarrationEntryType) => void;
  setCharacter: (char: CharacterSheet) => void;
  setCombat: (combat: CombatState | null) => void;
  setMyTurn: (myTurn: boolean) => void;
  setActionPending: (pending: boolean) => void;
  reset: () => void;
}

let entryCounter = 0;

function makeId(): string {
  return `entry-${Date.now()}-${entryCounter++}`;
}

export const useGameStore = create<GameState>((set) => ({
  narrationLog: [],
  currentStream: "",
  isStreaming: false,
  character: null,
  combat: null,
  isCombatActive: false,
  isMyTurn: false,
  isActionPending: false,

  appendStreamChunk: (text) =>
    set((state) => ({
      currentStream: state.currentStream + text,
      isStreaming: true,
    })),

  finalizeStream: () =>
    set((state) => {
      if (!state.currentStream.trim()) {
        return { currentStream: "", isStreaming: false, isActionPending: false };
      }
      const entry: NarrationEntry = {
        id: makeId(),
        text: state.currentStream,
        type: "narration",
        timestamp: Date.now(),
      };
      return {
        narrationLog: [...state.narrationLog, entry],
        currentStream: "",
        isStreaming: false,
        isActionPending: false,
      };
    }),

  addSystemEntry: (text, type = "system") =>
    set((state) => ({
      narrationLog: [
        ...state.narrationLog,
        { id: makeId(), text, type, timestamp: Date.now() },
      ],
    })),

  setCharacter: (character) => set({ character }),

  setCombat: (combat) =>
    set({ combat, isCombatActive: combat !== null }),

  setMyTurn: (isMyTurn) => set({ isMyTurn }),

  setActionPending: (isActionPending) => set({ isActionPending }),

  reset: () =>
    set({
      narrationLog: [],
      currentStream: "",
      isStreaming: false,
      combat: null,
      isCombatActive: false,
      isMyTurn: false,
      isActionPending: false,
    }),
}));
