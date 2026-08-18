import { raToHMS, decToDMS, formatDistance, spectralTypeToColor, temperatureToColor, simbadFamilyLabel } from "@/utils/astronomy";
import ObjectTypeBadge from "./ObjectTypeBadge";
import type { AstronomicalObject, Star, Galaxy } from "@/types/astronomy";

interface ObjectDetailsProps {
  object: AstronomicalObject;
}

function Row({ label, value }: { label: string; value: string | number | undefined | null }) {
  if (value == null) return null;
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-[#1e2a42]">
      <span className="text-[#5c7aaa] font-mono text-xs uppercase tracking-wide shrink-0 w-28">{label}</span>
      <span className="text-[#c4d8ef] font-mono text-xs text-right break-words">{value}</span>
    </div>
  );
}

/** Formats a measured value with its NASA Exoplanet Archive uncertainties and limits. */
function measuredValue(
  value: number | undefined,
  err1: number | undefined,
  err2: number | undefined,
  lim: number | undefined,
  unit: string,
  decimals = 2
): string | null {
  if (value == null) return null;
  let text = `${value.toFixed(decimals)} ${unit}`;
  if (lim != null) text = `${lim > 0 ? "≤" : "≥"} ${text}`;
  const span = Math.max(Math.abs(err1 ?? 0), Math.abs(err2 ?? 0));
  if (span > 0) text += ` ±${span.toFixed(decimals)}`;
  return text;
}

export default function ObjectDetails({ object }: ObjectDetailsProps) {
  const starColor =
    object.type === "star"
      ? object.spectralType
        ? spectralTypeToColor(object.spectralType)
        : object.temperature != null
          ? temperatureToColor(object.temperature)
          : null
      : null;

  const isNotable = object.description != null;
  const notableObject = object as Star | Galaxy;
  const family = object.type === "galaxy" ? (object as Galaxy).family : undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-display font-bold text-[#e8f0f8]">
              {object.name ?? (object.type === "star" ? (object.sourceId ? `Gaia DR3 ${object.sourceId}` : object.id) : object.id)}
            </h2>
            <ObjectTypeBadge type={object.type} label={simbadFamilyLabel(family)} />
          </div>
          <p className="text-xs font-mono text-[#3d5278]">ID: {object.id}</p>
        </div>
      </div>

      {isNotable ? (
        <>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">About</h3>
            <p className="text-sm text-[#c4d8ef] leading-relaxed">{notableObject.description}</p>
            {notableObject.aliases && notableObject.aliases.length > 0 && (
              <div className="mt-3">
                <Row label="Aliases" value={notableObject.aliases.join(", ")} />
              </div>
            )}
            {notableObject.catalogIds &&
              Object.entries(notableObject.catalogIds).map(([key, value]) => (
                <div key={key}>
                  <Row label={`Catalog ${key}`} value={value} />
                </div>
              ))}
          </section>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Coordinates</h3>
            <Row label="Right Ascension" value={raToHMS(notableObject.ra)} />
            <Row label="Declination" value={decToDMS(notableObject.dec)} />
            <Row label="RA (decimal)" value={`${notableObject.ra.toFixed(4)}°`} />
            <Row label="Dec (decimal)" value={`${notableObject.dec.toFixed(4)}°`} />
          </section>
        </>
      ) : (
        <>
      {object.type === "star" && (
        <>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Physical Properties</h3>
            <Row label="Spectral Type" value={object.spectralType} />
            <Row label="Temperature" value={object.temperature != null ? `${object.temperature.toLocaleString()} K` : null} />
            <Row label="Color BP−RP" value={object.bpRp?.toFixed(3)} />
            <Row label="Surface Gravity (log g)" value={object.surfaceGravity != null ? `${object.surfaceGravity.toFixed(2)} dex` : null} />
            <Row label="Metallicity [M/H]" value={object.metallicity != null ? `${object.metallicity.toFixed(3)}` : null} />
            <Row label="Extinction A₀" value={object.turndown != null ? `${object.turndown.toFixed(3)} mag` : null} />
            <Row label="Magnitude" value={object.magnitude?.toFixed(2)} />
            <Row label="Distance" value={object.distance != null ? formatDistance(object.distance) : null} />
            <Row label="Parallax" value={object.parallax != null ? `${object.parallax.toFixed(2)} mas` : null} />
          </section>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Equatorial Coordinates</h3>
            <Row label="Right Ascension" value={raToHMS(object.ra)} />
            <Row label="Declination" value={decToDMS(object.dec)} />
            <Row label="RA (decimal)" value={`${object.ra.toFixed(4)}°`} />
            <Row label="Dec (decimal)" value={`${object.dec.toFixed(4)}°`} />
          </section>
          {starColor && (
            <div className="flex items-center gap-2 text-xs">
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: starColor, boxShadow: `0 0 8px ${starColor}` }} />
              <span className="font-mono text-[#5c7aaa]">Blackbody color from effective temperature</span>
            </div>
          )}
        </>
      )}

      {object.type === "exoplanet" && (
        <>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Planetary Properties</h3>
            <Row label="Host Star" value={object.hostStar} />
            <Row label="Mass" value={measuredValue(object.mass, object.massErr1, object.massErr2, object.massLim, "M⊕")} />
            <Row label="Radius" value={measuredValue(object.radius, object.radiusErr1, object.radiusErr2, object.radiusLim, "R⊕")} />
            <Row label="Orbital Period" value={measuredValue(object.orbitalPeriod, object.orbitalPeriodErr1, object.orbitalPeriodErr2, object.orbitalPeriodLim, "days")} />
            <Row label="Semi-Major Axis" value={measuredValue(object.semiMajorAxis, object.semiMajorAxisErr1, object.semiMajorAxisErr2, object.semiMajorAxisLim, "AU", 4)} />
            <Row label="Discovery Year" value={object.discoveryYear} />
            <Row label="Discovery Method" value={object.discoveryMethod} />
            <Row label="Discovery Facility" value={object.discoveryFacility} />
          </section>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Host Star Properties</h3>
            <Row label="Effective Temperature" value={measuredValue(object.starTemperature, object.starTemperatureErr1, object.starTemperatureErr2, object.starTemperatureLim, "K", 0)} />
            <Row label="Radius" value={measuredValue(object.starRadius, object.starRadiusErr1, object.starRadiusErr2, object.starRadiusLim, "R☉")} />
            <Row label="Mass" value={measuredValue(object.starMass, object.starMassErr1, object.starMassErr2, object.starMassLim, "M☉")} />
          </section>
          {object.ra != null && object.dec != null && (
            <section>
              <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Coordinates</h3>
              <Row label="Right Ascension" value={raToHMS(object.ra)} />
              <Row label="Declination" value={decToDMS(object.dec)} />
            </section>
          )}
        </>
      )}

      {object.type === "galaxy" && (
        <>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Properties</h3>
            <Row label="Family" value={object.family} />
            <Row label="SIMBAD OType" value={object.otype} />
            <Row label="Type" value={object.family !== "Galaxy" ? object.family : object.morphologyCategory} />
            <Row label="Morphology" value={object.morphology} />
            <Row label="Magnitude (V/B/R)" value={object.magnitudeV != null || object.magnitudeB != null || object.magnitudeR != null
              ? [object.magnitudeV, object.magnitudeB, object.magnitudeR].filter((m) => m != null).map((m) => m!.toFixed(2)).join(" / ")
              : null} />
            <Row label="Redshift z" value={object.redshift != null ? object.redshift.toFixed(6) : null} />
            <Row label="Distance" value={object.distance != null ? formatDistance(object.distance) : null} />
            <Row label="Major Axis" value={object.majorAxis != null ? `${object.majorAxis.toLocaleString()} arcsec` : null} />
            <Row label="Minor Axis" value={object.minorAxis != null ? `${object.minorAxis.toLocaleString()} arcsec` : null} />
            <Row label="Position Angle" value={object.positionAngle != null ? `${object.positionAngle}°` : null} />
          </section>
          <section>
            <h3 className="text-xs font-mono text-[#38bdf8] uppercase tracking-widest mb-3">Coordinates</h3>
            <Row label="Right Ascension" value={raToHMS(object.ra)} />
            <Row label="Declination" value={decToDMS(object.dec)} />
            <Row label="RA (decimal)" value={`${object.ra.toFixed(4)}°`} />
            <Row label="Dec (decimal)" value={`${object.dec.toFixed(4)}°`} />
          </section>
        </>
      )}
        </>
      )}
    </div>
  );
}
