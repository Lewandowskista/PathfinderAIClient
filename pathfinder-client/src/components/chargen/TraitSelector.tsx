import { TRAITS, type TraitCategory } from "@/lib/pf1e-data/traits";
import { useChargenStore } from "@/stores/chargenStore";

const CATEGORY_COLORS: Record<TraitCategory, string> = {
  Combat: "text-[#ff4455] border-[#ff4455]/30",
  Faith: "text-[#aa66ff] border-[#aa66ff]/30",
  Magic: "text-[#00ff88] border-[#00ff88]/30",
  Social: "text-[#ffaa00] border-[#ffaa00]/30",
  Regional: "text-[#6a7a8a] border-[#6a7a8a]/30",
};

const MAX_TRAITS = 2;

export function TraitSelector() {
  const { traits, toggleTrait } = useChargenStore();

  function getSelectedCategories() {
    return traits.map(
      (id) => TRAITS.find((t) => t.id === id)?.category
    ).filter(Boolean) as TraitCategory[];
  }

  function canSelect(traitId: string): boolean {
    if (traits.includes(traitId)) return true;
    if (traits.length >= MAX_TRAITS) return false;
    const trait = TRAITS.find((t) => t.id === traitId);
    if (!trait) return false;
    const selectedCategories = getSelectedCategories();
    return !selectedCategories.includes(trait.category);
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="font-mono">
          <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Select Traits</h2>
          <p className="text-[#6a7a8a] text-xs mt-0.5">
            {traits.length}/{MAX_TRAITS} selected — one per category
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {TRAITS.map((trait) => {
          const selected = traits.includes(trait.id);
          const disabled = !canSelect(trait.id);
          const catColor = CATEGORY_COLORS[trait.category];

          return (
            <button
              key={trait.id}
              onClick={() => !disabled && toggleTrait(trait.id)}
              disabled={disabled && !selected}
              className={`
                text-left p-3 border font-mono transition-all
                ${selected
                  ? "border-[#00ff88] bg-[#00ff88]/5"
                  : disabled
                  ? "border-[#1a2a3a] opacity-40"
                  : "border-[#1a2a3a] hover:border-[#203040]"
                }
              `}
            >
              <div className="flex items-baseline justify-between mb-1">
                <span className={`text-sm font-bold ${selected ? "text-[#00ff88]" : "text-[#c8d8e8]"}`}>
                  {trait.name}
                </span>
                <span className={`text-[9px] border px-1 ${catColor}`}>
                  {trait.category}
                </span>
              </div>
              <p className="text-[11px] text-[#6a7a8a] leading-relaxed">{trait.benefit}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
