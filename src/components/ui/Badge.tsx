interface BadgeProps {
  children: React.ReactNode;
  color?: "blue" | "yellow" | "purple" | "orange" | "green" | "gray";
  size?: "sm" | "md";
}

export default function Badge({ children, color = "blue", size = "sm" }: BadgeProps) {
  const colors = {
    blue: "bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/20",
    yellow: "bg-[#fbbf24]/10 text-[#fbbf24] border border-[#fbbf24]/20",
    purple: "bg-[#a78bfa]/10 text-[#a78bfa] border border-[#a78bfa]/20",
    orange: "bg-[#fb923c]/10 text-[#fb923c] border border-[#fb923c]/20",
    green: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    gray: "bg-[#2a3a5c]/50 text-[#8aaad4] border border-[#2a3a5c]",
  };
  const sizes = { sm: "px-2 py-0.5 text-xs", md: "px-3 py-1 text-sm" };
  return (
    <span className={`inline-flex items-center gap-1 rounded font-mono font-medium ${colors[color]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
