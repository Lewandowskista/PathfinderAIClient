const STEPS = [
  "01_RACE",
  "02_CLASS",
  "03_ABILITY",
  "04_SKILLS",
  "05_FEATS",
  "06_TRAITS",
  "07_EQUIP",
  "08_REVIEW",
];

interface WizardStepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function WizardStepper({ currentStep, onStepClick }: WizardStepperProps) {
  return (
    <div className="flex gap-1 font-mono text-xs overflow-x-auto flex-shrink-0">
      {STEPS.map((label, i) => {
        const isActive = i === currentStep;
        const isCompleted = i < currentStep;
        const isClickable = i <= currentStep && !!onStepClick;

        return (
          <button
            key={label}
            onClick={isClickable ? () => onStepClick(i) : undefined}
            disabled={!isClickable}
            className={`
              px-2 py-1.5 whitespace-nowrap transition-colors border-b-2
              ${isActive
                ? "text-[#00ff88] border-b-[#00ff88] bg-[#00ff88]/5"
                : isCompleted
                ? "text-[#ffaa00] border-b-[#ffaa00]/50 cursor-pointer hover:bg-[#ffaa00]/5"
                : "text-[#3a4a5a] border-b-transparent cursor-default"
              }
            `}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
