import { FlaskConical } from "lucide-react";
import { getExperimentQuestionSummary, type ExperimentQuestionId } from "../../app/experimentQuestions";
import { useI18n } from "../../i18n/I18nProvider";
import type { TrainingConfig, TrainingJob } from "../../types/api";

export function CurrentExperimentCard({ question, draft, job }: { question: ExperimentQuestionId; draft: TrainingConfig; job?: TrainingJob }) {
  const { t } = useI18n();
  const summary = getExperimentQuestionSummary(question, t);
  return <section className="current-experiment-card"><FlaskConical size={21} /><div><span className="eyebrow">CURRENT EXPERIMENT</span><strong>{summary.label}</strong><p>{job ? `${job.experiment_id.toUpperCase()} · ${job.status}` : `${draft.dataset_percentage}% · ${draft.epochs} epochs · Augmentation ${draft.augmentation ? "ON" : "OFF"} · ${draft.image_size}px · batch ${draft.batch_size}`}</p></div></section>;
}
