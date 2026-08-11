import { ArrowRight, BrainCircuit } from "lucide-react";

import { SectionCard } from "../common/SectionCard";
import { LabelOverlay } from "./LabelOverlay";
import type { ErrorItem } from "../../types/api";

const hypothesisOptions = ["Object is small", "Low visual contrast", "Partially hidden", "Complex background", "Few similar training examples", "Possible annotation problem", "Confidence threshold", "Other"];
const nextExperimentIdeas = ["Use more training data", "Add more examples of this class", "Use augmentation", "Train for more epochs", "Try a different confidence threshold"];

type Props = {
  item: ErrorItem;
  hypotheses: string[];
  note: string;
  nextIdea?: string;
  saving: boolean;
  saved?: string;
  onHypotheses: (value: string[]) => void;
  onNote: (value: string) => void;
  onNextIdea: (value: string) => void;
  onSave: () => void;
  onNextExperiment: () => void;
};

export function ErrorDetail({ item, hypotheses, note, nextIdea, saving, saved, onHypotheses, onNote, onNextIdea, onSave, onNextExperiment }: Props) {
  return <div className="error-detail"><LabelOverlay item={item} /><div className="label-columns"><div><h3>Ground Truth</h3>{item.ground_truth.length ? item.ground_truth.map((label, index) => <p key={index}>{label.class_name}</p>) : <p>No ground-truth object recorded</p>}</div><div><h3>Model Prediction</h3>{item.predictions.length ? item.predictions.map((label, index) => <p key={index}>{label.class_name} <small>{label.confidence.toFixed(2)}</small></p>) : <p>No detection</p>}</div></div><div className="outcome-badges">{item.outcomes.map((outcome, index) => <span key={index}>{readableOutcome(outcome.outcome)}</span>)}</div><SectionCard title="Measured Evidence" description="These are measurements from the selected real image, not model-proven causes."><div className="evidence-cards">{item.evidence.map((evidence, index) => <article className="evidence-card" key={index}><strong>{evidence.class_name} · {readableOutcome(evidence.outcome)}</strong><span>Object size: {evidence.box_area_percent !== undefined ? `${evidence.box_area_percent}% of image` : "Not available"}</span><span>Near image edge: {evidence.near_image_edge === undefined ? "Not available" : evidence.near_image_edge ? "Yes" : "No"}</span><span>Nearby objects: {evidence.nearby_objects ?? "Not available"}</span><span>Prediction confidence: {evidence.prediction_confidence === null || evidence.prediction_confidence === undefined ? "Not available" : evidence.prediction_confidence.toFixed(2)}</span><span>Training class frequency: {evidence.class_instances_in_subset ?? "Not available"}</span></article>)}</div></SectionCard><SectionCard title="Why Might the Model Have Struggled?" description="STUDENT HYPOTHESIS — the software knows what happened, but it does not automatically know why."><div className="hypothesis-list">{hypothesisOptions.map((option) => <label key={option}><input type="checkbox" checked={hypotheses.includes(option)} onChange={(event) => onHypotheses(event.target.checked ? [...hypotheses, option] : hypotheses.filter((item) => item !== option))} />{option}</label>)}</div><textarea value={note} onChange={(event) => onNote(event.target.value)} placeholder="Optional evidence or observation" maxLength={1000} /><div className="reflection-actions"><button className="button button--secondary" type="button" onClick={onSave} disabled={!hypotheses.length || saving}>{saving ? "Saving…" : "Save Reflection"}</button></div>{saved ? <p className="saved-note">{saved}</p> : null}</SectionCard><SectionCard title="What Would You Try Next?" description="Turn your evidence and hypothesis into one deliberate change for the next experiment."><div className="next-idea-list">{nextExperimentIdeas.map((idea) => <button type="button" className={nextIdea === idea ? "idea-choice active" : "idea-choice"} key={idea} onClick={() => onNextIdea(idea)}>{idea}</button>)}</div><button className="button button--primary" type="button" onClick={onNextExperiment}><BrainCircuit size={16} />Create Next Experiment <ArrowRight size={15} /></button></SectionCard></div>;
}

function readableOutcome(value: string) { return value.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" "); }
