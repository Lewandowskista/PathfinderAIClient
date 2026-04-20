import { useEffect } from "react";
import { load } from "@tauri-apps/plugin-store";
import { useConnectionStore } from "@/stores/connectionStore";
import { DEFAULT_SERVER_URL } from "@/lib/constants";
import { generateUUID } from "@/lib/utils";

const STORE_FILE = "settings.json";

async function getStore() {
  return load(STORE_FILE);
}

export function useSettings() {
  const { setPlayerInfo, setServerUrl, setSessionId } = useConnectionStore();

  useEffect(() => {
    async function loadSettings() {
      try {
        const store = await getStore();

        let playerId = await store.get<string>("playerId");
        if (!playerId) {
          playerId = generateUUID();
          await store.set("playerId", playerId);
          await store.save();
        }

        const playerName = (await store.get<string>("playerName")) ?? "";
        const serverUrl = (await store.get<string>("serverUrl")) ?? DEFAULT_SERVER_URL;
        const sessionId = (await store.get<string>("sessionId")) ?? "default";

        setPlayerInfo(playerId, playerName);
        setServerUrl(serverUrl);
        setSessionId(sessionId);
      } catch (e) {
        console.warn("[settings] Could not load settings:", e);
      }
    }
    loadSettings();
  }, [setPlayerInfo, setServerUrl, setSessionId]);

  async function savePlayerName(name: string) {
    try {
      const store = await getStore();
      await store.set("playerName", name);
      await store.save();
    } catch (e) {
      console.warn("[settings] Could not save player name:", e);
    }
  }

  async function saveServerUrl(url: string) {
    try {
      const store = await getStore();
      await store.set("serverUrl", url);
      await store.save();
    } catch (e) {
      console.warn("[settings] Could not save server url:", e);
    }
  }

  async function saveSessionId(id: string) {
    try {
      const store = await getStore();
      await store.set("sessionId", id);
      await store.save();
    } catch (e) {
      console.warn("[settings] Could not save session id:", e);
    }
  }

  return { savePlayerName, saveServerUrl, saveSessionId };
}
