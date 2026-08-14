import { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Gauge, Scale, Split } from "lucide-react";

import { changedTrainingParameters, trainingParameterFields, trainingParameterLabel } from "../app/trainingSummary";
import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { ExperimentHypothesis } from "../components/common/ExperimentHypothesis";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { TelemetryStrip } from "../components/common/TelemetryStrip";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useExperimentDetail } from "../hooks/useExperimentDetail";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { Experiment } from "../types/api";

type Translation = (key: string, values?: Record<string, string | number>) => string;

export function ComparePage() {
  const { t } = useI18n();
  const resource = useAsyncResource(api.experiments, []);
  const completed = resource.data?.filter((item) => item.status === "completed") ?? [];
  const [firstId, setFirstId] = useState<string>();
  const [secondId, setSecondId] = useState<string>();
  useEffect(() => { if (completed.length >= 2) { setFirstId((value) => value ?? completed[0].id); setSecondId((value) => value ?? completed[1].id); } }, [completed]);
  const firstDetail = useExperimentDetail(firstId);
  const secondDetail = useExperimentDetail(secondId);
  const first = firstDetail.data ?? completed.find((item) => item.id === firstId);
  const second = secondDetail.data ?? completed.find((item) => item.id === secondId);
  const parameterFields = trainingParameterFields.map((key) => [key, trainingParameterLabel(key, t)] as const);
  const resultFields = [
    ["precision", t("compare.precision")],
    ["recall", t("compare.recall")],
    ["map50", t("compare.map50")],
    ["training_time_seconds", t("compare.trainingTime")],
  ] as const;
  const changed = useMemo(() => first && second ? changedTrainingParameters(first.parameters, second.parameters, t) : [], [first, second, t]);
  const telemetry = first && second ? [
    { label: t("compare.experimentA"), value: first.id.toUpperCase(), icon: Split, tone: "cyan" as const },
    { label: t("compare.experimentB"), value: second.id.toUpperCase(), icon: Split, tone: "blue" as const },
    { label: t("compare.whatChanged"), value: changed.length, icon: ArrowRightLeft, tone: changed.length === 1 ? "green" as const : "amber" as const },
    { label: t("compare.map50"), value: formatMetricDelta(first.metrics.latest.map50, second.metrics.latest.map50), icon: Gauge, tone: "amber" as const },
  ] : [];

  return (
    <AppShell eyebrow={t("compare.eyebrow")} title={t("compare.title")} showWorkflowStepper>
      {resource.error || firstDetail.error || secondDetail.error ? <StatusPanel title={t("compare.historyUnavailable")} tone="error" detail={t("compare.historyUnavailableBody")} /> : null}
      {!resource.loading && !completed.length ? (
        <EducationalEmptyState
          title={t("compare.noExperiments")}
          introduction={t("compare.noExperimentsBody")}
          learningQuestion={t("compare.noExperimentsQuestion")}
          points={[t("compare.noExperimentsPointOne"), t("compare.noExperimentsPointTwo"), t("compare.noExperimentsPointThree")]}
          status={t("compare.statusFirst")}
        />
      ) : null}
      {!resource.loading && completed.length === 1 ? (
        <EducationalEmptyState
          title={t("compare.oneExperiment")}
          introduction={t("compare.oneExperimentBody")}
          learningQuestion={t("compare.oneExperimentQuestion")}
          status={t("compare.statusSecond")}
        />
      ) : null}
      {first && second ? (
        <>
          <TelemetryStrip items={telemetry} className="page-telemetry" />
          <SectionCard title={t("compare.comparisonTitle")} description={t("compare.selectDescription")} telemetry={t("compare.purpose")} className="comparison-dock">
            <div className="compare-selectors">
              <ExperimentSelect label={t("compare.experimentA")} value={firstId} experiments={completed} onChange={setFirstId} tone="a" />
              <div className="compare-link" aria-hidden="true"><ArrowRightLeft size={25} /></div>
              <ExperimentSelect label={t("compare.experimentB")} value={secondId} experiments={completed} onChange={setSecondId} tone="b" />
            </div>
          </SectionCard>
          <section className={`comparison-purpose ${changed.length === 1 ? "comparison-purpose--fair" : ""}`}>
            <Scale size={21} aria-hidden="true" />
            <div>
              <span className="eyebrow">{t("compare.purpose")}</span>
              <p>{changed.length === 1 ? t("compare.purposeSingle", { value: changed[0] }) : changed.length ? t("compare.purposeMultiple", { count: changed.length }) : t("compare.purposeRepeat")}</p>
            </div>
          </section>
          <section className="comparison-run-grid">
            <ExperimentCard title={t("compare.experimentA")} experiment={first} tone="a" />
            <ExperimentCard title={t("compare.experimentB")} experiment={second} tone="b" />
          </section>
          <section className="hypothesis-comparison" aria-label="Recorded student hypotheses">
            <ExperimentHypothesis title="Hypothesis before training" experiment={first} />
            <ExperimentHypothesis title="Hypothesis before training" experiment={second} />
          </section>
          <SectionCard title={t("compare.whatChanged")} description={t("compare.whatChangedDescription")} telemetry={t("compare.whatChanged")} tone="blue">
            <ComparisonTable fields={parameterFields} first={first} second={second} />
          </SectionCard>
          <SectionCard title={t("compare.whatHappened")} description={outcomeSummary(first, second, t)} telemetry={t("compare.whatHappened")}>
            <ComparisonTable fields={resultFields} first={first} second={second} />
          </SectionCard>
          <SectionCard title={t("compare.fairComparison")} description={t("compare.fairDescription")} telemetry={t("compare.fairComparison")} tone="amber">
            <div className={`fairness-panel ${changed.length === 1 ? "fairness-panel--fair" : ""}`}>
              <Scale size={25} />
              <div>
                <strong>{changed.length === 1 ? t("train.fair") : t("train.multiple")}</strong>
                <p>{changed.length === 1 ? t("compare.onlyVariable", { value: changed[0] }) : t("compare.multipleVariables")}</p>
              </div>
            </div>
          </SectionCard>
        </>
      ) : null}
    </AppShell>
  );
}

function ExperimentSelect({ label, value, experiments, onChange, tone }: { label: string; value?: string; experiments: Experiment[]; onChange: (value: string) => void; tone: "a" | "b" }) {
  return <label className={`select-control experiment-select experiment-select--${tone}`}><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{experiments.map((experiment) => <option key={experiment.id} value={experiment.id}>{experiment.id.toUpperCase()}</option>)}</select></label>;
}

function ExperimentCard({ title, experiment, tone }: { title: string; experiment: Experiment; tone: "a" | "b" }) {
  const { t } = useI18n();
  return <SectionCard title={title} description={experiment.id.toUpperCase()} telemetry={tone === "a" ? "LINK A" : "LINK B"} tone={tone === "a" ? "cyan" : "blue"} className={`experiment-run-card experiment-run-card--${tone}`}><div className="run-card"><span className={`job-status job-status--${experiment.status}`}>{experiment.kind === "prepared" ? t("compare.preparedRun") : experimentStatus(experiment.status, t)}</span><strong>{experiment.id.toUpperCase()}</strong><p>{experiment.error ?? t("compare.parametersRead")}</p></div></SectionCard>;
}

function ComparisonTable({ fields, first, second }: { fields: ReadonlyArray<readonly [string, string]>; first: Experiment; second: Experiment }) {
  const { t } = useI18n();
  return <div className="comparison-table"><div><span>{t("compare.field")}</span><span>{t("compare.experimentA")}</span><span>{t("compare.experimentB")}</span></div>{fields.map(([key, label]) => { const left = valueFor(first, key); const right = valueFor(second, key); return <div className={left !== right ? "changed" : ""} key={key}><strong>{label}</strong><span>{displayValue(left, key, t)}</span><span>{displayValue(right, key, t)}</span></div>; })}</div>;
}

function valueFor(experiment: Experiment, key: string) { if (key === "training_time_seconds") return experiment.training_time_seconds; if (key in experiment.metrics.latest) return experiment.metrics.latest[key as keyof typeof experiment.metrics.latest]; if (key === "model") return experiment.parameters.model ?? experiment.parameters.model_variant; return experiment.parameters[key as keyof typeof experiment.parameters]; }
function displayValue(value: unknown, key: string, t: Translation) {
  if (value === undefined || value === null) return t("compare.notRecorded");
  if (key === "training_time_seconds") return t("compare.durationSeconds", { value: Number(value).toFixed(1) });
  if (key === "model") return modelVariantLabel(value);
  if (typeof value === "boolean") return value ? t("compare.on") : t("compare.off");
  if (typeof value === "number" && ["precision", "recall", "map50"].includes(key)) return value.toFixed(3);
  if (key === "dataset_percentage") return `${value}%`;
  return String(value);
}

function modelVariantLabel(value: unknown) {
  if (value === "yolo26n.pt" || value === "nano") return "Nano (yolo26n.pt)";
  if (value === "yolo26s.pt" || value === "small") return "Small (yolo26s.pt)";
  return String(value);
}

function outcomeSummary(first: Experiment, second: Experiment, t: Translation) {
  const left = first.metrics.latest.map50;
  const right = second.metrics.latest.map50;
  if (typeof left !== "number" || typeof right !== "number") return t("compare.recordedOutcomes");
  if (right > left) return t("compare.higherB");
  if (right < left) return t("compare.higherA");
  return t("compare.same");
}

function experimentStatus(status: string, t: Translation) {
  if (status === "queued") return t("train.statusQueued");
  if (status === "running") return t("train.statusRunning");
  if (status === "completed") return t("train.statusCompleted");
  if (status === "failed") return t("train.statusFailed");
  return t("train.statusUnknown");
}

function formatMetricDelta(first?: number, second?: number) {
  if (typeof first !== "number" || typeof second !== "number") return "WAITING";
  const delta = first - second;
  return `${delta >= 0 ? "+" : ""}${delta.toFixed(3)}`;
}
