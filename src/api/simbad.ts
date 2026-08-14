/**
 * SIMBAD Astronomical Database service
 *
 * Current source: pre-processed SIMBAD TAP export (data/processed/simbad.json —
 * 10,000 objects). Every entry keeps its `otype` and is classified into a coarse
 * `family` so the frontend can tell galaxies, AGNs, quasars, nebulae and clusters
 * apart without changing the object model.
 * Live TAP endpoint for a future upgrade:
 *   https://simbad.u-strasbg.fr/simbad/sim-tap/sync
 *
 * Example live query:
 *   SELECT b.main_id, b.ra, b.dec, f.V, ot.otype_txt
 *   FROM basic AS b
 *   JOIN otypes AS ot ON b.oid = ot.oidref
 *   JOIN flux AS f ON b.oid = f.oidref
 *   WHERE ot.otype = 'G' -- galaxies
 *   ORDER BY f.V ASC
 *   LIMIT 100
 */

import simbadData from "../../data/processed/simbad.json";
import type { Galaxy } from "@/types/astronomy";

interface RawSimbadObject {
  id: string;
  name: string;
  type: "simbad";
  otype: string | null;
  ra: number | null;
  dec: number | null;
  parallax: number | null;
  redshift: number | null;
  spectralType: string | null;
  morphology: string | null;
  majorAxis: number | null;
  minorAxis: number | null;
  positionAngle: number | null;
  magnitudeB: number | null;
  magnitudeV: number | null;
  magnitudeR: number | null;
}

// Coarse object families built from the SIMBAD otypes vocabulary, kept on the
// `Galaxy` shape for model compatibility. Unknown otypes fall back to "Other".
const OTYPE_FAMILY: Record<string, string> = {
  G: "Galaxy",     // Galaxy
  GiG: "Galaxy",   // Galaxy in a Group
  GiC: "Galaxy",   // Galaxy in Cluster
  GiP: "Galaxy",   // Galaxy in Pair
  rG: "Galaxy",    // Radio Galaxy
  EmG: "Galaxy",   // Emission-line Galaxy
  LSB: "Galaxy",   // Low Surface Brightness Galaxy
  AGN: "AGN",      // Active Galaxy Nucleus
  Sy1: "AGN",      // Seyfert 1
  Sy2: "AGN",      // Seyfert 2
  SyG: "AGN",      // Seyfert Galaxy
  LIN: "AGN",      // LINER-type Active Galaxy Nucleus
  QSO: "Quasar",   // Quasar
  Bla: "Quasar",   // Blazar
  HII: "Nebula",   // HII region
  DNe: "Nebula",   // Dark Nebula
  Cld: "Nebula",   // Interstellar Cloud
  sh: "Nebula",    // Supernova Remnant Shell
  ISM: "Interstellar",
  HVC: "Interstellar", // High-velocity Cloud
  OpC: "Star Cluster", // Open Cluster
  GlC: "Star Cluster", // Globular Cluster
  "Cl*": "Star Cluster", // Cluster of Stars
  "As*": "Star Cluster", // Association of Stars
};

function familyOf(otype: string | null): string | undefined {
  if (otype == null) return undefined;
  return OTYPE_FAMILY[otype] ?? "Other";
}

const LIGHT_YEARS_PER_MPC = 3.26156378e6;
const SPEED_OF_LIGHT_KM_S = 299792.458;
const HUBBLE_CONSTANT_KM_S_MPC = 70;

/** Distance in light-years from a redshift (Hubble–Lemaître law), or null. */
function distanceFromRedshift(redshift: number | null): number | null {
  if (redshift === null || !Number.isFinite(redshift) || redshift <= 0) return null;
  const mpc = (redshift * SPEED_OF_LIGHT_KM_S) / HUBBLE_CONSTANT_KM_S_MPC;
  return mpc * LIGHT_YEARS_PER_MPC;
}

function morphologyCategory(morphology: string | null): string {
  if (!morphology) return "Other";
  const m = morphology.trim().toUpperCase();
  if (m.startsWith("E") || m.startsWith("D")) return "Elliptical";
  if (m.startsWith("I")) return "Irregular";
  if (m.startsWith("S")) return "Spiral";
  return "Other";
}

function toGalaxy(o: RawSimbadObject): Galaxy {
  const magnitude = o.magnitudeV ?? o.magnitudeB ?? o.magnitudeR;
  return {
    id: o.id,
    name: o.name,
    type: "galaxy",
    ra: o.ra ?? 0,
    dec: o.dec ?? 0,
    otype: o.otype ?? undefined,
    family: familyOf(o.otype),
    magnitude: magnitude ?? undefined,
    magnitudeB: o.magnitudeB ?? undefined,
    magnitudeV: o.magnitudeV ?? undefined,
    magnitudeR: o.magnitudeR ?? undefined,
    redshift: o.redshift ?? undefined,
    morphology: o.morphology ?? undefined,
    morphologyCategory: morphologyCategory(o.morphology),
    majorAxis: o.majorAxis ?? undefined,
    minorAxis: o.minorAxis ?? undefined,
    positionAngle: o.positionAngle ?? undefined,
    distance: distanceFromRedshift(o.redshift) ?? undefined,
  };
}

const simbadGalaxies: Galaxy[] = (simbadData as RawSimbadObject[])
  .filter((o) => o.type === "simbad" && o.otype !== null)
  .map(toGalaxy);

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getGalaxies(): Promise<Galaxy[]> {
  await delay(400);
  return simbadGalaxies;
}

export async function searchGalaxies(query: string): Promise<Galaxy[]> {
  await delay(300);
  const q = query.toLowerCase().trim();
  if (!q) return simbadGalaxies;
  return simbadGalaxies.filter(
    (g) =>
      g.name.toLowerCase().includes(q) ||
      g.otype?.toLowerCase().includes(q) ||
      g.family?.toLowerCase().includes(q) ||
      g.morphologyCategory?.toLowerCase().includes(q)
  );
}

export async function getGalaxyById(id: string): Promise<Galaxy | null> {
  await delay(200);
  return simbadGalaxies.find((g) => g.id === id) ?? null;
}

export async function getGalaxiesByMorphology(morphology: string): Promise<Galaxy[]> {
  await delay(300);
  return simbadGalaxies.filter((g) => g.morphologyCategory === morphology);
}
