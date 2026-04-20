import { type ReactNode, useEffect } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70" />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-lg bg-[#0f1520] border border-[#1a2a3a] shadow-[0_0_40px_rgba(0,255,136,0.08)]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#1a2a3a]">
          <span className="font-mono text-sm text-[#c8d8e8] uppercase tracking-wider">
            {title}
          </span>
          <button
            onClick={onClose}
            className="font-mono text-[#6a7a8a] hover:text-[#ff4455] transition-colors text-lg leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
