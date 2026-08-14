export interface Star {
  id: string;
  sourceId?: string;
  name?: string;
  type: "star";
  ra: number;
  dec: number;
  magnitude?: number;
  distance?: number;
  parallax?: number;
  bpRp?: number;
  temperature?: number;
  surfaceGravity?: number;
  metallicity?: number;
  turndown?: number;
  spectralType?: string;
  constellation?: string;
  description?: string;
  aliases?: string[];
  catalogIds?: Record<string, string>;
}

export interface Exoplanet {
  id: string;
  name: string;
  type: "exoplanet";
  hostStar?: string;
  radius?: number;
  radiusErr1?: number;
  radiusErr2?: number;
  radiusLim?: number;
  mass?: number;
  massErr1?: number;
  massErr2?: number;
  massLim?: number;
  orbitalPeriod?: number;
  orbitalPeriodErr1?: number;
  orbitalPeriodErr2?: number;
  orbitalPeriodLim?: number;
  semiMajorAxis?: number;
  semiMajorAxisErr1?: number;
  semiMajorAxisErr2?: number;
  semiMajorAxisLim?: number;
  discoveryYear?: number;
  discoveryMethod?: string;
  discoveryFacility?: string;
  starTemperature?: number;
  starTemperatureErr1?: number;
  starTemperatureErr2?: number;
  starTemperatureLim?: number;
  starRadius?: number;
  starRadiusErr1?: number;
  starRadiusErr2?: number;
  starRadiusLim?: number;
  starMass?: number;
  starMassErr1?: number;
  starMassErr2?: number;
  starMassLim?: number;
  equilibriumTemp?: number;
  distance?: number;
  ra?: number;
  dec?: number;
  description?: string;
  aliases?: string[];
  catalogIds?: Record<string, string>;
}

export interface Galaxy {
  id: string;
  name: string;
  type: "galaxy";
  ra: number;
  dec: number;
  otype?: string;
  family?: string;
  distance?: number;
  magnitude?: number;
  magnitudeB?: number;
  magnitudeV?: number;
  magnitudeR?: number;
  morphology?: string;
  morphologyCategory?: string;
  redshift?: number;
  majorAxis?: number;
  minorAxis?: number;
  positionAngle?: number;
  constellation?: string;
  diameter?: number;
  description?: string;
  aliases?: string[];
  catalogIds?: Record<string, string>;
}

export type AstronomicalObject = Star | Exoplanet | Galaxy;

export type ObjectType = "star" | "exoplanet" | "galaxy";

export interface FilterState {
  types: ObjectType[];
  magnitudeRange: [number, number];
  distanceRange: [number, number];
  spectralTypes: string[];
  constellations: string[];
  discoveryYearRange: [number, number];
  morphologies: string[];
}

export interface SearchResult {
  stars: Star[];
  exoplanets: Exoplanet[];
  galaxies: Galaxy[];
  total: number;
}

export interface Statistics {
  totalStars: number;
  totalExoplanets: number;
  totalGalaxies: number;
  avgStarMagnitude: number;
  avgDistance: number;
  spectralDistribution: Record<string, number>;
  discoveryByYear: Record<number, number>;
  morphologyDistribution: Record<string, number>;
  magnitudeHistogram: { range: string; count: number }[];
}
