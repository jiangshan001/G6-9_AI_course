import { useEffect, useMemo, useRef, useState } from "react";
import { CirclePlay, Cpu, Radar, ScanLine, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import type { ExperimentQuestionId } from "../app/experimentQuestions";
import { formatDeviceDisplay } from "../app/formatDevice";
import { useTrainingDraft } from "../app/TrainingDraftContext";
import { ExperimentQuestion } from "../components/training/ExperimentQuestion";
import { CurrentExperimentCard } from "../components/training/CurrentExperimentCard";
import { FairComparisonGuide } from "../components/training/FairComparisonGuide";
import { TrainingProgress } from "../components/training/TrainingProgress";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { TelemetryStrip } from "../components/common/TelemetryStrip";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { TrainingConfig, TrainingJob } from "../types/api";

export function TrainPage() {
  const { t } = useI18n();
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
    const update = async () => { try { const nextJob = await api.trainingJob(jobId); if (active) setJob(nextJob); } catch (requestError) { if (active) setError(requestError instanceof Error ? requestError.message : t("train.couldNotReadProgress")); } };
    void update();
    const timer = window.setInterval(() => void update(), 1500);
    return () => { active = false; window.clearInterval(timer); };
  }, [jobId, t]);

  async function startTraining() {
    setStarting(true); setError(undefined);
    try { const started = await api.startTraining(draft); setJobId(started.job_id); setJob({ job_id: started.job_id, experiment_id: started.experiment_id, status: started.status, recent_metrics: [], message: started.message }); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : t("train.cannotStart")); } finally { setStarting(false); }
  }

  const canStart = Boolean(dataset.data?.configured && system.data?.lab_status.base_model_available) && !starting && job?.status !== "running";
  const telemetry = useMemo(() => [
    { label: t("train.datasetSize"), value: `${draft.dataset_percentage}%`, icon: Radar },
    { label: t("train.epochs"), value: draft.epochs, icon: ScanLine, tone: "blue" as const },
    { label: t("train.augmentation"), value: draft.augmentation ? t("compare.on") : t("compare.off"), icon: SlidersHorizontal, tone: "amber" as const },
    { label: t("train.localMode"), value: formatDeviceDisplay(system.data?.device, t) ?? t("train.checkingHardware"), icon: Cpu, tone: "green" as const },
  ], [draft, system.data?.device, t]);
  const preflight = [
    { label: t("dataset.title"), ready: Boolean(dataset.data?.configured), detail: dataset.data?.configured ? t("dashboard.available") : t("train.datasetNotReady") },
    { label: t("dashboard.baseModel"), ready: Boolean(system.data?.lab_status.base_model_available), detail: system.data?.lab_status.base_model_available ? t("dashboard.available") : t("train.modelNotReady") },
    { label: t("train.localMode"), ready: Boolean(system.data?.device), detail: formatDeviceDisplay(system.data?.device, t) ?? t("train.checkingHardware") },
  ];
  return (
    <AppShell eyebrow={t("train.eyebrow")} title={t("train.title")} showWorkflowStepper>
      {suggestion ? <StatusPanel title={t("train.ideaCarriedTitle")} tone="success" detail={t("train.ideaCarriedBody")} /> : null}
      {dataset.data && !dataset.data.configured ? <StatusPanel title={t("train.datasetNotReady")} detail={t("train.datasetNotReadyBody")} /> : null}
      {system.data && !system.data.lab_status.base_model_available ? <StatusPanel title={t("train.modelNotReady")} detail={t("train.modelNotReadyBody")} /> : null}
      {error ? <StatusPanel title={t("train.unavailable")} tone="error" detail={error} /> : null}
      <TelemetryStrip items={telemetry} className="page-telemetry" />
      <section className="command-grid command-grid--train">
        <SectionCard title={t("train.ideaTitle")} description={t("train.ideaDescription")} telemetry={t("train.researchQuestion")} className="train-question-card">
          <ExperimentQuestion selected={question} onSelect={setQuestion} />
        </SectionCard>
        <SectionCard title={t("dashboard.checklist")} description={t("train.currentExperimentDescription")} telemetry={t("dashboard.checklist")} tone="amber" className="launch-check-card">
          <div className="launch-checklist">
            {preflight.map((item) => (
              <article className={item.ready ? "launch-check is-ready" : "launch-check"} key={item.label}>
                <strong>{item.label}</strong>
                <span>{item.detail}</span>
              </article>
            ))}
          </div>
          <button className="button button--primary button--large" type="button" onClick={() => void startTraining()} disabled={!canStart}>
            <CirclePlay size={18} />
            {starting ? t("train.starting") : t("train.start")}
          </button>
        </SectionCard>
      </section>
      <CurrentExperimentCard question={question} draft={draft} job={job} />
      <section className="two-column-grid training-grid">
        <SectionCard title={t("train.settings")} description={t("train.settingsDescription")} telemetry={t("train.parameterSummary")}>
          <div className="form-grid">
            <SelectControl label={t("train.datasetSize")} value={draft.dataset_percentage} onChange={(value) => setDraft({ ...draft, dataset_percentage: Number(value) as 25 | 50 | 100 })} options={[25, 50, 100].map((value) => ({ value, label: t("train.preparedData", { value }) }))} />
            <SelectControl label={t("train.epochs")} value={draft.epochs} onChange={(value) => setDraft({ ...draft, epochs: Number(value) })} options={[1, 3, 5, 10, 20].map((value) => ({ value, label: String(value) }))} />
            <label className="switch-row switch-row--form"><span>{t("train.augmentation")}</span><input type="checkbox" checked={draft.augmentation} onChange={(event) => setDraft({ ...draft, augmentation: event.target.checked })} /></label>
          </div>
          <details className="advanced-settings">
            <summary>{t("train.advanced")}</summary>
            <div className="form-grid">
              <SelectControl label={t("train.imageSize")} value={draft.image_size} onChange={(value) => setDraft({ ...draft, image_size: Number(value) as TrainingConfig["image_size"] })} options={[320, 416, 512, 640].map((value) => ({ value, label: `${value} px` }))} />
              <SelectControl label={t("train.batchSize")} value={draft.batch_size} onChange={(value) => setDraft({ ...draft, batch_size: Number(value) })} options={[1, 2, 4, 8].map((value) => ({ value, label: String(value) }))} />
            </div>
          </details>
        </SectionCard>
        <SectionCard title={t("train.localMode")} description={t("train.localModeDescription")} telemetry={t("train.localMode")} tone="blue">
          <div className="mode-callout">
            <Cpu size={26} />
            <div>
              <strong>{formatDeviceDisplay(system.data?.device, t) ?? t("train.checkingHardware")}</strong>
              <p>{t("train.classroomCpu")}</p>
            </div>
          </div>
          <div className="model-journey">
            <span>{t("train.journeyPretrained")}</span>
            <i />
            <span>{t("train.journeyFineTune")}</span>
            <i />
            <strong>{t("train.journeyDetector")}</strong>
          </div>
        </SectionCard>
      </section>
      <SectionCard title={t("train.fairGuide")} description={t("train.fairGuideDescription")} telemetry={t("compare.fairComparison")} tone="amber">
        {completed.length ? <><label className="select-control comparison-select"><span>{t("train.comparePlan")}</span><select value={previousId} onChange={(event) => setPreviousId(event.target.value)}>{completed.map((item) => <option value={item.id} key={item.id}>{item.id.toUpperCase()}</option>)}</select></label><FairComparisonGuide previous={previous} draft={draft} /></> : <FairComparisonGuide draft={draft} />}
      </SectionCard>
      <SectionCard title={t("train.progress")} description={t("train.progressDescription")} telemetry={t("train.progress")}><TrainingProgress job={job} /></SectionCard>
    </AppShell>
  );
}

function suggestionPlan(suggestion: string | null): { question: ExperimentQuestionId; settings: Partial<TrainingConfig> } | undefined {
  if (suggestion === "more-data") return { question: "more-data", settings: { dataset_percentage: 100 } };
  if (suggestion === "augmentation") return { question: "augmentation", settings: { augmentation: true } };
  if (suggestion === "more-epochs") return { question: "more-epochs", settings: { epochs: 10 } };
  return undefined;
}
type SelectControlProps = { label: string; value: string | number; onChange: (value: string) => void; options: Array<{ value: string | number; label: string }> };
function SelectControl({ label, value, onChange, options }: SelectControlProps) { return <label className="select-control"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>; }
