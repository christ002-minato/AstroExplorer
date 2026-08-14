import notableObjectsData from "../data/notableObjects.json";
import type { Star, Galaxy } from "@/types/astronomy";

/**
 * Notable objects service
 *
 * Local curated list of remarkable astronomical objects (src/data/notableObjects.json).
 * These entries are combined with the scientific catalogs (Gaia / NASA / SIMBAD)
 * at search time — they never replace them. Each entry carries its own
 * coordinates (RA/Dec, J2000) so a dedicated fact sheet can be opened.
 */

export interface NotableObjectEntry {
  id: string;
  name: string;
  aliases: string[];
  type: "star" | "galaxy";
  description: string;
  catalogIds: Record<string, string>;
  ra: number;
  dec: number;
}

export type NotableObject = Star | Galaxy;

const entries = notableObjectsData as NotableObjectEntry[];

const DIACRITICS = /[\u0300-\u036f]/g;

/** Lowercase and strip diacritics so "α Boo", "M31", "Andromède" match predictably. */
function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(DIACRITICS, "");
}

function matchesEntry(entry: NotableObjectEntry, q: string): boolean {
  const needle = normalize(q);
  if (!needle) return false;
  return [
    entry.name,
    ...entry.aliases,
    ...Object.values(entry.catalogIds),
  ].some((value) => normalize(value).includes(needle));
}

function toStar(entry: NotableObjectEntry): Star {
  return {
    id: entry.id,
    name: entry.name,
    type: "star",
    ra: entry.ra,
    dec: entry.dec,
    description: entry.description,
    aliases: entry.aliases,
    catalogIds: entry.catalogIds,
  };
}

function toGalaxy(entry: NotableObjectEntry): Galaxy {
  return {
    id: entry.id,
    name: entry.name,
    type: "galaxy",
    ra: entry.ra,
    dec: entry.dec,
    description: entry.description,
    aliases: entry.aliases,
    catalogIds: entry.catalogIds,
  };
}

function toNotableObject(entry: NotableObjectEntry): NotableObject {
  return entry.type === "star" ? toStar(entry) : toGalaxy(entry);
}

/** All notable entries matching the query by name, alias or catalog identifier (case-insensitive). */
export function searchNotableObjects(query: string): NotableObject[] {
  const q = query.trim();
  if (!q) return [];
  return entries.filter((e) => matchesEntry(e, q)).map(toNotableObject);
}

export function getNotableObjectById(id: string): NotableObject | null {
  const entry = entries.find((e) => e.id === id);
  return entry ? toNotableObject(entry) : null;
}

/**
 * Appends the notable objects matching `query` to a catalog search result,
 * without duplicating entries that the scientific catalogs already returned
 * (matched by id or by name).
 */
export function mergeNotableMatches<T extends Star | Galaxy>(
  results: T[],
  query: string,
  type: "star" | "galaxy"
): T[] {
  const notable = searchNotableObjects(query);
  if (notable.length === 0) return results;

  const existingIds = new Set(results.map((r) => r.id));
  const existingNames = new Set(
    results.map((r) => r.name?.toLowerCase()).filter((n): n is string => Boolean(n))
  );

  const additions = notable.filter(
    (n): n is T =>
      n.type === type && !existingIds.has(n.id) && !existingNames.has((n.name ?? "").toLowerCase())
  );

  return additions.length ? [...results, ...additions] : results;
}
