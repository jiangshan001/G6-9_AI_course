import { RefreshCw } from "lucide-react";

import { MetricCard } from "../components/common/MetricCard";
import { SectionCard } from "../components/common/SectionCard";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";

export function DevStatusPage() {
  const { t } = useI18n();
  const backend = useAsyncResource(api.health, []);
  const system = useAsyncResource(api.system, []);
  const diagnostics = useAsyncResource(api.developmentStatus, []);
  const status = diagnostics.data ?? system.data?.lab_status;
  const refresh = () => { void backend.reload(); void system.reload(); void diagnostics.reload(); };
  return (
    <AppShell eyebrow={t("dev.eyebrow")} title={t("dev.title")}>
      <SectionCard title={t("dev.checks")} description={t("dev.checksDescription")} action={<button className="button button--secondary" type="button" onClick={refresh}><RefreshCw size={15} />{t("dev.refresh")}</button>}>
        <section className="metric-grid metric-grid--five">
          <MetricCard label={t("dev.backend")} value={backend.data?.status === "ok" ? t("dev.connected") : t("dev.disconnected")} hint="GET /api/health" />
          <MetricCard label={t("dev.system")} value={system.data ? t("dev.connected") : t("dev.failed")} hint="GET /api/system" />
          <MetricCard label={t("dev.dataset")} value={status?.dataset_ready ? t("dev.ready") : t("dev.notConfigured")} hint={t("dev.localSubset")} />
          <MetricCard label={t("dev.baseModel")} value={status?.base_model_available ? t("dev.available") : t("dev.notDownloaded")} hint={t("dev.pretrained")} />
          <MetricCard label={t("dev.experiments")} value={status?.completed_experiments ?? 0} hint={t("dev.realFolders")} />
        </section>
        <section className="metric-grid dev-secondary-metrics">
          <MetricCard label={t("dev.prediction")} value={status?.prediction_ready ? t("dev.yes") : t("dev.no")} />
          <MetricCard label={t("dev.errorAnalysis")} value={status?.error_analysis_ready ? t("dev.yes") : t("dev.no")} />
        </section>
      </SectionCard>
    </AppShell>
  );
}
