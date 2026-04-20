import { useChargenStore, type AbilityScoreAllocation } from "@/stores/chargenStore";
import { abilityModifier, formatModifier, clamp } from "@/lib/utils";
import { AIMentorPanel } from "./AIMentorPanel";
import { useState } from "react";

const ABILITIES: { key: keyof AbilityScoreAllocation; label: string; desc: string }[] = [
  { key: "str", label: "STR", desc: "Strength measures muscle and physical power. Affects melee attack & damage, carrying capacity, Climb, and Swim." },
  { key: "dex", label: "DEX", desc: "Dexterity measures agility. Affects AC, Reflex saves, ranged attacks, and many skills like Acrobatics and Stealth." },
  { key: "con", label: "CON", desc: "Constitution represents your health and stamina. Affects hit points, Fortitude saves, and concentration." },
  { key: "int", label: "INT", desc: "Intelligence determines reasoning ability. Affects skills per level, wizard spells, and knowledge checks." },
  { key: "wis", label: "WIS", desc: "Wisdom reflects awareness and intuition. Affects Will saves, divine spells, Perception, and Sense Motive." },
  { key: "cha", label: "CHA", desc: "Charisma measures personality. Affects sorcerer spells, Diplomacy, Bluff, Intimidate, and channel energy." },
];

const POINT_BUY_COST: Record<number, number> = {
  7: -4, 8: -2, 9: -1, 10: 0, 11: 1, 12: 2, 13: 3, 14: 5, 15: 7, 16: 10, 17: 13, 18: 17,
};

export function AbilityScorePanel() {
  const { baseScores, race, setScore, pointsRemaining, finalScores } = useChargenStore();
  const [focused, setFocused] = useState<keyof AbilityScoreAllocation>("str");
  const finals = finalScores();
  const remaining = pointsRemaining();

  function canIncrease(key: keyof AbilityScoreAllocation) {
    const cur = baseScores[key];
    if (cur >= 18) return false;
    const curCost = POINT_BUY_COST[cur] ?? 0;
    const nextCost = POINT_BUY_COST[cur + 1] ?? 999;
    return remaining >= (nextCost - curCost);
  }

  function canDecrease(key: keyof AbilityScoreAllocation) {
    return baseScores[key] > 7;
  }

  const focusedAbility = ABILITIES.find((a) => a.key === focused);

  return (
    <div className="h-full overflow-auto p-4 flex gap-4">
      {/* Left: Score grid */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-4">
          <div className="font-mono">
            <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Ability Scores</h2>
            <p className="text-[#6a7a8a] text-xs mt-0.5">20-point buy system</p>
          </div>
          <div className={`font-mono text-sm border px-3 py-1 ${
            remaining === 0 ? "border-[#00ff88] text-[#00ff88]" :
            remaining < 0 ? "border-[#ff4455] text-[#ff4455]" :
            "border-[#ffaa00] text-[#ffaa00]"
          }`}>
            {remaining} pts
          </div>
        </div>

        <div className="space-y-2">
          {ABILITIES.map(({ key, label }) => {
            const base = baseScores[key];
            const final = finals[key];
            const raceMod = (race?.abilityMods[key] ?? 0);
            const mod = abilityModifier(final);
            const isFocused = focused === key;

            return (
              <div
                key={key}
                className={`flex items-center gap-3 p-2 border cursor-pointer transition-colors ${
                  isFocused ? "border-[#00ff88]/50 bg-[#00ff88]/5" : "border-[#1a2a3a] hover:border-[#203040]"
                }`}
                onClick={() => setFocused(key)}
              >
                <span className="font-mono text-xs text-[#6a7a8a] w-8">{label}</span>

                {/* Base score with controls */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); if (canDecrease(key)) setScore(key, clamp(base - 1, 7, 18)); }}
                    disabled={!canDecrease(key)}
                    className="w-5 h-5 border border-[#1a2a3a] text-[#6a7a8a] hover:border-[#00ff88] hover:text-[#00ff88] disabled:opacity-30 font-mono text-xs flex items-center justify-center transition-colors"
                  >−</button>
                  <span className="font-mono text-sm text-[#c8d8e8] w-5 text-center">{base}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); if (canIncrease(key)) setScore(key, clamp(base + 1, 7, 18)); }}
                    disabled={!canIncrease(key)}
                    className="w-5 h-5 border border-[#1a2a3a] text-[#6a7a8a] hover:border-[#00ff88] hover:text-[#00ff88] disabled:opacity-30 font-mono text-xs flex items-center justify-center transition-colors"
                  >+</button>
                </div>

                {/* Racial mod */}
                {raceMod !== 0 && (
                  <span className={`font-mono text-xs ${raceMod > 0 ? "text-[#00ff88]" : "text-[#ff4455]"}`}>
                    {formatModifier(raceMod)}
                  </span>
                )}

                {/* Final score */}
                <span className="font-mono text-sm font-bold text-[#c8d8e8] ml-auto w-6 text-center">{final}</span>

                {/* Modifier */}
                <span className={`font-mono text-xs w-8 text-right ${mod >= 0 ? "text-[#00ff88]" : "text-[#ff4455]"}`}>
                  {formatModifier(mod)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Detail + AI Mentor */}
      <div className="w-56 flex flex-col gap-3 flex-shrink-0">
        {/* SYS_DETAIL */}
        <div className="border border-[#1a2a3a] bg-[#0a0e17] p-3 flex-1">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">
            SYS_DETAIL
          </div>
          {focusedAbility && (
            <>
              <div className="font-mono text-sm text-[#c8d8e8] font-bold mb-1">
                {focusedAbility.label} — {finals[focusedAbility.key]}
              </div>
              <p className="font-mono text-xs text-[#6a7a8a] leading-relaxed">
                {focusedAbility.desc}
              </p>
            </>
          )}
        </div>

        <AIMentorPanel />
      </div>
    </div>
  );
}
