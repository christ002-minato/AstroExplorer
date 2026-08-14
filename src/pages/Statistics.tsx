import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";
import Loading from "@/components/ui/Loading";
import MagnitudeChart from "@/components/charts/MagnitudeChart";
import ObjectDistributionChart from "@/components/charts/ObjectDistributionChart";
import { useStars } from "@/hooks/useStars";
import { usePlanets } from "@/hooks/usePlanets";
import { useGalaxies } from "@/hooks/useGalaxies";
import { computeStatistics } from "@/utils/statistics";

const TOOLTIP_STYLE = {
  contentStyle: { background: "#0f1525", border: "1px solid #2a3a5c", borderRadius: 6, fontSize: 11, fontFamily: "JetBrains Mono" },
  labelStyle: { color: "#8aaad4" },
  itemStyle: { color: "#38bdf8" },
};

export default function Statistics() {
  const { data: stars, loading: ls } = useStars();
  const { data: planets, loading: lp } = usePlanets();
  const { data: galaxies, loading: lg } = useGalaxies();

  const loading = ls || lp || lg;

  const stats = useMemo(() => {
    if (!stars.length && !planets.length && !galaxies.length) return null;
    return computeStatistics(stars, planets, galaxies);
  }, [stars, planets, galaxies]);

  if (loading) return <Loading message="Computing statistics..." />;
  if (!stats) return null;

  const spectralData = Object.entries(stats.spectralDistribution).map(([k, v]) => ({ type: k, count: v }));
  const discoveryData = Object.entries(stats.discoveryByYear)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([year, count]) => ({ year, count }));
  const morphData = Object.entries(stats.morphologyDistribution).map(([name, value]) => ({ name, value }));

  const distributionPie = [
    { name: "Stars", value: stats.totalStars, color: "#fbbf24" },
    { name: "Exoplanets", value: stats.totalExoplanets, color: "#38bdf8" },
    { name: "Galaxies", value: stats.totalGalaxies, color: "#a78bfa" },
  ];

  const morphColors: Record<string, string> = {
    Spiral: "#38bdf8",
    Elliptical: "#a78bfa",
    Irregular: "#fb923c",
    Other: "#5c7aaa",
  };

  return (
    <div className="max-w-5xl mx-auto p-4 pb-24 lg:pb-4 space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl text-[#e8f0f8] mb-1">Statistics</h1>
        <p className="text-xs font-mono text-[#3d5278]">
          Computed from {(stats.totalStars + stats.totalExoplanets + stats.totalGalaxies).toLocaleString()} catalog objects · Gaia DR3 · NASA Exoplanet Archive · SIMBAD CDS
        </p>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Stars", value: stats.totalStars, color: "#fbbf24" },
          { label: "Exoplanets", value: stats.totalExoplanets, color: "#38bdf8" },
          { label: "Galaxies", value: stats.totalGalaxies, color: "#a78bfa" },
          { label: "Total objects", value: stats.totalStars + stats.totalExoplanets + stats.totalGalaxies, color: "#e8f0f8" },
        ].map((t) => (
          <div key={t.label} className="glass rounded-lg p-4">
            <p className="font-display text-2xl font-bold" style={{ color: t.color }}>{t.value}</p>
            <p className="text-xs text-[#5c7aaa] mt-1">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Object distribution */}
        <div className="glass rounded-lg p-4">
          <h2 className="text-xs font-mono text-[#5c7aaa] uppercase tracking-widest mb-4">Object Distribution</h2>
          <ObjectDistributionChart data={distributionPie} />
        </div>

        {/* Star magnitude histogram */}
        <div className="glass rounded-lg p-4">
          <h2 className="text-xs font-mono text-[#5c7aaa] uppercase tracking-widest mb-4">Star Magnitude Distribution</h2>
          <MagnitudeChart data={stats.magnitudeHistogram} />
        </div>

        {/* Spectral type distribution */}
        <div className="glass rounded-lg p-4">
          <h2 className="text-xs font-mono text-[#5c7aaa] uppercase tracking-widest mb-4">Star Spectral Types</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={spectralData} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
              <XAxis dataKey="type" tick={{ fill: "#5c7aaa", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={{ stroke: "#1e2a42" }} tickLine={false} />
              <YAxis tick={{ fill: "#5c7aaa", fontSize: 9, fontFamily: "JetBrains Mono" }} axisLine={{ stroke: "#1e2a42" }} tickLine={false} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Bar dataKey="count" fill="#fbbf24" fillOpacity={0.7} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Discovery by year */}
        {discoveryData.length > 0 && (
          <div className="glass rounded-lg p-4">
            <h2 className="text-xs font-mono text-[#5c7aaa] uppercase tracking-widest mb-4">Exoplanet Discoveries by Year</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={discoveryData} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
                <CartesianGrid stroke="#1e2a42" strokeDasharray="3 3" />
                <XAxis dataKey="year" tick={{ fill: "#5c7aaa", fontSize: 9, fontFamily: "JetBrains Mono" }} axisLine={{ stroke: "#1e2a42" }} tickLine={false} />
                <YAxis tick={{ fill: "#5c7aaa", fontSize: 9, fontFamily: "JetBrains Mono" }} axisLine={{ stroke: "#1e2a42" }} tickLine={false} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="count" stroke="#38bdf8" strokeWidth={2} dot={{ fill: "#38bdf8", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Galaxy morphology */}
        {morphData.length > 0 && (
          <div className="glass rounded-lg p-4 md:col-span-2">
            <h2 className="text-xs font-mono text-[#5c7aaa] uppercase tracking-widest mb-4">Galaxy Morphology Distribution</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={morphData} layout="vertical" margin={{ top: 4, right: 20, bottom: 4, left: 60 }}>
                <XAxis type="number" tick={{ fill: "#5c7aaa", fontSize: 9, fontFamily: "JetBrains Mono" }} axisLine={{ stroke: "#1e2a42" }} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: "#8aaad4", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} width={55} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                  {morphData.map((entry, i) => (
                    <Cell key={i} fill={morphColors[entry.name] ?? "#5c7aaa"} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
