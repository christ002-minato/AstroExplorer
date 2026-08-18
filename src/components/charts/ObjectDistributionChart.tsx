import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface ObjectDistributionChartProps {
  data: { name: string; value: number; color: string }[];
}

export default function ObjectDistributionChart({ data }: ObjectDistributionChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: "#0f1525", border: "1px solid #2a3a5c", borderRadius: 6, fontSize: 12, fontFamily: "JetBrains Mono" }}
          itemStyle={{ color: "#c4d8ef", fontFamily: "JetBrains Mono" }}
        />
        <Legend
          formatter={(value) => <span style={{ color: "#8aaad4", fontSize: 11, fontFamily: "JetBrains Mono" }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
