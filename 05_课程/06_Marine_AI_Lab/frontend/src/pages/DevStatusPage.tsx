import { RefreshCw } from "lucide-react";

import { MetricCard } from "../components/common/MetricCard";
import { SectionCard } from "../components/common/SectionCard";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { api } from "../services/api";

export function DevStatusPage() {
  const backend = useAsyncResource(api.health, []);
  const system = useAsyncResource(api.system, []);
  const diagnostics = useAsyncResource(api.developmentStatus, []);
  const status = diagnostics.data ?? system.data?.lab_status;
  const refresh = () => { void backend.reload(); void system.reload(); void diagnostics.reload(); };
  return <AppShell eyebrow="DEVELOPMENT ONLY" title="Integration Status"><SectionCard title="Local capability checks" description="This page is intentionally not linked from the student navigation." action={<button className="button button--secondary" type="button" onClick={refresh}><RefreshCw size={15} />Refresh</button>}><section className="metric-grid metric-grid--five"><MetricCard label="Backend API" value={backend.data?.status === "ok" ? "CONNECTED" : "DISCONNECTED"} hint="GET /api/health" /><MetricCard label="System API" value={system.data ? "CONNECTED" : "FAILED"} hint="GET /api/system" /><MetricCard label="Dataset" value={status?.dataset_ready ? "READY" : "NOT CONFIGURED"} hint="Local course subset" /><MetricCard label="Base Model" value={status?.base_model_available ? "AVAILABLE" : "NOT DOWNLOADED"} hint="YOLO26n pretrained" /><MetricCard label="Completed Experiments" value={status?.completed_experiments ?? 0} hint="Real local folders" /></section><section className="metric-grid dev-secondary-metrics"><MetricCard label="Prediction Ready" value={status?.prediction_ready ? "YES" : "NO"} /><MetricCard label="Error Analysis Ready" value={status?.error_analysis_ready ? "YES" : "NO"} /></section></SectionCard></AppShell>;
}
