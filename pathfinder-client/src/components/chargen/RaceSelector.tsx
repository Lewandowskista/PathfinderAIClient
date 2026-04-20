import { RACES } from "@/lib/pf1e-data/races";
import { useChargenStore } from "@/stores/chargenStore";
import { formatModifier } from "@/lib/utils";

export function RaceSelector() {
  const { race, setRace } = useChargenStore();

  return (
    <div className="h-full overflow-auto p-4">
      <div className="mb-4 font-mono">
        <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Select Race</h2>
        <p className="text-[#6a7a8a] text-xs mt-0.5">Core Rulebook races. Choose one.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {RACES.map((r) => {
          const selected = race?.id === r.id;
          return (
            <button
              key={r.id}
              onClick={() =>
                setRace({ id: r.id, name: r.name, abilityMods: r.abilityMods })
              }
              className={`
                text-left p-3 border font-mono transition-all
                ${selected
                  ? "border-[#00ff88] bg-[#00ff88]/5 shadow-[0_0_12px_rgba(0,255,136,0.15)]"
                  : "border-[#1a2a3a] bg-[#0a0e17] hover:border-[#203040]"
                }
              `}
            >
              <div className="flex items-baseline justify-between mb-1">
                <span className={`font-bold text-sm ${selected ? "text-[#00ff88]" : "text-[#c8d8e8]"}`}>
                  {r.name}
                </span>
                <span className="text-[10px] text-[#6a7a8a]">{r.size} / {r.speed}ft</span>
              </div>
              {/* Ability mods */}
              <div className="flex flex-wrap gap-1 mb-2">
                {Object.entries(r.abilityMods).map(([k, v]) => (
                  <span
                    key={k}
                    className={`text-[10px] px-1 border ${v > 0 ? "text-[#00ff88] border-[#00ff88]/30" : "text-[#ff4455] border-[#ff4455]/30"}`}
                  >
                    {k.toUpperCase()} {formatModifier(v)}
                  </span>
                ))}
                {Object.keys(r.abilityMods).length === 0 && (
                  <span className="text-[10px] text-[#ffaa00] px-1 border border-[#ffaa00]/30">
                    +2 any ability
                  </span>
                )}
              </div>
              {/* Traits */}
              <div className="flex flex-wrap gap-1">
                {r.racialTraits.slice(0, 3).map((t) => (
                  <span key={t} className="text-[9px] text-[#6a7a8a]">
                    {t}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
