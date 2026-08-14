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
        className={`flex items-center gap-1 text-xs font-mono transition-colors ${active ? "text-[#38bdf8]" : "text-[#5c7aaa] hover:text-[#8aaad4]"}`}
      >
        {label}
        {active ? (sortAsc ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : null}
      </button>
    );
  }

  return (
    <div className="flex h-full pb-20 lg:pb-0">
      {/* Filters panel */}
      {showFilters && (
        <aside className="w-56 shrink-0 border-r border-[#2a3a5c]/40 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest">Filters</h3>
            <button onClick={resetFilters} className="text-[10px] font-mono text-[#5c7aaa] hover:text-[#c4d8ef]">Reset</button>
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
          <h1 className="font-display font-bold text-xl text-[#e8f0f8] mr-2">★ Stars</h1>
          <span className="text-xs font-mono text-[#5c7aaa]">{shown.length} / {total} shown</span>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowFilters((f) => !f)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs border transition-colors ${
                showFilters ? "border-[#38bdf8]/40 text-[#38bdf8] bg-[#38bdf8]/5" : "border-[#2a3a5c] text-[#8aaad4]"
              }`}
            >
              <SlidersHorizontal size={12} /> Filters
            </button>
          </div>
        </div>

        <div className="mb-4">
          <SearchAstronomicalObject value={query} onChange={setQuery} placeholder="Search stars by name or constellation..." />
        </div>

        {/* Sort bar */}
        <div className="flex items-center gap-4 mb-4 pb-2 border-b border-[#1e2a42]">
          <span className="text-[10px] font-mono text-[#3d5278] uppercase tracking-widest">Sort:</span>
          <SortBtn label="Name" k="name" />
          <SortBtn label="Magnitude" k="magnitude" />
          <SortBtn label="Distance" k="distance" />
          <SortBtn label="Temperature" k="temperature" />
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="text-red-400 text-sm font-mono">{error}</p>
        ) : sorted.length === 0 ? (
          <EmptyState title="No stars found." description="Try adjusting your search or filters." />
        ) : (
          <>
            {data.length > MAX_SHOWN && (
              <p className="text-[10px] font-mono text-[#3d5278] mb-3">
                Showing first {MAX_SHOWN} of {data.length} matching stars — refine your search or filters to narrow down.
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
