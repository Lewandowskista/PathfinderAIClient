import { useChargenStore } from "@/stores/chargenStore";

const TIPS: Record<string, Record<number, string>> = {
  fighter: {
    0: "Fighters excel with high STR for melee or DEX for ranged builds. CON is always important for survival.",
    2: "Aim for STR 16+ if going melee. The Power Attack feat requires STR 13.",
    4: "Consider Weapon Focus and Power Attack for your combat style.",
  },
  wizard: {
    0: "Wizards live and die by INT. Aim for 16+ to maximize spell DCs and bonus spells.",
    2: "Put remaining points in CON or DEX. You have no armor, so HP and AC matter.",
    4: "Scribe Scroll is free at level 1 — great for utility.",
  },
  rogue: {
    0: "DEX is your primary stat — it affects attack, AC, and many class skills.",
    2: "INT boosts your enormous skill list. WIS helps with Perception and Will saves.",
    4: "Two-Weapon Fighting or Weapon Finesse complement Sneak Attack well.",
  },
  default: {
    0: "Balance your primary combat stat with CON for survivability.",
    2: "Point-buy allows scores from 7 to 18 (before racial mods). 10 costs 0 points.",
    4: "Consider feats that complement your class features.",
  },
};

const STEP_TIPS: Record<number, string> = {
  0: "Choose a race that complements your intended class.",
  1: "Your class determines hit points, skills per level, and combat ability.",
  2: "Use the 20-point buy system. Each score costs points from the table.",
  3: "Allocate 1 rank max per skill at level 1. Class skills get +3 bonus with any ranks.",
  4: "You gain 1 feat at level 1, plus bonus feats from class or race.",
  5: "Select 2 traits from different categories for free bonuses.",
  6: "Starting gold is based on your class hit die × 10 gp.",
  7: "Review your build before finalizing. All selections are validated server-side.",
};

export function AIMentorPanel() {
  const { selectedClass, currentStep } = useChargenStore();
  const classId = selectedClass?.id ?? "default";
  const classTips = TIPS[classId] ?? TIPS.default;
  const tip = classTips[currentStep] ?? classTips[0] ?? STEP_TIPS[currentStep];

  return (
    <div className="border border-[#1a2a3a] bg-[#0a0e17] p-3">
      <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2 flex items-center gap-1.5">
        <span className="text-[#00ff88]">◈</span> AI_MENTOR_ANALYSIS
      </div>
      <p className="font-mono text-xs text-[#c8d8e8] leading-relaxed">
        {tip}
      </p>
    </div>
  );
}
