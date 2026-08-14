import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import SearchAstronomicalObject from "@/components/astronomy/SearchAstronomicalObject";
import SkyMap from "@/components/astronomy/SkyMap";
import StarCard from "@/components/astronomy/StarCard";
import PlanetCard from "@/components/astronomy/PlanetCard";
import GalaxyCard from "@/components/astronomy/GalaxyCard";
import Loading from "@/components/ui/Loading";
import EmptyState from "@/components/ui/EmptyState";
import { useStars } from "@/hooks/useStars";
import { usePlanets } from "@/hooks/usePlanets";
import { useGalaxies } from "@/hooks/useGalaxies";
import { useFilters } from "@/hooks/useFilters";
import type { ObjectType, AstronomicalObject } from "@/types/astronomy";

const TYPE_CONFIG: { type: ObjectType; label: string; color: string }[] = [
  { type: "star", label: "Stars", color: "#fbbf24" },
  { type: "exoplanet", label: "Exoplanets", color: "#38bdf8" },
  { type: "galaxy", label: "Galaxies", color: "#a78bfa" },
];

const MAX_SHOWN = 200;
const MAP_MAX = 2000;

export default function Explorer() {
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();
  const { filters, toggleType, setMagnitudeRange, setDistanceRange, resetFilters } = useFilters();

  const { data: stars, loading: loadingStars } = useStars(query, filters);
  const { data: planets, loading: loadingPlanets } = usePlanets(query, filters);
  const { data: galaxies, loading: loadingGalaxies } = useGalaxies(query, filters);

  const loading = loadingStars || loadingPlanets || loadingGalaxies;

  const mapObjects = useMemo((): AstronomicalObject[] => {
    const result: AstronomicalObject[] = [];
    if (filters.types.includes("star")) result.push(...stars);
    if (filters.types.includes("exoplanet")) result.push(...planets.filter((p) => p.ra != null));
    if (filters.types.includes("galaxy")) result.push(...galaxies);
    if (result.length <= MAP_MAX) return result;
    const stride = Math.ceil(result.length / MAP_MAX);
    return result.filter((_, i) => i % stride === 0);
  }, [stars, planets, galaxies, filters.types]);

  const visibleStars = filters.types.includes("star") ? stars.slice(0, MAX_SHOWN) : [];
  const visiblePlanets = filters.types.includes("exoplanet") ? planets.slice(0, MAX_SHOWN) : [];
  const visibleGalaxies = filters.types.includes("galaxy") ? galaxies.slice(0, MAX_SHOWN) : [];
  const total = stars.length + planets.length + galaxies.length;

  return (
    <div className="flex flex-col h-full pb-20 lg:pb-0">
      {/* Top search bar */}
      <div className="px-4 py-3 border-b border-[#2a3a5c]/40">
        <div className="flex gap-2 max-w-2xl">
          <SearchAstronomicalObject value={query} onChange={setQuery} />
          <button
            onClick={() => setShowFilters((f) => !f)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border transition-colors shrink-0 ${
              showFilters ? "bg-[#1e2a42] border-[#38bdf8]/40 text-[#38bdf8]" : "bg-[#0f1525] border-[#2a3a5c] text-[#8aaad4] hover:border-[#3d5278]"
            }`}
          >
            <SlidersHorizontal size={14} />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Filters sidebar */}
        {showFilters && (
          <aside className="w-56 shrink-0 border-r border-[#2a3a5c]/40 overflow-y-auto p-4 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest">Filters</h3>
              <button onClick={resetFilters} className="text-[10px] font-mono text-[#5c7aaa] hover:text-[#c4d8ef]">Reset</button>
            </div>

            <div>
              <h4 className="text-[10px] font-mono text-[#5c7aaa] uppercase tracking-widest mb-2">Object Type</h4>
              {TYPE_CONFIG.map(({ type, label, color }) => (
                <label key={type} className="flex items-center gap-2.5 py-1 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={filters.types.includes(type)}
                    onChange={() => toggleType(type)}
                    className="w-3.5 h-3.5"
                    style={{ accentColor: color }}
                  />
                  <span className="text-xs text-[#8aaad4] group-hover:text-[#c4d8ef] transition-colors">{label}</span>
                </label>
              ))}
            </div>

            <div>
              <h4 className="text-[10px] font-mono text-[#5c7aaa] uppercase tracking-widest mb-2">
                Max Magnitude: {filters.magnitudeRange[1].toFixed(1)}
              </h4>
              <input
                type="range" min={-2} max={26} step={0.5}
                value={filters.magnitudeRange[1]}
                onChange={(e) => setMagnitudeRange([-2, parseFloat(e.target.value)])}
                className="w-full"
              />
            </div>

            <div>
              <h4 className="text-[10px] font-mono text-[#5c7aaa] uppercase tracking-widest mb-2">
                Max Distance: {filters.distanceRange[1] >= 150000 ? "All" : `${filters.distanceRange[1].toLocaleString()} ly`}
              </h4>
              <input
                type="range" min={0} max={150000} step={1000}
                value={Math.min(filters.distanceRange[1], 150000)}
                onChange={(e) => setDistanceRange([0, parseFloat(e.target.value)])}
                className="w-full"
              />
            </div>
          </aside>
        )}

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Sky map */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-mono text-[#5c7aaa] uppercase tracking-widest">Sky Map · Equirectangular v1</h3>
              <span className="text-[10px] font-mono text-[#2a3a5c]">{mapObjects.length} objects</span>
            </div>
            <SkyMap objects={mapObjects} onSelect={(obj) => navigate(`/object/${obj.id}`)} />
          </div>

          {/* Results */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono text-[#5c7aaa] uppercase tracking-widest">
                Results <span className="text-[#38bdf8]">{total.toLocaleString()}</span>
              </h3>
            </div>

            {loading ? (
              <Loading />
            ) : total === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-4">
                {total > MAX_SHOWN * 3 && (
                  <p className="text-[10px] font-mono text-[#3d5278]">
                    {total.toLocaleString()} matching objects — showing the first {MAX_SHOWN} per type. Narrow your search or filters.
                  </p>
                )}
                {visibleStars.length > 0 && (
                  <div>
                    <h4 className="text-xs font-mono text-[#fbbf24]/70 uppercase tracking-widest mb-2">★ Stars ({stars.length.toLocaleString()})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visibleStars.map((s) => <StarCard key={s.id} star={s} />)}
                    </div>
                  </div>
                )}
                {visiblePlanets.length > 0 && (
                  <div>
                    <h4 className="text-xs font-mono text-[#38bdf8]/70 uppercase tracking-widest mb-2">⬤ Exoplanets ({planets.length.toLocaleString()})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visiblePlanets.map((p) => <PlanetCard key={p.id} planet={p} />)}
                    </div>
                  </div>
                )}
                {visibleGalaxies.length > 0 && (
                  <div>
                    <h4 className="text-xs font-mono text-[#a78bfa]/70 uppercase tracking-widest mb-2">◎ Galaxies ({galaxies.length.toLocaleString()})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visibleGalaxies.map((g) => <GalaxyCard key={g.id} galaxy={g} />)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
