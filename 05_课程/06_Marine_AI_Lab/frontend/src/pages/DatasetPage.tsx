import { BarChart3, Boxes, Image as ImageIcon, Split } from "lucide-react";

import { useTrainingDraft } from "../app/TrainingDraftContext";
import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { MetricCard } from "../components/common/MetricCard";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { api } from "../services/api";

const splits = [
  ["Train", "The model learns patterns from these labelled images."],
  ["Validation", "Use this fixed split while training to check progress."],
  ["Test", "Keep these unseen images for an honest final check."],
] as const;

export function DatasetPage() {
  const summary = useAsyncResource(api.datasetSummary, []);
  const samples = useAsyncResource(api.datasetSamples, []);
  const { draft, setDraft } = useTrainingDraft();
  const maximumClassCount = Math.max(...(summary.data?.class_distribution.map((item) => item.count) ?? [1]), 1);
  const checkAgain = () => { void summary.reload(); void samples.reload(); };

  return (
    <AppShell eyebrow="DATASET LAB" title="See the evidence before training">
      {summary.loading ? <StatusPanel title="Reading local dataset files" /> : null}
      {summary.error ? <StatusPanel title="Dataset service unavailable" tone="error" detail="The local dataset status could not be read." /> : null}
      {summary.data && !summary.data.configured ? <EducationalEmptyState title="Dataset Not Ready" introduction="The Trash-ICRA19 classroom dataset has not been prepared yet." learningQuestion="What will we investigate here?" points={["How much training data do we have?", "Are the classes balanced?", "What happens when we use 25%, 50%, or 100% of the course subset?"]} status="Dataset status: Waiting for teacher setup." action={<button className="button button--secondary" type="button" onClick={checkAgain}>Check Again</button>} /> : null}
      {summary.data?.configured ? <>
        <section className="metric-grid metric-grid--five"><MetricCard label="Total Images" value={summary.data.total_images} icon={ImageIcon} /><MetricCard label="Train" value={summary.data.train_images} icon={Split} /><MetricCard label="Validation" value={summary.data.validation_images} icon={Split} /><MetricCard label="Test" value={summary.data.test_images} icon={Split} /><MetricCard label="Classes" value={summary.data.classes.length} icon={Boxes} /></section>
        <section className="two-column-grid"><SectionCard title="Class Distribution" description="Counts are read from the local YOLO label files."><div className="distribution-list">{summary.data.class_distribution.map((item) => <div className="distribution-row" key={item.name}><span>{item.name}</span><div><i style={{ width: `${item.count / maximumClassCount * 100}%` }} /></div><strong>{item.count}</strong></div>)}</div></SectionCard><SectionCard title="Dataset Size" description="Choose the real course-subset proportion for your next training plan."><div className="size-selector">{([25, 50, 100] as const).map((value) => <button type="button" className={draft.dataset_percentage === value ? "size-option active" : "size-option"} key={value} onClick={() => setDraft({ ...draft, dataset_percentage: value })}>{value}%</button>)}</div><div className="dataset-size-note"><BarChart3 size={28} /><p>The validation and test splits stay fixed, so a comparison can focus on the setting you changed.</p></div></SectionCard></section>
        <SectionCard title="Train · Validation · Test" description="Each split has a different classroom job."><div className="split-explanations">{splits.map(([name, detail]) => <article key={name}><strong>{name}</strong><p>{detail}</p></article>)}</div></SectionCard>
        <SectionCard title="Sample Image Gallery" description="These are real files from the prepared course subset.">{samples.data?.samples.length ? <div className="sample-gallery">{samples.data.samples.map((sample) => <figure key={sample.id}><img src={api.datasetSampleImage(sample.split, sample.relative_path)} alt={`Dataset sample ${sample.filename}`} /><figcaption><span>{sample.split}</span>{sample.filename}</figcaption></figure>)}</div> : <StatusPanel title="No sample images found" detail="Check the prepared image folders with your teacher." />}</SectionCard>
      </> : null}
    </AppShell>
  );
}
