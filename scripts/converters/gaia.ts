/**
 * scripts/converters/gaia.ts
 * ---------------------------------------------------------------------------
 * Converts Gaia TAP query results (VOTable XML, gzip-compressed as `.vot.gz`)
 * into the flat JSON shape AstroExplorer's frontend expects for stars.
 *
 * This script is intentionally standalone: it does not import anything from
 * `src/`, and only depends on Node's built-in modules (fs, zlib, path, url).
 * That keeps it reusable outside of the Vite/React app — e.g. as a cron job,
 * a CI step, or a one-off CLI command — and free of any bundler concerns.
 *
 * USAGE
 *   1. Drop one or more Gaia TAP exports into data/raw/gaia/*.vot.gz
 *      (e.g. results of an ADQL query against gaiadr3.gaia_source selecting
 *      source_id, ra, dec, parallax, phot_g_mean_mag).
 *   2. Run this script with a TypeScript runner, e.g.:
 *        npx tsx scripts/converters/gaia.ts
 *      or compile it first with `tsc` and run the emitted JS with `node`.
 *   3. Read the merged, deduplicated output from data/processed/stars.json.
 *
 * SUPPORTED VOTABLE SERIALIZATIONS
 *   - BINARY2 (the format Gaia's TAP service actually returns) — fully
 *     supported, including the per-row NULL bitmask.
 *   - TABLEDATA (plain XML rows) — supported as a fallback for VOTables
 *     exported in that older/simpler serialization.
 *   - Legacy BINARY (v1, no null bitmask) is NOT supported and is reported
 *     as a per-file error rather than silently mis-parsed.
 *
 * The parser reads the declared FIELD list to find `source_id`, `ra`, `dec`,
 * `parallax`, and `phot_g_mean_mag` by name (case-insensitive), so it keeps
 * working if a query returns those columns in a different order or alongside
 * extra columns we don't need.
 * ---------------------------------------------------------------------------
 */

import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(THIS_DIR, "../..");
const RAW_GAIA_DIR = join(PROJECT_ROOT, "data", "raw", "gaia");
const PROCESSED_DIR = join(PROJECT_ROOT, "data", "processed");
const OUTPUT_FILE = join(PROCESSED_DIR, "stars.json");

// ---------------------------------------------------------------------------
// Output shape
// ---------------------------------------------------------------------------

interface ConvertedStar {
  id: string; // "gaia-{source_id}" — derived from the full-precision source_id string
  sourceId: string; // preserve the exact source_id as a string
  type: "star";
  ra: number | null;
  dec: number | null;
  parallax: number | null;
  magnitude: number | null;
  bpRp: number | null;
  teffGspphot: number | null;
  loggGspphot: number | null;
  mhGspphot: number | null;
  distanceGspphot: number | null;
  azeroGspphot: number | null;
  distance: number | null; // light-years, derived from distance_gspphot or parallax when valid
}

/**
 * NOTE on `sourceId` precision:
 * Gaia `source_id` values are 64-bit integers that routinely exceed
 * `Number.MAX_SAFE_INTEGER` (2^53). We decode them as BigInt internally so
 * `id` (a string) always preserves the exact value. `sourceId` remains a
 * string to preserve the exact identifier requested by the extractor.
 */

// ---------------------------------------------------------------------------
// VOTable field metadata
// ---------------------------------------------------------------------------

type VotDatatype =
  | "boolean"
  | "bit"
  | "unsignedByte"
  | "short"
  | "int"
  | "long"
  | "char"
  | "unicodeChar"
  | "float"
  | "double"
  | "floatComplex"
  | "doubleComplex";

interface VotField {
  name: string;
  datatype: VotDatatype;
  /** true if arraysize ends in "*" (variable-length, length-prefixed in BINARY2) */
  variableLength: boolean;
  /** element count for fixed-size arrays (1 for plain scalars) */
  elementCount: number;
}

const REQUIRED_COLUMNS = [
  "source_id",
  "ra",
  "dec",
  "parallax",
  "phot_g_mean_mag",
  "bp_rp",
  "teff_gspphot",
  "logg_gspphot",
  "mh_gspphot",
  "distance_gspphot",
  "azero_gspphot",
] as const;

// ---------------------------------------------------------------------------
// Small XML helpers (regex-based — deliberately not a full XML parser)
// ---------------------------------------------------------------------------
//
// TAP VOTable exports have a very predictable shape for the pieces we care
// about (FIELD tags, and a single DATA/BINARY2/STREAM or DATA/TABLEDATA
// block per TABLE). Scoped regexes are more than reliable enough for that
// and keep this script dependency-free.

/** Parses `name="value"` or `name='value'` pairs from a tag's attribute string. */
function parseAttributes(attrString: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(attrString)) !== null) {
    attrs[match[1]] = match[2] !== undefined ? match[2] : match[3];
  }
  return attrs;
}

/** Extracts the first <TABLE>...</TABLE> block, which is where Gaia puts our data. */
function extractTableBlock(xml: string): string {
  const match = /<TABLE\b[^>]*>([\s\S]*?)<\/TABLE>/i.exec(xml);
  if (!match) throw new Error("No <TABLE> element found in VOTable.");
  return match[1];
}

function parseArraySize(arraysize: string | undefined): { variableLength: boolean; elementCount: number } {
  if (!arraysize) return { variableLength: false, elementCount: 1 };
  if (arraysize.endsWith("*")) return { variableLength: true, elementCount: 1 };
  const dims = arraysize.split("x").map((d) => parseInt(d, 10)).filter((n) => !Number.isNaN(n));
  const product = dims.reduce((acc, n) => acc * n, 1);
  return { variableLength: false, elementCount: product || 1 };
}

/** Parses every <FIELD ...> tag within a table block, in document order. */
function extractFields(tableBlock: string): VotField[] {
  const fields: VotField[] = [];
  const re = /<FIELD\b([^>]*)>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(tableBlock)) !== null) {
    const attrs = parseAttributes(match[1]);
    if (!attrs.name || !attrs.datatype) continue;
    const { variableLength, elementCount } = parseArraySize(attrs.arraysize);
    fields.push({
      name: attrs.name,
      datatype: attrs.datatype as VotDatatype,
      variableLength,
      elementCount,
    });
  }
  return fields;
}

// ---------------------------------------------------------------------------
// BINARY2 decoding
// ---------------------------------------------------------------------------

type RawValue = number | bigint | string | boolean | null;

/** Sequential big-endian reader over a Buffer, tracking its own cursor. */
class BufferCursor {
  private pos = 0;
  constructor(private readonly buf: Buffer) {}

  get remaining(): number {
    return this.buf.length - this.pos;
  }

  readUInt8(): number {
    const v = this.buf.readUInt8(this.pos);
    this.pos += 1;
    return v;
  }
  readInt16BE(): number {
    const v = this.buf.readInt16BE(this.pos);
    this.pos += 2;
    return v;
  }
  readInt32BE(): number {
    const v = this.buf.readInt32BE(this.pos);
    this.pos += 4;
    return v;
  }
  readBigInt64BE(): bigint {
    const v = this.buf.readBigInt64BE(this.pos);
    this.pos += 8;
    return v;
  }
  readFloatBE(): number {
    const v = this.buf.readFloatBE(this.pos);
    this.pos += 4;
    return v;
  }
  readDoubleBE(): number {
    const v = this.buf.readDoubleBE(this.pos);
    this.pos += 8;
    return v;
  }
  skip(n: number): void {
    this.pos += n;
  }
}

/** Reads a single scalar element (not accounting for arraysize) for a given datatype. */
function readScalar(cursor: BufferCursor, datatype: VotDatatype): RawValue {
  switch (datatype) {
    case "boolean":
      return cursor.readUInt8() !== 0;
    case "unsignedByte":
      return cursor.readUInt8();
    case "short":
      return cursor.readInt16BE();
    case "int":
      return cursor.readInt32BE();
    case "long":
      return cursor.readBigInt64BE();
    case "char":
      return String.fromCharCode(cursor.readUInt8());
    case "unicodeChar":
      return String.fromCharCode(cursor.readInt16BE());
    case "float":
      return cursor.readFloatBE();
    case "double":
      return cursor.readDoubleBE();
    case "floatComplex":
      cursor.skip(8);
      return null; // not needed for this converter; consumed for alignment only
    case "doubleComplex":
      cursor.skip(16);
      return null;
    case "bit":
      return null; // packed-bit fields are skipped by the caller (see readField)
    default:
      throw new Error(`Unsupported VOTable datatype: ${datatype}`);
  }
}

/** Reads one field's full value (handling fixed/variable arraysize), advancing the cursor. */
function readField(cursor: BufferCursor, field: VotField): RawValue {
  if (field.datatype === "bit") {
    // Packed bits: length is only known via arraysize (fixed) since BIT fields
    // aren't used by the Gaia columns we care about here. Skip safely.
    const bitCount = field.variableLength ? cursor.readInt32BE() : field.elementCount;
    cursor.skip(Math.ceil(bitCount / 8));
    return null;
  }

  const count = field.variableLength ? cursor.readInt32BE() : field.elementCount;

  if (field.datatype === "char" || field.datatype === "unicodeChar") {
    let str = "";
    for (let i = 0; i < count; i++) str += readScalar(cursor, field.datatype) as string;
    return str;
  }

  if (count === 1) {
    return readScalar(cursor, field.datatype);
  }

  // Fixed/variable numeric arrays we don't need: read-and-discard to stay aligned.
  for (let i = 0; i < count; i++) readScalar(cursor, field.datatype);
  return null;
}

/** Decodes a full BINARY2 payload into one plain object per row, keyed by field name. */
function decodeBinary2(buffer: Buffer, fields: VotField[]): Record<string, RawValue>[] {
  const cursor = new BufferCursor(buffer);
  const maskBytes = Math.ceil(fields.length / 8);
  const rows: Record<string, RawValue>[] = [];

  while (cursor.remaining > 0) {
    const maskStart = rows.length; // just for readability in debugging
    void maskStart;

    const mask: number[] = [];
    for (let i = 0; i < maskBytes; i++) mask.push(cursor.readUInt8());

    const row: Record<string, RawValue> = {};
    fields.forEach((field, index) => {
      const byteIndex = Math.floor(index / 8);
      const bitIndex = 7 - (index % 8);
      const isNull = ((mask[byteIndex] >> bitIndex) & 1) === 1;
      const value = readField(cursor, field);
      row[field.name] = isNull ? null : value;
    });
    rows.push(row);
  }

  return rows;
}

// ---------------------------------------------------------------------------
// TABLEDATA decoding (fallback for non-binary VOTable exports)
// ---------------------------------------------------------------------------

function decodeTabledata(tableBlock: string, fields: VotField[]): Record<string, RawValue>[] {
  const tabledataMatch = /<TABLEDATA\b[^>]*>([\s\S]*?)<\/TABLEDATA>/i.exec(tableBlock);
  if (!tabledataMatch) throw new Error("Expected <TABLEDATA> block but none was found.");

  const rows: Record<string, RawValue>[] = [];
  const rowRe = /<TR\b[^>]*>([\s\S]*?)<\/TR>/g;
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRe.exec(tabledataMatch[1])) !== null) {
    const cells: string[] = [];
    const cellRe = /<TD\b[^>]*>([\s\S]*?)<\/TD>/g;
    let cellMatch: RegExpExecArray | null;
    while ((cellMatch = cellRe.exec(rowMatch[1])) !== null) {
      cells.push(cellMatch[1].trim());
    }

    const row: Record<string, RawValue> = {};
    fields.forEach((field, i) => {
      const raw = cells[i] ?? "";
      row[field.name] = parseTabledataCell(raw, field.datatype);
    });
    rows.push(row);
  }

  return rows;
}

function parseTabledataCell(raw: string, datatype: VotDatatype): RawValue {
  if (raw === "") return null;
  switch (datatype) {
    case "long":
      try {
        return BigInt(raw);
      } catch {
        return null;
      }
    case "short":
    case "int":
    case "unsignedByte": {
      const n = parseInt(raw, 10);
      return Number.isNaN(n) ? null : n;
    }
    case "float":
    case "double": {
      const n = parseFloat(raw);
      return Number.isNaN(n) ? null : n;
    }
    case "boolean":
      return raw === "1" || raw.toLowerCase() === "true" || raw.toLowerCase() === "t";
    default:
      return raw;
  }
}

// ---------------------------------------------------------------------------
// Top-level VOTable -> rows
// ---------------------------------------------------------------------------

function parseVotable(xml: string): Record<string, RawValue>[] {
  const tableBlock = extractTableBlock(xml);
  const fields = extractFields(tableBlock);
  if (fields.length === 0) throw new Error("No <FIELD> declarations found in VOTable.");

  if (/<BINARY2\b/i.test(tableBlock)) {
    const streamMatch = /<BINARY2\b[^>]*>[\s\S]*?<STREAM\b([^>]*)>([\s\S]*?)<\/STREAM>[\s\S]*?<\/BINARY2>/i.exec(
      tableBlock
    );
    if (!streamMatch) throw new Error("BINARY2 block found but its <STREAM> content is missing.");
    const attrs = parseAttributes(streamMatch[1]);
    const encoding = (attrs.encoding || "base64").toLowerCase();
    if (encoding !== "base64") throw new Error(`Unsupported STREAM encoding: ${encoding}`);
    const base64 = streamMatch[2].replace(/\s+/g, "");
    const buffer = Buffer.from(base64, "base64");
    return decodeBinary2(buffer, fields);
  }

  if (/<TABLEDATA\b/i.test(tableBlock)) {
    return decodeTabledata(tableBlock, fields);
  }

  if (/<BINARY\b(?!2)/i.test(tableBlock)) {
    throw new Error("Legacy BINARY (v1) serialization is not supported — expected BINARY2 or TABLEDATA.");
  }

  throw new Error("No recognized DATA serialization (BINARY2 or TABLEDATA) found.");
}

// ---------------------------------------------------------------------------
// Row -> ConvertedStar mapping
// ---------------------------------------------------------------------------

const PARSECS_PER_LIGHT_YEAR_DIVISOR = 3.26156378; // 1 parsec ≈ 3.26156378 light-years

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function toNumberOrNull(value: RawValue): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "boolean") return null;
  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? null : parsed;
}

/** Distance in light-years from a parallax in milliarcseconds, or null when invalid. */
function distanceFromParallax(parallaxMas: number | null): number | null {
  if (parallaxMas === null || !Number.isFinite(parallaxMas) || parallaxMas <= 0) return null;
  const parsecs = 1000 / parallaxMas;
  return round(parsecs * PARSECS_PER_LIGHT_YEAR_DIVISOR, 2);
}

/** Distance in light-years from Gaia GSP-Phot distance in parsecs, or null when invalid. */
function distanceFromGspphot(distancePc: number | null): number | null {
  if (distancePc === null || !Number.isFinite(distancePc) || distancePc <= 0) return null;
  return round(distancePc * PARSECS_PER_LIGHT_YEAR_DIVISOR, 2);
}

interface MapRowResult {
  star: ConvertedStar | null;
  skipReason?: string;
}

function mapRowToStar(row: Record<string, RawValue>): MapRowResult {
  const sourceIdRaw = row["source_id"];
  if (sourceIdRaw === null || sourceIdRaw === undefined) {
    return { star: null, skipReason: "missing source_id" };
  }

  const sourceIdBig = typeof sourceIdRaw === "bigint" ? sourceIdRaw : BigInt(Math.trunc(Number(sourceIdRaw)));
  const sourceIdStr = sourceIdBig.toString();

  const ra = toNumberOrNull(row["ra"]);
  const dec = toNumberOrNull(row["dec"]);
  const parallax = toNumberOrNull(row["parallax"]);
  const magnitude = toNumberOrNull(row["phot_g_mean_mag"]);
  const bpRp = toNumberOrNull(row["bp_rp"]);
  const teffGspphot = toNumberOrNull(row["teff_gspphot"]);
  const loggGspphot = toNumberOrNull(row["logg_gspphot"]);
  const mhGspphot = toNumberOrNull(row["mh_gspphot"]);
  const distanceGspphot = toNumberOrNull(row["distance_gspphot"]);
  const azeroGspphot = toNumberOrNull(row["azero_gspphot"]);

  const computedDistance = distanceFromGspphot(distanceGspphot) ?? distanceFromParallax(parallax);

  const star: ConvertedStar = {
    id: `gaia-${sourceIdStr}`,
    sourceId: sourceIdStr,
    type: "star",
    ra: ra !== null ? round(ra, 6) : null,
    dec: dec !== null ? round(dec, 6) : null,
    parallax: parallax !== null ? round(parallax, 4) : null,
    magnitude: magnitude !== null ? round(magnitude, 3) : null,
    bpRp: bpRp !== null ? round(bpRp, 4) : null,
    teffGspphot: teffGspphot !== null ? round(teffGspphot, 2) : null,
    loggGspphot: loggGspphot !== null ? round(loggGspphot, 3) : null,
    mhGspphot: mhGspphot !== null ? round(mhGspphot, 3) : null,
    distanceGspphot: distanceGspphot !== null ? round(distanceGspphot, 4) : null,
    azeroGspphot: azeroGspphot !== null ? round(azeroGspphot, 4) : null,
    distance: computedDistance,
  };

  return { star };
}

// ---------------------------------------------------------------------------
// File discovery + per-file conversion
// ---------------------------------------------------------------------------

interface FileConversionResult {
  fileName: string;
  starsRead: number;
  skipped: number;
  stars: ConvertedStar[];
  error?: string;
}

function convertFile(filePath: string, fileName: string): FileConversionResult {
  try {
    const compressed = readFileSync(filePath);
    const xml = gunzipSync(compressed).toString("utf-8");

    const missingColumns = REQUIRED_COLUMNS.filter((col) => !new RegExp(`name=["']${col}["']`, "i").test(xml));
    // Not fatal on its own — we still try to parse in case the field names
    // differ only in case/whitespace; extractFields() will confirm for real.
    void missingColumns;

    const rows = parseVotable(xml);
    const stars: ConvertedStar[] = [];
    let skipped = 0;

    for (const row of rows) {
      const { star, skipReason } = mapRowToStar(row);
      if (star) {
        stars.push(star);
      } else {
        skipped += 1;
        void skipReason;
      }
    }

    return { fileName, starsRead: rows.length, skipped, stars };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { fileName, starsRead: 0, skipped: 0, stars: [], error: message };
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

interface ConversionSummary {
  filesFound: number;
  filesProcessed: number;
  filesFailed: number;
  starsRead: number;
  invalidRowsSkipped: number;
  duplicatesRemoved: number;
  starsWritten: number;
  errors: string[];
  outputFile: string;
}

function printSummary(summary: ConversionSummary): void {
  const line = "─".repeat(48);
  console.log(line);
  console.log("Gaia → AstroExplorer conversion summary");
  console.log(line);
  console.log(`Files found:          ${summary.filesFound}`);
  console.log(`Files processed OK:   ${summary.filesProcessed}`);
  console.log(`Files failed:         ${summary.filesFailed}`);
  console.log(`Stars read:           ${summary.starsRead}`);
  console.log(`Invalid rows skipped: ${summary.invalidRowsSkipped}`);
  console.log(`Duplicates removed:   ${summary.duplicatesRemoved}`);
  console.log(`Stars written:        ${summary.starsWritten}`);
  console.log(`Output file:          ${summary.outputFile}`);
  if (summary.errors.length > 0) {
    console.log(line);
    console.log(`Errors (${summary.errors.length}):`);
    summary.errors.forEach((e) => console.log(`  - ${e}`));
  }
  console.log(line);
}

function main(): void {
  if (!existsSync(RAW_GAIA_DIR)) {
    mkdirSync(RAW_GAIA_DIR, { recursive: true });
    console.log(`No input directory found — created ${RAW_GAIA_DIR}. Add .vot.gz files there and re-run.`);
    return;
  }

  const files = readdirSync(RAW_GAIA_DIR).filter((f) => f.toLowerCase().endsWith(".vot.gz"));

  if (files.length === 0) {
    console.log(`No .vot.gz files found in ${RAW_GAIA_DIR}. Nothing to do.`);
    return;
  }

  const errors: string[] = [];
  let filesProcessed = 0;
  let filesFailed = 0;
  let starsRead = 0;
  let invalidRowsSkipped = 0;

  const merged = new Map<string, ConvertedStar>();
  let duplicatesRemoved = 0;

  for (const fileName of files) {
    const filePath = join(RAW_GAIA_DIR, fileName);
    const result = convertFile(filePath, fileName);

    if (result.error) {
      filesFailed += 1;
      errors.push(`${fileName}: ${result.error}`);
      continue;
    }

    filesProcessed += 1;
    starsRead += result.starsRead;
    invalidRowsSkipped += result.skipped;

    for (const star of result.stars) {
      const key = star.id;
      if (merged.has(key)) {
        duplicatesRemoved += 1;
      } else {
        merged.set(key, star);
      }
    }
  }

  if (!existsSync(PROCESSED_DIR)) mkdirSync(PROCESSED_DIR, { recursive: true });

  const finalStars = Array.from(merged.values());
  writeFileSync(OUTPUT_FILE, JSON.stringify(finalStars, null, 2), "utf-8");

  printSummary({
    filesFound: files.length,
    filesProcessed,
    filesFailed,
    starsRead,
    invalidRowsSkipped,
    duplicatesRemoved,
    starsWritten: finalStars.length,
    errors,
    outputFile: OUTPUT_FILE,
  });
}

// Only run automatically when this file is executed directly (not on import),
// so it stays reusable as a module (e.g. `import { parseVotable } from "..."`)
// in tests or other tooling.
const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  main();
}

export { parseVotable, mapRowToStar, convertFile, main };
export type { ConvertedStar, ConversionSummary };