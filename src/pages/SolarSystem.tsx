import { useState, useEffect, useRef } from "react";
import { X, ChevronRight, Thermometer, Globe, Orbit, Moon } from "lucide-react";
import solarData from "@/data/solarSystem.json";
import type { SolarBody } from "@/types/solarSystem";

const bodies = solarData as SolarBody[];
const planets = bodies.filter((b) => b.type === "planet");
const sun = bodies.find((b) => b.type === "star")!;

// SVG canvas dimensions
const CX = 500;
const CY = 300;

function StatRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-white/5">
      <span className="text-[#38bdf8]/60 shrink-0">{icon}</span>
      <span className="text-xs text-[#5474a4] font-mono uppercase tracking-wide w-28 shrink-0">{label}</span>
      <span className="text-sm text-[#c0d6f0] font-mono ml-auto">{value}</span>
    </div>
  );
}

function PlanetPopup({ body, onClose }: { body: SolarBody; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative glass-heavy rounded-2xl w-full max-w-md scale-in overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image strip */}
        <div className="relative h-32 overflow-hidden">
          <img
            src={body.image}
            alt={body.name}
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#070b14]" />
          <div
            className="absolute bottom-3 left-4 w-10 h-10 rounded-full flex items-center justify-center text-2xl"
            style={{ background: `radial-gradient(circle at 35% 35%, ${body.color}cc, ${body.color}55)`, boxShadow: `0 0 20px ${body.glowColor}` }}
          >
            {body.symbol}
          </div>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-5">
          <h2 className="font-display font-bold text-xl text-[#e6f0fa] mb-1">{body.name}</h2>
          <p className="text-xs font-mono text-[#38bdf8] mb-3 uppercase tracking-widest">
            {body.type === "star" ? "Étoile" : "Planète"} · Système solaire
          </p>
          <p className="text-sm text-[#84a8d8] leading-relaxed mb-4">{body.description}</p>

          <div className="space-y-0">
            {body.distanceFromSun > 0 && (
              <StatRow icon={<Orbit size={14} />} label="Distance au Soleil" value={`${body.distanceFromSun.toLocaleString()} M km`} />
            )}
            <StatRow icon={<Globe size={14} />} label="Diamètre" value={`${body.diameter.toLocaleString()} km`} />
            <StatRow icon={<Globe size={14} />} label="Masse" value={body.mass} />
            <StatRow icon={<Thermometer size={14} />} label="Température" value={`${body.temperature > 0 ? "+" : ""}${body.temperature} °C`} />
            {body.moons >= 0 && (
              <StatRow icon={<Moon size={14} />} label="Lunes" value={body.moons.toString()} />
            )}
            {body.orbitalPeriod && (
              <StatRow icon={<Orbit size={14} />} label="Période orbitale" value={`${body.orbitalPeriod.toLocaleString()} jours`} />
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#354d74]">Données de démonstration</span>
            <a
              href={body.learnMore}
              className="flex items-center gap-1.5 text-xs text-[#38bdf8] hover:text-[#7dd3fc] transition-colors font-medium"
            >
              En savoir plus <ChevronRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SolarSystem() {
  const [selected, setSelected] = useState<SolarBody | null>(null);
  const [angles, setAngles] = useState<number[]>(() =>
    planets.map((_, i) => (i * 360) / planets.length)
  );
  const [hovered, setHovered] = useState<string | null>(null);
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reducedMotion) return;

    // Each planet has a different angular speed proportional to Kepler's 3rd law approximation
    const speeds = planets.map((p) => {
      if (!p.orbitalPeriod) return 0;
      return (360 / p.orbitalPeriod) * 0.6; // degrees per second (visual)
    });

    const tick = (now: number) => {
      const dt = (now - (lastRef.current || now)) / 1000;
      lastRef.current = now;
      setAngles((prev) => prev.map((a, i) => (a + speeds[i] * dt) % 360));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [reducedMotion]);

  function handleBodyClick(body: SolarBody) {
    setSelected(body);
  }

  // Compute planet (x, y) from angle and orbit radius
  function planetPos(orbitRadius: number, angleDeg: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: CX + orbitRadius * Math.cos(rad),
      y: CY + orbitRadius * Math.sin(rad) * 0.38, // flatten for perspective
    };
  }

  return (
    <div className="flex flex-col min-h-full pb-20 lg:pb-0">
      {/* Header */}
      <div className="px-6 pt-6 pb-2">
        <h1 className="font-display font-bold text-2xl text-[#e6f0fa] mb-1">Système Solaire</h1>
        <p className="text-sm text-[#5474a4]">
          Visualisation interactive · Cliquez sur un astre pour en savoir plus
        </p>
      </div>

      {/* Interactive SVG orrery */}
      <div className="px-4 pb-4">
        <div className="glass rounded-2xl overflow-hidden relative" style={{ background: "rgba(3,5,8,0.85)" }}>
          <svg
            viewBox="0 0 1000 600"
            className="w-full"
            style={{ minHeight: 260, maxHeight: 520 }}
            aria-label="Orrery du système solaire"
          >
            {/* Subtle radial glow from sun position */}
            <defs>
              <radialGradient id="sun-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%"  stopColor="#FDB813" stopOpacity="0.15" />
                <stop offset="60%" stopColor="#FDB813" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#FDB813" stopOpacity="0" />
              </radialGradient>
              {planets.map((p) => (
                <radialGradient key={`g-${p.id}`} id={`pg-${p.id}`} cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="white" stopOpacity="0.4" />
                  <stop offset="100%" stopColor={p.color} stopOpacity="1" />
                </radialGradient>
              ))}
              <radialGradient id="sun-grad" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fff5c0" stopOpacity="1" />
                <stop offset="50%" stopColor="#FDB813" stopOpacity="1" />
                <stop offset="100%" stopColor="#e05a00" stopOpacity="1" />
              </radialGradient>
              {/* Saturn ring clip */}
              <clipPath id="saturn-ring-clip">
                <ellipse cx="0" cy="0" rx="38" ry="10" />
              </clipPath>
            </defs>

            {/* Sun ambient halo */}
            <ellipse cx={CX} cy={CY} rx={180} ry={80} fill="url(#sun-halo)" />

            {/* Orbit ellipses */}
            {planets.map((p) => (
              <ellipse
                key={`orbit-${p.id}`}
                cx={CX}
                cy={CY}
                rx={p.orbitRadius}
                ry={p.orbitRadius * 0.38}
                fill="none"
                stroke={hovered === p.id ? "rgba(84,116,164,0.45)" : "rgba(53,77,116,0.18)"}
                strokeWidth={hovered === p.id ? 1.5 : 1}
                strokeDasharray={hovered === p.id ? "none" : "4 6"}
                style={{ transition: "stroke 0.2s, stroke-width 0.2s" }}
              />
            ))}

            {/* Sun */}
            <g
              transform={`translate(${CX},${CY})`}
              onClick={() => handleBodyClick(sun)}
              onMouseEnter={() => setHovered("sun")}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor: "pointer" }}
            >
              {/* Corona layers */}
              <circle r={sun.size * 1.6} fill="rgba(253,184,19,0.04)" />
              <circle r={sun.size * 1.3} fill="rgba(253,184,19,0.08)" />
              <circle r={sun.size * 1.1} fill="rgba(253,184,19,0.14)" />
              <circle
                r={sun.size}
                fill="url(#sun-grad)"
                style={{
                  filter: hovered === "sun"
                    ? "drop-shadow(0 0 30px rgba(253,184,19,0.9)) drop-shadow(0 0 60px rgba(253,184,19,0.4))"
                    : "drop-shadow(0 0 20px rgba(253,184,19,0.7)) drop-shadow(0 0 45px rgba(253,184,19,0.3))",
                  animation: reducedMotion ? "none" : "sun-pulse 3s ease-in-out infinite",
                  transition: "filter 0.3s",
                }}
              />
              {hovered === "sun" && (
                <text y={-sun.size - 8} textAnchor="middle" fill="#FDB813" fontSize={11} fontFamily="Outfit, sans-serif" fontWeight={600}>
                  {sun.name}
                </text>
              )}
            </g>

            {/* Planets */}
            {planets.map((p, i) => {
              const pos = planetPos(p.orbitRadius, angles[i]);
              const isSaturn = p.id === "saturn";
              const isHov = hovered === p.id;

              return (
                <g key={p.id}>
                  <g
                    transform={`translate(${pos.x},${pos.y})`}
                    onClick={() => handleBodyClick(p)}
                    onMouseEnter={() => setHovered(p.id)}
                    onMouseLeave={() => setHovered(null)}
                    style={{ cursor: "pointer" }}
                  >
                    {/* Hover aura */}
                    {isHov && (
                      <circle r={p.size * 2.2} fill={p.glowColor} opacity={0.3} />
                    )}

                    {/* Saturn rings (behind planet body) */}
                    {isSaturn && (
                      <ellipse
                        rx={p.size * 1.85}
                        ry={p.size * 0.45}
                        fill="none"
                        stroke="rgba(228,209,145,0.55)"
                        strokeWidth={p.size * 0.38}
                        opacity={0.7}
                      />
                    )}

                    {/* Planet body */}
                    <circle
                      r={p.size}
                      fill={`url(#pg-${p.id})`}
                      style={{
                        filter: isHov
                          ? `drop-shadow(0 0 10px ${p.color}) drop-shadow(0 0 24px ${p.glowColor})`
                          : `drop-shadow(0 0 4px ${p.glowColor})`,
                        transition: "filter 0.25s, r 0.15s",
                      }}
                    />

                    {/* Label on hover */}
                    {isHov && (
                      <text
                        y={-p.size - 7}
                        textAnchor="middle"
                        fill={p.color}
                        fontSize={10}
                        fontFamily="Outfit, sans-serif"
                        fontWeight={600}
                        style={{ pointerEvents: "none" }}
                      >
                        {p.name}
                      </text>
                    )}
                  </g>
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="absolute bottom-3 left-4 right-4 flex flex-wrap gap-x-4 gap-y-1">
            {planets.map((p) => (
              <button
                key={p.id}
                onClick={() => handleBodyClick(p)}
                className="flex items-center gap-1.5 text-[10px] font-mono text-[#5474a4] hover:text-[#c0d6f0] transition-colors"
              >
                <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Planet cards grid */}
      <div className="px-4 pb-4">
        <h2 className="text-xs font-mono text-[#5474a4] uppercase tracking-widest mb-3">Les planètes</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3">
          {[sun, ...planets].map((body) => (
            <button
              key={body.id}
              onClick={() => handleBodyClick(body)}
              className="glass rounded-xl p-3 flex flex-col items-center gap-2 hover:border-[#354d74] transition-all duration-200 group"
            >
              <div
                className="rounded-full flex items-center justify-center text-xl transition-all duration-300 group-hover:scale-110"
                style={{
                  width: Math.max(36, body.size * 0.9),
                  height: Math.max(36, body.size * 0.9),
                  background: `radial-gradient(circle at 35% 35%, ${body.color}cc, ${body.color}66)`,
                  boxShadow: `0 0 12px ${body.glowColor}, 0 0 24px ${body.glowColor}`,
                }}
              >
                {body.symbol}
              </div>
              <span className="text-xs font-medium text-[#c0d6f0] group-hover:text-white transition-colors text-center leading-tight">
                {body.name}
              </span>
              {body.type === "planet" && body.distanceFromSun > 0 && (
                <span className="text-[9px] font-mono text-[#354d74]">{body.distanceFromSun} M km</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Popup */}
      {selected && <PlanetPopup body={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
