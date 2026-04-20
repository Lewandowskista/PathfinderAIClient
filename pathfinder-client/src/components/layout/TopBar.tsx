import { useConnectionStore } from "@/stores/connectionStore";
import { useUiStore } from "@/stores/uiStore";
import { useGameStore } from "@/stores/gameStore";

export function TopBar() {
  const { status, sessionId, gamePhase } = useConnectionStore();
  const { activeView } = useUiStore();
  const { isCombatActive } = useGameStore();

  const isOnline = status === "connected";
  const isReconnecting = status === "reconnecting";

  return (
    <div className="flex items-center justify-between px-4 bg-[#0a0e17] border-b border-[#1a2a3a] h-9 flex-shrink-0">
      {/* Breadcrumb path */}
      <div className="font-mono text-xs flex items-center gap-0.5 min-w-0 overflow-hidden">
        <span className="text-[#1a2a3a] flex-shrink-0">&gt;</span>
        <span className="text-[#3a4a5a] flex-shrink-0 ml-1">C:\</span>
        <span className="text-[#6a7a8a] truncate">
          ARCANE\{sessionId ? sessionId.toUpperCase() : activeView.toUpperCase()}\
        </span>
        <span className="text-[#00ff88] cursor-blink flex-shrink-0">█</span>
      </div>

      {/* Right status chips */}
      <div className="flex items-center gap-3 flex-shrink-0 ml-3">
        {/* Combat phase badge */}
        {isCombatActive && (
          <div className="flex items-center gap-1 font-mono text-[10px] border border-[#ff4455]/50 px-1.5 py-0.5">
            <span className="w-1 h-1 rounded-full bg-[#ff4455] animate-pulse" />
            <span className="text-[#ff4455] uppercase tracking-wider">Combat</span>
          </div>
        )}

        {/* Session phase */}
        {sessionId && !isCombatActive && (
          <span className="font-mono text-[10px] text-[#3a4a5a] uppercase tracking-wider">
            {gamePhase}
          </span>
        )}

        {/* Connection status */}
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
          <span
            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              isOnline
                ? "bg-[#00ff88]"
                : isReconnecting
                ? "bg-[#ffaa00] animate-pulse"
                : "bg-[#ff4455]"
            }`}
          />
          <span
            className={
              isOnline
                ? "text-[#00ff88]"
                : isReconnecting
                ? "text-[#ffaa00]"
                : "text-[#ff4455]"
            }
          >
            {isOnline ? "SYS_ONLINE" : isReconnecting ? "RECONNECTING" : "OFFLINE"}
          </span>
        </div>
      </div>
    </div>
  );
}
