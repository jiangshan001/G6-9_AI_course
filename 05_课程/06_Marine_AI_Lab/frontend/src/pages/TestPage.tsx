import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Crosshair, ImageUp, Radar, ScanSearch, Target } from "lucide-react";

import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { TelemetryStrip } from "../components/common/TelemetryStrip";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { Prediction } from "../types/api";

export function TestPage() {
  const { t } = useI18n();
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
  const selectedExperiment = trainedExperiments.find((item) => item.id === experimentId);
  const runPrediction = useCallback(async (automatic = false) => {
    if (!experimentId || !file) {
      setError(t("test.chooseBoth"));
      return;
    }
    setLoading(true);
    setError(undefined);
    if (!automatic) lastRequestedConfidence.current = confidence;
    try {
      setPrediction(await api.predict(experimentId, confidence, file));
      setHasRun(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("test.predictionFailed"));
    } finally {
      setLoading(false);
    }
  }, [confidence, experimentId, file, t]);
  useEffect(() => { if (!hasRun || !file || !experimentId || lastRequestedConfidence.current === confidence) return; lastRequestedConfidence.current = confidence; const timer = window.setTimeout(() => void runPrediction(true), 400); return () => window.clearTimeout(timer); }, [confidence, experimentId, file, hasRun, runPrediction]);
  const telemetry = [
    { label: t("test.trainedExperiment"), value: selectedExperiment?.id.toUpperCase() ?? "NO MODEL", icon: Target },
    { label: t("test.confidence"), value: confidence.toFixed(2), icon: Radar, tone: "amber" as const },
    { label: t("test.detectionList"), value: prediction?.detections.length ?? "WAITING", icon: Crosshair, tone: prediction ? "green" as const : "blue" as const },
  ];

  return (
    <AppShell eyebrow={t("test.eyebrow")} title={t("test.title")} showWorkflowStepper>
      {system.error ? <StatusPanel title={t("common.modelStatusUnavailable")} tone="error" detail={t("common.modelStatusUnavailableBody")} /> : null}
      {!experiments.loading && !system.loading && !trainedExperiments.length ? (
        <EducationalEmptyState
          title={t("test.noModel")}
          introduction={t("test.noModelBody")}
          points={[t("test.uploadPointOne"), t("test.uploadPointTwo"), t("test.uploadPointThree"), t("test.uploadPointFour")]}
          status={t("test.status")}
        />
      ) : null}
      {trainedExperiments.length ? (
        <>
          <TelemetryStrip items={telemetry} className="page-telemetry" />
          <section className="test-target-note">
            <ScanSearch size={21} aria-hidden="true" />
            <div>
              <span className="eyebrow">{t("test.currentTarget")}</span>
              <strong>{selectedExperiment ? t("test.testingExperiment", { id: selectedExperiment.id.toUpperCase() }) : t("test.trainedExperiment")}</strong>
              <p>{t("test.testingWhy")}</p>
            </div>
          </section>
          <SectionCard title={t("test.upload")} description={t("test.uploadDescription")} telemetry={t("test.currentTarget")} className="target-lock-controls">
            <div className="test-upload-row">
              <label className="select-control">
                <span>{t("test.trainedExperiment")}</span>
                <select value={experimentId} onChange={(event) => { setExperimentId(event.target.value); setHasRun(false); setPrediction(undefined); }}>
                  {trainedExperiments.map((experiment) => <option value={experiment.id} key={experiment.id}>{experiment.id.toUpperCase()}</option>)}
                </select>
              </label>
              <label className="file-picker">
                <ImageUp size={18} />
                <span>{file?.name ?? t("test.upload")}</span>
                <input type="file" accept="image/*" onChange={(event) => { setFile(event.target.files?.[0]); setHasRun(false); setPrediction(undefined); }} />
              </label>
              <button className="button button--primary" type="button" disabled={loading} onClick={() => void runPrediction()}>
                <ScanSearch size={16} />
                {loading ? t("test.running") : t("test.run")}
              </button>
            </div>
          </SectionCard>
          <SectionCard title={t("test.predictionImage")} description={t("test.predictionDescription")} telemetry={t("test.predictionImage")} className="target-lock-viewport">
            <div className="prediction-viewport">
              <span className="prediction-viewport__reticle" aria-hidden="true" />
              {prediction ? <img className="prediction-image" src={prediction.annotated_image} alt={t("test.predictionImageAlt")} /> : <div className="prediction-placeholder">{t("test.predictionPlaceholder")}</div>}
            </div>
          </SectionCard>
          <section className="command-grid command-grid--test">
            <SectionCard title={t("test.confidence")} description={t("test.confidenceDescription")} telemetry={confidence.toFixed(2)} tone="amber">
              <label className="range-control">
                <span>{t("test.confidence")}<strong>{confidence.toFixed(2)}</strong></span>
                <input type="range" min="0.10" max="0.90" step="0.05" value={confidence} onChange={(event) => setConfidence(Number(event.target.value))} />
              </label>
              <p className="threshold-note">{t("test.lowerThreshold")}</p>
              <p className="threshold-note">{t("test.higherThreshold")}</p>
            </SectionCard>
            <SectionCard title={t("test.detectionList")} description={t("test.detectionDescription")} telemetry={prediction ? String(prediction.detections.length) : "0"} tone="blue">
              {prediction ? <ul className="detection-list">{prediction.detections.length ? prediction.detections.map((item, index) => <li key={`${item.class_name}-${index}`}><strong>{item.class_name}</strong><span>{item.confidence.toFixed(2)}</span></li>) : <li>{t("test.noDetections")}</li>}</ul> : <StatusPanel title={t("common.noPrediction")} />}
            </SectionCard>
          </section>
        </>
      ) : null}
      {error ? <StatusPanel title={t("test.predictionUnavailable")} tone="error" detail={error} /> : null}
    </AppShell>
  );
}
