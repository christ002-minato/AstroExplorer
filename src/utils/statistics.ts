import type { Star, Exoplanet, Galaxy, Statistics } from "@/types/astronomy";
import { spectralTypeFromTemperature } from "@/utils/astronomy";

/** Spectral class letter, from the type when present, else from effective temperature. */
function spectralLetter(star: Star): string | undefined {
  if (star.spectralType) return star.spectralType[0].toUpperCase();
  return spectralTypeFromTemperature(star.temperature);
}

export function computeStatistics(
  stars: Star[],
  exoplanets: Exoplanet[],
  galaxies: Galaxy[]
): Statistics {
  const spectralDistribution: Record<string, number> = {};
  stars.forEach((s) => {
    const letter = spectralLetter(s);
    if (letter) {
      spectralDistribution[letter] = (spectralDistribution[letter] ?? 0) + 1;
    }
  });

  const discoveryByYear: Record<number, number> = {};
  exoplanets.forEach((p) => {
    if (p.discoveryYear) {
      discoveryByYear[p.discoveryYear] = (discoveryByYear[p.discoveryYear] ?? 0) + 1;
    }
  });

  const morphologyDistribution: Record<string, number> = {};
  galaxies.forEach((g) => {
    if (g.morphologyCategory) {
      morphologyDistribution[g.morphologyCategory] =
        (morphologyDistribution[g.morphologyCategory] ?? 0) + 1;
    }
  });

  const starsWithMag = stars.filter((s) => s.magnitude != null);
  const avgStarMagnitude = starsWithMag.reduce((a, s) => a + s.magnitude!, 0) / (starsWithMag.length || 1);
  const starsWithDistance = stars.filter((s) => s.distance != null);
  const avgDistance = starsWithDistance.reduce((a, s) => a + s.distance!, 0) / (starsWithDistance.length || 1);

  const mags = starsWithMag.map((s) => s.magnitude!);
  const minMag = mags.reduce((a, b) => Math.min(a, b), Infinity);
  const maxMag = mags.reduce((a, b) => Math.max(a, b), -Infinity);
  const bucketSize = (maxMag - minMag) / 6 || 1;
  const magnitudeHistogram = Array.from({ length: 6 }, (_, i) => {
    const lo = minMag + i * bucketSize;
    const hi = lo + bucketSize;
    return {
      range: `${lo.toFixed(1)}–${hi.toFixed(1)}`,
      count: starsWithMag.filter((s) => s.magnitude! >= lo && s.magnitude! < hi).length,
    };
  });

  return {
    totalStars: stars.length,
    totalExoplanets: exoplanets.length,
    totalGalaxies: galaxies.length,
    avgStarMagnitude,
    avgDistance,
    spectralDistribution,
    discoveryByYear,
    morphologyDistribution,
    magnitudeHistogram,
  };
}
