import { Scale } from "lucide-react";

import type { Experiment, TrainingConfig } from "../../types/api";

const fields: Array<[keyof TrainingConfig, string]> = [
  ["dataset_percentage", "Dataset Size"], ["epochs", "Epochs"], ["augmentation", "Augmentation"], ["image_size", "Image Size"], ["batch_size", "Batch Size"],
];

export function FairComparisonGuide({ previous, draft }: { previous?: Experiment; draft: TrainingConfig }) {
  if (!previous) return <p className="small-note">There is no previous completed experiment to compare with yet. Start by choosing one clear question.</p>;
  const changed = fields.filter(([key]) => previous.parameters[key] !== undefined && previous.parameters[key] !== draft[key]).map(([, label]) => label);
  const fair = changed.length === 1;
  const title = fair ? "FAIR COMPARISON" : changed.length ? "MULTIPLE VARIABLES CHANGED" : "NO TEACHING VARIABLE CHANGED";
  const detail = fair ? `Only ${changed[0]} changed.` : changed.length ? "More than one setting changed, so it will be harder to explain what caused a different result." : "This plan repeats the recorded teaching settings.";
  return <div className={`fairness-panel ${fair ? "fairness-panel--fair" : ""}`}><Scale size={23} /><div><strong>{title}</strong><p>Compared with {previous.id.toUpperCase()}. {detail}</p></div></div>;
}
