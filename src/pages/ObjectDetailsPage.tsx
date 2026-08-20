import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import ObjectDetails from "@/components/astronomy/ObjectDetails";
import Loading from "@/components/ui/Loading";
import { getStarById } from "@/api/gaia";
import { getPlanetById } from "@/api/nasa";
import { getGalaxyById } from "@/api/simbad";
import { getNotableObjectById } from "@/api/notableObjects";
import SolarBodyDetails from "@/components/astronomy/SolarBodyDetails";
import solarData from "@/data/solarSystem.json";
import type { AstronomicalObject } from "@/types/astronomy";
import type { SolarBody } from "@/types/solarSystem";

export default function ObjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [object, setObject] = useState<AstronomicalObject | null>(null);
  const [solarBody, setSolarBody] = useState<SolarBody | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setObject(null);
    setSolarBody(null);

    const solar = (solarData as SolarBody[]).find((b) => b.id === id);
    if (solar) {
      setSolarBody(solar);
      setLoading(false);
      return;
    }

    const type = id.startsWith("gaia-") ? "star" : id.startsWith("exoplanet-") ? "exoplanet" : "galaxy";

    const fetch = async () => {
      try {
        let result: AstronomicalObject | null = getNotableObjectById(id);
        if (result) {
          setObject(result);
          return;
        }
        if (type === "star") result = await getStarById(id);
        else if (type === "exoplanet") result = await getPlanetById(id);
        else result = await getGalaxyById(id);

        if (!result) setError("Object not found.");
        else setObject(result);
      } catch {
        setError("Unable to load object data.");
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [id]);

  return (
    <div className="max-w-3xl mx-auto p-4 pb-24 lg:pb-4">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-[#5c7aaa] hover:text-[#c4d8ef] transition-colors"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      {loading ? (
        <Loading message="Loading object data..." />
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-400 font-mono text-sm">{error}</p>
          <Link to="/explorer" className="text-[#38bdf8] text-sm mt-4 inline-block hover:underline">← Return to Explorer</Link>
        </div>
      ) : solarBody ? (
        <div className="glass rounded-xl p-6 fade-in">
          <SolarBodyDetails body={solarBody} />

          <div className="mt-6 pt-4 border-t border-[#1e2a42]">
            <p className="text-[10px] font-mono text-[#2a3a5c]">
              Données de démonstration — fiche du système solaire.
            </p>
          </div>
        </div>
      ) : object ? (
        <div className="glass rounded-xl p-6 fade-in">
          <ObjectDetails object={object} />

          <div className="mt-6 pt-4 border-t border-[#1e2a42]">
            <p className="text-[10px] font-mono text-[#2a3a5c]">
              {object.description != null && "Notable object — fact sheet with name, aliases, catalog identifiers and coordinates (J2000)."}
              {object.type === "star" && "Data from the ESA Gaia DR3 catalog (100,000 bright stars)."}
              {object.type === "exoplanet" && "Data from the NASA Exoplanet Archive composite table (6,336 confirmed planets)."}
              {object.type === "galaxy" && "Data from the SIMBAD Astronomical Database (CDS, Strasbourg)."}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
