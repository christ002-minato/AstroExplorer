export function raToHMS(ra: number): string {
  const totalSeconds = Math.round((ra / 15) * 3600 * 10) / 10;
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  return `${hours.toString().padStart(2, "0")}h ${minutes.toString().padStart(2, "0")}m ${seconds.toFixed(1).padStart(4, "0")}s`;
}

export function decToDMS(dec: number): string {
  const sign = dec >= 0 ? "+" : "-";
  const totalSeconds = Math.round(Math.abs(dec) * 3600 * 10) / 10;
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const degrees = Math.floor(totalMinutes / 60);
  return `${sign}${degrees.toString().padStart(2, "0")}° ${minutes.toString().padStart(2, "0")}' ${seconds.toFixed(1).padStart(4, "0")}"`;
}

export function formatDistance(ly: number): string {
  if (ly >= 1_000_000) return `${(ly / 1_000_000).toFixed(2)} Mly`;
  if (ly >= 1_000) return `${(ly / 1_000).toFixed(1)} kly`;
  return `${ly.toFixed(2)} ly`;
}

export function magnitudeToRelativeBrightness(mag: number): number {
  return Math.pow(10, (0 - mag) / 2.5);
}

/** Harvard spectral class letter derived from effective temperature (K), or undefined. */
export function spectralTypeFromTemperature(temperature: number | undefined | null): string | undefined {
  if (temperature == null) return undefined;
  if (temperature >= 30000) return "O";
  if (temperature >= 10000) return "B";
  if (temperature >= 7500) return "A";
  if (temperature >= 6000) return "F";
  if (temperature >= 5200) return "G";
  if (temperature >= 3700) return "K";
  return "M";
}

export function spectralTypeToColor(spectralType: string): string {
  const first = spectralType[0]?.toUpperCase();
  const colors: Record<string, string> = {
    O: "#9bb0ff",
    B: "#aabfff",
    A: "#cad7ff",
    F: "#f8f7ff",
    G: "#fff4ea",
    K: "#ffd2a1",
    M: "#ffcc6f",
    W: "#b0e0ff",
  };
  return colors[first] ?? "#ffffff";
}

/** Blackbody color approximation for a temperature in Kelvin. */
export function temperatureToColor(kelvin: number): string {
  const t = Math.max(1000, Math.min(40000, kelvin));
  let r: number;
  let g: number;
  let b: number;
  const tK = t / 100;

  if (tK <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(tK) - 161.1195681661;
    b = tK <= 19 ? 0 : 138.5177312231 * Math.log(tK - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(tK - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(tK - 60, -0.0755148492);
    b = 255;
  }

  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r)},${clamp(g)},${clamp(b)})`;
}

/** Simplified Hubble classification bucket for a galaxy morphology string. */
export function morphologyCategoryOf(morphology: string | undefined | null): string {
  if (!morphology) return "Other";
  const m = morphology.trim().toUpperCase();
  if (m.startsWith("E") || m.startsWith("D")) return "Elliptical";
  if (m.startsWith("I")) return "Irregular";
  if (m.startsWith("S")) return "Spiral";
  return "Other";
}

export function parsecToLightyears(parsecs: number): number {
  return parsecs * 3.26156;
}

/** Human label for a SIMBAD coarse family, used on badges and type rows. */
export function simbadFamilyLabel(family: string | undefined): string | undefined {
  if (!family) return undefined;
  const FAMILY_LABEL: Record<string, string> = {
    Galaxy: "◎ Galaxy",
    Nebula: "◎ Nebula",
    AGN: "◎ AGN",
    Quasar: "◎ Quasar",
    "Star Cluster": "◎ Star Cluster",
    Interstellar: "◎ Interstellar",
  };
  return FAMILY_LABEL[family];
}
