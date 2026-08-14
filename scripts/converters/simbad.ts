/**
 * scripts/converters/simbad.ts
 * ---------------------------------------------------------------------------
 * Converts a SIMBAD TAP/CSV export into a normalized JSON payload for
 * AstroExplorer. This script uses only Node.js builtins so it can run
 * outside the Vite/React app.
 *
 * USAGE
 *   1. Place the CSV in data/raw/simbad/result.csv
 *   2. Run with:
 *        npx tsx scripts/converters/simbad.ts
 *   3. Read the output from data/processed/simbad.json
 *
 * Empty CSV fields become null. Rows without a usable main_id or coordinates
 * are skipped. Duplicate main_id values are deduplicated by stable id.
 * ---------------------------------------------------------------------------
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(THIS_DIR, "../..");
const RAW_SIMBAD_FILE = join(PROJECT_ROOT, "data", "raw", "simbad", "result.csv");
const PROCESSED_DIR = join(PROJECT_ROOT, "data", "processed");
const OUTPUT_FILE = join(PROCESSED_DIR, "simbad.json");

const EXPECTED_COLUMNS = [
  "main_id",
  "ra",
  "dec",
  "otype",
  "plx_value",
  "rvz_redshift",
  "sp_type",
  "morph_type",
  "galdim_majaxis",
  "galdim_minaxis",
  "galdim_angle",
  "B",
  "V",
  "R",
] as const;

interface ConvertedSimbadObject {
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

interface MapRowResult {
  object: ConvertedSimbadObject | null;
  skipReason?: string;
}

interface ConversionSummary {
  rowsRead: number;
  invalidRowsSkipped: number;
  duplicatesRemoved: number;
  objectsWritten: number;
  errors: string[];
  outputFile: string;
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

function parseNumber(value: string | undefined | null): number | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "nan" || trimmed.toLowerCase() === "null") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseString(value: string | undefined | null): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function safeIdFromName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-_]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "") || "object"
  );
}

function buildObjectId(name: string, seenIds: Map<string, number>): string {
  const baseId = safeIdFromName(name);
  const count = seenIds.get(baseId) ?? 0;
  seenIds.set(baseId, count + 1);
  return count === 0 ? `simbad-${baseId}` : `simbad-${baseId}-${count + 1}`;
}

function mapRowToObject(
  row: Record<string, string | null>,
  seenIds: Map<string, number>
): MapRowResult {
  const name = parseString(row.main_id);
  if (!name) {
    return { object: null, skipReason: "missing main_id" };
  }

  const ra = parseNumber(row.ra);
  const dec = parseNumber(row.dec);
  if (ra === null || dec === null) {
    return { object: null, skipReason: "missing or invalid coordinates" };
  }

  const parallax = parseNumber(row.plx_value);
  const redshift = parseNumber(row.rvz_redshift);
  const majorAxis = parseNumber(row.galdim_majaxis);
  const minorAxis = parseNumber(row.galdim_minaxis);
  const positionAngle = parseNumber(row.galdim_angle);
  const magnitudeB = parseNumber(row.B);
  const magnitudeV = parseNumber(row.V);
  const magnitudeR = parseNumber(row.R);

  const object: ConvertedSimbadObject = {
    id: buildObjectId(name, seenIds),
    name,
    type: "simbad",
    otype: parseString(row.otype),
    ra: round(ra, 6),
    dec: round(dec, 6),
    parallax: parallax !== null ? round(parallax, 4) : null,
    redshift: redshift !== null ? round(redshift, 6) : null,
    spectralType: parseString(row.sp_type),
    morphology: parseString(row.morph_type),
    majorAxis: majorAxis !== null ? round(majorAxis, 3) : null,
    minorAxis: minorAxis !== null ? round(minorAxis, 3) : null,
    positionAngle: positionAngle !== null ? round(positionAngle, 1) : null,
    magnitudeB: magnitudeB !== null ? round(magnitudeB, 3) : null,
    magnitudeV: magnitudeV !== null ? round(magnitudeV, 3) : null,
    magnitudeR: magnitudeR !== null ? round(magnitudeR, 3) : null,
  };

  return { object };
}

function readCsvFile(filePath: string): { header: string[]; rows: Record<string, string | null>[] } {
  const raw = readFileSync(filePath, "utf-8");
  const lines = raw.split(/\r?\n/);
  const nonCommentLines = lines.filter((line) => !line.trim().startsWith("#") && line.trim() !== "");

  if (nonCommentLines.length === 0) {
    throw new Error("CSV contains no header or data lines.");
  }

  const header = parseCsvLine(nonCommentLines[0]);
  if (header.length !== EXPECTED_COLUMNS.length) {
    throw new Error(
      `Expected ${EXPECTED_COLUMNS.length} CSV columns, but header has ${header.length}.`
    );
  }

  const missingColumns = EXPECTED_COLUMNS.filter((column) => !header.includes(column));
  if (missingColumns.length > 0) {
    throw new Error(`CSV header is missing expected columns: ${missingColumns.join(", ")}.`);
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

function printSummary(summary: ConversionSummary): void {
  const line = "─".repeat(48);
  console.log(line);
  console.log("SIMBAD → AstroExplorer conversion summary");
  console.log(line);
  console.log(`Rows read:            ${summary.rowsRead}`);
  console.log(`Invalid rows skipped: ${summary.invalidRowsSkipped}`);
  console.log(`Duplicates removed:   ${summary.duplicatesRemoved}`);
  console.log(`Objects written:      ${summary.objectsWritten}`);
  console.log(`Output file:          ${summary.outputFile}`);
  if (summary.errors.length > 0) {
    console.log(line);
    console.log(`Errors (${summary.errors.length}):`);
    summary.errors.forEach((error) => console.log(`  - ${error}`));
  }
  console.log(line);
}

function main(): void {
  if (!existsSync(RAW_SIMBAD_FILE)) {
    console.log(`Input CSV not found at ${RAW_SIMBAD_FILE}.`);
    return;
  }

  const errors: string[] = [];
  let rowsRead = 0;
  let invalidRowsSkipped = 0;
  let duplicatesRemoved = 0;

  try {
    const { rows } = readCsvFile(RAW_SIMBAD_FILE);
    rowsRead = rows.length;

    const seenIds = new Map<string, number>();
    const merged = new Map<string, ConvertedSimbadObject>();

    for (const row of rows) {
      const { object, skipReason } = mapRowToObject(row, seenIds);
      if (!object) {
        invalidRowsSkipped += 1;
        if (skipReason) void skipReason;
        continue;
      }

      const dedupeKey = object.name;
      if (merged.has(dedupeKey)) {
        duplicatesRemoved += 1;
        continue;
      }

      merged.set(dedupeKey, object);
    }

    if (!existsSync(PROCESSED_DIR)) mkdirSync(PROCESSED_DIR, { recursive: true });

    const finalObjects = Array.from(merged.values());
    writeFileSync(OUTPUT_FILE, JSON.stringify(finalObjects, null, 2), "utf-8");

    printSummary({
      rowsRead,
      invalidRowsSkipped,
      duplicatesRemoved,
      objectsWritten: finalObjects.length,
      errors,
      outputFile: OUTPUT_FILE,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    errors.push(message);
    printSummary({
      rowsRead,
      invalidRowsSkipped,
      duplicatesRemoved,
      objectsWritten: 0,
      errors,
      outputFile: OUTPUT_FILE,
    });
    process.exitCode = 1;
  }
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  main();
}

export { parseCsvLine, mapRowToObject, readCsvFile, main };
export type { ConvertedSimbadObject, ConversionSummary };
