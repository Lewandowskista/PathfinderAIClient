import { useState } from "react";
import { FEATS } from "@/lib/pf1e-data/feats";
import { useChargenStore } from "@/stores/chargenStore";

function checkPrereqs(
  feat: (typeof FEATS)[number],
  finalScores: Record<string, number>,
  bab: number
): { met: boolean; reason?: string } {
  if (feat.prerequisiteScores) {
    for (const [k, v] of Object.entries(feat.prerequisiteScores)) {
      if ((finalScores[k] ?? 0) < v) {
        return { met: false, reason: `Requires ${k.toUpperCase()} ${v}` };
      }
    }
  }
  if (feat.prerequisiteBab && bab < feat.prerequisiteBab) {
    return { met: false, reason: `Requires BAB +${feat.prerequisiteBab}` };
  }
  return { met: true };
}

export function FeatSelector() {
  const { feats, toggleFeat, selectedClass, finalScores, race } = useChargenStore();
  const [search, setSearch] = useState("");
  const finals = finalScores();

  // BAB at level 1
  const bab = selectedClass
    ? selectedClass.id === "fighter" || selectedClass.id === "paladin" ||
      selectedClass.id === "ranger" || selectedClass.id === "barbarian"
      ? 1
      : 0
    : 0;

  // Humans get a bonus feat
  const maxFeats = race?.id === "human" ? 2 : 1;

  const filtered = FEATS.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="font-mono">
          <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Select Feats</h2>
          <p className="text-[#6a7a8a] text-xs mt-0.5">
            {feats.length}/{maxFeats} selected
            {race?.id === "human" && " (Human bonus feat)"}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search feats..."
          className="w-full bg-[#0a0e17] border border-[#1a2a3a] focus:border-[#00ff88] font-mono text-xs text-[#c8d8e8] px-3 py-2 outline-none"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((feat) => {
          const { met, reason } = checkPrereqs(feat, finals as unknown as Record<string, number>, bab);
          const selected = feats.includes(feat.id);
          const canSelect = met && (selected || feats.length < maxFeats);

          return (
            <button
              key={feat.id}
              onClick={() => canSelect && toggleFeat(feat.id)}
              disabled={!canSelect && !selected}
              className={`
                w-full text-left p-3 border font-mono transition-all
                ${selected
                  ? "border-[#00ff88] bg-[#00ff88]/5"
                  : !met
                  ? "border-[#1a2a3a] opacity-40"
                  : canSelect
                  ? "border-[#1a2a3a] hover:border-[#203040]"
                  : "border-[#1a2a3a] opacity-50"
                }
              `}
            >
              <div className="flex items-baseline justify-between mb-1">
                <span className={`text-sm font-bold ${selected ? "text-[#00ff88]" : "text-[#c8d8e8]"}`}>
                  {feat.name}
                </span>
                <span className={`text-[10px] px-1 border ${
                  feat.type === "Combat" ? "text-[#ffaa00] border-[#ffaa00]/30" :
                  feat.type === "Metamagic" ? "text-[#aa66ff] border-[#aa66ff]/30" :
                  "text-[#6a7a8a] border-[#1a2a3a]"
                }`}>
                  {feat.type}
                </span>
              </div>
              {!met && reason && (
                <div className="text-[10px] text-[#ff4455] mb-1">PREREQ_FAIL: {reason}</div>
              )}
              <p className="text-xs text-[#6a7a8a] leading-relaxed">{feat.benefit}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
