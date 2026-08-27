import { useState } from "react";
import { RotateCcw, Settings2 } from "lucide-react";

import type { DatasetSummary, ModelVariant, TrainingConfig } from "../../types/api";
import { TrainingDatasetBreakdown } from "./TrainingDatasetBreakdown";

type Props = {
  draft: TrainingConfig;
  dataset?: DatasetSummary;
  variants: ModelVariant[];
  onChange: (draft: TrainingConfig) => void;
};

const advancedDefaults = {
  image_size: 416 as const,
  batch_size: 2,
  optimizer: "auto" as const,
  learning_rate: 0.01,
  patience: 20,
  random_seed: 42,
};

export function TrainingSettings({ draft, dataset, variants, onChange }: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const change = <K extends keyof TrainingConfig>(key: K, value: TrainingConfig[K]) => onChange({ ...draft, [key]: value });
  const reset = (key: keyof typeof advancedDefaults) => onChange({ ...draft, [key]: advancedDefaults[key] } as TrainingConfig);
  const baseTrainingImages = dataset?.base_training_images ?? dataset?.train_images ?? 0;
  const studentContribution = dataset?.student_contribution
    ?? dataset?.active_version?.student_contribution
    ?? dataset?.active_version?.added_images_count
    ?? 0;
  const selectedVariant = variants.find((variant) => variant.id === draft.model);
  const learningRateApplies = draft.optimizer !== "auto";

  return (
    <section className="training-settings" aria-label="Experiment settings">
      <div className="settings-tabs" aria-label="Settings level">
        <button className={`settings-tab ${!showAdvanced ? "settings-tab--active" : ""}`} type="button" aria-pressed={!showAdvanced} onClick={() => setShowAdvanced(false)}>Basic</button>
        <button className={`settings-tab ${showAdvanced ? "settings-tab--active" : ""}`} type="button" aria-pressed={showAdvanced} onClick={() => setShowAdvanced(true)}>Advanced</button>
      </div>
      <TrainingDatasetBreakdown
        baseTrainingImages={baseTrainingImages}
        studentContribution={studentContribution}
        percentage={draft.dataset_percentage}
      />
      <div className="settings-basic-grid">
        <SettingSelect
          label="Dataset Size"
          hint="Selects this percentage of the 1000-image Base Training pool; Student Contribution is always added in full."
          value={draft.dataset_percentage}
          onChange={(value) => change("dataset_percentage", Number(value) as TrainingConfig["dataset_percentage"])}
          options={[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((value) => ({
            value,
            label: String(plannedImages(baseTrainingImages, value)) + " base + " + studentContribution + " student",
          }))}
        />
        <SettingSelect
          label="Epochs"
          hint="One epoch is one complete pass through the selected training images."
          value={draft.epochs}
          onChange={(value) => change("epochs", Number(value))}
          options={[1, 2, 3, 5, 10, 20].map((value) => ({ value, label: String(value) }))}
        />
        <label className="training-setting training-setting--toggle">
          <span><strong>Augmentation</strong><small>Applies realistic training-time image variation.</small></span>
          <input checked={draft.augmentation} onChange={(event) => change("augmentation", event.target.checked)} type="checkbox" />
        </label>
        <SettingSelect
          label="Model Variant"
          hint={variants.length ? "Choose the official detector size used by this experiment." : "No official model variant is available from the backend."}
          value={draft.model}
          onChange={(value) => change("model", value)}
          disabled={!variants.length}
          options={variants.map((variant) => ({ value: variant.id, label: variant.label }))}
        />
      </div>
      {selectedVariant ? <div className="model-variant-note">
        <strong>{selectedVariant.description}</strong>
        <span>{selectedVariant.available ? "Cached locally and ready to use." : "Official Ultralytics will prepare this weight on the first real run, then keep it in the local cache."}</span>
      </div> : null}
      {showAdvanced ? <div className="advanced-settings-panel">
        <div className="advanced-settings-panel__heading">
          <div><Settings2 size={17} /><strong>Advanced Settings</strong></div>
          <span>Use these deliberately. Each is stored with the experiment.</span>
        </div>
        <div className="settings-advanced-grid">
          <SettingSelect label="Image Size" hint="Resizes training images before the model sees them." value={draft.image_size} onChange={(value) => change("image_size", Number(value) as TrainingConfig["image_size"])} options={[320, 416, 512, 640].map((value) => ({ value, label: `${value} px` }))} onReset={() => reset("image_size")} />
          <SettingSelect label="Batch Size" hint="Images processed together. Lower values are safer on classroom hardware." value={draft.batch_size} onChange={(value) => change("batch_size", Number(value))} options={[1, 2, 4, 8].map((value) => ({ value, label: String(value) }))} onReset={() => reset("batch_size")} />
          <SettingSelect label="Optimizer" hint="Controls how model weights are updated after each batch." value={draft.optimizer} onChange={(value) => change("optimizer", value as TrainingConfig["optimizer"])} options={["auto", "SGD", "Adam", "AdamW"].map((value) => ({ value, label: value }))} onReset={() => reset("optimizer")} />
          <SettingSelect label="Learning Rate" hint={learningRateApplies ? "Sets the size of each update. Larger is not automatically better." : "Optimizer = auto lets Ultralytics choose the learning rate, so this value is not used."} value={draft.learning_rate} disabled={!learningRateApplies} onChange={(value) => change("learning_rate", Number(value))} options={[0.001, 0.005, 0.01, 0.02].map((value) => ({ value, label: String(value) }))} onReset={() => reset("learning_rate")} />
          <SettingSelect label="Early Stopping / Patience" hint="Stops after this many epochs with no validation improvement. 0 disables it." value={draft.patience} onChange={(value) => change("patience", Number(value))} options={[0, 10, 20, 30].map((value) => ({ value, label: String(value) }))} onReset={() => reset("patience")} />
          <label className="training-setting training-setting--seed">
            <span><strong>Random Seed</strong><small>Keeps data ordering reproducible for a fair comparison.</small></span>
            <div><input min="0" max="2147483647" type="number" value={draft.random_seed} onChange={(event) => change("random_seed", Number(event.target.value))} /><ResetButton onClick={() => reset("random_seed")} /></div>
          </label>
        </div>
        {learningRateApplies ? null : <p className="advanced-settings-panel__note">Optimizer is set to <strong>auto</strong>, so Ultralytics selects the optimizer and learning rate for this run and the Learning Rate above is not applied. Choose SGD, Adam, or AdamW to make Learning Rate a real experiment variable.</p>}
      </div> : null}
    </section>
  );
}

type SelectProps = {
  label: string;
  hint: string;
  value: string | number;
  options: Array<{ value: string | number; label: string }>;
  onChange: (value: string) => void;
  disabled?: boolean;
  onReset?: () => void;
};

function SettingSelect({ label, hint, value, options, onChange, disabled, onReset }: SelectProps) {
  return <label className="training-setting"><span><strong>{label}</strong><small>{hint}</small></span><div><select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>{onReset ? <ResetButton onClick={onReset} /> : null}</div></label>;
}

function ResetButton({ onClick }: { onClick: () => void }) {
  return <button aria-label="Reset setting" className="setting-reset" type="button" onClick={onClick}><RotateCcw size={14} /><span>Reset</span></button>;
}

function plannedImages(trainCount: number, percentage: number) {
  if (!trainCount) return "0";
  return String(Math.max(1, Math.round(trainCount * percentage / 100)));
}
