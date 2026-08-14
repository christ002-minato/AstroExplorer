import { Search, X } from "lucide-react";

interface SearchAstronomicalObjectProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export default function SearchAstronomicalObject({
  value,
  onChange,
  placeholder = "Search stars, exoplanets, galaxies...",
}: SearchAstronomicalObjectProps) {
  return (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5c7aaa] pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#0f1525] border border-[#2a3a5c] rounded-lg pl-9 pr-9 py-2.5 text-sm text-[#c4d8ef] placeholder-[#3d5278] focus:outline-none focus:border-[#38bdf8]/60 focus:bg-[#0f1525] transition-colors"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5c7aaa] hover:text-[#c4d8ef]"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
