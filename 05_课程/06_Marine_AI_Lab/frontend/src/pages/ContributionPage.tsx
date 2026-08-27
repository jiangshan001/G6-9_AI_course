import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Move, UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";

import { ContributionAnnotation, type AnnotationMap } from "../components/contribution/ContributionAnnotation";
import { ContributionReview } from "../components/contribution/ContributionReview";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { api } from "../services/api";
import type { ContributionReview as Review, ContributionSubmission, DatasetVersionSummary } from "../types/api";

type Step = "upload" | "annotate" | "review" | "complete";
const storageKey = "marine-ai-contribution-submission";

export function ContributionPage() {
  const dataset = useAsyncResource(api.datasetSummary, []);
  const [submission, setSubmission] = useState<ContributionSubmission>();
  const [annotations, setAnnotations] = useState<AnnotationMap>({});
  const [selectedId, setSelectedId] = useState("");
  const [review, setReview] = useState<Review>();
  const [version, setVersion] = useState<DatasetVersionSummary>();
  const [step, setStep] = useState<Step>("upload");
  const [uploading, setUploading] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return;
    void api.contributionSubmission(saved).then((next) => {
      setSubmission(next);
      setAnnotations(restoreAnnotations(next));
      setSelectedId(next.images[0]?.id ?? "");
      setReview(next.review ?? undefined);
      setVersion(next.dataset_version);
      setStep(next.status === "committed" ? "complete" : next.review?.ready ? "review" : "annotate");
    }).catch(() => clearStoredSubmission(saved));
  }, []);
  useEffect(() => {
    // A submission where every file was rejected has nothing to resume.
    if (submission?.images.length) localStorage.setItem(storageKey, submission.id);
    else if (submission) localStorage.removeItem(storageKey);
  }, [submission]);
  useEffect(() => {
    if (submission) localStorage.setItem(annotationsKey(submission.id), JSON.stringify(annotations));
  }, [annotations, submission]);

  const payload = useMemo(() => submission?.images.map((image) => ({ image_id: image.id, annotations: annotations[image.id] ?? [] })) ?? [], [annotations, submission]);
  const flow = ["Upload Images", "Draw Bounding Boxes", "Select Class", "Review Before Add", "Add to Dataset"];

  async function upload(files: File[]) {
    if (!files.length) return;
    setUploading(true);
    setError(undefined);
    try {
      const next = await api.uploadContributions(files);
      setSubmission(next);
      setAnnotations(Object.fromEntries(next.images.map((image) => [image.id, []])));
      setSelectedId(next.images[0]?.id ?? "");
      setReview(undefined);
      setVersion(undefined);
      setStep(next.images.length ? "annotate" : "upload");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Images could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }
  async function reviewSubmission() {
    if (!submission) return;
    setReviewing(true);
    setError(undefined);
    try {
      const next = await api.reviewContribution(submission.id, payload);
      setReview(next);
      if (next.ready) setStep("review");
      else setError(next.issues.map((issue) => issue.message).filter((message, index, messages) => messages.indexOf(message) === index).join(" "));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Annotations could not be checked.");
    } finally {
      setReviewing(false);
    }
  }
  async function commit() {
    if (!submission) return;
    setCommitting(true);
    setError(undefined);
    try {
      const result = await api.commitContribution(submission.id, payload);
      setReview(result.review);
      setVersion(result.dataset_version);
      setSubmission({ ...submission, status: "committed", dataset_version: result.dataset_version, review: result.review });
      setStep("complete");
      void dataset.reload();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The dataset version could not be created.");
    } finally {
      setCommitting(false);
    }
  }
  function changeAnnotations(imageId: string, boxes: AnnotationMap[string]) {
    setAnnotations((current) => ({ ...current, [imageId]: boxes }));
    setReview(undefined);
  }
  function startNewContribution() {
    clearStoredSubmission(submission?.id);
    setSubmission(undefined);
    setAnnotations({});
    setSelectedId("");
    setReview(undefined);
    setVersion(undefined);
    setStep("upload");
    setError(undefined);
  }

  return (
    <AppShell eyebrow="STUDENT CONTRIBUTION" title="Add carefully annotated images" showWorkflowStepper>
      <section className="contribution-flow" aria-label="Student contribution workflow">{flow.map((label, index) => <div className={flowState(index, step)} key={label}><span>{index + 1}</span><strong>{label}</strong></div>)}</section>
      {error ? <StatusPanel title="Check the contribution" tone="error" detail={error} /> : null}
      {submission?.rejected.length ? <StatusPanel title="Some selected files were not staged" detail={submission.rejected.map((item) => `${item.filename}: ${item.reason}`).join(" ")} /> : null}
      {!dataset.loading && !dataset.data?.configured ? <StatusPanel title="Dataset Not Ready" detail="The course dataset must be prepared before student images can create a version." /> : null}
      {!submission || !submission.images.length ? <UploadPanel uploading={uploading} onFiles={upload} /> : null}
      {submission && step === "annotate" ? <>
        <section className="contribution-active-version"><span>Active Dataset Version</span><strong>{dataset.data?.active_version?.name ?? "Checking local dataset"}</strong><p>New student images are added to Train only. Validation and Test stay frozen.</p></section>
        <ContributionAnnotation submission={submission} selectedId={selectedId} annotations={annotations} classes={dataset.data?.classes ?? ["plastic", "bio", "rov"]} onSelect={setSelectedId} onChange={changeAnnotations} />
        <div className="contribution-next-action"><div><Move size={18} /><span>Review each image, then create a new version without touching the original course dataset.</span></div><button className="button button--primary" type="button" onClick={() => void reviewSubmission()} disabled={reviewing}>{reviewing ? "Checking annotations" : "Review Before Add"}</button></div>
      </> : null}
      {submission && (step === "review" || step === "complete") && review ? <>
        <ContributionReview submission={submission} review={review} version={version} onBack={() => setStep("annotate")} onCommit={() => void commit()} onNewSubmission={startNewContribution} committing={committing} />
        {version ? <Link className="button button--secondary contribution-train-link" to="/train"><CheckCircle2 size={16} /> View active version in Training Lab</Link> : null}
      </> : null}
    </AppShell>
  );
}

function annotationsKey(submissionId: string) {
  return `${storageKey}:${submissionId}:annotations`;
}

/** Prefer the local draft: boxes drawn since the last review are only stored there. */
function restoreAnnotations(submission: ContributionSubmission): AnnotationMap {
  const saved = submission.annotations.map((item) => [item.image_id, item.annotations] as const);
  const server = Object.fromEntries(saved) as AnnotationMap;
  if (submission.status === "committed") return server;
  try {
    const draft = JSON.parse(localStorage.getItem(annotationsKey(submission.id)) ?? "null") as AnnotationMap | null;
    if (!draft || typeof draft !== "object") return server;
    return Object.fromEntries(submission.images.map((image) => [image.id, draft[image.id] ?? server[image.id] ?? []]));
  } catch {
    return server;
  }
}

function clearStoredSubmission(submissionId?: string) {
  localStorage.removeItem(storageKey);
  if (submissionId) localStorage.removeItem(annotationsKey(submissionId));
}

function UploadPanel({ uploading, onFiles }: { uploading: boolean; onFiles: (files: File[]) => void }) {
  return <SectionCard title="Upload Images" description="Choose real marine images that you can annotate with plastic, bio, or rov boxes." telemetry="LOCAL FILES" className="contribution-upload-card"><label className="contribution-dropzone"><UploadCloud size={32} /><strong>{uploading ? "Staging image files" : "Choose images to annotate"}</strong><span>JPG, PNG, BMP, or WEBP. Images remain local to this Marine AI Lab project.</span><input accept=".jpg,.jpeg,.png,.bmp,.webp,image/*" disabled={uploading} multiple type="file" onChange={(event) => onFiles(Array.from(event.target.files ?? []))} /></label></SectionCard>;
}

function flowState(index: number, step: Step) {
  const activeIndex = { upload: 0, annotate: 1, review: 3, complete: 4 }[step];
  return index <= activeIndex ? index === activeIndex ? "is-active" : "is-complete" : "";
}
