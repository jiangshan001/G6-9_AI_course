import type { Translation } from "../i18n/I18nProvider";
import type { LabStatus } from "../types/api";

export type WorkflowState = "complete" | "active" | "locked";
export function getWorkflowSteps(status: LabStatus | undefined, pathname = location.pathname, _: Translation) {
  const definitions = [
    { labelKey: "dataset", path: "/dataset", complete: Boolean(status?.dataset_ready) },
    { labelKey: "augment", path: "/augment", complete: Boolean(status?.dataset_ready) },
    { labelKey: "train", path: "/train", complete: Boolean(status?.completed_experiments) },
    { labelKey: "compare", path: "/compare", complete: (status?.completed_experiments ?? 0) >= 2 },
    { labelKey: "test", path: "/test", complete: Boolean(status?.prediction_ready) },
    { labelKey: "analyze", path: "/errors", complete: Boolean(status?.error_analysis_ready) },
  ] as const;
  return definitions.map((step) => ({ ...step, detail: step.complete ? "Complete" : "Ready to explore", state: (step.complete ? "complete" : pathname === step.path ? "active" : "locked") as WorkflowState }));
}
