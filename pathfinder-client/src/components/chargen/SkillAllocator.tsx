import { SKILLS } from "@/lib/pf1e-data/skills";
import { useChargenStore } from "@/stores/chargenStore";
import { formatModifier, abilityModifier } from "@/lib/utils";

export function SkillAllocator() {
  const { selectedClass, skills, setSkillRanks, finalScores, skillRanksUsed, maxSkillRanks } = useChargenStore();
  const finals = finalScores();
  const used = skillRanksUsed();
  const maxRanks = maxSkillRanks();
  const remaining = maxRanks - used;

  function getRanks(skillId: string) {
    return skills.find((s) => s.skillId === skillId)?.ranks ?? 0;
  }

  function isClassSkill(skillName: string) {
    return selectedClass?.classSkills.includes(skillName) ?? false;
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="font-mono">
          <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Skill Ranks</h2>
          <p className="text-[#6a7a8a] text-xs mt-0.5">Max 1 rank per skill at level 1</p>
        </div>
        <div className={`font-mono text-sm border px-3 py-1 ${
          remaining === 0 ? "border-[#00ff88] text-[#00ff88]" :
          remaining < 0 ? "border-[#ff4455] text-[#ff4455]" :
          "border-[#ffaa00] text-[#ffaa00]"
        }`}>
          {remaining}/{maxRanks} ranks
        </div>
      </div>

      <div className="border border-[#1a2a3a] overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-[1fr_40px_40px_50px] gap-0 bg-[#0f1520] border-b border-[#1a2a3a] px-2 py-1 font-mono text-[10px] text-[#6a7a8a] uppercase tracking-wider">
          <span>Skill</span>
          <span className="text-center">Rnk</span>
          <span className="text-center">Cls</span>
          <span className="text-right">Total</span>
        </div>

        {SKILLS.map((skill) => {
          const ranks = getRanks(skill.id);
          const isCs = isClassSkill(skill.name);
          const abilMod = abilityModifier(finals[skill.keyAbility]);
          const classBonus = ranks > 0 && isCs ? 3 : 0;
          const total = ranks + abilMod + classBonus;
          const canAdd = remaining > 0 && ranks < 1;
          const canRemove = ranks > 0;

          return (
            <div
              key={skill.id}
              className={`grid grid-cols-[1fr_40px_40px_50px] gap-0 px-2 py-1 border-b border-[#0a0e17] font-mono text-xs transition-colors ${
                ranks > 0 ? "bg-[#00ff88]/5" : "hover:bg-[#141b2a]"
              }`}
            >
              <div className="flex items-center gap-1">
                <span className={ranks > 0 ? "text-[#00ff88]" : "text-[#c8d8e8]"}>
                  {skill.name}
                </span>
                {skill.trainedOnly && (
                  <span className="text-[9px] text-[#3a4a5a]">†</span>
                )}
              </div>

              {/* Rank controls */}
              <div className="flex items-center justify-center gap-0.5">
                <button
                  onClick={() => setSkillRanks(skill.id, 0)}
                  disabled={!canRemove}
                  className="w-4 h-4 text-[#6a7a8a] hover:text-[#ff4455] disabled:opacity-20 text-xs"
                >−</button>
                <span className={ranks > 0 ? "text-[#00ff88]" : "text-[#3a4a5a]"}>{ranks}</span>
                <button
                  onClick={() => setSkillRanks(skill.id, 1)}
                  disabled={!canAdd}
                  className="w-4 h-4 text-[#6a7a8a] hover:text-[#00ff88] disabled:opacity-20 text-xs"
                >+</button>
              </div>

              {/* Class skill indicator */}
              <div className="flex items-center justify-center">
                {isCs && (
                  <span className="text-[#00ff88] text-[10px]">●</span>
                )}
              </div>

              {/* Total */}
              <div className={`text-right ${total >= 0 ? "text-[#c8d8e8]" : "text-[#ff4455]"}`}>
                {formatModifier(total)}
              </div>
            </div>
          );
        })}
      </div>
      <p className="font-mono text-[10px] text-[#3a4a5a] mt-2">
        † Trained only &nbsp;● Class skill (+3 when ranked)
      </p>
    </div>
  );
}
