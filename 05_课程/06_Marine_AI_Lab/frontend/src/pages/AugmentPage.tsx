import { ArrowLeftRight, ImagePlus, RefreshCw, RotateCcw } from "lucide-react";
import { useState } from "react";

import { SectionCard } from "../components/common/SectionCard";
import { StatusPanel } from "../components/common/StatusPanel";
import { AppShell } from "../components/layout/AppShell";
import { api } from "../services/api";
import type { AugmentationPreview, AugmentationSettings } from "../types/api";

const initialSettings: AugmentationSettings = { brightness: 1, contrast: 1, blurRadius: 0, horizontalFlip: false };

export function AugmentPage() {
  const [file, setFile] = useState<File>();
  const [settings, setSettings] = useState(initialSettings);
  const [preview, setPreview] = useState<AugmentationPreview>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const change = (values: Partial<AugmentationSettings>) => { setSettings({ ...settings, ...values }); setPreview(undefined); };
  const reset = () => { setSettings(initialSettings); setPreview(undefined); setError(undefined); };

  async function runPreview() {
    if (!file) { setError("Choose an image to create a real augmentation preview."); return; }
    setLoading(true); setError(undefined);
    try { setPreview(await api.previewAugmentation(file, settings)); } catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not create the preview."); } finally { setLoading(false); }
  }

  return <AppShell eyebrow="DATA PLAYGROUND" title="Change the image, not the truth">
    <SectionCard title="Original Image vs Augmented Image" description="The two images remain the focus. Nothing appears until the backend creates a real preview." action={<label className="file-picker"><ImagePlus size={18} /><span>{file?.name ?? "Upload an image"}</span><input type="file" accept="image/*" onChange={(event) => { setFile(event.target.files?.[0]); setPreview(undefined); }} /></label>}><div className="image-comparison image-comparison--large"><ImagePanel title="Original Image" source={preview?.original_image} /><ImagePanel title="Augmented Image" source={preview?.augmented_image} /></div></SectionCard>
    <section className="two-column-grid"><SectionCard title="Adjustment controls" description="Use a small number of visible changes, then inspect the resulting image pair." action={<button className="button button--secondary" type="button" onClick={reset}><RotateCcw size={15} />Reset</button>}><div className="control-stack"><RangeControl label="Brightness" value={settings.brightness} min={0.4} max={1.6} step={0.1} onChange={(brightness) => change({ brightness })} /><RangeControl label="Contrast" value={settings.contrast} min={0.4} max={1.6} step={0.1} onChange={(contrast) => change({ contrast })} /><RangeControl label="Blur" value={settings.blurRadius} min={0} max={4} step={0.5} onChange={(blurRadius) => change({ blurRadius })} /><label className="switch-row"><span>Horizontal Flip</span><input type="checkbox" checked={settings.horizontalFlip} onChange={(event) => change({ horizontalFlip: event.target.checked })} /></label></div><button className="button button--primary" type="button" onClick={() => void runPreview()} disabled={loading}>{loading ? "Creating preview…" : <><RefreshCw size={16} />Create Real Preview</>}</button>{error ? <StatusPanel title="Preview unavailable" tone="error" detail={error} /> : null}</SectionCard><SectionCard title="Try a Challenge" description="Can you make this image harder to recognize while keeping the object the same?"><div className="teaching-note"><ArrowLeftRight size={26} /><p>More varied training examples can help a model handle new situations. They do not automatically improve every model.</p></div></SectionCard></section>
  </AppShell>;
}

function ImagePanel({ title, source }: { title: string; source?: string }) { return <figure>{source ? <img src={source} alt={title} /> : <div className="image-placeholder">{title} will appear after a real backend preview.</div>}<figcaption>{title}</figcaption></figure>; }
type RangeProps = { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void };
function RangeControl({ label, value, min, max, step, onChange }: RangeProps) { return <label className="range-control"><span>{label}<strong>{value.toFixed(1)}</strong></span><input type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} /></label>; }
