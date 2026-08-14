/**
 * Gaia API service
 *
 * Current source: pre-processed ESA Gaia DR3 catalog
 * (data/processed/stars.json — 100,000 bright stars with GSP-Phot
 * astrophysical parameters).
 * Live TAP endpoint for a future upgrade:
 *   https://gea.esac.esa.int/tap-server/tap
 * Protocol: ADQL over TAP (Table Access Protocol)
 *
 * Example live query:
 *   SELECT source_id, ra, dec, phot_g_mean_mag, parallax, teff_gspphot
 *   FROM gaiadr3.gaia_source
 *   WHERE parallax > 0 AND phot_g_mean_mag < 10
 *   LIMIT 1000
 */

import starsData from "../../data/processed/stars.json";
import type { Star } from "@/types/astronomy";

const gaiaStars: Star[] = starsData as Star[];

// Simulate network latency for realistic loading states
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getStars(): Promise<Star[]> {
  await delay(400);
  return gaiaStars;
}

export async function searchStars(query: string): Promise<Star[]> {
  await delay(300);
  const q = query.toLowerCase().trim();
  if (!q) return gaiaStars;
  return gaiaStars.filter(
    (s) =>
      s.id.toLowerCase().includes(q) ||
      (s.sourceId ?? "").toLowerCase().includes(q) ||
      (s.name ?? "").toLowerCase().includes(q)
  );
}

export async function getStarById(id: string): Promise<Star | null> {
  await delay(200);
  return gaiaStars.find((s) => s.id === id || s.sourceId === id) ?? null;
}

export async function getStarsByConstellation(constellation: string): Promise<Star[]> {
  await delay(300);
  return gaiaStars.filter((s) => s.constellation === constellation);
}
