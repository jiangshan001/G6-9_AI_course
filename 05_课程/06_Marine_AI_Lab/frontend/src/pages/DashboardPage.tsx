import { ArrowRight, Database, FlaskConical, Layers3, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import { LearningCycle } from "../components/dashboard/LearningCycle";
import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { MetricCard } from "../components/common/MetricCard";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { api } from "../services/api";

export function DashboardPage() {
  const system = useAsyncResource(api.system, []);
  const dataset = useAsyncResource(api.datasetSummary, []);
  const experiments = useAsyncResource(api.experiments, []);
  const status = system.data?.lab_status;
  const latestCompleted = experiments.data?.find((experiment) => experiment.status === "completed");

  return (
    <AppShell eyebrow="LESSONS 6–7 · LOCAL SCIENTIFIC LAB" title="Marine AI Lab">
      <section className="hero-panel"><div><span className="eyebrow">LEARN BY CHANGING ONE THING</span><h2>Build a marine-debris detector, then investigate what it still misses.</h2><p>Use real local data and real training outputs. Evidence comes first; explanations are your hypotheses.</p></div><Link className="button button--primary" to="/dataset">Open Dataset Lab <ArrowRight size={16} /></Link></section>
      {system.error ? <StatusPanel title="Backend unavailable" tone="error" detail="The student lab cannot read its local backend right now." /> : null}
      <section className="metric-grid metric-grid--five">
        <MetricCard label="Current Dataset" value={dataset.data?.configured ? dataset.data.name : "Not configured"} hint={dataset.data?.configured ? `${dataset.data.total_images} real images` : "Waiting for teacher setup"} icon={Database} />
        <MetricCard label="Base Model" value="YOLO26n Pretrained" hint={status?.base_model_available ? "Available locally" : "Not downloaded yet"} icon={Layers3} />
        <MetricCard label="Fine-tuned Model" value={status?.prediction_ready ? "Available" : status?.completed_experiments ? "No usable model yet" : "Not trained yet"} hint={status?.prediction_ready ? "A real trained model is ready to test" : "Fine-tune on Marine Debris Data next"} icon={FlaskConical} />
        <MetricCard label="Completed Experiments" value={status?.completed_experiments ?? 0} hint={latestCompleted ? `Latest: ${latestCompleted.id.toUpperCase()}` : "No real result yet"} icon={Trophy} />
        <MetricCard label="System Mode" value={system.data?.device.display_name ?? "Checking local system"} hint={system.data ? `Python ${system.data.python_version}` : "No hardware choice required"} icon={FlaskConical} />
      </section>
      <SectionCard title="Model journey" description="The model is not ours until it has been fine-tuned on real marine-debris data."><div className="model-journey"><span>Pretrained Model</span><i /><span>Fine-tune on Marine Debris Data</span><i /><strong>Our Marine Debris Detector</strong></div></SectionCard>
      <SectionCard title="The learning cycle" description="Every state is derived from the local dataset, experiment folders, and trained-weight availability."><LearningCycle status={status} /></SectionCard>
      {!dataset.loading && dataset.data && !dataset.data.configured ? <EducationalEmptyState title="Dataset Not Ready" introduction="The Trash-ICRA19 classroom dataset has not been prepared yet." learningQuestion="What evidence will we investigate once the classroom dataset is ready?" points={["How much training data do we have?", "Are the classes balanced?", "What happens when we use 25%, 50%, or 100% of the course subset?"]} status="Dataset status: Waiting for teacher setup." action={<button className="button button--secondary" type="button" onClick={() => void dataset.reload()}>Check Again</button>} /> : null}
    </AppShell>
  );
}
