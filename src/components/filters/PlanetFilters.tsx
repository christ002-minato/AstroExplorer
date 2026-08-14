import type { FilterState } from "@/types/astronomy";

const METHODS = ["Transit", "Radial Velocity", "Direct Imaging", "Microlensing"];

interface PlanetFiltersProps {
  filters: FilterState;
  onDistanceChange: (range: [number, number]) => void;
  onDiscoveryYearChange: (range: [number, number]) => void;
}

export default function PlanetFilters({ filters, onDistanceChange, onDiscoveryYearChange }: PlanetFiltersProps) {
  return (
    <div className="space-y-5">
      <div>
        <h4 className="text-[10px] font-mono text-[#38bdf8] uppercase tracking-widest mb-3">
          Discovery Year: {filters.discoveryYearRange[0]} → {filters.discoveryYearRange[1]}
        </h4>
        <input
          type="range"
          min={1990} max={2026} step={1}
          value={filters.discoveryYearRange[0]}
          onChange={(e) => onDiscoveryYearChange([parseInt(e.target.value), filters.discoveryYearRange[1]])}
          className="w-full mb-2"
        />
        <input
          type="range"
          min={1990} max={2026} step={1}
          value={filters.discoveryYearRange[1]}
          onChange={(e) => onDiscoveryYearChange([filters.discoveryYearRange[0], parseInt(e.target.value)])}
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
