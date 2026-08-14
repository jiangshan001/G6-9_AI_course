import { CheckCircle2, Image as ImageIcon, SquareDashedMousePointer } from "lucide-react";

import type { ContributionReview as Review, ContributionSubmission, DatasetVersionSummary } from "../../types/api";

export function ContributionReview({ submission, review, version, onBack, onCommit, onNewSubmission, committing }: { submission: ContributionSubmission; review: Review; version?: DatasetVersionSummary; onBack: () => void; onCommit: () => void; onNewSubmission: () => void; committing: boolean }) {
  if (version) return <section className="contribution-success"><CheckCircle2 size={27} /><div><span>Dataset version created</span><strong>{version.name}</strong><p>{version.added_images_count} student images are now available to Train. Validation and test remain frozen.</p><button className="button button--secondary" type="button" onClick={onNewSubmission}>Start New Contribution</button></div></section>;
  return (
    <section className="contribution-review">
      <div className="contribution-review__heading"><span>Review Before Add</span><h2>Check the real images and annotations before creating a new dataset version.</h2></div>
      <div className="contribution-review__stats"><article><ImageIcon size={20} /><strong>{review.image_count}</strong><span>Images</span></article><article><SquareDashedMousePointer size={20} /><strong>{review.box_count}</strong><span>Bounding Boxes</span></article>{Object.entries(review.class_counts).map(([name, count]) => <article key={name}><strong>{count}</strong><span>{name}</span></article>)}</div>
      <div className="contribution-review__manifest"><strong>Creates a child of the active course dataset</strong><span>Submission {submission.id.slice(-8)}. New files enter Train only.</span></div>
      <div className="contribution-review__actions"><button className="button button--secondary" type="button" onClick={onBack}>Back to Edit</button><button className="button button--primary" type="button" onClick={onCommit} disabled={!review.ready || committing}>{committing ? "Adding to Dataset" : "Add to Dataset"}</button></div>
    </section>
  );
}
