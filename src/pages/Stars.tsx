import { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, SlidersHorizontal } from "lucide-react";
import SearchAstronomicalObject from "@/components/astronomy/SearchAstronomicalObject";
import StarCard from "@/components/astronomy/StarCard";
import StarFilters from "@/components/filters/StarFilters";
import Loading from "@/components/ui/Loading";
import EmptyState from "@/components/ui/EmptyState";
import { useStars } from "@/hooks/useStars";
import { useFilters } from "@/hooks/useFilters";
import type { Star } from "@/types/astronomy";

type SortKey = "name" | "magnitude" | "distance" | "temperature";

const MAX_SHOWN = 300;

export default function Stars() {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("magnitude");
  const [sortAsc, setSortAsc] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const { filters, setMagnitudeRange, setDistanceRange, toggleSpectralType, resetFilters } = useFilters();
  const { data, loading, error, total } = useStars(query, filters);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((a) => !a);
    else { setSortKey(key); setSortAsc(true); }
  }

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => {
      const va = (a[sortKey] ?? 0) as number | string;
      const vb = (b[sortKey] ?? 0) as number | string;
      const dir = sortAsc ? 1 : -1;
      if (typeof va === "string") return va.localeCompare(vb as string) * dir;
      return ((va as number) - (vb as number)) * dir;
    });
  }, [data, sortKey, sortAsc]);

  const shown = sorted.slice(0, MAX_SHOWN);

  function SortBtn({ label, k }: { label: string; k: SortKey }) {
    const active = sortKey === k;
    return (
      <button
        onClick={() => toggleSort(k)}
        className={`flex items-center gap-1 text-xs font-mono transition-colors ${active ? "text-[#fbbf24]" : "text-[#7d99c6] hover:text-[#b9d2ef]"}`}
      >
        {label}
        {active ? (sortAsc ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : null}
      </button>
    );
  }

  return (
    <div className="flex h-full pb-20 lg:pb-0">
      <div className="ambiance ambiance-stars" aria-hidden="true" />

      {/* Filters panel */}
      {showFilters && (
        <aside className="w-56 shrink-0 border-r border-[#148eFF]/15 glass-light overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-mono text-[#fbbf24] uppercase tracking-widest">Filters</h3>
            <button onClick={resetFilters} className="text-[10px] font-mono text-[#7d99c6] hover:text-[#e8f2ff]">Reset</button>
          </div>
          <StarFilters
            filters={filters}
            onMagnitudeChange={setMagnitudeRange}
            onDistanceChange={setDistanceRange}
            onSpectralTypeToggle={toggleSpectralType}
          />
        </aside>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <h1 className="font-display font-bold text-2xl mr-2 page-title">★ Étoiles</h1>
          <span className="text-xs font-mono text-[#7d99c6]">{shown.length} / {total} affichées</span>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowFilters((f) => !f)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-colors ${
                showFilters ? "border-[#fbbf24]/40 text-[#fbbf24] bg-[#fbbf24]/10" : "nav-pill border-[#148eFF]/25 text-[#9db6dd]"
              }`}
            >
              <SlidersHorizontal size={12} /> Filtres
            </button>
          </div>
        </div>

        <div className="mb-4">
          <SearchAstronomicalObject value={query} onChange={setQuery} placeholder="Rechercher une étoile par nom ou constellation..." />
        </div>

        {/* Sort bar */}
        <div className="flex items-center gap-4 mb-4 pb-3 border-b border-[#148eFF]/15">
          <span className="section-label text-[10px]">Tri :</span>
          <SortBtn label="Nom" k="name" />
          <SortBtn label="Magnitude" k="magnitude" />
          <SortBtn label="Distance" k="distance" />
          <SortBtn label="Température" k="temperature" />
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="text-red-400 text-sm font-mono">{error}</p>
        ) : sorted.length === 0 ? (
          <EmptyState title="Aucune étoile trouvée." description="Essayez d'ajuster votre recherche ou vos filtres." />
        ) : (
          <>
            {data.length > MAX_SHOWN && (
              <p className="text-[10px] font-mono text-[#7d99c6] mb-3">
                Affichage des {MAX_SHOWN} premières étoiles sur {data.length} — affinez votre recherche ou vos filtres.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 fade-in">
              {shown.map((star) => <StarCard key={star.id} star={star} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
