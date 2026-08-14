import { Link } from "react-router-dom";
import Card from "@/components/ui/Card";
import ObjectTypeBadge from "./ObjectTypeBadge";
import { formatDistance, simbadFamilyLabel } from "@/utils/astronomy";
import type { Galaxy } from "@/types/astronomy";

interface GalaxyCardProps {
  galaxy: Galaxy;
}

export default function GalaxyCard({ galaxy }: GalaxyCardProps) {
  const category =
    galaxy.family !== "Galaxy" ? null : galaxy.morphologyCategory ?? (galaxy.morphology ? galaxy.morphology[0] : null);
  const catColor =
    category === "Spiral" ? "#38bdf8" : category === "Elliptical" ? "#a78bfa" : category === "Irregular" ? "#fb923c" : "#5c7aaa";

  return (
    <Link to={`/object/${galaxy.id}`}>
      <Card hover padding="md" className="h-full">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-3 h-3 rounded-full shrink-0 mt-0.5" style={{ backgroundColor: catColor, boxShadow: `0 0 6px ${catColor}88` }} />
            <h3 className="font-display font-semibold text-[#e8f0f8] text-sm leading-tight">{galaxy.name}</h3>
          </div>
          <ObjectTypeBadge type="galaxy" label={simbadFamilyLabel(galaxy.family)} />
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {(category || galaxy.family) && (
            <div className="col-span-2">
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Type</dt>
              <dd className="text-[#c4d8ef] font-mono">
                {[galaxy.family, category, galaxy.otype].filter(Boolean).join(" · ")}
              </dd>
            </div>
          )}
          {galaxy.magnitude != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Magnitude</dt>
              <dd className="text-[#c4d8ef] font-mono">{galaxy.magnitude.toFixed(2)}</dd>
            </div>
          )}
          {galaxy.distance != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Distance</dt>
              <dd className="text-[#c4d8ef] font-mono">{formatDistance(galaxy.distance)}</dd>
            </div>
          )}
          {galaxy.redshift != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Redshift z</dt>
              <dd className="text-[#c4d8ef] font-mono">{galaxy.redshift.toFixed(4)}</dd>
            </div>
          )}
          {galaxy.morphology && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Morphology</dt>
              <dd className="text-[#c4d8ef] font-mono">{galaxy.morphology}</dd>
            </div>
          )}
        </dl>
      </Card>
    </Link>
  );
}
