import { Scale } from "lucide-react";

import { useI18n } from "../../i18n/I18nProvider";
import type { Experiment, TrainingConfig } from "../../types/api";

export function FairComparisonGuide({ previous, draft }: { previous?: Experiment; draft: TrainingConfig }) {
  const { t } = useI18n();
  const fields: Array<[keyof TrainingConfig, string]> = [
    ["dataset_percentage", t("train.datasetSize")],
    ["epochs", t("train.epochs")],
    ["augmentation", t("train.augmentation")],
    ["image_size", t("train.imageSize")],
    ["batch_size", t("train.batchSize")],
  ];

  if (!previous) return <p className="small-note">{t("train.noPrevious")}</p>;

  const changed = fields.filter(([key]) => previous.parameters[key] !== undefined && previous.parameters[key] !== draft[key]).map(([, label]) => label);
  const fair = changed.length === 1;
  const title = fair ? t("train.fair") : changed.length ? t("train.multiple") : t("train.repeat");
  const detail = fair ? t("train.onlyChanged", { value: changed[0] }) : changed.length ? t("train.harderToExplain") : t("train.repeats");

  return (
    <div className={`fairness-panel ${fair ? "fairness-panel--fair" : ""}`}>
      <Scale size={23} />
      <div>
        <strong>{title}</strong>
        <p>{t("train.comparedWith", { id: previous.id.toUpperCase() })} {detail}</p>
      </div>
    </div>
  );
}
