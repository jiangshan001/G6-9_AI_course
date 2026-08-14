type Props = {
  baseTrainingImages: number;
  studentContribution: number;
  percentage: number;
};

export function TrainingDatasetBreakdown({ baseTrainingImages, studentContribution, percentage }: Props) {
  const selectedBase = baseTrainingImages
    ? Math.max(1, Math.round(baseTrainingImages * percentage / 100))
    : 0;
  const effective = selectedBase + studentContribution;
  return (
    <div className="training-dataset-breakdown" aria-live="polite">
      <div>
        <span>Base Training</span>
        <strong>{selectedBase}</strong>
        <small>{percentage}% of {baseTrainingImages} base images</small>
      </div>
      <div>
        <span>Student Contribution</span>
        <strong>+{studentContribution}</strong>
        <small>Always added in full</small>
      </div>
      <div className="training-dataset-breakdown__effective">
        <span>Effective Training</span>
        <strong>{effective}</strong>
        <small>Images used by this run</small>
      </div>
    </div>
  );
}
