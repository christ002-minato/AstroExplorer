export interface SolarBody {
  id: string;
  name: string;
  symbol: string;
  type: "star" | "planet";
  color: string;
  glowColor: string;
  size: number;
  orbitRadius: number;
  description: string;
  diameter: number;
  mass: string;
  distanceFromSun: number;
  temperature: number;
  moons: number;
  orbitalPeriod: number | null;
  image: string;
  learnMore: string;
}
