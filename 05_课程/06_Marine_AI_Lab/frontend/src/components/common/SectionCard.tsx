import { useId, type PropsWithChildren, type ReactNode } from "react";

type Props = PropsWithChildren<{
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  telemetry?: string;
  tone?: "cyan" | "blue" | "amber" | "coral";
}>;

export function SectionCard({ title, description, action, className = "", telemetry, tone = "cyan", children }: Props) {
  const headingId = useId();

  return (
    <section className={`section-card section-card--${tone} ${className}`} aria-labelledby={title ? headingId : undefined}>
      <span className="panel-corner panel-corner--top" aria-hidden="true" />
      <span className="panel-corner panel-corner--bottom" aria-hidden="true" />
      {title ? (
        <header className="section-card__header">
          <div>
            {telemetry ? <span className="section-card__telemetry">{telemetry}</span> : null}
            <h2 id={headingId}>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}
