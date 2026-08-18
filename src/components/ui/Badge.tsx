interface BadgeProps {
  children: React.ReactNode;
  color?: "blue" | "yellow" | "purple" | "orange" | "green" | "gray";
  size?: "sm" | "md";
}

export default function Badge({ children, color = "blue", size = "sm" }: BadgeProps) {
  const colors = {
    blue: "bg-[#38bdf8]/10 text-[#7dd3fc] border border-[#38bdf8]/25",
    yellow: "bg-[#fbbf24]/10 text-[#fcd34d] border border-[#fbbf24]/25",
    purple: "bg-[#a78bfa]/10 text-[#c4b5fd] border border-[#a78bfa]/25",
    orange: "bg-[#fb923c]/10 text-[#fdba74] border border-[#fb923c]/25",
    green: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25",
    gray: "bg-[#1b2d55]/50 text-[#a3bcdc] border border-[#2b416f]",
  };
  const sizes = { sm: "px-2 py-0.5 text-xs", md: "px-3 py-1 text-sm" };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-mono font-medium ${colors[color]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
