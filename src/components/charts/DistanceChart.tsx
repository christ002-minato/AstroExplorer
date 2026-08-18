import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, ZAxis } from "recharts";

interface DataPoint {
  name: string;
  distance: number;
  magnitude: number;
}

interface DistanceChartProps {
  data: DataPoint[];
  color?: string;
}

export default function DistanceChart({ data, color = "#38bdf8" }: DistanceChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <ScatterChart margin={{ top: 6, right: 8, bottom: 6, left: -18 }}>
        <XAxis
          dataKey="distance"
          name="Distance (ly)"
          type="number"
          tick={{ fill: "#5c7aaa", fontSize: 10, fontFamily: "JetBrains Mono" }}
          axisLine={{ stroke: "#1e2a42" }}
          tickLine={false}
          label={{ value: "Distance (ly)", position: "insideBottom", offset: -4, fill: "#3d5278", fontSize: 8 }}
        />
        <YAxis
          dataKey="magnitude"
          name="Magnitude"
          type="number"
          tick={{ fill: "#5c7aaa", fontSize: 10, fontFamily: "JetBrains Mono" }}
          axisLine={{ stroke: "#1e2a42" }}
          tickLine={false}
          label={{ value: "Magnitude", angle: -90, position: "insideLeft", fill: "#3d5278", fontSize: 8 }}
        />
        <ZAxis range={[20, 20]} />
        <Tooltip
          cursor={false}
          contentStyle={{ background: "#0f1525", border: "1px solid #2a3a5c", borderRadius: 6, fontSize: 12, fontFamily: "JetBrains Mono" }}
          labelStyle={{ color: "#8aaad4", fontFamily: "JetBrains Mono" }}
          formatter={(value, name) => [typeof value === "number" ? value.toFixed(2) : value, name]}
        />
        <Scatter data={data} fill={color} fillOpacity={0.7} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}
