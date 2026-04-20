import { create } from "zustand";

export type AppView = "connect" | "lobby" | "chargen" | "game";

interface UiState {
  activeView: AppView;
  sidebarCollapsed: boolean;
  settingsOpen: boolean;
  typewriterSpeed: number; // chars per second
  setView: (view: AppView) => void;
  toggleSidebar: () => void;
  openSettings: () => void;
  closeSettings: () => void;
  setTypewriterSpeed: (speed: number) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeView: "connect",
  sidebarCollapsed: false,
  settingsOpen: false,
  typewriterSpeed: 40,
  setView: (view) => set({ activeView: view }),
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  openSettings: () => set({ settingsOpen: true }),
  closeSettings: () => set({ settingsOpen: false }),
  setTypewriterSpeed: (typewriterSpeed) => set({ typewriterSpeed }),
}));
