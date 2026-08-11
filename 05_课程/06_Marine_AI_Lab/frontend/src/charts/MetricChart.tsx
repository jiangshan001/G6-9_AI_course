import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { MetricPoint } from "../types/api";

type Props = {
  title: string;
  metric: "training_loss" | "map50" | "precision" | "recall";
  data: MetricPoint[];
  color: string;
  formatter?: (value: number) => string;
};

export function MetricChart({ title, metric, data, color, formatter = (value) => value.toFixed(3) }: Props) {
  const points = data.filter((point) => typeof point.epoch === "number" && typeof point[metric] === "number");
  return (
    <div className="metric-chart">
      <div className="metric-chart__title"><h3>{title}</h3><span>Actual training values</span></div>
      {points.length ? (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={points} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
            <XAxis dataKey="epoch" tickLine={false} axisLine={false} tick={{ fill: "#86a1b3", fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#86a1b3", fontSize: 12 }} />
            <Tooltip formatter={(value) => formatter(Number(value))} labelFormatter={(value) => `Epoch ${value}`} />
            <Line type="monotone" dataKey={metric} stroke={color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      ) : <p className="chart-empty">No real training curve is available yet.</p>}
    </div>
  );
}
