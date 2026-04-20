import { useEffect } from "react";
import { useConnection } from "@/hooks/useConnection";
import { useConnectionStore } from "@/stores/connectionStore";
import { CharacterSidebar } from "@/components/game/CharacterSidebar";
import { NarrativeFeed } from "@/components/game/NarrativeFeed";
import { ActionBar } from "@/components/game/ActionBar";
import { CombatQueue } from "@/components/game/CombatQueue";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

export function GameScreen() {
  const { sendMessage } = useConnection();
  const { playerId, status } = useConnectionStore();

  const isReconnecting = status === "reconnecting";
  const isOffline = status === "disconnected" || status === "error";

  // Request character refresh on mount
  useEffect(() => {
    if (playerId && status === "connected") {
      sendMessage({ type: "get_character", player_id: playerId });
    }
  }, [playerId, status]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Connection status banners */}
      {isReconnecting && (
        <div className="flex items-center gap-3 px-4 py-1.5 bg-[#ffaa00]/10 border-b border-[#ffaa00]/30 flex-shrink-0">
          <LoadingSpinner color="amber" size="sm" />
          <span className="font-mono text-xs text-[#ffaa00]">
            Connection lost — reconnecting...
          </span>
        </div>
      )}
      {isOffline && (
        <div className="flex items-center gap-2 px-4 py-1.5 bg-[#ff4455]/10 border-b border-[#ff4455]/30 flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#ff4455] flex-shrink-0" />
          <span className="font-mono text-xs text-[#ff4455]">
            OFFLINE — Character sheet cached. Actions unavailable.
          </span>
        </div>
      )}

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Character Sidebar */}
        <div className="w-44 flex-shrink-0 overflow-hidden">
          <CharacterSidebar />
        </div>

        {/* Center: Narrative Feed + Action Bar */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Feed header */}
          <div className="px-4 py-1.5 border-b border-[#1a2a3a] bg-[#0f1520] flex-shrink-0 flex items-center justify-between">
            <span className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest">
              SYS.LOG // NARRATIVE_STREAM
            </span>
            {isReconnecting && (
              <LoadingSpinner color="amber" size="sm" />
            )}
          </div>

          {/* Narrative */}
          <div className="flex-1 overflow-hidden">
            <NarrativeFeed />
          </div>

          {/* Action Bar — disabled when offline */}
          <div className={isOffline ? "opacity-40 pointer-events-none" : ""}>
            <ActionBar />
          </div>
        </div>

        {/* Right: Combat Queue / Party Roster */}
        <div className="w-40 flex-shrink-0 overflow-hidden">
          <CombatQueue />
        </div>
      </div>
    </div>
  );
}
