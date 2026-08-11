import type { LabStatus } from "../../types/api";

type CycleStep = { name: string; state: string; tone: "active" | "ready" | "complete" | "waiting" };

export function LearningCycle({ status }: { status?: LabStatus }) {
  const steps = cycleSteps(status);
  return (
    <ol className="learning-cycle">
      {steps.map((step, index) => <li className={`cycle-step cycle-step--${step.tone}`} key={step.name}>
        <span>{index + 1}</span><strong>{step.name}</strong><small>{step.state}</small>
      </li>)}
    </ol>
  );
}

function cycleSteps(status?: LabStatus): CycleStep[] {
  if (!status?.dataset_ready) {
    return [
      { name: "Data", state: "ACTIVE", tone: "active" },
      ...["Augment", "Train", "Compare", "Test", "Analyze"].map((name) => ({ name, state: "WAITING", tone: "waiting" as const })),
    ];
  }
  const hasExperiment = status.completed_experiments > 0;
  return [
    { name: "Data", state: "COMPLETE", tone: "complete" },
    { name: "Augment", state: "READY", tone: "ready" },
    { name: "Train", state: hasExperiment ? "COMPLETE" : status.base_model_available ? "READY" : "WAITING FOR BASE MODEL", tone: hasExperiment ? "complete" : status.base_model_available ? "ready" : "waiting" },
    { name: "Compare", state: status.completed_experiments >= 2 ? "READY" : hasExperiment ? "WAITING FOR SECOND EXPERIMENT" : "WAITING", tone: status.completed_experiments >= 2 ? "ready" : "waiting" },
    { name: "Test", state: status.prediction_ready ? "READY" : "WAITING", tone: status.prediction_ready ? "ready" : "waiting" },
    { name: "Analyze", state: status.error_analysis_ready ? "READY" : "WAITING", tone: status.error_analysis_ready ? "ready" : "waiting" },
  ];
}
