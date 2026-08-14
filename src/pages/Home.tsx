import { Link } from "react-router-dom";
import { ArrowRight, AlertTriangle, Telescope } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import solarData from "@/data/solarSystem.json";
import type { SolarBody } from "@/types/solarSystem";

const planets = (solarData as SolarBody[]).filter((b) => b.type === "planet");

// ─── Mini orrery for the hero ───────────────────────────────────────────────
function MiniOrrery() {
  const [angles, setAngles] = useState<number[]>(() =>
    planets.map((_, i) => (i * 360) / planets.length)
  );
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);
  const reducedMotion =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  useEffect(() => {
    if (reducedMotion) return;
    const speeds = planets.map((p) => (p.orbitalPeriod ? (360 / p.orbitalPeriod) * 0.8 : 0));
    const tick = (now: number) => {
      const dt = (now - (lastRef.current || now)) / 1000;
      lastRef.current = now;
      setAngles((prev) => prev.map((a, i) => (a + speeds[i] * dt) % 360));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [reducedMotion]);

  const CX = 240, CY = 160;
  const scale = 0.5;

  function pos(orbitRadius: number, angleDeg: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: CX + orbitRadius * scale * Math.cos(rad),
      y: CY + orbitRadius * scale * Math.sin(rad) * 0.38,
    };
  }

  return (
    <svg viewBox="0 0 480 320" className="w-full max-w-sm mx-auto" aria-hidden="true">
      <defs>
        <radialGradient id="hero-sun" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fff5c0" />
          <stop offset="50%" stopColor="#FDB813" />
          <stop offset="100%" stopColor="#e05a00" />
        </radialGradient>
        {planets.map((p) => (
          <radialGradient key={`hg-${p.id}`} id={`hpg-${p.id}`} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="white" stopOpacity="0.3" />
            <stop offset="100%" stopColor={p.color} />
          </radialGradient>
        ))}
      </defs>

      {/* Orbit ellipses */}
      {planets.map((p) => (
        <ellipse
          key={`ho-${p.id}`}
          cx={CX} cy={CY}
          rx={p.orbitRadius * scale}
          ry={p.orbitRadius * scale * 0.38}
          fill="none"
          stroke="rgba(53,77,116,0.22)"
          strokeWidth={0.8}
          strokeDasharray="3 5"
        />
      ))}

      {/* Sun */}
      <circle
        cx={CX} cy={CY} r={22}
        fill="url(#hero-sun)"
        style={{ filter: "drop-shadow(0 0 16px rgba(253,184,19,0.7))" }}
      />

      {/* Planets */}
      {planets.map((p, i) => {
        const { x, y } = pos(p.orbitRadius, angles[i]);
        return (
          <circle
            key={p.id}
            cx={x} cy={y}
            r={Math.max(3, p.size * scale * 0.8)}
            fill={`url(#hpg-${p.id})`}
            style={{ filter: `drop-shadow(0 0 3px ${p.color})` }}
          />
        );
      })}
    </svg>
  );
}

// ─── Sections config ─────────────────────────────────────────────────────────
const SECTIONS = [
  {
    emoji: "☀️",
    label: "Système Solaire",
    description: "Explorez les planètes en orbite autour du Soleil. Cliquez pour découvrir masses, températures et compositions.",
    to: "/solar-system",
    color: "#FDB813",
    glow: "rgba(253,184,19,0.25)",
    badge: "Interactif",
  },
  {
    emoji: "🌌",
    label: "Galerie",
    description: "Galaxies, nébuleuses, étoiles et objets du ciel profond — une fenêtre sur l'univers en images.",
    to: "/gallery",
    color: "#a78bfa",
    glow: "rgba(167,139,250,0.2)",
    badge: "Images",
  },
  {
    emoji: "★",
    label: "Étoiles",
    description: "Cataloguez 100 000 étoiles Gaia DR3 : température, magnitude, parallaxe et métallicité.",
    to: "/stars",
    color: "#fbbf24",
    glow: "rgba(251,191,36,0.2)",
    badge: "100 000 objets",
  },
  {
    emoji: "◎",
    label: "Galaxies",
    description: "8 000+ galaxies du catalogue SIMBAD : otype, morphologie, redshift et magnitudes.",
    to: "/galaxies",
    color: "#a78bfa",
    glow: "rgba(167,139,250,0.2)",
    badge: "8 000+ objets",
  },
  {
    emoji: "⬤",
    label: "Exoplanètes",
    description: "6 336 mondes confirmés par la NASA : masse, rayon, période orbitale et méthode de découverte.",
    to: "/planets",
    color: "#38bdf8",
    glow: "rgba(56,189,248,0.2)",
    badge: "6 336 objets",
  },
  {
    emoji: "🔭",
    label: "Explorer",
    description: "Recherche unifiée, carte du ciel SVG et filtres avancés sur l'ensemble du catalogue.",
    to: "/explorer",
    color: "#38bdf8",
    glow: "rgba(56,189,248,0.15)",
    badge: "Carte + Filtres",
  },
];

const REAL_STATS = [
  { value: "1,8 Mrd+", label: "Étoiles dans Gaia DR3",         note: "ESA Gaia" },
  { value: "6 336",    label: "Exoplanètes confirmées",         note: "NASA Archive" },
  { value: "15 M+",    label: "Objets dans SIMBAD",             note: "CDS Strasbourg" },
];

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const onScroll = () => {
      setParallaxY(window.scrollY * 0.25);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-full pb-20 lg:pb-0 overflow-x-hidden">

      {/* ─── HERO ──────────────────────────────────────────── */}
      <section ref={heroRef} className="relative px-6 pt-16 pb-12 text-center overflow-hidden">
        {/* Orrery background — parallax */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
          style={{ transform: `translateY(${parallaxY}px)`, willChange: "transform" }}
          aria-hidden="true"
        >
          <div style={{ opacity: 0.18, width: "min(90vw, 720px)" }}>
            <MiniOrrery />
          </div>
        </div>

        {/* Nebula glows */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(56,189,248,0.06) 0%, transparent 70%)", filter: "blur(40px)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(167,139,250,0.07) 0%, transparent 70%)", filter: "blur(30px)" }} />

        <div className="relative max-w-3xl mx-auto fade-in-up">
          {/* Data source badge */}
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#38bdf8] bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-full px-3 py-1.5 mb-8">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            Données réelles · Gaia DR3 · NASA Exoplanet Archive · SIMBAD CDS
          </div>

          <h1 className="text-5xl md:text-7xl font-display font-bold text-[#e6f0fa] mb-6 leading-none tracking-tight">
            Astro<span className="text-[#38bdf8] text-glow-blue">Explorer</span>
          </h1>
          <p className="text-lg md:text-xl text-[#84a8d8] mb-10 leading-relaxed max-w-xl mx-auto font-light">
            Portail interactif d'exploration astronomique.<br />
            Étoiles · Exoplanètes · Galaxies · Système Solaire
          </p>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              to="/solar-system"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm bg-[#38bdf8] text-[#030508] hover:bg-[#7dd3fc] transition-all duration-200 glow-blue"
            >
              <span>☀️</span> Système Solaire
            </Link>
            <Link
              to="/explorer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm glass border-[#354d74] text-[#c0d6f0] hover:text-white hover:border-[#5474a4] transition-all duration-200"
            >
              <Telescope size={16} /> Explorer le ciel
            </Link>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm glass border-[#354d74] text-[#c0d6f0] hover:text-white hover:border-[#5474a4] transition-all duration-200"
            >
              🌌 Galerie
            </Link>
          </div>
        </div>
      </section>

      <div className="section-divider mx-6 mb-8" />

      {/* ─── SECTIONS GRID ─────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <h2 className="text-xs font-mono text-[#354d74] uppercase tracking-widest mb-6 text-center">
          Catalogue · 6 domaines d'exploration
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {SECTIONS.map((s) => (
            <Link key={s.to} to={s.to} className="group fade-in-up" style={{ opacity: 0, animationFillMode: "forwards" }}>
              <div
                className="glass rounded-2xl p-5 h-full transition-all duration-300 border border-transparent group-hover:border-[#354d74]"
                style={{
                  ["--hover-glow" as string]: s.glow,
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <span
                    className="text-3xl transition-transform duration-300 group-hover:scale-110 inline-block"
                    style={{ filter: `drop-shadow(0 0 8px ${s.glow})` }}
                  >
                    {s.emoji}
                  </span>
                  <span
                    className="text-[10px] font-mono px-2 py-0.5 rounded border"
                    style={{ color: s.color, borderColor: `${s.color}30`, background: `${s.color}10` }}
                  >
                    {s.badge}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-[#e6f0fa] text-base mb-2 group-hover:text-white transition-colors">
                  {s.label}
                </h3>
                <p className="text-sm text-[#5474a4] leading-relaxed mb-4 group-hover:text-[#84a8d8] transition-colors">
                  {s.description}
                </p>
                <div className="flex items-center gap-1 text-xs font-mono transition-colors" style={{ color: s.color }}>
                  Explorer
                  <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="section-divider mx-6 mb-8" />

      {/* ─── REAL SCALE STATS ──────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 pb-12">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle size={13} className="text-amber-400 shrink-0" />
            <p className="text-xs font-mono text-amber-400/70">
              Chiffres ci-dessous = échelle réelle des catalogues scientifiques, pas des mocks.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-[#182236]">
            {REAL_STATS.map((s) => (
              <div key={s.label} className="pt-4 sm:pt-0 sm:px-6 first:pt-0 first:pl-0 last:pr-0">
                <p className="font-display text-3xl font-bold text-[#e6f0fa] text-glow-blue">{s.value}</p>
                <p className="text-sm text-[#84a8d8] mt-1">{s.label}</p>
                <p className="text-xs font-mono text-[#354d74] mt-1">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ROADMAP ───────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <h2 className="text-xs font-mono text-[#354d74] uppercase tracking-widest mb-4 text-center">Roadmap API</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { step: "ÉTAPE 2", label: "ESA Gaia",      status: "done", color: "#fbbf24" },
            { step: "ÉTAPE 3", label: "NASA Archive",  status: "done", color: "#38bdf8" },
            { step: "ÉTAPE 4", label: "SIMBAD CDS",    status: "done", color: "#a78bfa" },
            { step: "ÉTAPE 7", label: "Carte du ciel", status: "planned", color: "#fb923c" },
          ].map((r) => (
            <div key={r.step} className={`glass rounded-xl p-3 text-center ${r.status === "done" ? "" : "opacity-60"}`}>
              <p className="text-[9px] font-mono text-[#354d74] uppercase tracking-widest mb-1">{r.step}</p>
              <p className="text-xs font-medium" style={{ color: r.color }}>{r.label}</p>
              <p className={`text-[10px] font-mono mt-1 ${r.status === "done" ? "text-emerald-400" : "text-[#354d74]"}`}>
                {r.status === "done" ? "✓ Intégré" : "À venir"}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
