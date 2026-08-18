import { Search, X } from "lucide-react";

interface SearchAstronomicalObjectProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export default function SearchAstronomicalObject({
  value,
  onChange,
  placeholder = "Rechercher étoiles, exoplanètes, galaxies...",
}: SearchAstronomicalObjectProps) {
  return (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7dd3fc] pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="field-input"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7d99c6] hover:text-[#e8f2ff]"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
