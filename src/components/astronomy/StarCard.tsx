import { Link } from "react-router-dom";
import Card from "@/components/ui/Card";
import ObjectTypeBadge from "./ObjectTypeBadge";
import { spectralTypeToColor, temperatureToColor, formatDistance, spectralTypeFromTemperature } from "@/utils/astronomy";
import type { Star } from "@/types/astronomy";

interface StarCardProps {
  star: Star;
}

export default function StarCard({ star }: StarCardProps) {
  const color = star.spectralType
    ? spectralTypeToColor(star.spectralType)
    : star.temperature != null
      ? temperatureToColor(star.temperature)
      : "#ffffff";
  const displayName = star.name ?? (star.sourceId ? `Gaia DR3 ${star.sourceId}` : star.id);
  const spectralClass = star.spectralType ?? spectralTypeFromTemperature(star.temperature);

  return (
    <Link to={`/object/${star.id}`}>
      <Card hover padding="md" className="h-full">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-3 h-3 rounded-full shrink-0 mt-0.5"
              style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}88` }}
            />
            <h3 className="font-display font-semibold text-[#e8f0f8] text-sm leading-tight">{displayName}</h3>
          </div>
          <ObjectTypeBadge type="star" />
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {star.magnitude != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Magnitude</dt>
              <dd className="text-[#c4d8ef] font-mono">{star.magnitude.toFixed(2)}</dd>
            </div>
          )}
          {spectralClass && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Spectral</dt>
              <dd className="font-mono" style={{ color: spectralTypeToColor(spectralClass) }}>{spectralClass}</dd>
            </div>
          )}
          {star.distance != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Distance</dt>
              <dd className="text-[#c4d8ef] font-mono">{formatDistance(star.distance)}</dd>
            </div>
          )}
          {star.temperature != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Temp</dt>
              <dd className="font-mono" style={{ color }}>{star.temperature.toLocaleString()} K</dd>
            </div>
          )}
          {star.bpRp != null && (
            <div>
              <dt className="text-[#5c7aaa] font-mono text-[10px] uppercase tracking-wide">Color BP−RP</dt>
              <dd className="text-[#c4d8ef] font-mono">{star.bpRp.toFixed(3)}</dd>
            </div>
          )}
        </dl>
      </Card>
    </Link>
  );
}
