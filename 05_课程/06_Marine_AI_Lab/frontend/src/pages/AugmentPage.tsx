import { ArrowLeftRight, ImagePlus, RefreshCw, RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react";
import { useState } from "react";

import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { TelemetryStrip } from "../components/common/TelemetryStrip";
import { AppShell } from "../components/layout/AppShell";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../services/api";
import type { AugmentationPreview, AugmentationSettings } from "../types/api";

const initialSettings: AugmentationSettings = { brightness: 1, contrast: 1, blurRadius: 0, horizontalFlip: false };

export function AugmentPage() {
  const { t } = useI18n();
  const [file, setFile] = useState<File>();
  const [settings, setSettings] = useState(initialSettings);
  const [preview, setPreview] = useState<AugmentationPreview>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const telemetry = [
    { label: t("augment.original"), value: file?.name ?? "NO FILE", icon: ImagePlus },
    { label: t("augment.brightness"), value: settings.brightness.toFixed(1), icon: SlidersHorizontal, tone: "cyan" as const },
    { label: t("augment.contrast"), value: settings.contrast.toFixed(1), icon: SlidersHorizontal, tone: "blue" as const },
    { label: t("augment.augmented"), value: preview ? "READY" : loading ? "PROCESSING" : "STANDBY", icon: Sparkles, tone: preview ? "green" as const : "amber" as const },
  ];

  const change = (values: Partial<AugmentationSettings>) => {
    setSettings({ ...settings, ...values });
    setPreview(undefined);
  };

  const reset = () => {
    setSettings(initialSettings);
    setPreview(undefined);
    setError(undefined);
  };

  async function runPreview() {
    if (!file) {
      setError(t("augment.chooseImage"));
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      setPreview(await api.previewAugmentation(file, settings));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("augment.couldNotCreate"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell eyebrow={t("augment.eyebrow")} title={t("augment.title")} showWorkflowStepper>
      <TelemetryStrip items={telemetry} className="page-telemetry" />
      <SectionCard
        title={t("augment.comparison")}
        description={t("augment.comparisonDescription")}
        telemetry={t("augment.comparison")}
        className="scan-stage"
        action={
          <label className="file-picker">
            <ImagePlus size={18} />
            <span>{file?.name ?? t("common.uploadImage")}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                setFile(event.target.files?.[0]);
                setPreview(undefined);
              }}
            />
          </label>
        }
      >
        <div className="image-comparison image-comparison--large image-comparison--scan">
          <ImagePanel title={t("augment.original")} source={preview?.original_image} placeholder={t("augment.appearsAfterPreview", { title: t("augment.original") })} />
          <ImagePanel title={t("augment.augmented")} source={preview?.augmented_image} placeholder={t("augment.appearsAfterPreview", { title: t("augment.augmented") })} />
        </div>
      </SectionCard>

      <section className="command-grid command-grid--augment">
        <SectionCard
          title={t("augment.controls")}
          description={t("augment.controlsDescription")}
          telemetry={t("augment.controls")}
          tone="blue"
          action={<button className="button button--secondary" type="button" onClick={reset}><RotateCcw size={15} />{t("common.reset")}</button>}
        >
          <div className="control-stack">
            <RangeControl label={t("augment.brightness")} value={settings.brightness} min={0.4} max={1.6} step={0.1} onChange={(brightness) => change({ brightness })} />
            <RangeControl label={t("augment.contrast")} value={settings.contrast} min={0.4} max={1.6} step={0.1} onChange={(contrast) => change({ contrast })} />
            <RangeControl label={t("augment.blur")} value={settings.blurRadius} min={0} max={4} step={0.5} onChange={(blurRadius) => change({ blurRadius })} />
            <label className="switch-row">
              <span>{t("augment.flip")}</span>
              <input type="checkbox" checked={settings.horizontalFlip} onChange={(event) => change({ horizontalFlip: event.target.checked })} />
            </label>
          </div>
          <button className="button button--primary" type="button" onClick={() => void runPreview()} disabled={loading}>
            {loading ? t("augment.creating") : <><RefreshCw size={16} />{t("augment.preview")}</>}
          </button>
          {error ? <StatusPanel title={t("augment.previewUnavailable")} tone="error" detail={error} /> : null}
        </SectionCard>
        <SectionCard title={t("augment.challenge")} description={t("augment.challengeDescription")} telemetry={t("augment.challenge")} tone="amber">
          <div className="teaching-note"><ArrowLeftRight size={26} /><p>{t("augment.challengeBody")}</p></div>
        </SectionCard>
      </section>
    </AppShell>
  );
}

function ImagePanel({ title, source, placeholder }: { title: string; source?: string; placeholder: string }) {
  return (
    <figure>
      <span className="scan-badge">{title}</span>
      {source ? <img src={source} alt={title} /> : <div className="image-placeholder">{placeholder}</div>}
      <figcaption>{title}</figcaption>
    </figure>
  );
}

type RangeProps = { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void };

function RangeControl({ label, value, min, max, step, onChange }: RangeProps) {
  return <label className="range-control"><span>{label}<strong>{value.toFixed(1)}</strong></span><input type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}
