import { Orbit, Globe, Thermometer, Moon, Ruler } from "lucide-react"
import ObjectTypeBadge from "./ObjectTypeBadge"
import type { SolarBody } from "@/types/solarSystem"

function Row({
  label,
  value,
}: {
  label: string
  value: string | number | undefined | null
}) {
  if (value == null) return null
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-[#1e2a42]">
      <span className="text-[#5c7aaa] font-mono text-xs uppercase tracking-wide shrink-0 w-32">
        {label}
      </span>
      <span className="text-[#c4d8ef] font-mono text-xs text-right break-words">
        {value}
      </span>
    </div>
  )
}

export default function SolarBodyDetails({ body }: { body: SolarBody }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-3xl shrink-0"
          style={{
            background: `radial-gradient(circle at 35% 35%, ${body.color}cc, ${body.color}55)`,
            boxShadow: `0 0 24px ${body.glowColor}`,
          }}
        >
          {body.symbol}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-display font-bold text-[#e8f0f8]">
              {body.name}
            </h2>
            <ObjectTypeBadge
              type={body.type === "star" ? "star" : "exoplanet"}
              label={
                body.type === "star"
                  ? "Étoile"
                  : body.type === "moon"
                    ? "Satellite naturel"
                    : "Planète"
              }
            />
          </div>
          <p className="text-xs font-mono text-[#3d5278]">Système solaire</p>
        </div>
      </div>

      <img
        src={body.image}
        alt={body.name}
        className="w-full h-40 object-cover rounded-xl opacity-80 border border-[#148eFF]/15"
      />

      <section>
        <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">
          À propos
        </h3>
        <p className="text-sm text-[#c4d8ef] leading-relaxed">
          {body.description}
        </p>
      </section>

      <section>
        <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">
          Caractéristiques
        </h3>
        {body.distanceFromSun > 0 && (
          <Row
            label="Distance au Soleil"
            value={`${body.distanceFromSun.toLocaleString()} M km`}
          />
        )}
        <Row label="Diamètre" value={`${body.diameter.toLocaleString()} km`} />
        <Row label="Masse" value={body.mass} />
        <Row
          label="Température"
          value={`${body.temperature > 0 ? "+" : ""}${body.temperature} °C`}
        />
        {body.moons >= 0 && <Row label="Lunes" value={body.moons.toString()} />}
        {body.orbitalPeriod && (
          <Row
            label="Période orbitale"
            value={`${body.orbitalPeriod.toLocaleString()} jours`}
          />
        )}
      </section>

      <section>
        <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">
          Dans le système solaire
        </h3>
        <div className="flex items-center gap-2 text-xs text-[#5c7aaa] font-mono">
          <Orbit size={12} />
          <span>Visualisation 3D interactive</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#5c7aaa] font-mono mt-2">
          <Globe size={12} />
          <span>Cliquez sur l'astre dans la scène pour zoomer</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#5c7aaa] font-mono mt-2">
          <Ruler size={12} />
          <span>Taille apparente à l'échelle relative</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#5c7aaa] font-mono mt-2">
          <Thermometer size={12} />
          <span>Température moyenne de surface</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#5c7aaa] font-mono mt-2">
          <Moon size={12} />
          <span>Nombre de lunes confirmées</span>
        </div>
      </section>
    </div>
  )
}
