import { useChargenStore } from "@/stores/chargenStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { useUiStore } from "@/stores/uiStore";
import { useConnection } from "@/hooks/useConnection";
import { GlowButton } from "@/components/shared/GlowButton";
import { EQUIPMENT } from "@/lib/pf1e-data/equipment";
import { FEATS } from "@/lib/pf1e-data/feats";
import { TRAITS } from "@/lib/pf1e-data/traits";
import { abilityModifier, formatModifier } from "@/lib/utils";
import { useGameStore } from "@/stores/gameStore";
import { generateMessageId } from "@/protocol/codec";

export function ReviewPanel() {
  const store = useChargenStore();
  const { playerId, playerName } = useConnectionStore();
  const { setView } = useUiStore();
  const { sendMessage } = useConnection();
  const { setActionPending } = useGameStore();

  const finals = store.finalScores();
  const build = store.toCharacterBuild();
  const isValid =
    !!build &&
    !!store.race &&
    !!store.selectedClass &&
    !!store.characterName.trim() &&
    store.pointsRemaining() === 0;

  async function handleFinalize() {
    if (!build || !isValid) return;
    setActionPending(true);

    const buildText = JSON.stringify({
      type: "FINALIZE_BUILD",
      build: {
        name: build.name,
        race: build.race.name,
        class: build.class.name,
        ability_scores: build.finalScores,
        skills: build.skills,
        feats: build.feats,
        traits: build.traits,
        equipment: build.equipment,
        gold: build.gold,
      },
    });

    await sendMessage({
      type: "player_action",
      player_id: playerId,
      text: buildText,
      message_id: generateMessageId(),
    });

    setView("game");
  }

  if (!store.race || !store.selectedClass) {
    return (
      <div className="h-full flex items-center justify-center font-mono text-[#6a7a8a]">
        Complete previous steps first
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="mb-4 font-mono">
        <h2 className="text-[#c8d8e8] text-sm font-bold uppercase tracking-wider">Character Review</h2>
        <p className="text-[#6a7a8a] text-xs mt-0.5">Verify your build before finalizing</p>
      </div>

      {/* Character Name */}
      <div className="mb-4">
        <label className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest block mb-1.5">
          Character Name *
        </label>
        <input
          type="text"
          value={store.characterName}
          onChange={(e) => store.setCharacterName(e.target.value)}
          placeholder="Enter character name..."
          className="w-full max-w-xs bg-[#0a0e17] border border-[#1a2a3a] focus:border-[#00ff88] font-mono text-sm text-[#c8d8e8] px-3 py-2 outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Identity */}
        <div className="border border-[#1a2a3a] bg-[#0a0e17] p-3">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">Identity</div>
          <div className="space-y-1 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Player</span>
              <span className="text-[#c8d8e8]">{playerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Race</span>
              <span className="text-[#00ff88]">{store.race.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Class</span>
              <span className="text-[#ffaa00]">{store.selectedClass.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Level</span>
              <span className="text-[#c8d8e8]">1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6a7a8a]">Hit Die</span>
              <span className="text-[#c8d8e8]">d{store.selectedClass.hitDie}</span>
            </div>
          </div>
        </div>

        {/* Ability Scores */}
        <div className="border border-[#1a2a3a] bg-[#0a0e17] p-3">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">Ability Scores</div>
          <div className="grid grid-cols-3 gap-1">
            {(["str", "dex", "con", "int", "wis", "cha"] as const).map((ab) => (
              <div key={ab} className="font-mono text-xs text-center">
                <div className="text-[#6a7a8a] text-[9px] uppercase">{ab}</div>
                <div className="text-[#c8d8e8] font-bold">{finals[ab]}</div>
                <div className={`text-[9px] ${abilityModifier(finals[ab]) >= 0 ? "text-[#00ff88]" : "text-[#ff4455]"}`}>
                  {formatModifier(abilityModifier(finals[ab]))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feats & Traits */}
        <div className="border border-[#1a2a3a] bg-[#0a0e17] p-3">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">Feats & Traits</div>
          <div className="space-y-0.5 font-mono text-xs">
            {store.feats.map((id) => {
              const f = FEATS.find((x) => x.id === id);
              return f ? (
                <div key={id} className="text-[#ffaa00]">● {f.name}</div>
              ) : null;
            })}
            {store.traits.map((id) => {
              const t = TRAITS.find((x) => x.id === id);
              return t ? (
                <div key={id} className="text-[#aa66ff]">◆ {t.name}</div>
              ) : null;
            })}
            {store.feats.length === 0 && store.traits.length === 0 && (
              <span className="text-[#3a4a5a]">None selected</span>
            )}
          </div>
        </div>

        {/* Equipment */}
        <div className="border border-[#1a2a3a] bg-[#0a0e17] p-3">
          <div className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest mb-2">Equipment</div>
          <div className="space-y-0.5 font-mono text-xs max-h-24 overflow-auto">
            {store.equipment.map((id) => {
              const e = EQUIPMENT.find((x) => x.id === id);
              return e ? (
                <div key={id} className="text-[#c8d8e8]">· {e.name}</div>
              ) : null;
            })}
            {store.equipment.length === 0 && (
              <span className="text-[#3a4a5a]">No equipment</span>
            )}
          </div>
          <div className="font-mono text-[10px] text-[#6a7a8a] mt-2">
            Gold remaining: <span className="text-[#ffaa00]">{store.gold - store.equipment.reduce((s, id) => s + (EQUIPMENT.find(e => e.id === id)?.cost ?? 0), 0)} gp</span>
          </div>
        </div>
      </div>

      {/* Validation status */}
      {!isValid && (
        <div className="border border-[#ff4455]/30 bg-[#ff4455]/5 p-3 mb-4 font-mono text-xs text-[#ff4455]">
          {!store.race && "· Select a race\n"}
          {!store.selectedClass && "· Select a class\n"}
          {!store.characterName.trim() && "· Enter a character name\n"}
          {store.pointsRemaining() !== 0 && `· Spend remaining ${store.pointsRemaining()} ability points`}
        </div>
      )}

      {/* Finalize */}
      <GlowButton
        variant="primary"
        size="lg"
        disabled={!isValid}
        onClick={handleFinalize}
        className="w-full"
      >
        FINALIZE_BUILD
      </GlowButton>
    </div>
  );
}
