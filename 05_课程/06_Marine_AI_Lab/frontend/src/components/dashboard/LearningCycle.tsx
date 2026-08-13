import { Link } from "react-router-dom";

import { getWorkflowSteps } from "../../app/workflow";
import { useI18n } from "../../i18n/I18nProvider";
import type { LabStatus } from "../../types/api";

export function LearningCycle({ status }: { status?: LabStatus }) {
  const { t } = useI18n();
  const steps = getWorkflowSteps(status, undefined, t);

  return (
    <ol className="learning-cycle">
      {steps.map((step, index) => (
        <li className={`cycle-step cycle-step--${step.state}`} key={step.path}>
          <Link to={step.path}>
            <span>{index + 1}</span>
            <strong>{t(`workflow.${step.labelKey}`)}</strong>
            <small>{step.detail}</small>
          </Link>
        </li>
      ))}
    </ol>
  );
}
