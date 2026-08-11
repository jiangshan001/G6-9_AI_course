import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ImageUp, ScanSearch } from "lucide-react";

import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { api } from "../services/api";
import type { Prediction } from "../types/api";

export function TestPage() {
  const experiments = useAsyncResource(api.experiments, []);
  const system = useAsyncResource(api.system, []);
  const trainedExperiments = useMemo(() => experiments.data?.filter((item) => system.data?.lab_status.prediction_experiment_ids.includes(item.id)) ?? [], [experiments.data, system.data]);
  const [experimentId, setExperimentId] = useState<string>();
  const [file, setFile] = useState<File>();
  const [confidence, setConfidence] = useState(0.25);
  const [prediction, setPrediction] = useState<Prediction>();
  const [hasRun, setHasRun] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const lastRequestedConfidence = useRef<number | undefined>(undefined);
  useEffect(() => { if (trainedExperiments.length && !experimentId) setExperimentId(trainedExperiments[0].id); }, [experimentId, trainedExperiments]);
  const runPrediction = useCallback(async (automatic = false) => { if (!experimentId || !file) { setError("Choose a real experiment and an image first."); return; } setLoading(true); setError(undefined); if (!automatic) lastRequestedConfidence.current = confidence; try { setPrediction(await api.predict(experimentId, confidence, file)); setHasRun(true); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Prediction failed."); } finally { setLoading(false); } }, [confidence, experimentId, file]);
  useEffect(() => { if (!hasRun || !file || !experimentId || lastRequestedConfidence.current === confidence) return; lastRequestedConfidence.current = confidence; const timer = window.setTimeout(() => void runPrediction(true), 400); return () => window.clearTimeout(timer); }, [confidence, experimentId, file, hasRun, runPrediction]);

  return <AppShell eyebrow="TEST LAB" title="Test a trained model on a new image">
    {system.error ? <StatusPanel title="Model status unavailable" tone="error" detail="The local backend could not verify trained model files." /> : null}
    {!experiments.loading && !system.loading && !trainedExperiments.length ? <EducationalEmptyState title="No Trained Model Yet" introduction="After training, this page will help you inspect a real model on an unseen image." points={["Upload an unseen image.", "Inspect real bounding boxes.", "Change the confidence threshold.", "Look for missed objects and false alarms."]} status="Test status: Waiting for a trained model with local weights." /> : null}
    {trainedExperiments.length ? <><SectionCard title="Upload New Image" description="Choose a real trained experiment and an image the model has not seen before."><div className="test-upload-row"><label className="select-control"><span>Trained Experiment</span><select value={experimentId} onChange={(event) => { setExperimentId(event.target.value); setHasRun(false); setPrediction(undefined); }}>{trainedExperiments.map((experiment) => <option value={experiment.id} key={experiment.id}>{experiment.id.toUpperCase()}</option>)}</select></label><label className="file-picker"><ImageUp size={18} /><span>{file?.name ?? "Upload New Image"}</span><input type="file" accept="image/*" onChange={(event) => { setFile(event.target.files?.[0]); setHasRun(false); setPrediction(undefined); }} /></label><button className="button button--primary" type="button" disabled={loading} onClick={() => void runPrediction()}><ScanSearch size={16} />{loading ? "Running prediction…" : "Run Real Prediction"}</button></div></SectionCard><SectionCard title="Prediction Image" description="The local model renders these real bounding boxes.">{prediction ? <img className="prediction-image" src={prediction.annotated_image} alt="Model prediction with bounding boxes" /> : <div className="prediction-placeholder">Your real prediction image will appear here after upload.</div>}</SectionCard><section className="two-column-grid"><SectionCard title="Confidence Threshold" description="Moving this control reruns the real prediction after your first test."><label className="range-control"><span>Confidence Threshold<strong>{confidence.toFixed(2)}</strong></span><input type="range" min="0.10" max="0.90" step="0.05" value={confidence} onChange={(event) => setConfidence(Number(event.target.value))} /></label><p className="threshold-note">Lower threshold → can reveal more detections → may also include more false alarms.</p><p className="threshold-note">Higher threshold → shows fewer detections → may miss objects.</p></SectionCard><SectionCard title="Detection List" description="Only real detections from the selected model appear here.">{prediction ? <ul className="detection-list">{prediction.detections.length ? prediction.detections.map((item, index) => <li key={`${item.class_name}-${index}`}><strong>{item.class_name}</strong><span>{item.confidence.toFixed(2)}</span></li>) : <li>No detections at this threshold.</li>}</ul> : <StatusPanel title="No prediction yet" />}</SectionCard></section></> : null}
    {error ? <StatusPanel title="Prediction unavailable" tone="error" detail={error} /> : null}
  </AppShell>;
}
