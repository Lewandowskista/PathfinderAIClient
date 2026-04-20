import React from "react";

interface TerminalTextProps {
  children: React.ReactNode;
  color?: "green" | "amber" | "purple" | "red" | "dim" | "default";
  prompt?: boolean;
  className?: string;
}

const colorMap = {
  green: "text-[#00ff88]",
  amber: "text-[#ffaa00]",
  purple: "text-[#aa66ff]",
  red: "text-[#ff4455]",
  dim: "text-[#6a7a8a]",
  default: "text-[#c8d8e8]",
};

export function TerminalText({
  children,
  color = "default",
  prompt = false,
  className = "",
}: TerminalTextProps) {
  return (
    <span className={`font-mono text-sm ${colorMap[color]} ${className}`}>
      {prompt && <span className="text-[#00ff88] mr-1">&gt;</span>}
      {children}
    </span>
  );
}
