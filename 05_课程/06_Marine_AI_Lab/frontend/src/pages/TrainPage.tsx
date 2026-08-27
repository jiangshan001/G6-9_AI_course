import { useEffect, useRef, useState } from "react";
import { CirclePlay, FlaskConical, LoaderCircle } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import type { ExperimentQuestionId } from "../app/experimentQuestions";
import { useTrainingDraft } from "../app/TrainingDraftContext";
import { FairComparisonGuide } from "../components/training/FairComparisonGuide";
import { HypothesisEditor } from "../components/training/HypothesisEditor";
import { ModelJourney } from "../components/training/ModelJourney";
import { TrainingProgress } from "../components/training/TrainingProgress";
import { TrainingSettings } from "../components/training/TrainingSettings";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { Experiment, TrainingConfig, TrainingJob } from "../types/api";

export function TrainPage() {
  const { t } = useI18n();
  const dataset = useAsyncResource(api.datasetSummary, []);
  const variants = useAsyncResource(api.modelVariants, []);
  const experiments = useAsyncResource(api.experiments, []);
  const { draft, setDraft } = useTrainingDraft();
  const [searchParams] = useSearchParams();
  const [previousId, setPreviousId] = useState<string>();
  const [job, setJob] = useState<TrainingJob>();
  const [jobId, setJobId] = useState<string>();
  const [hypothesis, setHypothesis] = useState("");
  const [error, setError] = useState<string>();
  const [starting, setStarting] = useState(false);
  const reattachedJob = useRef(false);
  const appliedSuggestion = useRef(false);
  const completed = experiments.data?.filter((item) => item.status === "completed") ?? [];
  const previous = completed.find((item) => item.id === previousId);
  const activeVersion = dataset.data?.active_version;
  const baseTrainingImages = job?.base_training_images ?? dataset.data?.base_training_images ?? 0;
  const studentContribution = job?.student_contribution ?? dataset.data?.student_contribution ?? 0;
  const selectedBaseImages = baseTrainingImages
    ? Math.max(1, Math.round(baseTrainingImages * draft.dataset_percentage / 100))
    : 0;
  const effectiveTrainingImages = job?.effective_training_images ?? selectedBaseImages + studentContribution;

  useEffect(() => { if (completed.length) setPreviousId((value) => value ?? completed[0].id); }, [completed]);
  useEffect(() => {
    if (!variants.data?.length || variants.data.some((variant) => variant.id === draft.model)) return;
    setDraft({ ...draft, model: variants.data[0].id });
  }, [draft, setDraft, variants.data]);
  useEffect(() => {
    if (reattachedJob.current || jobId || !experiments.data) return;
    reattachedJob.current = true;
    const selected = experiments.data.find((experiment) => experiment.status === "queued" || experiment.status === "running") ?? experiments.data.find((experiment) => experiment.status === "completed");
    if (!selected) return;
    setJobId(selected.id);
    // Reattaching must not undo a setting carried over from Error Detective,
    // which is applied before the experiment list finishes loading.
    setDraft({ ...draftFromExperiment(selected, draft), ...suggestedSettings(searchParams.get("suggestion")) });
    setHypothesis(selected.hypothesis ?? "");
  }, [draft, experiments.data, jobId, searchParams, setDraft]);
  useEffect(() => {
    if (appliedSuggestion.current) return;
    appliedSuggestion.current = true;
    const suggestion = suggestedSettings(searchParams.get("suggestion"));
    if (suggestion) setDraft({ ...draft, ...suggestion });
  }, [draft, searchParams, setDraft]);
  useEffect(() => {
    if (!jobId) return;
    let active = true;
    const update = async () => {
      try {
        const next = await api.trainingJob(jobId);
        if (active) setJob(next);
      } catch (requestError) {
        if (active) setError(requestError instanceof Error ? requestError.message : t("train.couldNotReadProgress"));
      }
    };
    void update();
    const timer = window.setInterval(() => void update(), 1500);
    return () => { active = false; window.clearInterval(timer); };
  }, [jobId, t]);

  async function startTraining() {
    setStarting(true);
    setError(undefined);
    try {
      const started = await api.startTraining({ ...draft, hypothesis: hypothesis.trim() });
      setJobId(started.job_id);
      setJob({
        job_id: started.job_id,
        experiment_id: started.experiment_id,
        status: started.status,
        recent_metrics: [],
        message: started.message,
        base_training_images: started.base_training_images,
        student_contribution: started.student_contribution,
        effective_training_images: started.effective_training_images,
      });
      void experiments.reload();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("train.cannotStart"));
    } finally {
      setStarting(false);
    }
  }

  const modelReady = Boolean(variants.data?.some((variant) => variant.id === draft.model));
  const canStart = Boolean(dataset.data?.configured && activeVersion && modelReady && hypothesis.trim()) && !starting && job?.status !== "running";
  return (
    <AppShell eyebrow="TRAINING LAB" title="Watch the model learn" showWorkflowStepper>
      {dataset.data && !dataset.data.configured ? <StatusPanel title={t("train.datasetNotReady")} detail={t("train.datasetNotReadyBody")} /> : null}
      {variants.data && !variants.data.length ? <StatusPanel title="No verified local model variant" detail="Add an approved local model weight before starting real training." /> : null}
      {variants.data?.length && variants.data.every((variant) => !variant.available) ? <StatusPanel title="Official model weights will be prepared on first run" detail="The selected Nano or Small weight is loaded through Ultralytics and kept in the local cache. A real network or cache failure will stop the experiment honestly." /> : null}
      {error ? <StatusPanel title={t("train.unavailable")} tone="error" detail={error} /> : null}
      <section className="training-experience-grid">
        <aside className="training-experience-grid__controls">
          <SectionCard title="Experiment Setup" description="Basic settings show the variables students use most often." telemetry="BASIC / ADVANCED" className="training-setup-card">
            <TrainingSettings draft={draft} dataset={dataset.data} variants={variants.data ?? []} onChange={setDraft} />
          </SectionCard>
          <SectionCard title="One-variable Experiment Check" description="Compared with the most recent completed experiment." telemetry="FAIRNESS">
            {completed.length ? <label className="select-control comparison-select"><span>Compare with</span><select value={previousId} onChange={(event) => setPreviousId(event.target.value)}>{completed.map((item) => <option value={item.id} key={item.id}>{item.id.toUpperCase()}</option>)}</select></label> : null}
            <FairComparisonGuide previous={previous} draft={draft} activeVersionName={activeVersion?.name} />
          </SectionCard>
          <HypothesisEditor value={hypothesis} onChange={setHypothesis} experimentId={job?.experiment_id} />
        </aside>
        <div className="training-experience-grid__main">
          <ModelJourney job={job} />
          <section className="training-launch-panel">
            <div><span>Active Dataset Version</span><strong>{activeVersion?.name ?? "Checking local dataset"}</strong><small>{activeVersion ? `Base Training: ${selectedBaseImages} | Student Contribution: +${studentContribution} | Effective Training: ${effectiveTrainingImages}. Validation and test stay frozen.` : "Training stays unavailable until a local dataset is configured."}</small></div>
            <button className="button button--primary training-launch-panel__button" type="button" onClick={() => void startTraining()} disabled={!canStart}>
              {starting ? <LoaderCircle className="spin" size={18} /> : <CirclePlay size={18} />}
              {starting ? "Starting local job" : "Start Real Training"}
            </button>
          </section>
          {!hypothesis.trim() ? <div className="training-hypothesis-note"><FlaskConical size={16} /> Add a hypothesis before starting so you can revisit it after training.</div> : null}
          <SectionCard title="Training Progress and Curves" description="Loss, precision, recall, and mAP come from the local Ultralytics result file only." telemetry={job?.status?.toUpperCase() ?? "WAITING"} className="training-progress-card">
            <TrainingProgress job={job} />
          </SectionCard>
        </div>
      </section>
    </AppShell>
  );
}

function draftFromExperiment(experiment: Experiment, current: TrainingConfig): TrainingConfig {
  const fields: Array<keyof TrainingConfig> = ["model", "dataset_percentage", "epochs", "image_size", "batch_size", "augmentation", "optimizer", "learning_rate", "patience", "random_seed"];
  return fields.reduce<TrainingConfig>((next, field) => experiment.parameters[field] === undefined ? next : { ...next, [field]: experiment.parameters[field] as TrainingConfig[typeof field] }, current);
}

function suggestedSettings(suggestion: string | null): Partial<TrainingConfig> | undefined {
  if (suggestion === "more-data") return { dataset_percentage: 100 };
  if (suggestion === "augmentation") return { augmentation: true };
  if (suggestion === "more-epochs") return { epochs: 10 };
  return undefined;
}
