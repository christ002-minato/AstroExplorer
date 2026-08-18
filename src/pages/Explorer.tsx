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
      <div className="ambiance ambiance-explorer" aria-hidden="true" />

      {/* Top search bar */}
      <div className="px-4 py-3 border-b border-[#148eFF]/15 glass-light">
        <div className="flex gap-2 max-w-2xl">
          <SearchAstronomicalObject value={query} onChange={setQuery} />
          <button
            onClick={() => setShowFilters((f) => !f)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm border transition-all shrink-0 ${
              showFilters ? "nav-pill-active" : "nav-pill border-[#148eFF]/25 text-[#9db6dd]"
            }`}
          >
            <SlidersHorizontal size={14} />
            <span className="hidden sm:inline">Filtres</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Filters sidebar */}
        {showFilters && (
          <aside className="w-56 shrink-0 border-r border-[#148eFF]/15 glass-light overflow-y-auto p-4 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono text-[#7dd3fc] uppercase tracking-widest">Filtres</h3>
              <button onClick={resetFilters} className="text-[10px] font-mono text-[#7d99c6] hover:text-[#e8f2ff]">Reset</button>
            </div>

            <div>
              <h4 className="text-[10px] font-mono text-[#7d99c6] uppercase tracking-widest mb-2">Type d'objet</h4>
              {TYPE_CONFIG.map(({ type, label, color }) => (
                <label key={type} className="flex items-center gap-2.5 py-1 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={filters.types.includes(type)}
                    onChange={() => toggleType(type)}
                    className="w-3.5 h-3.5"
                    style={{ accentColor: color }}
                  />
                  <span className="text-xs text-[#a3bcdc] group-hover:text-[#e8f2ff] transition-colors">{label}</span>
                </label>
              ))}
            </div>

            <div>
              <h4 className="text-[10px] font-mono text-[#7d99c6] uppercase tracking-widest mb-2">
                Magnitude max : {filters.magnitudeRange[1].toFixed(1)}
              </h4>
              <input
                type="range" min={-2} max={26} step={0.5}
                value={filters.magnitudeRange[1]}
                onChange={(e) => setMagnitudeRange([-2, parseFloat(e.target.value)])}
                className="w-full"
              />
            </div>

            <div>
              <h4 className="text-[10px] font-mono text-[#7d99c6] uppercase tracking-widest mb-2">
                Distance max : {filters.distanceRange[1] >= 150000 ? "Tout" : `${filters.distanceRange[1].toLocaleString()} a.l.`}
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
              <h3 className="section-label text-[11px]">Carte du ciel · Projection équirectangulaire</h3>
              <span className="text-[10px] font-mono text-[#7d99c6]">{mapObjects.length} objets</span>
            </div>
            <SkyMap objects={mapObjects} onSelect={(obj) => navigate(`/object/${obj.id}`)} />
          </div>

          {/* Results */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="section-label text-[11px]">
                Résultats <span className="text-[#7dd3fc]">{total.toLocaleString()}</span>
              </h3>
            </div>

            {loading ? (
              <Loading />
            ) : total === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-4">
                {total > MAX_SHOWN * 3 && (
                  <p className="text-[10px] font-mono text-[#7d99c6]">
                    {total.toLocaleString()} objets correspondants — affichage des {MAX_SHOWN} premiers par type. Affinez votre recherche ou vos filtres.
                  </p>
                )}
                {visibleStars.length > 0 && (
                  <div>
                    <h4 className="section-label text-[11px] text-[#fbbf24]/80 mb-2">★ Étoiles ({stars.length.toLocaleString()})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visibleStars.map((s) => <StarCard key={s.id} star={s} />)}
                    </div>
                  </div>
                )}
                {visiblePlanets.length > 0 && (
                  <div>
                    <h4 className="section-label text-[11px] text-[#7dd3fc]/80 mb-2">⬤ Exoplanètes ({planets.length.toLocaleString()})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visiblePlanets.map((p) => <PlanetCard key={p.id} planet={p} />)}
                    </div>
                  </div>
                )}
                {visibleGalaxies.length > 0 && (
                  <div>
                    <h4 className="section-label text-[11px] text-[#c4b5fd]/80 mb-2">◎ Galaxies ({galaxies.length.toLocaleString()})</h4>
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
