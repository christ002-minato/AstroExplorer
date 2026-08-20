import { useState } from "react"
import {
  X,
  ChevronRight,
  Thermometer,
  Globe,
  Orbit,
  Moon,
  Maximize2,
  Gauge,
  RefreshCcw,
} from "lucide-react"
import SolarSystem3D from "@/components/astronomy/SolarSystem3D"
import solarData from "@/data/solarSystem.json"
import type { SolarBody } from "@/types/solarSystem"

const bodies = solarData as SolarBody[]
const planets = bodies.filter((b) => b.type === "planet")
const sun = bodies.find((b) => b.type === "star")!
const moon = bodies.find((b) => b.type === "moon")

const SPEEDS = [0.5, 1, 2, 4]

const BODY_TYPE_LABEL: Record<SolarBody["type"], string> = {
  star: "Étoile",
  planet: "Planète",
  moon: "Satellite naturel",
}

function StatRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[#148eFF]/10">
      <span className="text-[#7dd3fc]/70 shrink-0">{icon}</span>
      <span className="text-xs text-[#7d99c6] font-mono uppercase tracking-wide w-28 shrink-0">
        {label}
      </span>
      <span className="text-sm text-[#e8f2ff] font-mono ml-auto">{value}</span>
    </div>
  )
}

function PlanetPopup({
  body,
  onClose,
}: {
  body: SolarBody
  onClose: () => void
}) {
  const close = () => onClose()
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={close}
    >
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
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#081026]" />
          <div
            className="absolute bottom-3 left-4 w-10 h-10 rounded-full flex items-center justify-center text-2xl"
            style={{
              background: `radial-gradient(circle at 35% 35%, ${body.color}cc, ${body.color}55)`,
              boxShadow: `0 0 20px ${body.glowColor}`,
            }}
          >
            {body.symbol}
          </div>
          <button
            onClick={close}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center text-white/70 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-5">
          <h2 className="font-display font-bold text-xl text-[#f4f8ff] mb-1">
            {body.name}
          </h2>
          <p className="text-xs font-mono text-[#7dd3fc] mb-3 uppercase tracking-widest">
            {BODY_TYPE_LABEL[body.type]} · Système solaire
          </p>
          <p className="text-sm text-[#a3bcdc] leading-relaxed mb-4">
            {body.description}
          </p>

          <div className="space-y-0">
            {body.distanceFromSun > 0 && (
              <StatRow
                icon={<Orbit size={14} />}
                label="Distance au Soleil"
                value={`${body.distanceFromSun.toLocaleString()} M km`}
              />
            )}
            <StatRow
              icon={<Globe size={14} />}
              label="Diamètre"
              value={`${body.diameter.toLocaleString()} km`}
            />
            <StatRow
              icon={<Globe size={14} />}
              label="Masse"
              value={body.mass}
            />
            <StatRow
              icon={<Thermometer size={14} />}
              label="Température"
              value={`${body.temperature > 0 ? "+" : ""}${body.temperature} °C`}
            />
            {body.moons >= 0 && (
              <StatRow
                icon={<Moon size={14} />}
                label="Lunes"
                value={body.moons.toString()}
              />
            )}
            {body.orbitalPeriod && (
              <StatRow
                icon={<Orbit size={14} />}
                label="Période orbitale"
                value={`${body.orbitalPeriod.toLocaleString()} jours`}
              />
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-[#148eFF]/10 flex items-center justify-between">
            <span className="text-[10px] font-mono text-[#6f8ab8]">
              Données de démonstration
            </span>
            <a
              href={body.learnMore}
              className="flex items-center gap-1.5 text-xs text-[#7dd3fc] hover:text-[#38bdf8] transition-colors font-medium"
            >
              En savoir plus <ChevronRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SolarSystem() {
  const [selected, setSelected] = useState<SolarBody | null>(null)
  const [speed, setSpeed] = useState(1)
  const [autoRotate, setAutoRotate] = useState(true)
  const [resetSignal, setResetSignal] = useState(0)
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches

  function handleSelect(body: SolarBody) {
    setSelected(body)
  }

  function resetView() {
    setResetSignal((s) => s + 1)
  }

  return (
    <div className="flex flex-col min-h-full pb-20 lg:pb-0">
      {/* Header */}
      <div className="px-6 pt-6 pb-2">
        <h1 className="font-display font-bold text-2xl mb-1 page-title">
          Système Solaire
        </h1>
        <p className="page-subtitle">
          Visualisation interactive 3D · Cliquez sur un astre pour zoomer et en
          savoir plus
        </p>
      </div>

      {/* 3D orrery */}
      <div className="px-4 pb-4">
        <div
          className="rounded-3xl overflow-hidden relative border border-[#148eFF]/15 shadow-[0_20px_60px_-20px_rgba(2,6,23,0.8)]"
          style={{
            background:
              "radial-gradient(ellipse 120% 90% at 50% 40%, #0b1230 0%, #05091f 70%)",
          }}
        >
          {/* WebGL scene */}
          <div className="h-[420px] md:h-[520px] w-full">
            <SolarSystem3D
              speed={speed}
              selectedId={selected?.id ?? null}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
              resetSignal={resetSignal}
              onSelect={handleSelect}
            />
          </div>

          {/* View controls */}
          <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
            <button
              onClick={() => setAutoRotate((v) => !v)}
              aria-label={
                autoRotate ? "Arrêter la rotation" : "Rotation automatique"
              }
              title={
                autoRotate
                  ? "Rotation automatique active"
                  : "Rotation automatique désactivée"
              }
              className={`w-8 h-8 rounded-full glass flex items-center justify-center transition-colors ${
                autoRotate
                  ? "text-[#7dd3fc] border-[#38bdf8]/50"
                  : "text-[#a3bcdc] hover:text-white hover:border-[#38bdf8]/50"
              }`}
            >
              <RefreshCcw size={15} />
            </button>
            <button
              onClick={resetView}
              aria-label="Réinitialiser la vue"
              title="Réinitialiser la vue"
              className="w-8 h-8 rounded-full glass flex items-center justify-center text-[#a3bcdc] hover:text-white hover:border-[#38bdf8]/50 transition-colors"
            >
              <Maximize2 size={15} />
            </button>
          </div>

          {/* Speed control */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 glass rounded-full px-2 py-1 border border-[#148eFF]/20">
            <Gauge size={13} className="text-[#7dd3fc] ml-1" />
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                aria-label={`Vitesse ×${s}`}
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-all ${
                  speed === s
                    ? "bg-[#38bdf8]/20 text-[#7dd3fc] border border-[#38bdf8]/40"
                    : "text-[#6f8ab8] hover:text-[#a3bcdc] border border-transparent"
                }`}
              >
                ×{s}
              </button>
            ))}
          </div>

          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 text-[10px] font-mono text-[#6f8ab8] bg-[#0d1730]/80 px-2 py-1 rounded-full border border-[#148eFF]/20 pointer-events-none">
            <Orbit size={12} className="text-[#7dd3fc]" />
            Glisser pour tourner · Molette pour zoomer · Cliquer sur un astre
          </div>

          {/* Legend */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-wrap gap-x-4 gap-y-1 justify-center glass rounded-full px-4 py-1.5 border border-[#148eFF]/20">
            {planets.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelect(p)}
                className="flex items-center gap-1.5 text-[10px] font-mono text-[#7d99c6] hover:text-[#e8f2ff] transition-colors"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: p.color,
                    boxShadow: `0 0 6px ${p.glowColor}`,
                  }}
                />
                {p.name}
              </button>
            ))}
            {moon && (
              <button
                onClick={() => handleSelect(moon)}
                className="flex items-center gap-1.5 text-[10px] font-mono text-[#7d99c6] hover:text-[#e8f2ff] transition-colors"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: moon.color,
                    boxShadow: `0 0 6px ${moon.glowColor}`,
                  }}
                />
                {moon.name}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Planet cards grid */}
      <div className="px-4 pb-4">
        <h2 className="section-label mb-3">Les planètes</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3">
          {[sun, ...planets, moon]
            .filter((b): b is SolarBody => !!b)
            .map((body) => (
              <button
                key={body.id}
                onClick={() => handleSelect(body)}
                className="glass rounded-2xl p-3 flex flex-col items-center gap-2 card-hover group"
              >
                <div
                  className="rounded-full flex items-center justify-center text-xl transition-all duration-300 group-hover:scale-110"
                  style={{
                    width: Math.max(36, body.size * 0.9),
                    height: Math.max(36, body.size * 0.9),
                    background: `radial-gradient(circle at 35% 35%, ${body.color}cc, ${body.color}66)`,
                    boxShadow: `0 0 14px ${body.glowColor}, 0 0 26px ${body.glowColor}`,
                  }}
                >
                  {body.symbol}
                </div>
                <span className="text-xs font-medium text-[#a3bcdc] group-hover:text-white transition-colors text-center leading-tight">
                  {body.name}
                </span>
                {body.type === "planet" && body.distanceFromSun > 0 && (
                  <span className="text-[9px] font-mono text-[#6f8ab8]">
                    {body.distanceFromSun} M km
                  </span>
                )}
              </button>
            ))}
        </div>
      </div>

      {/* Popup */}
      {selected && (
        <PlanetPopup body={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
