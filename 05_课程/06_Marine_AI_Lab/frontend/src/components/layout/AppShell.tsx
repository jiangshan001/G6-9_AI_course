import type { PropsWithChildren } from "react";
import { CircleCheckBig, Cpu, LoaderCircle, RadioTower, Wrench } from "lucide-react";

import { AmbientField } from "../visuals/AmbientField";
import { useAsyncResource } from "../../hooks/useAsyncResource";
import { useI18n } from "../../i18n/I18nProvider";
import { api } from "../../services/api";
import { ImmersionToggle } from "./ImmersionToggle";
import { LanguageToggle } from "./LanguageToggle";
import { PageTransition } from "./PageTransition";
import { Sidebar } from "./Sidebar";
import { WorkflowStepper } from "./WorkflowStepper";

type Props = PropsWithChildren<{ title?: string; eyebrow?: string }>;

type AppShellProps = Props & { showWorkflowStepper?: boolean };

export function AppShell({ title, eyebrow, showWorkflowStepper = false, children }: AppShellProps) {
  const { t } = useI18n();
  const system = useAsyncResource(api.system, []);
  const status = system.data?.lab_status;
  const readyForClassroom = Boolean(status?.dataset_ready && status?.base_model_available);
  const StatusIcon = system.loading ? LoaderCircle : readyForClassroom ? CircleCheckBig : Wrench;

  return (
    <div className="app-shell">
      <AmbientField />
      <Sidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="topbar__title">
            {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
            {title ? <h1>{title}</h1> : null}
          </div>
          <div className="topbar__actions">
            <div className={`topbar__status ${readyForClassroom ? "is-ready" : "is-pending"}`}>
              <StatusIcon size={15} aria-hidden="true" className={system.loading ? "spin" : undefined} />
              <span>{readyForClassroom ? t("app.ready") : t("app.setupPending")}</span>
            </div>
            <div className="topbar__telemetry" aria-label={t("app.telemetry")}>
              <RadioTower size={14} aria-hidden="true" />
              <span>{t("app.localMode")}</span>
              <Cpu size={14} aria-hidden="true" />
            </div>
            <ImmersionToggle />
            <LanguageToggle />
          </div>
        </header>
        {showWorkflowStepper ? <WorkflowStepper status={status} /> : null}
        <div className="page-content">
          <PageTransition>{children}</PageTransition>
        </div>
      </main>
    </div>
  );
}
