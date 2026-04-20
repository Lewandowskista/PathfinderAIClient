import { useCharacter } from "@/hooks/useCharacter";
import { HPBar } from "@/components/shared/HPBar";
import { AbilityScoreBox } from "@/components/shared/AbilityScoreBox";
import { useConnectionStore } from "@/stores/connectionStore";

export function CharacterSidebar() {
  const { status } = useConnectionStore();
  const character = useCharacter();

  if (!character) {
    return (
      <div className="h-full flex flex-col items-center justify-center border-r border-[#1a2a3a] p-4">
        <p className="font-mono text-xs text-[#3a4a5a] text-center">
          No character data
        </p>
      </div>
    );
  }

  const isOffline = status === "disconnected" || status === "error";

  return (
    <div className="h-full flex flex-col border-r border-[#1a2a3a] bg-[#0a0e17] overflow-y-auto">
      {isOffline && (
        <div className="bg-[#ff4455]/10 border-b border-[#ff4455]/30 px-2 py-1">
          <span className="font-mono text-[10px] text-[#ff4455] uppercase tracking-wider">
            ◆ OFFLINE — Read Only
          </span>
        </div>
      )}

      {/* Header */}
      <div className="p-3 border-b border-[#1a2a3a]">
        <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">
          CHAR_VITALS
        </div>

        {/* Portrait placeholder */}
        <div className="w-full aspect-square bg-[#0f1520] border border-[#1a2a3a] mb-2 flex items-center justify-center">
          <span className="font-mono text-2xl text-[#3a4a5a]">
            {character.name.slice(0, 1).toUpperCase()}
          </span>
        </div>

        <div className="font-mono">
          <div className="text-[#c8d8e8] text-sm font-bold">{character.name}</div>
          <div className="text-[#6a7a8a] text-xs">
            Lvl {character.level} {character.race} {character.class}
          </div>
          {character.alignment && (
            <div className="text-[#aa66ff] text-xs">{character.alignment}</div>
          )}
        </div>
      </div>

      {/* HP */}
      <div className="px-3 py-2 border-b border-[#1a2a3a]">
        <div className="flex justify-between font-mono text-[10px] text-[#6a7a8a] mb-1">
          <span>HP</span>
          <span className="text-[#c8d8e8]">{character.hp_current}/{character.hp_max}</span>
        </div>
        <HPBar current={character.hp_current} max={character.hp_max} showNumbers={false} />
        <div className="flex justify-between font-mono text-[10px] mt-1.5">
          <span className="text-[#6a7a8a]">AC</span>
          <span className="text-[#c8d8e8] font-bold">{character.ac}</span>
        </div>
      </div>

      {/* Ability Scores */}
      {character.ability_scores && (
        <div className="px-3 py-2 border-b border-[#1a2a3a]">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">Attributes</div>
          <div className="grid grid-cols-3 gap-1">
            {(["str", "dex", "con", "int", "wis", "cha"] as const).map((ab) => (
              <AbilityScoreBox
                key={ab}
                label={ab.toUpperCase()}
                score={character.ability_scores[ab]}
              />
            ))}
          </div>
        </div>
      )}

      {/* Active Effects */}
      {character.active_effects && character.active_effects.length > 0 && (
        <div className="px-3 py-2 border-b border-[#1a2a3a]">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">
            ACTIVE_FX
          </div>
          <div className="flex flex-wrap gap-1">
            {character.active_effects.map((fx, i) => (
              <span
                key={i}
                className={`font-mono text-[9px] border px-1 py-0.5 ${
                  fx.type === "buff"
                    ? "text-[#00ff88] border-[#00ff88]/30"
                    : fx.type === "debuff"
                    ? "text-[#ff4455] border-[#ff4455]/30"
                    : "text-[#ffaa00] border-[#ffaa00]/30"
                }`}
              >
                {fx.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Equipped */}
      {character.equipped && character.equipped.length > 0 && (
        <div className="px-3 py-2">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">
            EQUIPPED
          </div>
          <div className="space-y-0.5">
            {character.equipped.map((item, i) => (
              <div key={i} className="font-mono text-[10px] text-[#c8d8e8]">
                {item.slot && (
                  <span className="text-[#3a4a5a]">[{item.slot}] </span>
                )}
                {item.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
