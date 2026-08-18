interface LoadingProps {
  message?: string;
  size?: "sm" | "md" | "lg";
}

export default function Loading({ message = "Chargement des données astronomiques...", size = "md" }: LoadingProps) {
  const sizes = { sm: "w-4 h-4", md: "w-7 h-7", lg: "w-9 h-9" };
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-[#7d99c6]">
      <div className={`${sizes[size]} border-2 border-[#1b2d55] border-t-[#38bdf8] rounded-full animate-spin`} style={{ boxShadow: "0 0 18px rgba(56,189,248,0.25)" }} />
      <p className="text-sm font-mono">{message}</p>
    </div>
  );
}
