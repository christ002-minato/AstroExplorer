import { Search } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}

export default function EmptyState({
  title = "Aucun objet astronomique trouvé.",
  description = "Essayez d'ajuster votre recherche ou vos filtres.",
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="w-14 h-14 rounded-full glass flex items-center justify-center text-[#7dd3fc]">
        {icon ?? <Search size={22} />}
      </div>
      <div>
        <p className="text-[#e8f2ff] font-medium">{title}</p>
        <p className="text-sm text-[#7d99c6] mt-1">{description}</p>
      </div>
    </div>
  );
}
