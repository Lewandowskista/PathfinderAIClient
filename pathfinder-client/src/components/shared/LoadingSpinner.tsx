interface LoadingSpinnerProps {
  color?: "green" | "amber";
  size?: "sm" | "md";
  label?: string;
}

export function LoadingSpinner({
  color = "green",
  size = "md",
  label,
}: LoadingSpinnerProps) {
  const dotColor = color === "green" ? "bg-[#00ff88]" : "bg-[#ffaa00]";
  const dotSize = size === "sm" ? "w-1 h-1" : "w-1.5 h-1.5";

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-sm">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`${dotSize} rounded-full ${dotColor} animate-pulse`}
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
      {label && (
        <span
          className={
            color === "green" ? "text-[#00ff88]" : "text-[#ffaa00]"
          }
        >
          {label}
        </span>
      )}
    </span>
  );
}
