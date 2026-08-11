import { createContext, useContext, useMemo, useState } from "react";
import type { PropsWithChildren } from "react";

import type { TrainingConfig } from "../types/api";

const defaultTrainingConfig: TrainingConfig = {
  model: "yolo26n.pt",
  dataset_percentage: 100,
  epochs: 5,
  image_size: 416,
  batch_size: 2,
  augmentation: true,
};

type TrainingDraftContextValue = {
  draft: TrainingConfig;
  setDraft: (draft: TrainingConfig) => void;
};

const TrainingDraftContext = createContext<TrainingDraftContextValue | undefined>(undefined);

export function TrainingDraftProvider({ children }: PropsWithChildren) {
  const [draft, setDraft] = useState(defaultTrainingConfig);
  const value = useMemo(() => ({ draft, setDraft }), [draft]);
  return <TrainingDraftContext.Provider value={value}>{children}</TrainingDraftContext.Provider>;
}

export function useTrainingDraft() {
  const context = useContext(TrainingDraftContext);
  if (!context) {
    throw new Error("useTrainingDraft must be used inside TrainingDraftProvider.");
  }
  return context;
}
