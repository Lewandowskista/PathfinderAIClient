import { useGameStore } from "@/stores/gameStore";

export function useNarration() {
  const { narrationLog, currentStream, isStreaming } = useGameStore();
  return { narrationLog, currentStream, isStreaming };
}
