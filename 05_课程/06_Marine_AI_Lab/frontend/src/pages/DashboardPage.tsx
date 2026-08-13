import { lazy, Suspense } from "react";
import { ArrowRight, Check, CircleAlert, FlaskConical, PlayCircle, Radar, ScanLine, SlidersHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

import { useImmersion } from "../app/ImmersionContext";
import { LearningCycle } from "../components/dashboard/LearningCycle";
import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { Experiment, LabStatus } from "../types/api";

const AbyssCommandScene = lazy(async () => ({
  default: (await import("../components/visuals/AbyssCommandScene")).AbyssCommandScene,
}));

export function DashboardPage() {
  const { t } = useI18n();
  const { immersive, supportsWebGL } = useImmersion();
  const system = useAsyncResource(api.system, []);
  const dataset = useAsyncResource(api.datasetSummary, []);
  const experiments = useAsyncResource(api.experiments, []);
  const status = system.data?.lab_status;
  const latestExperiment = experiments.data?.[0];
  const reducedMotion = useReducedMotion();
  const next = getNextAction(status, t);
  const readiness = getReadiness(status, t);
  const heroSignals = [
    {
      icon: Radar,
      label: t("dashboard.dataset"),
      value: status?.dataset_ready ? t("dashboard.available") : t("dashboard.waitingTeacher"),
    },
    {
      icon: ScanLine,
      label: t("dashboard.experiments"),
      value: String(status?.completed_experiments ?? 0),
    },
    {
      icon: FlaskConical,
      label: t("dashboard.prediction"),
      value: status?.prediction_ready ? t("dashboard.available") : t("dashboard.notStarted"),
    },
  ];
  const sceneEnabled = immersive && supportsWebGL;

  return (
    <AppShell eyebrow={t("dashboard.eyebrow")} title={t("dashboard.title")}>
      <section className="dashboard-hero">
        <div className="dashboard-hero__copy">
          <div className="dashboard-hero__headline">
            <span className="eyebrow">{t("dashboard.heroEyebrow")}</span>
            <h2>{t("dashboard.heroTitle")}</h2>
            <p>{t("dashboard.heroBody")}</p>
          </div>
          <div className="hero-diagnostics" aria-label={t("app.telemetry")}>
            {heroSignals.map(({ icon: Icon, label, value }) => (
              <div className="hero-diagnostic" key={label}>
                <span className="hero-diagnostic__label">
                  <Icon size={15} aria-hidden="true" />
                  {label}
                </span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="dashboard-hero__scene">
          {sceneEnabled ? (
            <Suspense fallback={<SceneFallback />}>
              <AbyssCommandScene />
            </Suspense>
          ) : (
            <SceneFallback />
          )}
          <div className="dashboard-hero__overlay">
            <span>{t("dashboard.commandDeck")}</span>
            <strong>{t("dashboard.liveLocalSignals")}</strong>
            <small>{t("dashboard.sceneCaption")}</small>
          </div>
        </div>
      </section>

      {!system.loading && (!status?.dataset_ready || !status?.base_model_available) ? (
        <StatusPanel title={t("dashboard.setupTitle")} detail={t("dashboard.setupBody")} />
      ) : null}
      {system.error ? <StatusPanel title={t("common.backendUnavailable")} tone="error" detail={t("common.backendUnavailableBody")} /> : null}

      <section className="workspace-command-grid">
        <motion.article
          className="workspace-panel workspace-panel--task"
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.24, delay: reducedMotion ? 0 : 0.04 }}
        >
          <span className="eyebrow">{t("dashboard.nextAction")}</span>
          <h2>{next.title}</h2>
          <p>{next.body}</p>
          <Link to={next.path} className="button button--primary">
            <PlayCircle size={16} />
            {next.button}
            <ArrowRight size={15} />
          </Link>
        </motion.article>
        <section className="workspace-panel readiness-panel" aria-label={t("dashboard.checklist")}>
          <span className="eyebrow">{t("dashboard.checklist")}</span>
          <div>
            {readiness.map((item) => (
              <div className={item.complete ? "readiness-item is-complete" : "readiness-item"} key={item.label}>
                {item.complete ? <Check size={16} aria-hidden="true" /> : <CircleAlert size={16} aria-hidden="true" />}
                <span>{item.label}</span>
                <small>{item.detail}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="workspace-panel latest-experiment-panel">
          <span className="eyebrow">{t("dashboard.latestExperiment")}</span>
          {latestExperiment ? <LatestExperiment experiment={latestExperiment} /> : <NoExperiment />}
        </section>
      </section>

      <SectionCard title={t("dashboard.learningCycle")} description={t("dashboard.learningCycleDescription")} className="tuning-loop-card">
        <LearningCycle status={status} />
      </SectionCard>

      {!dataset.loading && dataset.data && !dataset.data.configured ? (
        <EducationalEmptyState
          title={t("dashboard.datasetNotReady")}
          introduction={t("dashboard.datasetNotReadyBody")}
          learningQuestion={t("dashboard.learningQuestion")}
          points={[t("dashboard.pointImages"), t("dashboard.pointBalance"), t("dashboard.pointSubset")]}
          status={t("dashboard.status")}
          action={<button className="button button--secondary" type="button" onClick={() => void dataset.reload()}>{t("dashboard.checkAgain")}</button>}
        />
      ) : null}
    </AppShell>
  );
}

function SceneFallback() {
  return <div className="abyss-scene abyss-scene--fallback" aria-hidden="true" />;
}

function LatestExperiment({ experiment }: { experiment: Experiment }) {
  const { t } = useI18n();
  const parameters = [
    [t("train.datasetSize"), `${experiment.parameters.dataset_percentage ?? "?"}%`],
    [t("train.epochs"), experiment.parameters.epochs ?? "?"],
    [t("train.augmentation"), experiment.parameters.augmentation === undefined ? "?" : experiment.parameters.augmentation ? t("compare.on") : t("compare.off")],
  ];
  const map50 = experiment.metrics.latest.map50;
  const target = experiment.status === "completed" ? "/compare" : "/train";

  return (
    <div className="latest-experiment">
      <div className="latest-experiment__heading">
        <strong>{experiment.id.toUpperCase()}</strong>
        <span className={`job-status job-status--${experiment.status}`}>{experiment.status === "completed" ? t("train.statusCompleted") : experiment.status === "running" ? t("train.statusRunning") : t("train.statusQueued")}</span>
      </div>
      <div className="latest-experiment__parameters">
        {parameters.map(([label, value]) => <span key={label}><small>{label}</small><strong>{value}</strong></span>)}
      </div>
      <p>{typeof map50 === "number" ? `${t("compare.map50")}: ${map50.toFixed(3)}` : t("dashboard.latestPending")}</p>
      <Link to={target} className="text-link"><SlidersHorizontal size={15} />{t("dashboard.viewLatestExperiment")}<ArrowRight size={15} /></Link>
    </div>
  );
}

function NoExperiment() {
  const { t } = useI18n();
  return (
    <div className="latest-experiment latest-experiment--empty">
      <FlaskConical size={24} aria-hidden="true" />
      <strong>{t("dashboard.noLatestExperiment")}</strong>
      <p>{t("dashboard.noLatestExperimentBody")}</p>
      <Link to="/train" className="text-link"><SlidersHorizontal size={15} />{t("dashboard.startFirstExperiment")}<ArrowRight size={15} /></Link>
    </div>
  );
}

function getNextAction(status: LabStatus | undefined, t: (key: string) => string) {
  if (!status?.dataset_ready) return { title: t("workflow.dataset"), body: t("dashboard.nextDataset"), path: "/dataset", button: t("dashboard.startDataset") };
  if (!status.base_model_available) return { title: t("dashboard.baseModel"), body: t("dashboard.nextModel"), path: "/train", button: t("dashboard.continue") };
  if (!status.completed_experiments) return { title: t("workflow.train"), body: t("dashboard.nextTrain"), path: "/train", button: t("dashboard.continue") };
  if (status.completed_experiments < 2) return { title: t("workflow.compare"), body: t("dashboard.nextCompare"), path: "/train", button: t("dashboard.continue") };
  if (!status.prediction_ready) return { title: t("workflow.test"), body: t("dashboard.nextTest"), path: "/test", button: t("dashboard.continue") };
  return { title: t("workflow.analyze"), body: t("dashboard.nextAnalyze"), path: "/errors", button: t("dashboard.continue") };
}

function getReadiness(status: LabStatus | undefined, t: (key: string) => string) {
  return [
    { label: t("dashboard.dataset"), complete: Boolean(status?.dataset_ready), detail: status?.dataset_ready ? t("dashboard.available") : t("dashboard.waitingTeacher") },
    { label: t("dashboard.baseModel"), complete: Boolean(status?.base_model_available), detail: status?.base_model_available ? t("dashboard.available") : t("dashboard.notDownloaded") },
    { label: t("dashboard.experiments"), complete: Boolean(status?.completed_experiments), detail: status?.completed_experiments ? `${status.completed_experiments}` : t("dashboard.notStarted") },
    { label: t("dashboard.prediction"), complete: Boolean(status?.prediction_ready), detail: status?.prediction_ready ? t("dashboard.available") : t("dashboard.notStarted") },
  ];
}
