import type { FilterState } from "@/types/astronomy";

interface GalaxyFiltersProps {
  filters: FilterState;
  onMagnitudeChange: (range: [number, number]) => void;
  onMorphologyToggle: (m: string) => void;
}

const MORPHOLOGIES = ["Spiral", "Elliptical", "Irregular"];

export default function GalaxyFilters({ filters, onMagnitudeChange, onMorphologyToggle }: GalaxyFiltersProps) {
  return (
    <div className="space-y-5">
      <div>
        <h4 className="text-[10px] font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Morphology</h4>
        <div className="space-y-1.5">
          {MORPHOLOGIES.map((m) => (
            <label key={m} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.morphologies.length === 0 || filters.morphologies.includes(m)}
                onChange={() => onMorphologyToggle(m)}
                className="accent-[#a78bfa] w-3.5 h-3.5"
              />
              <span className="text-xs text-[#8aaad4] group-hover:text-[#c4d8ef] transition-colors">{m}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-[10px] font-mono text-[#38bdf8] uppercase tracking-widest mb-3">
          Max Magnitude: {filters.magnitudeRange[1].toFixed(1)}
        </h4>
        <input
          type="range"
          min={-2} max={26} step={0.5}
          value={filters.magnitudeRange[1]}
          onChange={(e) => onMagnitudeChange([filters.magnitudeRange[0], parseFloat(e.target.value)])}
          className="w-full"
        />
      </div>
    </div>
  );
}
