import { BarChart3, Boxes, Image as ImageIcon, Radar, ScanSearch, Split } from "lucide-react";

import { useTrainingDraft } from "../app/TrainingDraftContext";
import { EducationalEmptyState } from "../components/common/EducationalEmptyState";
import { MetricCard } from "../components/common/MetricCard";
import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { TelemetryStrip } from "../components/common/TelemetryStrip";
import { TrainingDatasetBreakdown } from "../components/training/TrainingDatasetBreakdown";
import { AppShell } from "../components/layout/AppShell";
import { useAsyncResource } from "../hooks/useAsyncResource";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";

export function DatasetPage() {
  const { t } = useI18n();
  const summary = useAsyncResource(api.datasetSummary, []);
  const samples = useAsyncResource(api.datasetSamples, []);
  const { draft, setDraft } = useTrainingDraft();
  const maximumClassCount = Math.max(...(summary.data?.class_distribution.map((item) => item.count) ?? [1]), 1);
  const checkAgain = () => { void summary.reload(); void samples.reload(); };
  const telemetry = summary.data?.configured ? [
    { label: t("dataset.totalImages"), value: summary.data.total_images, icon: ImageIcon },
    { label: t("dataset.classes"), value: summary.data.classes.length, icon: Boxes, tone: "blue" as const },
    { label: t("dataset.datasetSize"), value: `${draft.dataset_percentage}%`, icon: Radar, tone: "amber" as const },
    { label: t("dataset.trainValidationTest"), value: `${summary.data.train_images}/${summary.data.validation_images}/${summary.data.test_images}`, icon: Split, tone: "green" as const },
  ] : [];
  const splits = [
    [t("dataset.train"), t("dataset.trainDescription")],
    [t("dataset.validation"), t("dataset.validationDescription")],
    [t("dataset.test"), t("dataset.testDescription")],
  ] as const;

  return (
    <AppShell eyebrow={t("dataset.eyebrow")} title={t("dataset.title")} showWorkflowStepper>
      {summary.loading ? <StatusPanel title={t("dataset.reading")} /> : null}
      {summary.error ? <StatusPanel title={t("common.datasetServiceUnavailable")} tone="error" detail={t("common.datasetServiceUnavailableBody")} /> : null}
      {summary.data && !summary.data.configured ? (
        <EducationalEmptyState
          title={t("dataset.notReady")}
          introduction={t("dataset.notReadyBody")}
          learningQuestion={t("dataset.learningQuestion")}
          points={[t("dataset.pointImages"), t("dataset.pointBalance"), t("dataset.pointSubset")]}
          status={t("dataset.status")}
          action={<button className="button button--secondary" type="button" onClick={checkAgain}>{t("common.checkAgain")}</button>}
        />
      ) : null}
      {summary.data?.configured ? (
        <>
          <TelemetryStrip items={telemetry} className="page-telemetry" />
          <section className="metric-grid metric-grid--five">
            <MetricCard label={t("dataset.totalImages")} value={summary.data.total_images} icon={ImageIcon} />
            <MetricCard label="Effective Train" value={summary.data.effective_training_images} icon={Split} tone="cyan" />
            <MetricCard label={t("dataset.validation")} value={summary.data.validation_images} icon={Split} tone="blue" />
            <MetricCard label={t("dataset.test")} value={summary.data.test_images} icon={Split} tone="amber" />
            <MetricCard label={t("dataset.classes")} value={summary.data.classes.length} icon={Boxes} tone="blue" />
          </section>
          <section className="command-grid command-grid--dataset">
            <SectionCard
              title={t("dataset.classDistribution")}
              description={t("dataset.classDistributionDescription")}
              telemetry={t("dataset.classes")}
              className="distribution-card"
            >
              <div className="distribution-list">
                {summary.data.class_distribution.map((item) => (
                  <div className="distribution-row" key={item.name}>
                    <span>{item.name}</span>
                    <div><i style={{ width: `${item.count / maximumClassCount * 100}%` }} /></div>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            </SectionCard>
            <SectionCard
              title={t("dataset.datasetSize")}
              description={t("dataset.datasetSizeDescription")}
              telemetry={t("workflow.dataset")}
              tone="blue"
            >
              <div className="size-selector">
                {([10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const).map((value) => (
                  <button type="button" className={draft.dataset_percentage === value ? "size-option active" : "size-option"} key={value} onClick={() => setDraft({ ...draft, dataset_percentage: value })}>
                    {value}%
                  </button>
                ))}
              </div>
              <TrainingDatasetBreakdown
                baseTrainingImages={summary.data.base_training_images}
                studentContribution={summary.data.student_contribution}
                percentage={draft.dataset_percentage}
              />
              <div className="dataset-size-note"><BarChart3 size={28} /><p>{t("dataset.fixedSplits")}</p></div>
              <div className="split-radar">
                {splits.map(([name, detail]) => (
                  <article key={name}>
                    <strong>{name}</strong>
                    <p>{detail}</p>
                  </article>
                ))}
              </div>
            </SectionCard>
          </section>
          <SectionCard title={t("dataset.trainValidationTest")} description={t("dataset.splitDescription")} telemetry={t("dataset.trainValidationTest")} tone="amber">
            <div className="split-explanations">{splits.map(([name, detail]) => <article key={name}><strong>{name}</strong><p>{detail}</p></article>)}</div>
          </SectionCard>
          <SectionCard title={t("dataset.gallery")} description={t("dataset.galleryDescription")} telemetry={t("dataset.gallery")}>
            {samples.data?.samples.length ? (
              <div className="sample-gallery">
                {samples.data.samples.map((sample) => (
                  <figure key={sample.id}>
                    <img src={api.datasetSampleImage(sample.split, sample.relative_path)} alt={t("dataset.datasetSample", { name: sample.filename })} />
                    <figcaption>
                      <span>{sample.split}</span>
                      <strong>{sample.filename}</strong>
                      <small><ScanSearch size={12} aria-hidden="true" /> LIVE SAMPLE</small>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : <StatusPanel title={t("common.noSampleImages")} detail={t("common.noSampleImagesBody")} />}
          </SectionCard>
        </>
      ) : null}
    </AppShell>
  );
}
