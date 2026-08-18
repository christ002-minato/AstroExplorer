import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface MagnitudeChartProps {
  data: { range: string; count: number }[];
}

export default function MagnitudeChart({ data }: MagnitudeChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 6, right: 8, bottom: 6, left: -18 }}>
        <XAxis
          dataKey="range"
          tick={{ fill: "#5c7aaa", fontSize: 10, fontFamily: "JetBrains Mono" }}
          axisLine={{ stroke: "#1e2a42" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#5c7aaa", fontSize: 10, fontFamily: "JetBrains Mono" }}
          axisLine={{ stroke: "#1e2a42" }}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{ background: "#0f1525", border: "1px solid #2a3a5c", borderRadius: 6, fontSize: 12, fontFamily: "JetBrains Mono" }}
          labelStyle={{ color: "#8aaad4", fontFamily: "JetBrains Mono" }}
          itemStyle={{ color: "#38bdf8", fontFamily: "JetBrains Mono" }}
        />
        <Bar dataKey="count" radius={[3, 3, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={`rgba(56, 189, 248, ${0.4 + (i / data.length) * 0.6})`} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
