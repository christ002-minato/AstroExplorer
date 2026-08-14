import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  padding?: "sm" | "md" | "lg" | "none";
}

export default function Card({ hover = false, padding = "md", className = "", children, ...props }: CardProps) {
  const paddings = { none: "", sm: "p-3", md: "p-4", lg: "p-6" };
  return (
    <div
      className={`glass rounded-lg ${paddings[padding]} ${hover ? "hover:border-[#3d5278] hover:bg-[#0f1525]/90 transition-all duration-150 cursor-pointer" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
