import React from "react";

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

const variantStyles = {
  primary:
    "border border-[#00ff88] text-[#00ff88] hover:bg-[#00ff88]/10 hover:shadow-[0_0_12px_rgba(0,255,136,0.3)] active:bg-[#00ff88]/20",
  secondary:
    "border border-[#ffaa00] text-[#ffaa00] hover:bg-[#ffaa00]/10 hover:shadow-[0_0_12px_rgba(255,170,0,0.3)] active:bg-[#ffaa00]/20",
  danger:
    "border border-[#ff4455] text-[#ff4455] hover:bg-[#ff4455]/10 hover:shadow-[0_0_12px_rgba(255,68,85,0.3)] active:bg-[#ff4455]/20",
  ghost:
    "border border-[#1a2a3a] text-[#6a7a8a] hover:border-[#203040] hover:text-[#c8d8e8]",
};

const sizeStyles = {
  sm: "px-2 py-1 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export function GlowButton({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  children,
  ...props
}: GlowButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={`
        font-mono uppercase tracking-wider transition-all duration-150
        bg-transparent cursor-pointer
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${disabled ? "opacity-40 cursor-not-allowed pointer-events-none" : ""}
        ${className}
      `}
    >
      {children}
    </button>
  );
}
