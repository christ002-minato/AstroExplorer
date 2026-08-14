import { useState, useEffect, useCallback, useMemo } from "react";
import { getPlanets } from "@/api/nasa";
import { filterPlanets } from "@/utils/filters";
import { DEFAULT_FILTERS } from "@/hooks/useFilters";
import type { Exoplanet, FilterState } from "@/types/astronomy";

const NO_FILTERS: Partial<FilterState> = {};

export function usePlanets(query = "", filters: Partial<FilterState> = NO_FILTERS) {
  const [allPlanets, setAllPlanets] = useState<Exoplanet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPlanets();
      setAllPlanets(data);
    } catch {
      setError("Unable to load exoplanet data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const data = useMemo(() => {
    const browsing = query.trim() === "" && JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS);
    if (browsing) return allPlanets;
    return filterPlanets(allPlanets, filters, query);
  }, [allPlanets, filters, query]);

  return { data, loading, error, reload: load, total: allPlanets.length };
}
