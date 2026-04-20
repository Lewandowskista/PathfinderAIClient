import { useChargenStore } from "@/stores/chargenStore";
import { WizardStepper } from "@/components/chargen/WizardStepper";
import { RaceSelector } from "@/components/chargen/RaceSelector";
import { ClassSelector } from "@/components/chargen/ClassSelector";
import { AbilityScorePanel } from "@/components/chargen/AbilityScorePanel";
import { SkillAllocator } from "@/components/chargen/SkillAllocator";
import { FeatSelector } from "@/components/chargen/FeatSelector";
import { TraitSelector } from "@/components/chargen/TraitSelector";
import { EquipmentPanel } from "@/components/chargen/EquipmentPanel";
import { ReviewPanel } from "@/components/chargen/ReviewPanel";
import { GlowButton } from "@/components/shared/GlowButton";

const STEPS = [
  RaceSelector,
  ClassSelector,
  AbilityScorePanel,
  SkillAllocator,
  FeatSelector,
  TraitSelector,
  EquipmentPanel,
  ReviewPanel,
];

const STEP_LABELS = [
  "Race",
  "Class",
  "Ability Scores",
  "Skills",
  "Feats",
  "Traits",
  "Equipment",
  "Review",
];

function canAdvance(step: number, store: ReturnType<typeof useChargenStore.getState>) {
  switch (step) {
    case 0: return !!store.race;
    case 1: return !!store.selectedClass;
    case 2: return store.pointsRemaining() === 0;
    case 3: return true;
    case 4: return store.feats.length > 0;
    case 5: return store.traits.length === 2;
    case 6: return true;
    default: return true;
  }
}

export function CharacterBuilderScreen() {
  const store = useChargenStore();
  const { currentStep, setStep } = store;
  const StepComponent = STEPS[currentStep];
  const isLastStep = currentStep === STEPS.length - 1;
  const canGoNext = !isLastStep && canAdvance(currentStep, useChargenStore.getState());

  return (
    <div className="h-full flex flex-col bg-[#0a0e17] overflow-hidden">
      {/* Stepper header */}
      <div className="px-4 pt-3 pb-0 border-b border-[#1a2a3a] flex-shrink-0">
        <WizardStepper currentStep={currentStep} onStepClick={setStep} />
      </div>

      {/* Step title */}
      <div className="px-4 py-2 border-b border-[#1a2a3a] flex items-center justify-between flex-shrink-0 bg-[#0f1520]">
        <span className="font-mono text-xs text-[#6a7a8a] uppercase tracking-widest">
          Step {currentStep + 1}/8 — {STEP_LABELS[currentStep]}
        </span>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-hidden">
        <StepComponent />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-[#1a2a3a] bg-[#0f1520] flex-shrink-0">
        <GlowButton
          variant="ghost"
          onClick={() => setStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
        >
          ← BACK
        </GlowButton>

        <div className="font-mono text-xs text-[#3a4a5a]">
          {currentStep + 1} / {STEPS.length}
        </div>

        {!isLastStep && (
          <GlowButton
            variant="primary"
            onClick={() => setStep(Math.min(STEPS.length - 1, currentStep + 1))}
            disabled={!canGoNext}
          >
            NEXT →
          </GlowButton>
        )}
      </div>
    </div>
  );
}
