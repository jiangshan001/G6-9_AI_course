import { MetricChart } from "../../charts/MetricChart";
import { MetricCard } from "../common/MetricCard";
import { StatusPanel } from "../common/StatusPanel";
import type { TrainingJob } from "../../types/api";

export function TrainingProgress({ job }: { job?: TrainingJob }) {
  if (!job) return <StatusPanel title="No training job has been started" detail="After the dataset is configured, start one local job to see actual progress and curves." />;
  const latest = job.recent_metrics.at(-1);
  const progress = job.current_epoch && job.total_epochs ? Math.min(100, Math.round(job.current_epoch / job.total_epochs * 100)) : undefined;
  const metrics = [["Precision", latest?.precision], ["Recall", latest?.recall], ["mAP@0.5", latest?.map50]] as const;
  return <><div className="job-summary"><span className={`job-status job-status--${job.status}`}>{job.status}</span><strong>{job.current_epoch && job.total_epochs ? `Epoch ${job.current_epoch} / ${job.total_epochs}` : "Waiting for first real result"}</strong>{typeof job.elapsed_time_seconds === "number" ? <span>{formatDuration(job.elapsed_time_seconds)} elapsed</span> : null}</div>{typeof progress === "number" ? <div className="progress-track" aria-label={`Training progress ${progress}%`}><i style={{ width: `${progress}%` }} /><span>{progress}% of recorded epochs</span></div> : null}{job.message ? <p className="job-message">{job.message}</p> : null}{metrics.some(([, value]) => typeof value === "number") ? <section className="metric-grid training-metrics">{metrics.filter(([, value]) => typeof value === "number").map(([label, value]) => <MetricCard key={label} label={label} value={value!.toFixed(3)} hint="Latest real training row" />)}</section> : null}<div className="chart-grid"><MetricChart title="Training Loss" metric="training_loss" data={job.recent_metrics} color="#53d6cf" /><MetricChart title="Validation mAP@0.5" metric="map50" data={job.recent_metrics} color="#8ca9ff" /></div></>;
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes}m ${Math.round(seconds % 60)}s` : `${Math.round(seconds)}s`;
}
