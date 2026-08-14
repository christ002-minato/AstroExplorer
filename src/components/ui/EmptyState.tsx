import { Search } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}

export default function EmptyState({
  title = "No astronomical objects found.",
  description = "Try adjusting your search or filters.",
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="w-12 h-12 rounded-full bg-[#1e2a42] flex items-center justify-center text-[#3d5278]">
        {icon ?? <Search size={20} />}
      </div>
      <div>
        <p className="text-[#c4d8ef] font-medium">{title}</p>
        <p className="text-sm text-[#5c7aaa] mt-1">{description}</p>
      </div>
    </div>
  );
}
