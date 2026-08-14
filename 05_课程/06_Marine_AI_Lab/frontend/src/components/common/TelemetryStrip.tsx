import type { LucideIcon } from "lucide-react";

type Item = { label: string; value: string | number; icon: LucideIcon; tone?: "cyan" | "blue" | "amber" | "green" | "coral" };
export function TelemetryStrip({ items, className = "" }: { items: Item[]; className?: string }) {
  return <section className={`telemetry-strip ${className}`}>{items.map(({ label, value, icon: Icon, tone = "cyan" }) => <article className={`telemetry-item telemetry-item--${tone}`} key={label}><Icon size={17} aria-hidden="true" /><span>{label}</span><strong>{value}</strong></article>)}</section>;
}
