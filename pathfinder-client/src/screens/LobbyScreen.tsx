import { useConnectionStore } from "@/stores/connectionStore";
import { useUiStore } from "@/stores/uiStore";
import { PlayersList } from "@/components/connect/PlayersList";
import { GlowButton } from "@/components/shared/GlowButton";

export function LobbyScreen() {
  const { sessionId, playerName, players, gamePhase } = useConnectionStore();
  const { setView } = useUiStore();

  return (
    <div className="h-full flex flex-col p-6 gap-6 overflow-auto">
      {/* Header */}
      <div className="font-mono">
        <div className="text-[#00ff88] text-xs tracking-widest uppercase mb-1">
          // SESSION ACTIVE
        </div>
        <h1 className="text-[#c8d8e8] text-xl font-bold">
          {sessionId}
        </h1>
        <p className="text-[#6a7a8a] text-xs mt-1">
          Phase:{" "}
          <span className="text-[#ffaa00]">{gamePhase.toUpperCase()}</span>
        </p>
      </div>

      {/* Grid */}
      <div className="flex-1 grid grid-cols-2 gap-4">
        {/* Players */}
        <div className="panel-glow bg-[#0f1520] p-4">
          <h2 className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-3">
            Connected Players ({players.length})
          </h2>
          <PlayersList />
        </div>

        {/* Session info */}
        <div className="panel-glow bg-[#0f1520] p-4">
          <h2 className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-3">
            Session Details
          </h2>
          <div className="space-y-2 font-mono text-sm">
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Session ID</span>
              <span className="text-[#c8d8e8]">{sessionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Your Name</span>
              <span className="text-[#00ff88]">{playerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Game Phase</span>
              <span className="text-[#ffaa00]">{gamePhase.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <GlowButton variant="primary" onClick={() => setView("chargen")}>
          CREATE CHARACTER
        </GlowButton>
        <GlowButton variant="secondary" onClick={() => setView("game")}>
          ENTER GAME
        </GlowButton>
      </div>
    </div>
  );
}
