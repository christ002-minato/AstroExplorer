interface LoadingProps {
  message?: string;
  size?: "sm" | "md" | "lg";
}

export default function Loading({ message = "Loading astronomical data...", size = "md" }: LoadingProps) {
  const sizes = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-8 h-8" };
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-[#5c7aaa]">
      <div className={`${sizes[size]} border-2 border-[#2a3a5c] border-t-[#38bdf8] rounded-full animate-spin`} />
      <p className="text-sm font-mono">{message}</p>
    </div>
  );
}
