import { formatModifier, abilityModifier } from "@/lib/utils";

interface AbilityScoreBoxProps {
  label: string;
  score: number;
  highlight?: boolean;
}

export function AbilityScoreBox({ label, score, highlight = false }: AbilityScoreBoxProps) {
  const mod = abilityModifier(score);

  return (
    <div
      className={`flex flex-col items-center p-2 border font-mono transition-colors ${
        highlight
          ? "border-[#00ff88] bg-[#00ff88]/5"
          : "border-[#1a2a3a] bg-[#0a0e17]"
      }`}
    >
      <span className="text-[10px] uppercase tracking-widest text-[#6a7a8a] mb-0.5">
        {label}
      </span>
      <span className={`text-lg font-bold ${highlight ? "text-[#00ff88]" : "text-[#c8d8e8]"}`}>
        {score}
      </span>
      <span className={`text-xs ${mod >= 0 ? "text-[#00ff88]" : "text-[#ff4455]"}`}>
        {formatModifier(mod)}
      </span>
    </div>
  );
}
