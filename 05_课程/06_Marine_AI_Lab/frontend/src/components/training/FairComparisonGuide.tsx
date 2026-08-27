import { CheckCircle2, Scale, SplitSquareVertical } from "lucide-react";

import { effectiveComparisonFields, trainingParameterLabel } from "../../app/trainingSummary";
import { useI18n } from "../../i18n/I18nProvider";
import type { Experiment, TrainingConfig } from "../../types/api";

export function FairComparisonGuide({ previous, draft, activeVersionName }: { previous?: Experiment; draft: TrainingConfig; activeVersionName?: string }) {
  const { t } = useI18n();

  if (!previous) return <div className="fairness-panel"><Scale size={22} /><div><strong>One-variable experiment check</strong><p>{t("train.noPrevious")}</p></div></div>;

  const planned = { ...draft, dataset_version_name: activeVersionName };
  const savedParameters = previous.parameters as Record<string, unknown>;
  const plannedParameters = planned as Record<string, unknown>;
  const changed = effectiveComparisonFields(previous.parameters, planned).filter((key) => savedParameters[key] !== undefined && plannedParameters[key] !== undefined && savedParameters[key] !== plannedParameters[key]).map((key) => ({ key, label: trainingParameterLabel(key, t), before: savedParameters[key], after: plannedParameters[key] }));
  const fair = changed.length === 1;

  return (
    <div className={`fairness-panel ${fair ? "fairness-panel--fair" : ""}`}>
      {fair ? <CheckCircle2 size={23} /> : changed.length ? <SplitSquareVertical size={23} /> : <Scale size={23} />}
      <div>
        <strong>{fair ? "FAIR EXPERIMENT" : changed.length ? "MULTIPLE VARIABLES CHANGED" : "REPEAT SETTINGS"}</strong>
        <p>{fair ? `You changed only ${changed[0].label}.` : changed.length ? "The changed settings are listed below. This check does not claim what caused a performance difference." : "This plan repeats the recorded settings of the selected experiment."}</p>
        {changed.length ? <ul className="fairness-changes">{changed.map((change) => <li key={change.key}><span>{change.label}</span><strong>{display(change.before)} <i>→</i> {display(change.after)}</strong></li>)}</ul> : null}
      </div>
    </div>
  );
}

function display(value: unknown) {
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (value === undefined || value === null) return "Not recorded";
  return String(value);
}
