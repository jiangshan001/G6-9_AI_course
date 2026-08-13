import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { useI18n } from "../i18n/I18nProvider";
import type { MetricPoint } from "../types/api";

type Props = {
  title: string;
  metric: "training_loss" | "map50" | "precision" | "recall";
  data: MetricPoint[];
  color: string;
  formatter?: (value: number) => string;
};

export function MetricChart({ title, metric, data, color, formatter = (value) => value.toFixed(3) }: Props) {
  const { t } = useI18n();
  const points = data.filter((point) => typeof point.epoch === "number" && typeof point[metric] === "number");

  return (
    <div className="metric-chart">
      <div className="metric-chart__title">
        <h3>{title}</h3>
        <span>{t("common.actualValues")}</span>
      </div>
      {points.length ? (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={points} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="rgba(122, 220, 236, 0.12)" strokeDasharray="2 6" />
            <XAxis dataKey="epoch" tickLine={false} axisLine={false} tick={{ fill: "#8eb4c1", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", fontSize: 11 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#8eb4c1", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", fontSize: 11 }} width={42} />
            <Tooltip
              cursor={{ stroke: "rgba(101, 244, 229, 0.48)", strokeWidth: 1 }}
              formatter={(value) => formatter(Number(value))}
              labelFormatter={(value) => t("common.epoch", { value: Number(value) })}
            />
            <Line type="monotone" dataKey={metric} stroke={color} strokeWidth={2.6} dot={false} activeDot={{ r: 4, fill: "#efffff", stroke: color, strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      ) : <p className="chart-empty">{t("common.noCurve")}</p>}
    </div>
  );
}
