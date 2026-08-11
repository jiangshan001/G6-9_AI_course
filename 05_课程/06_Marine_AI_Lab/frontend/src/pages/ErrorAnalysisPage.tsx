import { useEffect, useMemo, useState } from "react";
import { RefreshCw, SearchCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { MetricCard } from "../components/common/MetricCard";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { ErrorDetail } from "../components/errors/ErrorDetail";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { api } from "../services/api";
import type { ErrorItem, ErrorReport } from "../types/api";

type OutcomeFilter = "all" | "false_positive" | "false_negative" | "wrong_class";

export function ErrorAnalysisPage() {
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
  const [nextIdea, setNextIdea] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<string>();
  useEffect(() => { if (evaluated.length && !experimentId) setExperimentId(evaluated[0].id); }, [evaluated, experimentId]);
  const filteredItems = useMemo(() => report?.items.filter((item) => outcomeFilter === "all" || item.outcomes.some((outcome) => outcome.outcome === outcomeFilter)) ?? [], [outcomeFilter, report]);

  async function loadReport(refresh = false) {
    if (!experimentId) return;
    setLoading(true); setError(undefined);
    try { const next = await api.errors(experimentId, refresh); setReport(next); setSelected(next.items[0]); setOutcomeFilter("all"); setHypotheses([]); setNote(""); setNextIdea(undefined); setSaved(undefined); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not inspect model errors."); } finally { setLoading(false); }
  }
  async function saveReflection() {
    if (!experimentId || !selected || !hypotheses.length) return;
    setSaving(true);
    try { const response = await api.saveReflection(experimentId, selected.id, hypotheses, note); setSaved(`Reflection saved locally (${response.reflection_count} total).`); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not save the reflection."); } finally { setSaving(false); }
  }
  function changeFilter(value: OutcomeFilter) { setOutcomeFilter(value); const next = report?.items.find((item) => value === "all" || item.outcomes.some((outcome) => outcome.outcome === value)); setSelected(next); setHypotheses([]); setNextIdea(undefined); setSaved(undefined); }
  const mistakeCount = Object.values(report?.summary ?? {}).reduce((total, value) => total + value, 0);
  const suggestion = nextSuggestion(nextIdea);

  return <AppShell eyebrow="ERROR DETECTIVE · LESSON 7" title="Investigate actual model mistakes">
    {system.error ? <StatusPanel title="Model status unavailable" tone="error" detail="The local backend could not verify trained model files." /> : null}
    {!experiments.loading && !system.loading && !evaluated.length ? <EducationalEmptyState title="No Completed Experiment Yet" introduction="After validation, this page will investigate real detection outcomes." points={["False Positives", "False Negatives", "Wrong Classes"]} status="Error analysis status: Waiting for a completed model and labelled evaluation images." /> : null}
    {evaluated.length ? <><SectionCard title="Error Detective" description="Error analysis uses real labelled validation or test images with IoU 0.50 matching."><div className="error-controls"><label className="select-control"><span>Experiment</span><select value={experimentId} onChange={(event) => { setExperimentId(event.target.value); setReport(undefined); setSelected(undefined); }}>{evaluated.map((experiment) => <option key={experiment.id} value={experiment.id}>{experiment.id.toUpperCase()}</option>)}</select></label><button className="button button--primary" type="button" onClick={() => void loadReport()} disabled={!experimentId || loading}><SearchCheck size={16} />{loading ? "Inspecting real images…" : "Inspect Errors"}</button><button className="button button--secondary" type="button" onClick={() => void loadReport(true)} disabled={!experimentId || loading}><RefreshCw size={16} />Recalculate</button></div></SectionCard>{error ? <StatusPanel title="Error analysis unavailable" tone="error" detail={error} /> : null}{report && !report.configured ? <StatusPanel title="Error analysis needs more setup" detail={report.reason} /> : null}{report?.configured ? <><section className="metric-grid error-metric-grid"><MetricCard label="Mistakes Found" value={mistakeCount} hint="Real unmatched outcomes" /><MetricCard label="False Negatives" value={report.summary.false_negative ?? 0} /><MetricCard label="False Positives" value={report.summary.false_positive ?? 0} /><MetricCard label="Wrong Classes" value={report.summary.wrong_class ?? 0} /></section><SectionCard title="Filter by Outcome" description="The software knows what happened. It does not automatically know why."><div className="outcome-filter">{(["all", "false_positive", "false_negative", "wrong_class"] as OutcomeFilter[]).map((value) => <button type="button" className={outcomeFilter === value ? "idea-choice active" : "idea-choice"} key={value} onClick={() => changeFilter(value)}>{readableOutcome(value)}</button>)}</div></SectionCard>{!report.items.length ? <StatusPanel title="No error samples were found in this evaluated batch" detail="This observed result is not proof that the model is perfect." tone="success" /> : null}{report.items.length && !filteredItems.length ? <StatusPanel title="No samples match this outcome filter" detail="Choose another outcome to inspect the available real errors." /> : null}{filteredItems.length ? <section className="error-workspace"><div className="error-list">{filteredItems.map((item) => <button type="button" key={item.id} className={selected?.id === item.id ? "error-item active" : "error-item"} onClick={() => { setSelected(item); setHypotheses([]); setNextIdea(undefined); setSaved(undefined); }}><strong>{item.filename}</strong><span>{item.outcomes.filter((outcome) => outcome.outcome !== "true_positive").map((outcome) => readableOutcome(outcome.outcome)).join(" · ")}</span></button>)}</div>{selected ? <ErrorDetail item={selected} hypotheses={hypotheses} note={note} nextIdea={nextIdea} saving={saving} saved={saved} onHypotheses={setHypotheses} onNote={setNote} onNextIdea={setNextIdea} onSave={() => void saveReflection()} onNextExperiment={() => navigate(suggestion ? `/train?suggestion=${encodeURIComponent(suggestion)}` : "/train")} /> : null}</section> : null}</> : <StatusPanel title="Ready to inspect real errors" detail="Choose a completed experiment, then request an evidence-based report." />}</> : null}
  </AppShell>;
}

function readableOutcome(value: string) { return value === "all" ? "All Outcomes" : value.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" "); }
function nextSuggestion(idea?: string) { if (idea === "Use more training data") return "more-data"; if (idea === "Use augmentation") return "augmentation"; if (idea === "Train for more epochs") return "more-epochs"; if (idea === "Add more examples of this class") return "more-examples"; if (idea === "Try a different confidence threshold") return "confidence"; return undefined; }
