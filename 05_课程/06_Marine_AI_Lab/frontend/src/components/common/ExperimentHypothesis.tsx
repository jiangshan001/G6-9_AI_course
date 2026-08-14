import { Lightbulb } from "lucide-react";

import type { Experiment } from "../../types/api";

export function ExperimentHypothesis({ experiment, title = "Hypothesis" }: { experiment: Experiment; title?: string }) {
  return (
    <article className="experiment-hypothesis">
      <div><Lightbulb size={17} /><span>{title}</span></div>
      <strong>{experiment.id.toUpperCase()}</strong>
      <p>{experiment.hypothesis?.trim() || "No hypothesis was recorded before this experiment."}</p>
    </article>
  );
}
