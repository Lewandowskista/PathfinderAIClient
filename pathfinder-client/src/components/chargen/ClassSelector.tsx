import { CLASSES } from "@/lib/pf1e-data/classes";
import { useChargenStore } from "@/stores/chargenStore";

const BAB_LABEL = { full: "Full", "three-quarters": "3/4", half: "1/2" };

export function ClassSelector() {
  const { selectedClass, setClass } = useChargenStore();

  return (
    <div className="h-full overflow-auto p-4">
      <div className="mb-4 font-mono">
        <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Select Class</h2>
        <p className="text-[#6a7a8a] text-xs mt-0.5">Core Rulebook base classes.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {CLASSES.map((cls) => {
          const selected = selectedClass?.id === cls.id;
          return (
            <button
              key={cls.id}
              onClick={() =>
                setClass({
                  id: cls.id,
                  name: cls.name,
                  hitDie: cls.hitDie,
                  skillPoints: cls.skillPoints,
                  classSkills: cls.classSkills,
                })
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
                  {cls.name}
                </span>
                <span className="text-[10px] text-[#ffaa00]">d{cls.hitDie}</span>
              </div>
              <div className="flex gap-2 mb-1 text-[10px]">
                <span className="text-[#6a7a8a]">BAB: <span className="text-[#c8d8e8]">{BAB_LABEL[cls.babProgression]}</span></span>
                <span className="text-[#6a7a8a]">Skills: <span className="text-[#c8d8e8]">{cls.skillPoints}+INT</span></span>
              </div>
              <div className="text-[10px] text-[#6a7a8a]">{cls.role}</div>
              <div className="text-[10px] text-[#aa66ff] mt-0.5">Key: {cls.keyAbility}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
