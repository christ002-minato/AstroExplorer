import type { FilterState } from "@/types/astronomy";

const SPECTRAL_TYPES = ["O", "B", "A", "F", "G", "K", "M"];
const SPECTRAL_LABELS: Record<string, string> = {
  O: "O — Blue-white giant",
  B: "B — Blue-white",
  A: "A — White",
  F: "F — Yellow-white",
  G: "G — Yellow (Sun-like)",
  K: "K — Orange",
  M: "M — Red dwarf",
};

interface StarFiltersProps {
  filters: FilterState;
  onMagnitudeChange: (range: [number, number]) => void;
  onDistanceChange: (range: [number, number]) => void;
  onSpectralTypeToggle: (type: string) => void;
}

export default function StarFilters({
  filters,
  onMagnitudeChange,
  onDistanceChange,
  onSpectralTypeToggle,
}: StarFiltersProps) {
  return (
    <div className="space-y-5">
      <div>
        <h4 className="text-[10px] font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Spectral Type</h4>
        <div className="space-y-1.5">
          {SPECTRAL_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.spectralTypes.length === 0 || filters.spectralTypes.includes(type)}
                onChange={() => onSpectralTypeToggle(type)}
                className="accent-[#38bdf8] w-3.5 h-3.5"
              />
              <span className="text-xs text-[#8aaad4] group-hover:text-[#c4d8ef] transition-colors font-mono">
                {SPECTRAL_LABELS[type]}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-[10px] font-mono text-[#38bdf8] uppercase tracking-widest mb-3">
          Magnitude: {filters.magnitudeRange[0].toFixed(1)} → {filters.magnitudeRange[1].toFixed(1)}
        </h4>
        <input
          type="range"
          min={-2} max={26} step={0.5}
          value={filters.magnitudeRange[1]}
          onChange={(e) => onMagnitudeChange([filters.magnitudeRange[0], parseFloat(e.target.value)])}
          className="w-full"
        />
      </div>

      <div>
        <h4 className="text-[10px] font-mono text-[#38bdf8] uppercase tracking-widest mb-3">
          Max Distance: {filters.distanceRange[1] >= 150000 ? "All" : `${filters.distanceRange[1].toLocaleString()} ly`}
        </h4>
        <input
          type="range"
          min={0} max={150000} step={1000}
          value={Math.min(filters.distanceRange[1], 150000)}
          onChange={(e) => onDistanceChange([0, parseFloat(e.target.value)])}
          className="w-full"
        />
      </div>
    </div>
  );
}
