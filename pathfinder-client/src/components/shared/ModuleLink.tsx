import React from "react";

interface ModuleLinkProps {
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function ModuleLink({ label, icon, active, disabled, onClick }: ModuleLinkProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full flex items-center gap-2.5 px-3 py-2 font-mono text-sm
        transition-all duration-100 cursor-pointer text-left
        border-l-2
        ${active
          ? "border-l-[#00ff88] text-[#00ff88] bg-[#00ff88]/5"
          : "border-l-transparent text-[#6a7a8a] hover:text-[#c8d8e8] hover:bg-[#141b2a]"
        }
        ${disabled ? "opacity-30 cursor-not-allowed pointer-events-none" : ""}
      `}
    >
      {icon && <span className="w-4 flex-shrink-0">{icon}</span>}
      <span className="truncate">{label}</span>
    </button>
  );
}
