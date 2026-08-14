import { useI18n } from "../../i18n/I18nProvider";
import type { TrainingJob } from "../../types/api";
import { MetricChart } from "../../charts/MetricChart";
import { MetricCard } from "../common/MetricCard";
import { StatusPanel } from "../common/StatusPanel";

export function TrainingProgress({ job }: { job?: TrainingJob }) {
  const { t } = useI18n();

  if (!job) return <StatusPanel title={t("train.noJob")} detail={t("train.noJobBody")} />;

  const latest = job.recent_metrics.at(-1);
  const progress = job.current_epoch && job.total_epochs ? Math.min(100, Math.round(job.current_epoch / job.total_epochs * 100)) : undefined;
  const metrics = [
    [t("train.loss"), latest?.training_loss],
    [t("train.precision"), latest?.precision],
    [t("train.recall"), latest?.recall],
    [t("compare.map50"), latest?.map50],
    ["mAP@0.5:0.95", latest?.map50_95],
  ] as const;

  return (
    <>
      <div className="job-summary">
        <span className={`job-status job-status--${job.status}`}>{trainingStatus(job.status, t)}</span>
        <strong>{job.current_epoch && job.total_epochs ? t("train.currentEpoch", { current: job.current_epoch, total: job.total_epochs }) : t("train.waitingFirstResult")}</strong>
        {typeof job.elapsed_time_seconds === "number" ? <span>{t("train.elapsed", { value: formatDuration(job.elapsed_time_seconds, t) })}</span> : null}
      </div>
      {typeof progress === "number" ? (
        <div className="progress-track" aria-label={t("train.recordedEpochs", { value: progress })}>
          <i style={{ width: `${progress}%` }} />
          <span>{t("train.recordedEpochs", { value: progress })}</span>
        </div>
      ) : null}
      {job.message ? <p className="job-message">{job.message}</p> : null}
      {metrics.some(([, value]) => typeof value === "number") ? (
        <section className="metric-grid training-metrics">
          {metrics.filter(([, value]) => typeof value === "number").map(([label, value]) => (
            <MetricCard key={label} label={label} value={value!.toFixed(3)} hint={t("train.latestMetric")} />
          ))}
        </section>
      ) : null}
      <div className="chart-grid training-curve-grid">
        <MetricChart title={t("train.loss")} metric="training_loss" data={job.recent_metrics} color="#0f9fb2" />
        <MetricChart title={t("train.precision")} metric="precision" data={job.recent_metrics} color="#55d9d1" />
        <MetricChart title={t("train.recall")} metric="recall" data={job.recent_metrics} color="#7dd8c0" />
        <MetricChart title={t("train.map")} metric="map50" data={job.recent_metrics} color="#6abce9" />
      </div>
    </>
  );
}

function trainingStatus(status: string, t: (key: string) => string) {
  if (status === "queued") return t("train.statusQueued");
  if (status === "running") return t("train.statusRunning");
  if (status === "completed") return t("train.statusCompleted");
  if (status === "failed") return t("train.statusFailed");
  return t("train.statusUnknown");
}

function formatDuration(seconds: number, t?: (key: string, values?: Record<string, number>) => string) {
  const minutes = Math.floor(seconds / 60);
  const values = { minutes, seconds: Math.round(seconds % 60) };
  if (!t) return minutes ? `${values.minutes}m ${values.seconds}s` : `${Math.round(seconds)}s`;
  return minutes ? t("train.durationMinutesSeconds", values) : t("train.durationSeconds", { seconds: Math.round(seconds) });
}
