import { Check } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { getWorkflowSteps } from "../../app/workflow";
import { useI18n } from "../../i18n/I18nProvider";
import type { LabStatus } from "../../types/api";

export function WorkflowStepper({ status }: { status?: LabStatus }) {
  const { pathname } = useLocation();
  const { t } = useI18n();
  return <nav className="workflow-stepper" aria-label="Learning workflow">{getWorkflowSteps(status, pathname, t).map((step, index) => <Link to={step.path} className={`workflow-step workflow-step--${step.state}`} key={step.path}><span>{step.complete ? <Check size={13} /> : index + 1}</span><strong>{t(`workflow.${step.labelKey}`)}</strong></Link>)}</nav>;
}
