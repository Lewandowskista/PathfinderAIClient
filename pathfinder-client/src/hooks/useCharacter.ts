import { useEffect } from "react";
import { load } from "@tauri-apps/plugin-store";
import { useGameStore } from "@/stores/gameStore";
import type { CharacterSheet } from "@/protocol/types";

const CACHE_KEY = "cachedCharacter";
const STORE_FILE = "game-cache.json";

async function getStore() {
  return load(STORE_FILE);
}

export function useCharacter() {
  const { character, setCharacter } = useGameStore();

  // Cache character whenever it updates
  useEffect(() => {
    if (!character) return;
    getStore()
      .then((store) => {
        store.set(CACHE_KEY, character);
        return store.save();
      })
      .catch(() => {});
  }, [character]);

  // Load cached character on mount (for offline read-only)
  useEffect(() => {
    if (character) return;
    getStore()
      .then(async (store) => {
        const cached = await store.get<CharacterSheet>(CACHE_KEY);
        if (cached) setCharacter(cached);
      })
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return character;
}
