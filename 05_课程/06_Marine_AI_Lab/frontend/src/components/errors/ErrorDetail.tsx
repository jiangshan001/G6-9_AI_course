import { ArrowRight, BrainCircuit } from "lucide-react";

import { useI18n } from "../../i18n/I18nProvider";
import type { ErrorItem } from "../../types/api";
import { SectionCard } from "../common/SectionCard";
import { displayPredictions, LabelOverlay } from "./LabelOverlay";

export type NextExperimentIdea =
  | "more-data"
  | "more-examples"
  | "augmentation"
  | "more-epochs"
  | "confidence";

type Props = {
  item: ErrorItem;
  hypotheses: string[];
  note: string;
  nextIdea?: NextExperimentIdea;
  saving: boolean;
  saved?: string;
  onHypotheses: (value: string[]) => void;
  onNote: (value: string) => void;
  onNextIdea: (value: NextExperimentIdea) => void;
  onSave: () => void;
  onNextExperiment: () => void;
};

export function ErrorDetail({ item, hypotheses, note, nextIdea, saving, saved, onHypotheses, onNote, onNextIdea, onSave, onNextExperiment }: Props) {
  const { t } = useI18n();
  const predictions = displayPredictions(item);
  const hiddenPredictions = item.predictions.length - predictions.length;
  const outcomeCounts = Object.entries(
    item.outcomes.reduce<Record<string, number>>((counts, outcome) => {
      counts[outcome.outcome] = (counts[outcome.outcome] ?? 0) + 1;
      return counts;
    }, {}),
  );
  const visibleEvidence = item.evidence.filter(
    (evidence) => evidence.outcome !== "false_positive" || (evidence.prediction_confidence ?? 0) >= 0.10,
  ).slice(0, 12);
  const hypothesisOptions = [
    t("errors.objectSmall"),
    t("errors.lowContrast"),
    t("errors.partiallyHidden"),
    t("errors.complexBackground"),
    t("errors.fewExamples"),
    t("errors.annotationProblem"),
    t("errors.confidenceThreshold"),
    t("errors.other"),
  ];
  const nextExperimentIdeas: Array<{ id: NextExperimentIdea; label: string }> = [
    { id: "more-data", label: t("errors.useMoreData") },
    { id: "more-examples", label: t("errors.addExamples") },
    { id: "augmentation", label: t("errors.useAugmentation") },
    { id: "more-epochs", label: t("errors.moreEpochs") },
    { id: "confidence", label: t("errors.confidenceIdea") },
  ];

  return (
    <div className="error-detail">
      <LabelOverlay item={item} />

      <div className="label-columns">
        <div>
          <h3>{t("errors.groundTruth")}</h3>
          {item.ground_truth.length ? item.ground_truth.map((label, index) => <p key={index}>{label.class_name}</p>) : <p>{t("errors.noGroundTruth")}</p>}
        </div>
        <div>
          <h3>{t("errors.modelPrediction")}</h3>
          <div className="label-columns__list">
            {predictions.length ? predictions.map((label, index) => <p key={index}>{label.class_name} <small>{label.confidence.toFixed(2)}</small></p>) : <p>{t("errors.noDetection")}</p>}
          </div>
          {hiddenPredictions > 0 ? <p className="label-columns__note">{t("errors.hiddenPredictions", { count: hiddenPredictions })}</p> : null}
        </div>
      </div>

      <div className="outcome-badges">
        {outcomeCounts.map(([outcome, count]) => <span key={outcome}>{readableOutcome(outcome, t)} × {count}</span>)}
      </div>

      <SectionCard title={t("errors.measuredEvidence")} description={t("errors.measuredEvidenceDescription")}>
        <div className="evidence-cards">
          {visibleEvidence.map((evidence, index) => (
            <article className="evidence-card" key={index}>
              <strong>{evidence.class_name} / {readableOutcome(evidence.outcome, t)}</strong>
              <span>{t("errors.objectSize")}: {evidence.box_area_percent !== undefined ? `${evidence.box_area_percent}%` : t("errors.notAvailable")}</span>
              <span>{t("errors.imageEdge")}: {evidence.near_image_edge === undefined ? t("errors.notAvailable") : evidence.near_image_edge ? t("errors.yes") : t("errors.no")}</span>
              <span>{t("errors.nearbyObjects")}: {evidence.nearby_objects ?? t("errors.notAvailable")}</span>
              <span>{t("errors.confidenceValue")}: {evidence.prediction_confidence === null || evidence.prediction_confidence === undefined ? t("errors.notAvailable") : evidence.prediction_confidence.toFixed(2)}</span>
              <span>{t("errors.classFrequency")}: {evidence.class_instances_in_subset ?? t("errors.notAvailable")}</span>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard title={t("errors.whyStruggled")} description={t("errors.hypothesisDescription")}>
        <div className="hypothesis-list">
          {hypothesisOptions.map((option) => (
            <label key={option}>
              <input type="checkbox" checked={hypotheses.includes(option)} onChange={(event) => onHypotheses(event.target.checked ? [...hypotheses, option] : hypotheses.filter((item) => item !== option))} />
              {option}
            </label>
          ))}
        </div>
        <textarea value={note} onChange={(event) => onNote(event.target.value)} placeholder={t("errors.optionalObservation")} maxLength={1000} />
        <div className="reflection-actions">
          <button className="button button--secondary" type="button" onClick={onSave} disabled={!hypotheses.length || saving}>
            {saving ? t("errors.saving") : t("errors.save")}
          </button>
        </div>
        {saved ? <p className="saved-note">{saved}</p> : null}
      </SectionCard>

      <SectionCard title={t("errors.next")} description={t("errors.nextIteration")}>
        <div className="next-idea-list">
          {nextExperimentIdeas.map((idea) => (
            <button type="button" className={nextIdea === idea.id ? "idea-choice active" : "idea-choice"} key={idea.id} onClick={() => onNextIdea(idea.id)}>
              {idea.label}
            </button>
          ))}
        </div>
        <button className="button button--primary" type="button" onClick={onNextExperiment}>
          <BrainCircuit size={16} />
          {t("errors.createNext")}
          <ArrowRight size={15} />
        </button>
      </SectionCard>
    </div>
  );
}

function readableOutcome(value: string, t: (key: string) => string) {
  if (value === "false_positive") return t("errors.falsePositive");
  if (value === "false_negative") return t("errors.falseNegative");
  if (value === "wrong_class") return t("errors.wrongClass");
  return value.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
}
