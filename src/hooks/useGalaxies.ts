import { useState, useEffect, useCallback, useMemo } from "react";
import { getGalaxies } from "@/api/simbad";
import { filterGalaxies } from "@/utils/filters";
import { mergeNotableMatches } from "@/api/notableObjects";
import { DEFAULT_FILTERS } from "@/hooks/useFilters";
import type { Galaxy, FilterState } from "@/types/astronomy";

const NO_FILTERS: Partial<FilterState> = {};

export function useGalaxies(query = "", filters: Partial<FilterState> = NO_FILTERS) {
  const [allGalaxies, setAllGalaxies] = useState<Galaxy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getGalaxies();
      setAllGalaxies(data);
    } catch {
      setError("Unable to load galaxy data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const data = useMemo(() => {
    const browsing = query.trim() === "" && JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS);
    if (browsing) return allGalaxies;
    return mergeNotableMatches(filterGalaxies(allGalaxies, filters, query), query, "galaxy");
  }, [allGalaxies, filters, query]);

  return { data, loading, error, reload: load, total: allGalaxies.length };
}
