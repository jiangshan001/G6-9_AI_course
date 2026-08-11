import { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Scale } from "lucide-react";

import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useExperimentDetail } from "../hooks/useExperimentDetail";
import { api } from "../services/api";
import type { Experiment } from "../types/api";

const parameterFields = [["dataset_percentage", "Dataset Size"], ["epochs", "Epochs"], ["augmentation", "Augmentation"], ["image_size", "Image Size"], ["batch_size", "Batch Size"]] as const;
const resultFields = [["precision", "Precision"], ["recall", "Recall"], ["map50", "mAP@0.5"], ["training_time_seconds", "Training Time"]] as const;

export function ComparePage() {
  const resource = useAsyncResource(api.experiments, []);
  const completed = resource.data?.filter((item) => item.status === "completed") ?? [];
  const [firstId, setFirstId] = useState<string>();
  const [secondId, setSecondId] = useState<string>();
  useEffect(() => { if (completed.length >= 2) { setFirstId((value) => value ?? completed[0].id); setSecondId((value) => value ?? completed[1].id); } }, [completed]);
  const firstDetail = useExperimentDetail(firstId);
  const secondDetail = useExperimentDetail(secondId);
  const first = firstDetail.data ?? completed.find((item) => item.id === firstId);
  const second = secondDetail.data ?? completed.find((item) => item.id === secondId);
  const changed = useMemo(() => changedFields(first, second), [first, second]);

  return <AppShell eyebrow="EXPERIMENT COMPARE · LESSON 7" title="Compare evidence, not guesses">
    {resource.error || firstDetail.error || secondDetail.error ? <StatusPanel title="Experiment history unavailable" tone="error" detail="The local experiment folders could not be read." /> : null}
    {!resource.loading && !completed.length ? <EducationalEmptyState title="No Experiments Yet" introduction="To compare models you first need at least two real experiments." learningQuestion="Can we tell which change improved the model?" points={["Run one clear experiment.", "Record the settings and real results.", "Run a second experiment that changes as little as possible."]} status="Comparison status: Waiting for the first real experiment." /> : null}
    {!resource.loading && completed.length === 1 ? <EducationalEmptyState title="One Experiment So Far" introduction="A second real experiment is needed before the lab can compare Model A with Model B." learningQuestion="What single change will make the next comparison easier to explain?" status="Comparison status: Waiting for a second completed experiment." /> : null}
    {first && second ? <><SectionCard title="Experiment A vs Experiment B" description="Select two completed local experiment folders."><div className="compare-selectors"><ExperimentSelect label="Experiment A" value={firstId} experiments={completed} onChange={setFirstId} /><ArrowRightLeft size={25} /><ExperimentSelect label="Experiment B" value={secondId} experiments={completed} onChange={setSecondId} /></div></SectionCard><section className="two-column-grid"><ExperimentCard title="Experiment A" experiment={first} /><ExperimentCard title="Experiment B" experiment={second} /></section><SectionCard title="What Changed?" description="Highlighted rows are settings that differ between the two real experiment records."><ComparisonTable fields={parameterFields} first={first} second={second} /></SectionCard><SectionCard title="What Happened?" description={outcomeSummary(first, second)}><ComparisonTable fields={resultFields} first={first} second={second} /></SectionCard><SectionCard title="Fair Comparison" description="A comparison can describe an observed difference. It cannot automatically prove its cause."><div className={`fairness-panel ${changed.length === 1 ? "fairness-panel--fair" : ""}`}><Scale size={25} /><div><strong>{changed.length === 1 ? "FAIR COMPARISON" : "MULTIPLE VARIABLES CHANGED"}</strong><p>{changed.length === 1 ? `Only ${changed[0]} changed.` : "More than one setting changed, so it will be harder to explain what caused a different result."}</p></div></div></SectionCard></> : null}
  </AppShell>;
}
function ExperimentSelect({ label, value, experiments, onChange }: { label: string; value?: string; experiments: Experiment[]; onChange: (value: string) => void }) { return <label className="select-control"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{experiments.map((experiment) => <option key={experiment.id} value={experiment.id}>{experiment.id.toUpperCase()}</option>)}</select></label>; }
function ExperimentCard({ title, experiment }: { title: string; experiment: Experiment }) { return <SectionCard title={title} description={experiment.id.toUpperCase()}><div className="run-card"><span className={`job-status job-status--${experiment.status}`}>{experiment.kind === "prepared" ? "Prepared Classroom Run" : experiment.status}</span><strong>{experiment.id.toUpperCase()}</strong><p>{experiment.error ?? "Parameters and results below are read from local run files."}</p></div></SectionCard>; }
function ComparisonTable({ fields, first, second }: { fields: ReadonlyArray<readonly [string, string]>; first: Experiment; second: Experiment }) { return <div className="comparison-table"><div><span>Field</span><span>Experiment A</span><span>Experiment B</span></div>{fields.map(([key, label]) => { const left = valueFor(first, key); const right = valueFor(second, key); return <div className={left !== right ? "changed" : ""} key={key}><strong>{label}</strong><span>{displayValue(left, key)}</span><span>{displayValue(right, key)}</span></div>; })}</div>; }
function changedFields(first?: Experiment, second?: Experiment) { if (!first || !second) return []; return parameterFields.filter(([key]) => valueFor(first, key) !== valueFor(second, key)).map(([, label]) => label); }
function valueFor(experiment: Experiment, key: string) { if (key === "training_time_seconds") return experiment.training_time_seconds; if (key in experiment.metrics.latest) return experiment.metrics.latest[key as keyof typeof experiment.metrics.latest]; return experiment.parameters[key as keyof typeof experiment.parameters]; }
function displayValue(value: unknown, key: string) { if (value === undefined || value === null) return "Not recorded"; if (key === "training_time_seconds") return `${Number(value).toFixed(1)} s`; if (typeof value === "boolean") return value ? "On" : "Off"; if (typeof value === "number" && ["precision", "recall", "map50"].includes(key)) return value.toFixed(3); if (key === "dataset_percentage") return `${value}%`; return String(value); }
function outcomeSummary(first: Experiment, second: Experiment) { const left = first.metrics.latest.map50; const right = second.metrics.latest.map50; if (typeof left !== "number" || typeof right !== "number") return "Recorded outcomes will appear only when each real run writes its metrics."; if (right > left) return "Experiment B recorded a higher mAP@0.5 in this experiment. This does not by itself prove why."; if (right < left) return "Experiment A recorded a higher mAP@0.5 in this experiment. This does not by itself prove why."; return "The two experiments recorded the same mAP@0.5. Review all real metrics before drawing a conclusion."; }
