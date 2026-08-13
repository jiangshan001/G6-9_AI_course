import type { TrainingConfig } from "../types/api";
import type { Translation } from "../i18n/I18nProvider";

type TrainingParameterKey = keyof TrainingConfig | "training_images";
type SavedTrainingParameters = Partial<TrainingConfig> & { training_images?: number };

export const comparisonParameterFields: TrainingParameterKey[] = [
  "dataset_percentage",
  "epochs",
  "augmentation",
  "model",
  "image_size",
  "batch_size",
];

export const trainingParameterFields: TrainingParameterKey[] = [...comparisonParameterFields, "training_images"];

export function trainingParameterLabel(key: TrainingParameterKey, t: Translation) {
  const labels: Record<TrainingParameterKey, string> = {
    dataset_percentage: t("train.datasetSize"),
    training_images: t("compare.trainingImages"),
    epochs: t("train.epochs"),
    augmentation: t("train.augmentation"),
    model: "Model Variant",
    image_size: t("train.imageSize"),
    batch_size: t("train.batchSize"),
  };
  return labels[key];
}

export function changedTrainingParameters(first: SavedTrainingParameters, second: SavedTrainingParameters, t: Translation) {
  return comparisonParameterFields.filter((key) => first[key] !== second[key]).map((key) => trainingParameterLabel(key, t));
}
