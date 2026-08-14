/**
 * scripts/converters/nasa.ts
 * ---------------------------------------------------------------------------
 * Converts the NASA Exoplanet Archive CSV export into a clean JSON payload
 * for AstroExplorer. This script uses only Node.js builtins so it can run
 * outside the Vite/React app.
 *
 * USAGE
 *   1. Place the CSV in data/raw/nasa/PS_2026.08.12_08.48.53.csv
 *   2. Run with:
 *        npx tsx scripts/converters/nasa.ts
 *   3. Read the output from data/processed/exoplanets.json
 *
 * The CSV may include comment lines starting with '#'. The script ignores those
 * and parses the first non-comment line as the header. Empty fields become null.
 *
 * The output object preserves uncertainties where available and uses pl_name as
 * the stable base identifier.
 * --------------------------------------------------------------------------- */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(THIS_DIR, "../..");
const RAW_NASA_FILE = join(PROJECT_ROOT, "data", "raw", "nasa", "PS_2026.08.12_08.48.53.csv");
const PROCESSED_DIR = join(PROJECT_ROOT, "data", "processed");
const OUTPUT_FILE = join(PROCESSED_DIR, "exoplanets.json");

interface ProcessedPlanet {
  id: string;
  name: string;
  type: "exoplanet";
  hostStar: string | null;
  radius: number | null;
  radiusErr1: number | null;
  radiusErr2: number | null;
  radiusLim: number | null;
  mass: number | null;
  massErr1: number | null;
  massErr2: number | null;
  massLim: number | null;
  orbitalPeriod: number | null;
  orbitalPeriodErr1: number | null;
  orbitalPeriodErr2: number | null;
  orbitalPeriodLim: number | null;
  semiMajorAxis: number | null;
  semiMajorAxisErr1: number | null;
  semiMajorAxisErr2: number | null;
  semiMajorAxisLim: number | null;
  discoveryYear: number | null;
  discoveryMethod: string | null;
  discoveryFacility: string | null;
  defaultFlag: number | null;
  starTemperature: number | null;
  starTemperatureErr1: number | null;
  starTemperatureErr2: number | null;
  starTemperatureLim: number | null;
  starRadius: number | null;
  starRadiusErr1: number | null;
  starRadiusErr2: number | null;
  starRadiusLim: number | null;
  starMass: number | null;
  starMassErr1: number | null;
  starMassErr2: number | null;
  starMassLim: number | null;
  ra: number | null;
  dec: number | null;
}

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current);
  return values;
}

function parseNumber(value: string | undefined): number | null {
  if (value === undefined) return null;
  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "nan" || trimmed.toLowerCase() === "null") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

/** NASA limit flags: 0 = best estimate (no limit), ±1 = upper/lower limit. */
function parseLimitFlag(value: string | undefined): number | null {
  const parsed = parseNumber(value);
  if (parsed === null || parsed === 0) return null;
  return parsed;
}

function safeIdFromName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "") || "exoplanet";
}

function buildPlanetRow(row: Record<string, string | null>, seenIds: Map<string, number>): ProcessedPlanet {
  const plName = row.pl_name ?? "unknown";
  const baseId = safeIdFromName(plName);
  const count = seenIds.get(baseId) ?? 0;
  seenIds.set(baseId, count + 1);
  const id = count === 0 ? `exoplanet-${baseId}` : `exoplanet-${baseId}-${count + 1}`;

  return {
    id,
    name: plName,
    type: "exoplanet",
    hostStar: row.hostname,
    radius: parseNumber(row.pl_rade ?? undefined),
    radiusErr1: parseNumber(row.pl_radeerr1 ?? undefined),
    radiusErr2: parseNumber(row.pl_radeerr2 ?? undefined),
    radiusLim: parseLimitFlag(row.pl_radelim ?? undefined),
    mass: parseNumber(row.pl_bmasse ?? undefined),
    massErr1: parseNumber(row.pl_bmasseerr1 ?? undefined),
    massErr2: parseNumber(row.pl_bmasseerr2 ?? undefined),
    massLim: parseLimitFlag(row.pl_bmasselim ?? undefined),
    orbitalPeriod: parseNumber(row.pl_orbper ?? undefined),
    orbitalPeriodErr1: parseNumber(row.pl_orbpererr1 ?? undefined),
    orbitalPeriodErr2: parseNumber(row.pl_orbpererr2 ?? undefined),
    orbitalPeriodLim: parseLimitFlag(row.pl_orbperlim ?? undefined),
    semiMajorAxis: parseNumber(row.pl_orbsmax ?? undefined),
    semiMajorAxisErr1: parseNumber(row.pl_orbsmaxerr1 ?? undefined),
    semiMajorAxisErr2: parseNumber(row.pl_orbsmaxerr2 ?? undefined),
    semiMajorAxisLim: parseLimitFlag(row.pl_orbsmaxlim ?? undefined),
    discoveryYear: parseNumber(row.disc_year ?? undefined),
    discoveryMethod: row.discoverymethod,
    discoveryFacility: row.disc_facility,
    defaultFlag: parseNumber(row.default_flag ?? undefined),
    starTemperature: parseNumber(row.st_teff ?? undefined),
    starTemperatureErr1: parseNumber(row.st_tefferr1 ?? undefined),
    starTemperatureErr2: parseNumber(row.st_tefferr2 ?? undefined),
    starTemperatureLim: parseLimitFlag(row.st_tefflim ?? undefined),
    starRadius: parseNumber(row.st_rad ?? undefined),
    starRadiusErr1: parseNumber(row.st_raderr1 ?? undefined),
    starRadiusErr2: parseNumber(row.st_raderr2 ?? undefined),
    starRadiusLim: parseLimitFlag(row.st_radlim ?? undefined),
    starMass: parseNumber(row.st_mass ?? undefined),
    starMassErr1: parseNumber(row.st_masserr1 ?? undefined),
    starMassErr2: parseNumber(row.st_masserr2 ?? undefined),
    starMassLim: parseLimitFlag(row.st_masslim ?? undefined),
    ra: parseNumber(row.ra ?? undefined),
    dec: parseNumber(row.dec ?? undefined),
  };
}

function readCsvFile(filePath: string): { header: string[]; rows: Record<string, string | null>[] } {
  const raw = readFileSync(filePath, "utf-8");
  const lines = raw.split(/\r?\n/);
  const nonCommentLines = lines.filter((line) => !line.trim().startsWith("#") && line.trim() !== "");

  if (nonCommentLines.length === 0) {
    throw new Error("CSV contains no header or data lines.");
  }

  const header = parseCsvLine(nonCommentLines[0]);
  if (header.length !== 36) {
    throw new Error(`Expected 36 CSV columns, but header has ${header.length}.`);
  }

  const rows: Record<string, string | null>[] = [];
  for (let i = 1; i < nonCommentLines.length; i += 1) {
    const line = nonCommentLines[i];
    const cells = parseCsvLine(line);
    if (cells.length === 0 || cells.every((cell) => cell.trim() === "")) continue;
    if (cells.length !== header.length) {
      throw new Error(`CSV row ${i + 1} has ${cells.length} columns but header has ${header.length}.`);
    }
    const row: Record<string, string | null> = {};
    header.forEach((col, index) => {
      const rawValue = cells[index];
      row[col] = rawValue.trim() === "" ? null : rawValue;
    });
    rows.push(row);
  }

  return { header, rows };
}

function main(): void {
  if (!existsSync(RAW_NASA_FILE)) {
    console.log(`Input CSV not found at ${RAW_NASA_FILE}.`);
    return;
  }

  const { rows } = readCsvFile(RAW_NASA_FILE);
  const seenIds = new Map<string, number>();
  const planets = rows.map((row) => buildPlanetRow(row, seenIds));

  if (!existsSync(PROCESSED_DIR)) mkdirSync(PROCESSED_DIR, { recursive: true });
  writeFileSync(OUTPUT_FILE, JSON.stringify(planets, null, 2), "utf-8");

  console.log("NASA exoplanets conversion complete.");
  console.log(`Rows parsed: ${rows.length}`);
  console.log(`Planets written: ${planets.length}`);
  console.log(`Output file: ${OUTPUT_FILE}`);
}

main();
