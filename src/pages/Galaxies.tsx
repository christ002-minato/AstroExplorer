import { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, SlidersHorizontal } from "lucide-react";
import SearchAstronomicalObject from "@/components/astronomy/SearchAstronomicalObject";
import GalaxyCard from "@/components/astronomy/GalaxyCard";
import GalaxyFilters from "@/components/filters/GalaxyFilters";
import Loading from "@/components/ui/Loading";
import EmptyState from "@/components/ui/EmptyState";
import { useGalaxies } from "@/hooks/useGalaxies";
import { useFilters } from "@/hooks/useFilters";

type SortKey = "name" | "magnitude" | "distance" | "redshift";

const MAX_SHOWN = 300;

export default function Galaxies() {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("distance");
  const [sortAsc, setSortAsc] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const { filters, setMagnitudeRange, toggleMorphology, resetFilters } = useFilters();

  const { data, loading, error, total } = useGalaxies(query, filters);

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
        className={`flex items-center gap-1 text-xs font-mono transition-colors ${active ? "text-[#a78bfa]" : "text-[#5c7aaa] hover:text-[#8aaad4]"}`}
      >
        {label}
        {active ? (sortAsc ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : null}
      </button>
    );
  }

  return (
    <div className="flex h-full pb-20 lg:pb-0">
      {showFilters && (
        <aside className="w-56 shrink-0 border-r border-[#2a3a5c]/40 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-mono text-[#a78bfa] uppercase tracking-widest">Filters</h3>
            <button onClick={resetFilters} className="text-[10px] font-mono text-[#5c7aaa] hover:text-[#c4d8ef]">Reset</button>
          </div>
          <GalaxyFilters filters={filters} onMagnitudeChange={setMagnitudeRange} onMorphologyToggle={toggleMorphology} />
        </aside>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <h1 className="font-display font-bold text-xl text-[#e8f0f8] mr-2">◎ Galaxies</h1>
          <span className="text-xs font-mono text-[#5c7aaa]">{shown.length} / {total} shown</span>
          <div className="ml-auto">
            <button
              onClick={() => setShowFilters((f) => !f)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs border transition-colors ${
                showFilters ? "border-[#a78bfa]/40 text-[#a78bfa] bg-[#a78bfa]/5" : "border-[#2a3a5c] text-[#8aaad4]"
              }`}
            >
              <SlidersHorizontal size={12} /> Filters
            </button>
          </div>
        </div>

        <div className="mb-4">
          <SearchAstronomicalObject value={query} onChange={setQuery} placeholder="Search galaxies by name or morphology..." />
        </div>

        <div className="flex items-center gap-4 mb-4 pb-2 border-b border-[#1e2a42] flex-wrap">
          <span className="text-[10px] font-mono text-[#3d5278] uppercase tracking-widest">Sort:</span>
          <SortBtn label="Name" k="name" />
          <SortBtn label="Magnitude" k="magnitude" />
          <SortBtn label="Distance" k="distance" />
          <SortBtn label="Redshift z" k="redshift" />
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="text-red-400 text-sm font-mono">{error}</p>
        ) : sorted.length === 0 ? (
          <EmptyState title="No galaxies found." />
        ) : (
          <>
            {data.length > MAX_SHOWN && (
              <p className="text-[10px] font-mono text-[#3d5278] mb-3">
                Showing first {MAX_SHOWN} of {data.length} matching galaxies — refine your search or filters to narrow down.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 fade-in">
              {shown.map((g) => <GalaxyCard key={g.id} galaxy={g} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
