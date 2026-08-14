import { useState, useCallback, useEffect } from "react";
import { searchStars } from "@/api/gaia";
import { searchPlanets } from "@/api/nasa";
import { searchGalaxies } from "@/api/simbad";
import { mergeNotableMatches } from "@/api/notableObjects";
import type { SearchResult } from "@/types/astronomy";

export function useAstronomicalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult>({ stars: [], exoplanets: [], galaxies: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const [stars, exoplanets, galaxies] = await Promise.all([
        searchStars(q),
        searchPlanets(q),
        searchGalaxies(q),
      ]);
      const mergedStars = mergeNotableMatches(stars, q, "star");
      const mergedGalaxies = mergeNotableMatches(galaxies, q, "galaxy");
      setResults({
        stars: mergedStars,
        exoplanets,
        galaxies: mergedGalaxies,
        total: mergedStars.length + exoplanets.length + mergedGalaxies.length,
      });
    } catch {
      setError("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  return { query, setQuery, results, loading, error };
}
