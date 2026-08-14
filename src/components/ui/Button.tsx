import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export default function Button({ variant = "primary", size = "md", className = "", children, ...props }: ButtonProps) {
  const base = "inline-flex items-center gap-2 font-medium rounded transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#38bdf8]/40";

  const variants = {
    primary: "bg-[#38bdf8] text-[#060810] hover:bg-[#7dd3fc] active:bg-[#0ea5e9]",
    secondary: "bg-[#1e2a42] text-[#c4d8ef] border border-[#2a3a5c] hover:bg-[#2a3a5c] hover:border-[#3d5278]",
    ghost: "text-[#8aaad4] hover:text-[#c4d8ef] hover:bg-[#1e2a42]",
    danger: "bg-red-900/30 text-red-400 border border-red-800/50 hover:bg-red-900/50",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}
