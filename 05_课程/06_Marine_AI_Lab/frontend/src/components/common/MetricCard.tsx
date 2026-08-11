import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
};

export function MetricCard({ label, value, hint, icon: Icon }: Props) {
  return (
    <article className="metric-card">
      <div className="metric-card__label">
        <span>{label}</span>
        {Icon ? <Icon size={18} aria-hidden="true" /> : null}
      </div>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </article>
  );
}
