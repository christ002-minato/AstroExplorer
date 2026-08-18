/**
 * SkyMap — Version 1: equirectangular SVG projection.
 * STEP 7: Replace with proper sphere projection (Aitoff/Mollweide) + Canvas renderer.
 */
import { useMemo, useState } from "react";
import { equatorialToCanvas } from "@/utils/coordinates";
import { spectralTypeToColor, temperatureToColor } from "@/utils/astronomy";
import type { AstronomicalObject, Star, Galaxy } from "@/types/astronomy";

interface SkyMapProps {
  objects: AstronomicalObject[];
  width?: number;
  height?: number;
  onSelect?: (obj: AstronomicalObject) => void;
}

const W = 800;
const H = 400;

// Keep the SVG cheap even when the full catalog is passed in.
const MAX_POINTS = 2000;

// Deterministic subtle starfield backdrop for visual depth.
const STARS: [number, number, number, number][] = Array.from({ length: 120 }, (_, i) => {
  const seed = (i * 2654435761) % 9973;
  return [
    (seed % 97) / 97 * W,
    ((seed * 7 + 13) % 89) / 89 * H,
    (seed % 5 === 0 ? 1.1 : 0.7),
    0.15 + (seed % 7) / 40,
  ];
});

// Blue-white (bright) → orange (dim) tint when no temperature is available.
function magnitudeToColor(mag: number): string {
  const t = Math.max(0, Math.min(1, (mag + 2) / 9));
  const bright = [200, 220, 255];
  const dim = [255, 180, 110];
  const rgb = bright.map((b, i) => Math.round(b + (dim[i] - b) * t));
  return `rgb(${rgb.join(",")})`;
}

function displayName(obj: AstronomicalObject): string {
  if (obj.name) return obj.name;
  if (obj.type === "star" && (obj as Star).sourceId) return `Gaia DR3 ${(obj as Star).sourceId}`;
  return obj.id;
}

export default function SkyMap({ objects, onSelect }: SkyMapProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  const points = useMemo(() => {
    const stride = objects.length > MAX_POINTS ? Math.ceil(objects.length / MAX_POINTS) : 1;
    return objects
      .filter((_, i) => i % stride === 0)
      .map((obj) => {
        let ra = 0, dec = 0;
        if ("ra" in obj && obj.ra != null) { ra = obj.ra; dec = obj.dec ?? 0; }
        const { x, y } = equatorialToCanvas(ra, dec, W, H);
        let color = "#38bdf8";
        let size = 3;
        if (obj.type === "star") {
          const star = obj as Star;
          color = star.spectralType
            ? spectralTypeToColor(star.spectralType)
            : star.temperature != null
              ? temperatureToColor(star.temperature)
              : star.magnitude != null
                ? magnitudeToColor(star.magnitude)
                : color;
          if (star.magnitude != null) size = Math.max(1.5, 5 - star.magnitude * 0.8);
        } else if (obj.type === "galaxy") {
          color = "#a78bfa";
          size = 4;
        }
        return { obj, x, y, color, size };
      });
  }, [objects]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#148eFF]/15 shadow-[0_10px_40px_-10px_rgba(2,6,23,0.6)]" style={{ background: "linear-gradient(180deg, #070d24 0%, #0a1230 55%, #141a3d 100%)" }}>
      <div className="absolute top-2 right-3 flex items-center gap-3 text-[10px] font-mono text-[#6f8ab8] z-10">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#fbbf24] inline-block" style={{ boxShadow: "0 0 6px #fbbf24" }} /> Étoiles</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#38bdf8] inline-block" style={{ boxShadow: "0 0 6px #38bdf8" }} /> Exoplanètes</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#a78bfa] inline-block" style={{ boxShadow: "0 0 6px #a78bfa" }} /> Galaxies</span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ minHeight: 220, maxHeight: 380 }}
      >
        {/* Nebula glows */}
        <defs>
          <radialGradient id="skymap-nebula-a" cx="22%" cy="20%" r="45%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="skymap-nebula-b" cx="78%" cy="72%" r="45%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#skymap-nebula-a)" />
        <rect width={W} height={H} fill="url(#skymap-nebula-b)" />

        {/* Subtle dotted starfield backdrop */}
        <g fill="#cddcf0">
          {STARS.map(([sx, sy, sr, so]) => (
            <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r={sr} opacity={so} />
          ))}
        </g>

        {/* Background grid lines - RA lines */}
        {[0, 60, 120, 180, 240, 300, 360].map((ra) => {
          const x = (ra / 360) * W;
          return <line key={ra} x1={x} y1={0} x2={x} y2={H} stroke="#1b2d55" strokeWidth="1" opacity={0.5} />;
        })}
        {/* Dec lines */}
        {[-60, -30, 0, 30, 60].map((dec) => {
          const y = ((90 - dec) / 180) * H;
          return (
            <g key={dec}>
              <line x1={0} y1={y} x2={W} y2={y} stroke="#1b2d55" strokeWidth="1" opacity={0.5} />
              <text x={4} y={y - 3} fill="#2b416f" fontSize={8} fontFamily="JetBrains Mono, monospace">{dec}°</text>
            </g>
          );
        })}
        {/* RA labels */}
        {[0, 6, 12, 18].map((h) => {
          const x = (h * 15 / 360) * W;
          return <text key={h} x={x + 3} y={H - 3} fill="#2b416f" fontSize={8} fontFamily="JetBrains Mono, monospace">{h}h</text>;
        })}

        {/* Objects */}
        {points.map(({ obj, x, y, color, size }) => (
          <g
            key={obj.id}
            transform={`translate(${x},${y})`}
            onClick={() => onSelect?.(obj)}
            onMouseEnter={() => setHovered(obj.id)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor: "pointer" }}
          >
            {obj.type === "galaxy" ? (
              <>
                <ellipse rx={size * 1.8} ry={size} fill="none" stroke={color} strokeWidth="1" opacity={0.6} />
                <circle r={size * 0.4} fill={color} opacity={0.9} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
              </>
            ) : (
              <circle
                r={hovered === obj.id ? size + 2 : size}
                fill={color}
                opacity={obj.type === "star" ? 0.95 : 0.85}
                style={{ filter: `drop-shadow(0 0 ${size * 1.6}px ${color}aa)`, transition: "r 0.1s" }}
              />
            )}

            {hovered === obj.id && (
              <g>
                <rect
                  x={6} y={-10}
                  width={displayName(obj).length * 5.5 + 8}
                  height={16}
                  rx={3}
                  fill="#0d1730"
                  stroke="#38bdf8"
                  strokeWidth="1"
                />
                <text
                  x={10} y={2}
                  fill="#e8f2ff"
                  fontSize={9}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {displayName(obj)}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>

      <div className="absolute bottom-2 left-3 text-[9px] font-mono text-[#2b416f]">
        Projection équirectangulaire · échantillonnage des objets
      </div>
    </div>
  );
}
