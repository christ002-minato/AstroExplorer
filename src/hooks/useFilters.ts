import { useState } from "react";
import type { FilterState, ObjectType } from "@/types/astronomy";

const DEFAULT_FILTERS: FilterState = {
  types: ["star", "exoplanet", "galaxy"],
  // Apparent magnitude, per source: Gaia bright stars top out near mag 10 while
  // the faintest SIMBAD objects (mostly AGNs) reach ≈25, so the default bound
  // must not hide catalog entries.
  magnitudeRange: [-2, 26],
  // Light-years; the upper bound covers galaxies out to z ≈ 4 (quasars in SIMBAD).
  distanceRange: [0, 1e14],
  spectralTypes: [],
  constellations: [],
  discoveryYearRange: [1990, 2026],
  morphologies: [],
};

export { DEFAULT_FILTERS };

export function useFilters() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  function toggleType(type: ObjectType) {
    setFilters((f) => ({
      ...f,
      types: f.types.includes(type) ? f.types.filter((t) => t !== type) : [...f.types, type],
    }));
  }

  function setMagnitudeRange(range: [number, number]) {
    setFilters((f) => ({ ...f, magnitudeRange: range }));
  }

  function setDistanceRange(range: [number, number]) {
    setFilters((f) => ({ ...f, distanceRange: range }));
  }

  function toggleSpectralType(type: string) {
    setFilters((f) => ({
      ...f,
      spectralTypes: f.spectralTypes.includes(type)
        ? f.spectralTypes.filter((t) => t !== type)
        : [...f.spectralTypes, type],
    }));
  }

  function setDiscoveryYearRange(range: [number, number]) {
    setFilters((f) => ({ ...f, discoveryYearRange: range }));
  }

  function toggleMorphology(m: string) {
    setFilters((f) => ({
      ...f,
      morphologies: f.morphologies.includes(m)
        ? f.morphologies.filter((x) => x !== m)
        : [...f.morphologies, m],
    }));
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return { filters, toggleType, setMagnitudeRange, setDistanceRange, toggleSpectralType, setDiscoveryYearRange, toggleMorphology, resetFilters };
}
