/**
 * NASA Exoplanet Archive API service
 *
 * Current source: pre-processed NASA Exoplanet Archive "PS" composite table
 * (data/processed/exoplanets.json — 6,336 confirmed planets).
 * Live TAP endpoint for a future upgrade:
 *   https://exoplanetarchive.ipac.caltech.edu/TAP/sync
 *
 * Example live query:
 *   SELECT pl_name, hostname, pl_rade, pl_bmasse, pl_orbper, disc_year
 *   FROM ps
 *   WHERE default_flag = 1
 *   ORDER BY disc_year DESC
 */

import planetsData from "../../data/processed/exoplanets.json";
import type { Exoplanet } from "@/types/astronomy";

const nasaPlanets: Exoplanet[] = planetsData as Exoplanet[];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getPlanets(): Promise<Exoplanet[]> {
  await delay(400);
  return nasaPlanets;
}

export async function searchPlanets(query: string): Promise<Exoplanet[]> {
  await delay(300);
  const q = query.toLowerCase().trim();
  if (!q) return nasaPlanets;
  return nasaPlanets.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.hostStar?.toLowerCase().includes(q) ||
      p.discoveryMethod?.toLowerCase().includes(q)
  );
}

export async function getPlanetById(id: string): Promise<Exoplanet | null> {
  await delay(200);
  return nasaPlanets.find((p) => p.id === id) ?? null;
}

export async function getPlanetsByDiscoveryYear(year: number): Promise<Exoplanet[]> {
  await delay(300);
  return nasaPlanets.filter((p) => p.discoveryYear === year);
}
