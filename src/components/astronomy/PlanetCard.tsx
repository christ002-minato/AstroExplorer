import { Link } from "react-router-dom";
import Card from "@/components/ui/Card";
import ObjectTypeBadge from "./ObjectTypeBadge";
import type { Exoplanet } from "@/types/astronomy";

interface PlanetCardProps {
  planet: Exoplanet;
}

export default function PlanetCard({ planet }: PlanetCardProps) {
  return (
    <Link to={`/object/${planet.id}`}>
      <Card hover padding="md" className="h-full">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-3 h-3 rounded-full bg-[#38bdf8] shrink-0 mt-0.5" style={{ boxShadow: "0 0 6px #38bdf888" }} />
            <h3 className="font-display font-semibold text-[#e8f0f8] text-sm leading-tight">{planet.name}</h3>
          </div>
          <ObjectTypeBadge type="exoplanet" />
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {planet.hostStar && (
            <div className="col-span-2">
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Host Star</dt>
              <dd className="text-[#c4d8ef] font-mono">{planet.hostStar}</dd>
            </div>
          )}
          {planet.mass != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Mass (M⊕)</dt>
              <dd className="text-[#c4d8ef] font-mono">{planet.mass.toFixed(2)}</dd>
            </div>
          )}
          {planet.radius != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Radius (R⊕)</dt>
              <dd className="text-[#c4d8ef] font-mono">{planet.radius.toFixed(2)}</dd>
            </div>
          )}
          {planet.orbitalPeriod != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Period (days)</dt>
              <dd className="text-[#c4d8ef] font-mono">{planet.orbitalPeriod.toFixed(2)}</dd>
            </div>
          )}
          {planet.discoveryYear != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Discovered</dt>
              <dd className="text-[#c4d8ef] font-mono">{planet.discoveryYear}</dd>
            </div>
          )}
          {planet.discoveryMethod && (
            <div className="col-span-2">
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Method</dt>
              <dd className="text-[#c4d8ef] font-mono">{planet.discoveryMethod}</dd>
            </div>
          )}
        </dl>
      </Card>
    </Link>
  );
}
