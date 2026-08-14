// Convert equatorial coordinates to SVG canvas coordinates
// This is a basic equirectangular projection — to be replaced in STEP 7
// with a proper sphere projection (Aitoff, Mollweide, or Gnomonic).
export function equatorialToCanvas(
  ra: number,
  dec: number,
  width: number,
  height: number
): { x: number; y: number } {
  const x = (ra / 360) * width;
  const y = ((90 - dec) / 180) * height;
  return { x, y };
}

// Angular separation between two equatorial coordinates (Haversine formula)
export function angularSeparation(
  ra1: number, dec1: number,
  ra2: number, dec2: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dDec = toRad(dec2 - dec1);
  const dRa = toRad(ra2 - ra1);
  const a =
    Math.sin(dDec / 2) ** 2 +
    Math.cos(toRad(dec1)) * Math.cos(toRad(dec2)) * Math.sin(dRa / 2) ** 2;
  return 2 * Math.asin(Math.sqrt(a)) * (180 / Math.PI);
}
