interface HPBarProps {
  current: number;
  max: number;
  showNumbers?: boolean;
  compact?: boolean;
}

export function HPBar({ current, max, showNumbers = true, compact = false }: HPBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(1, current / max)) : 0;
  const color =
    pct > 0.5
      ? "bg-[#00ff88]"
      : pct > 0.25
      ? "bg-[#ffaa00]"
      : "bg-[#ff4455]";

  return (
    <div className={`flex items-center gap-2 ${compact ? "w-full" : ""}`}>
      <div className={`relative flex-1 ${compact ? "h-1.5" : "h-2"} bg-[#0a0e17] border border-[#1a2a3a] overflow-hidden`}>
        <div
          className={`absolute left-0 top-0 h-full ${color} transition-all duration-300`}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
      {showNumbers && (
        <span className="font-mono text-xs text-[#c8d8e8] whitespace-nowrap">
          {current}/{max}
        </span>
      )}
    </div>
  );
}
