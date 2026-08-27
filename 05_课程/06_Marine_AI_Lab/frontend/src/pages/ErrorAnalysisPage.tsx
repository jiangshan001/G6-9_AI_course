import { useEffect, useMemo, useState } from "react";
import { FileWarning, Radar, RefreshCw, SearchCheck, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { ExperimentHypothesis } from "../components/common/ExperimentHypothesis";
import { MetricCard } from "../components/common/MetricCard";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { TelemetryStrip } from "../components/common/TelemetryStrip";
import { ErrorDetail, type NextExperimentIdea } from "../components/errors/ErrorDetail";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { ErrorItem, ErrorReport } from "../types/api";

type OutcomeFilter = "all" | "false_positive" | "false_negative" | "wrong_class";

export function ErrorAnalysisPage() {
  const { t } = useI18n();
  const experiments = useAsyncResource(api.experiments, []);
  const system = useAsyncResource(api.system, []);
  const evaluated = useMemo(() => experiments.data?.filter((item) => system.data?.lab_status.prediction_experiment_ids.includes(item.id)) ?? [], [experiments.data, system.data]);
  const navigate = useNavigate();
  const [experimentId, setExperimentId] = useState<string>();
  const [report, setReport] = useState<ErrorReport>();
  const [selected, setSelected] = useState<ErrorItem>();
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>("all");
  const [hypotheses, setHypotheses] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [nextIdea, setNextIdea] = useState<NextExperimentIdea>();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<string>();
  useEffect(() => { if (evaluated.length && !experimentId) setExperimentId(evaluated[0].id); }, [evaluated, experimentId]);
  const filteredItems = useMemo(() => report?.items.filter((item) => outcomeFilter === "all" || item.outcomes.some((outcome) => outcome.outcome === outcomeFilter)) ?? [], [outcomeFilter, report]);
  const selectedExperiment = evaluated.find((experiment) => experiment.id === experimentId);

  async function loadReport(refresh = false) {
    if (!experimentId) return;
    setLoading(true); setError(undefined);
    try { const next = await api.errors(experimentId, refresh); setReport(next); setSelected(next.items[0]); setOutcomeFilter("all"); setHypotheses([]); setNote(""); setNextIdea(undefined); setSaved(undefined); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : t("errors.couldNotInspect")); } finally { setLoading(false); }
  }
  async function saveReflection() {
    if (!experimentId || !selected || !hypotheses.length) return;
    setSaving(true);
    try { const response = await api.saveReflection(experimentId, selected.id, hypotheses, note); setSaved(t("errors.saved", { count: response.reflection_count })); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : t("errors.couldNotSave")); } finally { setSaving(false); }
  }
  function changeFilter(value: OutcomeFilter) { setOutcomeFilter(value); const next = report?.items.find((item) => value === "all" || item.outcomes.some((outcome) => outcome.outcome === value)); setSelected(next); setHypotheses([]); setNextIdea(undefined); setSaved(undefined); }
  const mistakeCount = Object.values(report?.summary ?? {}).reduce((total, value) => total + value, 0);
  const suggestion = nextSuggestion(nextIdea);
  const telemetry = [
    { label: t("errors.experiment"), value: experimentId?.toUpperCase() ?? "NO MODEL", icon: Radar },
    { label: t("errors.mistakes"), value: report?.configured ? mistakeCount : "WAITING", icon: FileWarning, tone: "coral" as const },
    { label: t("errors.filter"), value: readableOutcome(outcomeFilter, t), icon: ShieldAlert, tone: "amber" as const },
  ];

  return (
    <AppShell eyebrow={t("errors.eyebrow")} title={t("errors.title")} showWorkflowStepper>
      {system.error ? <StatusPanel title={t("common.modelStatusUnavailable")} tone="error" detail={t("common.modelStatusUnavailableBody")} /> : null}
      {!experiments.loading && !system.loading && !evaluated.length ? (
        <EducationalEmptyState
          title={t("errors.noModel")}
          introduction={t("errors.noModelBody")}
          points={[t("errors.falsePositive"), t("errors.falseNegative"), t("errors.wrongClass")]}
          status={t("errors.status")}
        />
      ) : null}
      {evaluated.length ? (
        <>
          <TelemetryStrip items={telemetry} className="page-telemetry" />
          <SectionCard title={t("errors.detective")} description={t("errors.detectiveDescription")} telemetry={t("errors.detective")} className="forensic-console">
            <div className="error-controls">
              <label className="select-control">
                <span>{t("errors.experiment")}</span>
                <select value={experimentId} onChange={(event) => { setExperimentId(event.target.value); setReport(undefined); setSelected(undefined); }}>
                  {evaluated.map((experiment) => <option key={experiment.id} value={experiment.id}>{experiment.id.toUpperCase()}</option>)}
                </select>
              </label>
              <button className="button button--primary" type="button" onClick={() => void loadReport()} disabled={!experimentId || loading}>
                <SearchCheck size={16} />
                {loading ? t("errors.inspecting") : t("errors.inspect")}
              </button>
              <button className="button button--secondary" type="button" onClick={() => void loadReport(true)} disabled={!experimentId || loading}><RefreshCw size={16} />{t("errors.recalculate")}</button>
            </div>
          </SectionCard>
          {selectedExperiment ? <ExperimentHypothesis experiment={selectedExperiment} title="Hypothesis before training" /> : null}
          {error ? <StatusPanel title={t("errors.unavailable")} tone="error" detail={error} /> : null}
          {report && !report.configured ? <StatusPanel title={t("errors.needsSetup")} detail={report.reason} /> : null}
          {report?.configured ? (
            <>
              <section className="metric-grid error-metric-grid">
                <MetricCard label={t("errors.mistakes")} value={mistakeCount} hint={mistakeHint(report.prediction_confidence_threshold, t)} tone="coral" />
                <MetricCard label={t("errors.falseNegative")} value={report.summary.false_negative ?? 0} tone="amber" />
                <MetricCard label={t("errors.falsePositive")} value={report.summary.false_positive ?? 0} tone="coral" />
                <MetricCard label={t("errors.wrongClass")} value={report.summary.wrong_class ?? 0} tone="blue" />
              </section>
              {report.capped_images ? <StatusPanel title="Counted up to the per-image detection limit" detail={`${report.capped_images} of the inspected images reached the limit of ${report.max_detections_per_image} detections, so the mistake counts for those images are a lower bound. A model that predicts this many boxes is still very undertrained.`} /> : null}
              <SectionCard title={t("errors.filter")} description={t("errors.filterDescription")} telemetry={t("errors.filter")} tone="amber">
                <div className="outcome-filter">
                  {(["all", "false_positive", "false_negative", "wrong_class"] as OutcomeFilter[]).map((value) => <button type="button" className={outcomeFilter === value ? "idea-choice active" : "idea-choice"} key={value} onClick={() => changeFilter(value)}>{readableOutcome(value, t)}</button>)}
                </div>
              </SectionCard>
              {!report.items.length ? <StatusPanel title={t("errors.noSamples")} detail={t("errors.noSamplesBody")} tone="success" /> : null}
              {report.items.length && !filteredItems.length ? <StatusPanel title={t("errors.noMatches")} detail={t("errors.noMatchesBody")} /> : null}
              {filteredItems.length ? (
                <section className="error-workspace forensic-workspace">
                  <div className="error-list">
                    {filteredItems.map((item) => <button type="button" key={item.id} className={selected?.id === item.id ? "error-item active" : "error-item"} onClick={() => { setSelected(item); setHypotheses([]); setNextIdea(undefined); setSaved(undefined); }}><strong>{item.filename}</strong><span>{summarizeOutcomes(item, t)}</span></button>)}
                  </div>
                  {selected ? <ErrorDetail item={selected} hypotheses={hypotheses} note={note} nextIdea={nextIdea} saving={saving} saved={saved} onHypotheses={setHypotheses} onNote={setNote} onNextIdea={setNextIdea} onSave={() => void saveReflection()} onNextExperiment={() => navigate(suggestion ? `/train?suggestion=${encodeURIComponent(suggestion)}` : "/train")} /> : null}
                </section>
              ) : null}
            </>
          ) : <StatusPanel title={t("errors.ready")} detail={t("errors.readyBody")} />}
        </>
      ) : null}
    </AppShell>
  );
}

function mistakeHint(threshold: number | undefined, t: (key: string) => string) {
  const base = t("errors.mistakesHint");
  return typeof threshold === "number" ? `${base} · CONFIDENCE ≥ ${threshold.toFixed(2)}` : base;
}

function readableOutcome(value: string, t: (key: string) => string) {
  if (value === "all") return t("errors.all");
  if (value === "false_positive") return t("errors.falsePositive");
  if (value === "false_negative") return t("errors.falseNegative");
  if (value === "wrong_class") return t("errors.wrongClass");
  return value;
}

function summarizeOutcomes(item: ErrorItem, t: (key: string) => string) {
  const counts = item.outcomes.reduce<Record<string, number>>((summary, outcome) => {
    if (outcome.outcome !== "true_positive") summary[outcome.outcome] = (summary[outcome.outcome] ?? 0) + 1;
    return summary;
  }, {});
  return Object.entries(counts).map(([outcome, count]) => `${readableOutcome(outcome, t)} × ${count}`).join(" · ");
}

function nextSuggestion(idea?: NextExperimentIdea) {
  if (idea === "more-data") return "more-data";
  if (idea === "augmentation") return "augmentation";
  if (idea === "more-epochs") return "more-epochs";
  return undefined;
}
