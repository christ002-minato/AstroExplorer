import { useState, useEffect, useCallback, useMemo } from "react";
import { getStars } from "@/api/gaia";
import { filterStars } from "@/utils/filters";
import { mergeNotableMatches } from "@/api/notableObjects";
import { DEFAULT_FILTERS } from "@/hooks/useFilters";
import type { Star, FilterState } from "@/types/astronomy";

const NO_FILTERS: Partial<FilterState> = {};

export function useStars(query = "", filters: Partial<FilterState> = NO_FILTERS) {
  const [allStars, setAllStars] = useState<Star[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getStars();
      setAllStars(data);
    } catch {
      setError("Unable to load star data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const data = useMemo(() => {
    const browsing = query.trim() === "" && JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS);
    if (browsing) return allStars;
    return mergeNotableMatches(filterStars(allStars, filters, query), query, "star");
  }, [allStars, filters, query]);

  return { data, loading, error, reload: load, total: allStars.length };
}
