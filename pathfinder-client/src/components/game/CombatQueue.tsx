import { useGameStore } from "@/stores/gameStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { HPBar } from "@/components/shared/HPBar";

export function CombatQueue() {
  const { combat, isCombatActive } = useGameStore();
  const { players } = useConnectionStore();

  if (isCombatActive && combat) {
    return (
      <div className="h-full flex flex-col border-l border-[#1a2a3a] bg-[#0a0e17] overflow-y-auto">
        <div className="px-3 py-2 border-b border-[#1a2a3a]">
          <div className="font-mono text-[10px] text-[#ff4455] uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-[#ff4455] rounded-full animate-pulse" />
            COMBAT_QUEUE
          </div>
          <div className="font-mono text-[10px] text-[#6a7a8a] mt-0.5">
            Round {combat.round}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {combat.turn_order.map((entry) => {
            const isCurrent = entry.name === combat.current_turn;
            return (
              <div
                key={entry.id}
                className={`p-2 border font-mono text-xs transition-colors ${
                  isCurrent
                    ? "border-[#00ff88] bg-[#00ff88]/5"
                    : "border-[#1a2a3a]"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-[#3a4a5a] text-[10px]">{entry.initiative}</span>
                  <span className={isCurrent ? "text-[#00ff88]" : "text-[#c8d8e8]"}>
                    {entry.name}
                  </span>
                  {isCurrent && (
                    <span className="text-[#00ff88] text-[10px] ml-auto">◀</span>
                  )}
                </div>
                {entry.current_hp !== undefined && entry.max_hp !== undefined && (
                  <HPBar
                    current={entry.current_hp}
                    max={entry.max_hp}
                    showNumbers={false}
                    compact
                  />
                )}
                {entry.conditions && entry.conditions.length > 0 && (
                  <div className="flex gap-0.5 mt-0.5 flex-wrap">
                    {entry.conditions.map((c) => (
                      <span key={c} className="text-[9px] text-[#ffaa00] border border-[#ffaa00]/20 px-0.5">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Exploration mode — party roster
  return (
    <div className="h-full flex flex-col border-l border-[#1a2a3a] bg-[#0a0e17] overflow-y-auto">
      <div className="px-3 py-2 border-b border-[#1a2a3a]">
        <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest">
          PCT_ROSTER
        </div>
      </div>
      <div className="flex-1 p-2 space-y-1">
        {players.length === 0 ? (
          <p className="font-mono text-[10px] text-[#3a4a5a] italic px-1">
            No players
          </p>
        ) : (
          players.map((p) => (
            <div key={p.player_id} className="border border-[#1a2a3a] p-2 font-mono text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
                <span className="text-[#c8d8e8]">{p.player_name}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
