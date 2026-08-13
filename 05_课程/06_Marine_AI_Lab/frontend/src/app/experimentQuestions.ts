import type { Translation } from "../i18n/I18nProvider";

export type ExperimentQuestionId = "custom" | "more-data" | "augmentation" | "more-epochs";

const definitions = [
  { id: "custom", label: "Custom question", changed: "Your chosen variable", fixed: "All other settings" },
  { id: "more-data", label: "Does more data help?", changed: "Dataset Size", fixed: "Epochs, Augmentation, Image Size, Batch Size" },
  { id: "augmentation", label: "Does augmentation help?", changed: "Augmentation", fixed: "Dataset Size, Epochs, Image Size, Batch Size" },
  { id: "more-epochs", label: "Do more epochs help?", changed: "Epochs", fixed: "Dataset Size, Augmentation, Image Size, Batch Size" },
] as const;

export function getExperimentQuestions(_: Translation) { return definitions; }
export function getExperimentQuestionSummary(id: ExperimentQuestionId, _: Translation) { return definitions.find((item) => item.id === id) ?? definitions[0]; }
