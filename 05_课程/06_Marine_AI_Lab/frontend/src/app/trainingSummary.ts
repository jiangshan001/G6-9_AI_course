import type { TrainingConfig } from "../types/api";
import type { Translation } from "../i18n/I18nProvider";

type TrainingParameterKey = keyof TrainingConfig | "training_images" | "dataset_version_name" | "base_training_images" | "selected_base_training_images" | "student_contribution" | "effective_training_images";
type SavedTrainingParameters = Partial<TrainingConfig> & { training_images?: number; dataset_version_name?: string; base_training_images?: number; selected_base_training_images?: number; student_contribution?: number; effective_training_images?: number };

export const comparisonParameterFields: TrainingParameterKey[] = [
  "dataset_version_name",
  "dataset_percentage",
  "base_training_images",
  "selected_base_training_images",
  "student_contribution",
  "effective_training_images",
  "epochs",
  "augmentation",
  "model",
  "image_size",
  "batch_size",
  "optimizer",
  "learning_rate",
  "patience",
  "random_seed",
];

export const trainingParameterFields: TrainingParameterKey[] = [...comparisonParameterFields, "training_images"];

export function trainingParameterLabel(key: TrainingParameterKey, t: Translation) {
  const labels: Record<TrainingParameterKey, string> = {
    dataset_version_name: "Dataset Version",
    dataset_percentage: t("train.datasetSize"),
    base_training_images: "Base Training Images",
    selected_base_training_images: "Selected Base Images",
    student_contribution: "Student Images Added",
    effective_training_images: "Effective Training Images",
    training_images: t("compare.trainingImages"),
    epochs: t("train.epochs"),
    augmentation: t("train.augmentation"),
    model: "Model Variant",
    image_size: t("train.imageSize"),
    batch_size: t("train.batchSize"),
    optimizer: "Optimizer",
    learning_rate: "Learning Rate",
    patience: "Early Stopping / Patience",
    random_seed: "Random Seed",
  };
  return labels[key];
}

export function changedTrainingParameters(first: SavedTrainingParameters, second: SavedTrainingParameters, t: Translation) {
  return comparisonParameterFields.filter((key) => first[key] !== second[key]).map((key) => trainingParameterLabel(key, t));
}
