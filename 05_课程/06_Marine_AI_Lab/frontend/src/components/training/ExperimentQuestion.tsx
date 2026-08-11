export type ExperimentQuestionId = "more-data" | "more-epochs" | "augmentation" | "custom";

const questions: Array<{ id: ExperimentQuestionId; label: string; changed: string; fixed: string }> = [
  { id: "more-data", label: "What happens if we use more training data?", changed: "Dataset Size", fixed: "Epochs and Augmentation" },
  { id: "more-epochs", label: "What happens if we train for more epochs?", changed: "Epochs", fixed: "Dataset Size and Augmentation" },
  { id: "augmentation", label: "What happens if we use augmentation?", changed: "Augmentation", fixed: "Dataset Size and Epochs" },
  { id: "custom", label: "Custom Experiment", changed: "Choose intentionally", fixed: "Record the settings you keep fixed" },
];

export function ExperimentQuestion({ selected, onSelect }: { selected: ExperimentQuestionId; onSelect: (question: ExperimentQuestionId) => void }) {
  const current = questions.find((item) => item.id === selected) ?? questions[3];
  return <div className="experiment-question"><div className="question-options">{questions.map((question) => <button type="button" className={selected === question.id ? "question-option active" : "question-option"} key={question.id} onClick={() => onSelect(question.id)}>{question.label}</button>)}</div><div className="question-guidance"><span>Changed variable: <strong>{current.changed}</strong></span><span>Keep fixed: <strong>{current.fixed}</strong></span></div></div>;
}
