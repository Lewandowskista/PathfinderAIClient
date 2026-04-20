import { useState } from "react";
import { EQUIPMENT, type EquipmentCategory } from "@/lib/pf1e-data/equipment";
import { useChargenStore } from "@/stores/chargenStore";

const CATEGORY_ORDER: EquipmentCategory[] = [
  "Weapon", "Armor", "Shield", "Adventuring Gear", "Tool",
];

export function EquipmentPanel() {
  const { equipment, toggleEquipment, gold, selectedClass } = useChargenStore();
  const [activeCategory, setActiveCategory] = useState<EquipmentCategory>("Weapon");

  const filteredItems = EQUIPMENT.filter((e) => e.category === activeCategory);
  const totalCost = equipment.reduce((sum, id) => {
    const item = EQUIPMENT.find((e) => e.id === id);
    return sum + (item?.cost ?? 0);
  }, 0);
  const remaining = gold - totalCost;

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="font-mono">
          <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Equipment</h2>
          <p className="text-[#6a7a8a] text-xs mt-0.5">
            Starting gold: {gold} gp (d{selectedClass?.hitDie ?? "?"} × 10)
          </p>
        </div>
        <div className={`font-mono text-sm border px-3 py-1 ${
          remaining < 0 ? "border-[#ff4455] text-[#ff4455]" :
          "border-[#ffaa00] text-[#ffaa00]"
        }`}>
          {remaining.toFixed(1)} gp left
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto">
        {CATEGORY_ORDER.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-2 py-1 font-mono text-[10px] border whitespace-nowrap transition-colors ${
              activeCategory === cat
                ? "border-[#00ff88] text-[#00ff88] bg-[#00ff88]/5"
                : "border-[#1a2a3a] text-[#6a7a8a] hover:text-[#c8d8e8]"
            }`}
          >
            {cat.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        {filteredItems.map((item) => {
          const selected = equipment.includes(item.id);
          const cost = item.cost;
          const canAfford = selected || remaining >= cost;

          return (
            <button
              key={item.id}
              onClick={() => (canAfford || selected) && toggleEquipment(item.id)}
              disabled={!canAfford && !selected}
              className={`
                w-full flex items-center gap-3 px-3 py-2 border font-mono text-xs transition-all
                ${selected
                  ? "border-[#00ff88]/50 bg-[#00ff88]/5 text-[#00ff88]"
                  : !canAfford
                  ? "border-[#0a0e17] text-[#3a4a5a] opacity-50"
                  : "border-[#1a2a3a] text-[#c8d8e8] hover:border-[#203040]"
                }
              `}
            >
              <span className="flex-1 text-left">{item.name}</span>
              {item.damage && <span className="text-[#6a7a8a]">{item.damage}</span>}
              {item.acBonus !== undefined && <span className="text-[#6a7a8a]">AC+{item.acBonus}</span>}
              <span className={`${canAfford ? "text-[#ffaa00]" : "text-[#3a4a5a]"}`}>
                {cost} gp
              </span>
              {item.weight > 0 && (
                <span className="text-[#3a4a5a]">{item.weight}lb</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected items */}
      {equipment.length > 0 && (
        <div className="mt-4 border-t border-[#1a2a3a] pt-3">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">
            Selected ({equipment.length})
          </div>
          <div className="flex flex-wrap gap-1">
            {equipment.map((id) => {
              const item = EQUIPMENT.find((e) => e.id === id);
              if (!item) return null;
              return (
                <span key={id} className="font-mono text-[10px] border border-[#00ff88]/30 text-[#00ff88] px-1.5 py-0.5">
                  {item.name}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
