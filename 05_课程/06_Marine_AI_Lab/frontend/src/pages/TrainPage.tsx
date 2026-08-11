import { useEffect, useRef, useState } from "react";
import { CirclePlay, Cpu } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { useTrainingDraft } from "../app/TrainingDraftContext";
import { ExperimentQuestion, type ExperimentQuestionId } from "../components/training/ExperimentQuestion";
import { FairComparisonGuide } from "../components/training/FairComparisonGuide";
import { TrainingProgress } from "../components/training/TrainingProgress";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { api } from "../services/api";
import type { TrainingConfig, TrainingJob } from "../types/api";

export function TrainPage() {
  const dataset = useAsyncResource(api.datasetSummary, []);
  const system = useAsyncResource(api.system, []);
  const experiments = useAsyncResource(api.experiments, []);
  const { draft, setDraft } = useTrainingDraft();
  const [searchParams] = useSearchParams();
  const [question, setQuestion] = useState<ExperimentQuestionId>("custom");
  const [previousId, setPreviousId] = useState<string>();
  const [job, setJob] = useState<TrainingJob>();
  const [jobId, setJobId] = useState<string>();
  const [error, setError] = useState<string>();
  const [starting, setStarting] = useState(false);
  const appliedSuggestion = useRef(false);
  const completed = experiments.data?.filter((item) => item.status === "completed") ?? [];
  const previous = completed.find((item) => item.id === previousId);
  const suggestion = searchParams.get("suggestion");

  useEffect(() => { if (completed.length) setPreviousId((value) => value ?? completed[0].id); }, [completed]);
  useEffect(() => {
    if (appliedSuggestion.current) return;
    appliedSuggestion.current = true;
    const next = suggestionPlan(suggestion);
    if (!next) return;
    setQuestion(next.question);
    setDraft({ ...draft, ...next.settings });
  }, [draft, setDraft, suggestion]);
  useEffect(() => {
    if (!jobId) return;
    let active = true;
    const update = async () => { try { const nextJob = await api.trainingJob(jobId); if (active) setJob(nextJob); } catch (requestError) { if (active) setError(requestError instanceof Error ? requestError.message : "Could not read training progress."); } };
    void update();
    const timer = window.setInterval(() => void update(), 1500);
    return () => { active = false; window.clearInterval(timer); };
  }, [jobId]);

  async function startTraining() {
    setStarting(true); setError(undefined);
    try { const started = await api.startTraining(draft); setJobId(started.job_id); setJob({ job_id: started.job_id, experiment_id: started.experiment_id, status: started.status, recent_metrics: [], message: started.message }); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Training could not start."); } finally { setStarting(false); }
  }

  const canStart = Boolean(dataset.data?.configured && system.data?.lab_status.base_model_available) && !starting && job?.status !== "running";
  return <AppShell eyebrow="TRAINING LAB · LESSON 6" title="Fine-tune a model locally">
    {suggestion ? <StatusPanel title="Experiment idea carried from Error Detective" tone="success" detail="The plan below has been pre-filled only where a training setting fits the selected idea." /> : null}
    {dataset.data && !dataset.data.configured ? <StatusPanel title="Dataset Not Ready" detail="A teacher needs to prepare the classroom dataset before a real training run can start." /> : null}
    {system.data && !system.data.lab_status.base_model_available ? <StatusPanel title="Base Model Not Downloaded" detail="A teacher needs to prepare the approved YOLO26n pretrained weight before training." /> : null}
    {error ? <StatusPanel title="Training unavailable" tone="error" detail={error} /> : null}
    <SectionCard title="What are you testing?" description="Choose one question, then make the smallest deliberate change."><ExperimentQuestion selected={question} onSelect={setQuestion} /></SectionCard>
    <section className="two-column-grid training-grid"><SectionCard title="Experiment settings" description="Focus on how much data, how long the model learns, and whether augmentation changes the result."><div className="form-grid"><SelectControl label="Dataset Size" value={draft.dataset_percentage} onChange={(value) => setDraft({ ...draft, dataset_percentage: Number(value) as 25 | 50 | 100 })} options={[25, 50, 100].map((value) => ({ value, label: `${value}% of prepared training data` }))} /><SelectControl label="Epochs" value={draft.epochs} onChange={(value) => setDraft({ ...draft, epochs: Number(value) })} options={[1, 3, 5, 10, 20].map((value) => ({ value, label: String(value) }))} /><label className="switch-row switch-row--form"><span>Augmentation</span><input type="checkbox" checked={draft.augmentation} onChange={(event) => setDraft({ ...draft, augmentation: event.target.checked })} /></label></div><details className="advanced-settings"><summary>Advanced Settings</summary><div className="form-grid"><SelectControl label="Image Size" value={draft.image_size} onChange={(value) => setDraft({ ...draft, image_size: Number(value) as TrainingConfig["image_size"] })} options={[320, 416, 512, 640].map((value) => ({ value, label: `${value} px` }))} /><SelectControl label="Batch Size" value={draft.batch_size} onChange={(value) => setDraft({ ...draft, batch_size: Number(value) })} options={[1, 2, 4, 8].map((value) => ({ value, label: String(value) }))} /></div></details><button className="button button--primary button--large" type="button" onClick={() => void startTraining()} disabled={!canStart}><CirclePlay size={18} />{starting ? "Starting local job…" : "Start Real Training"}</button></SectionCard><SectionCard title="Local training mode" description="Hardware is detected automatically; students never need to select it."><div className="mode-callout"><Cpu size={26} /><div><strong>{system.data?.device.display_name ?? "Checking local hardware"}</strong><p>Classroom CPU mode is the safe fallback. Timing presets are not shown until this machine has been benchmarked.</p></div></div><div className="model-journey"><span>Pretrained Model</span><i /><span>Fine-tune on Marine Debris Data</span><i /><strong>Our Marine Debris Detector</strong></div></SectionCard></section>
    <SectionCard title="Fair experiment guidance" description="This is guidance, not a restriction. Real outcomes can still be compared carefully.">{completed.length ? <><label className="select-control comparison-select"><span>Compare this plan with</span><select value={previousId} onChange={(event) => setPreviousId(event.target.value)}>{completed.map((item) => <option value={item.id} key={item.id}>{item.id.toUpperCase()}</option>)}</select></label><FairComparisonGuide previous={previous} draft={draft} /></> : <FairComparisonGuide draft={draft} />}</SectionCard>
    <SectionCard title="Training Progress" description="Charts and values appear only after the local training process writes real result rows."><TrainingProgress job={job} /></SectionCard>
  </AppShell>;
}

function suggestionPlan(suggestion: string | null): { question: ExperimentQuestionId; settings: Partial<TrainingConfig> } | undefined {
  if (suggestion === "more-data") return { question: "more-data", settings: { dataset_percentage: 100 } };
  if (suggestion === "augmentation") return { question: "augmentation", settings: { augmentation: true } };
  if (suggestion === "more-epochs") return { question: "more-epochs", settings: { epochs: 10 } };
  return undefined;
}
type SelectControlProps = { label: string; value: string | number; onChange: (value: string) => void; options: Array<{ value: string | number; label: string }> };
function SelectControl({ label, value, onChange, options }: SelectControlProps) { return <label className="select-control"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>; }
