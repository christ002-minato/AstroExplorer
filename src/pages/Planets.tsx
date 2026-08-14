import { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, SlidersHorizontal } from "lucide-react";
import SearchAstronomicalObject from "@/components/astronomy/SearchAstronomicalObject";
import PlanetCard from "@/components/astronomy/PlanetCard";
import PlanetFilters from "@/components/filters/PlanetFilters";
import Loading from "@/components/ui/Loading";
import EmptyState from "@/components/ui/EmptyState";
import DistanceChart from "@/components/charts/DistanceChart";
import { usePlanets } from "@/hooks/usePlanets";
import { useFilters } from "@/hooks/useFilters";

type SortKey = "name" | "mass" | "radius" | "orbitalPeriod" | "discoveryYear" | "distance";

const MAX_SHOWN = 300;

export default function Planets() {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("discoveryYear");
  const [sortAsc, setSortAsc] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showChart, setShowChart] = useState(true);
  const { filters, setDistanceRange, setDiscoveryYearRange, resetFilters } = useFilters();
  const { data, loading, error, total } = usePlanets(query, filters);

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

  const chartData = useMemo(
    () =>
      data
        .filter((p) => p.distance != null && p.mass != null)
        .map((p) => ({ name: p.name, distance: p.distance!, magnitude: p.mass! })),
    [data]
  );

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
      {showFilters && (
        <aside className="w-56 shrink-0 border-r border-[#2a3a5c]/40 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest">Filters</h3>
            <button onClick={resetFilters} className="text-[10px] font-mono text-[#5c7aaa] hover:text-[#c4d8ef]">Reset</button>
          </div>
          <PlanetFilters filters={filters} onDistanceChange={setDistanceRange} onDiscoveryYearChange={setDiscoveryYearRange} />
        </aside>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <h1 className="font-display font-bold text-xl text-[#e8f0f8] mr-2">⬤ Exoplanets</h1>
          <span className="text-xs font-mono text-[#5c7aaa]">{shown.length} / {total} shown</span>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowChart((v) => !v)}
              className="text-xs font-mono text-[#5c7aaa] hover:text-[#8aaad4] border border-[#2a3a5c] px-2 py-1 rounded transition-colors"
            >
              {showChart ? "Hide" : "Show"} chart
            </button>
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
          <SearchAstronomicalObject value={query} onChange={setQuery} placeholder="Search exoplanets by name or host star..." />
        </div>

        {showChart && chartData.length > 0 && (
          <div className="glass rounded-lg p-4 mb-4">
            <p className="text-[10px] font-mono text-[#5c7aaa] uppercase tracking-widest mb-2">Distance vs. Mass scatter (ly · M⊕)</p>
            <DistanceChart data={chartData} color="#38bdf8" />
          </div>
        )}

        <div className="flex items-center gap-4 mb-4 pb-2 border-b border-[#1e2a42] flex-wrap">
          <span className="text-[10px] font-mono text-[#3d5278] uppercase tracking-widest">Sort:</span>
          <SortBtn label="Name" k="name" />
          <SortBtn label="Mass" k="mass" />
          <SortBtn label="Radius" k="radius" />
          <SortBtn label="Period" k="orbitalPeriod" />
          <SortBtn label="Year" k="discoveryYear" />
          <SortBtn label="Distance" k="distance" />
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="text-red-400 text-sm font-mono">{error}</p>
        ) : sorted.length === 0 ? (
          <EmptyState title="No exoplanets found." />
        ) : (
          <>
            {data.length > MAX_SHOWN && (
              <p className="text-[10px] font-mono text-[#3d5278] mb-3">
                Showing first {MAX_SHOWN} of {data.length} matching planets — refine your search or filters to narrow down.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 fade-in">
              {shown.map((p) => <PlanetCard key={p.id} planet={p} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
