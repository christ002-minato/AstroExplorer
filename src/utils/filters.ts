import type { Star, Exoplanet, Galaxy, FilterState } from "@/types/astronomy";
import { spectralTypeFromTemperature } from "@/utils/astronomy";

export function filterStars(stars: Star[], filters: Partial<FilterState>, query: string): Star[] {
  const q = query.toLowerCase();
  return stars.filter((s) => {
    if (
      q &&
      !(s.name ?? "").toLowerCase().includes(q) &&
      !(s.constellation ?? "").toLowerCase().includes(q) &&
      !s.id.toLowerCase().includes(q)
    )
      return false;
    if (filters.magnitudeRange) {
      const [min, max] = filters.magnitudeRange;
      if (s.magnitude != null && (s.magnitude < min || s.magnitude > max)) return false;
    }
    if (filters.distanceRange && s.distance != null) {
      const [min, max] = filters.distanceRange;
      if (s.distance < min || s.distance > max) return false;
    }
    if (filters.spectralTypes?.length) {
      const letter = s.spectralType?.[0] ?? spectralTypeFromTemperature(s.temperature);
      if (!letter || !filters.spectralTypes.includes(letter)) return false;
    }
    if (filters.constellations?.length && s.constellation) {
      if (!filters.constellations.includes(s.constellation)) return false;
    }
    return true;
  });
}

export function filterPlanets(planets: Exoplanet[], filters: Partial<FilterState>, query: string): Exoplanet[] {
  const q = query.toLowerCase();
  return planets.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q) && !p.hostStar?.toLowerCase().includes(q)) return false;
    if (filters.distanceRange && p.distance != null) {
      const [min, max] = filters.distanceRange;
      if (p.distance < min || p.distance > max) return false;
    }
    if (filters.discoveryYearRange && p.discoveryYear != null) {
      const [min, max] = filters.discoveryYearRange;
      if (p.discoveryYear < min || p.discoveryYear > max) return false;
    }
    return true;
  });
}

export function filterGalaxies(galaxies: Galaxy[], filters: Partial<FilterState>, query: string): Galaxy[] {
  const q = query.toLowerCase();
  return galaxies.filter((g) => {
    if (
      q &&
      !g.name.toLowerCase().includes(q) &&
      !(g.morphology ?? "").toLowerCase().includes(q) &&
      !(g.morphologyCategory ?? "").toLowerCase().includes(q) &&
      !(g.otype ?? "").toLowerCase().includes(q) &&
      !(g.family ?? "").toLowerCase().includes(q)
    )
      return false;
    if (filters.magnitudeRange && g.magnitude != null) {
      const [min, max] = filters.magnitudeRange;
      if (g.magnitude < min || g.magnitude > max) return false;
    }
    if (filters.morphologies?.length && g.morphologyCategory) {
      if (!filters.morphologies.includes(g.morphologyCategory)) return false;
    }
    return true;
  });
}
