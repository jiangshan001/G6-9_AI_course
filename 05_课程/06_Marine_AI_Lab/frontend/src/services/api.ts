import type {
  AugmentationPreview,
  AugmentationSettings,
  DatasetSummary,
  ErrorReport,
  Experiment,
  LabStatus,
  Prediction,
  SampleCollection,
  SystemResponse,
  TrainingConfig,
  TrainingJob,
} from "../types/api";
import { translateCurrent } from "../i18n/I18nProvider";

const apiBase = import.meta.env.VITE_API_BASE_URL ?? "";

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, init);
  } catch {
    throw new ApiError(translateCurrent("common.backendOffline"));
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(payload.detail ?? translateCurrent("common.requestFailed", { status: response.status }), response.status);
  }
  return payload as T;
}

function assetUrl(path: string) {
  return `${apiBase}${path}`;
}

export const api = {
  health: () => request<{ status: string }>("/api/health"),
  system: () => request<SystemResponse>("/api/system"),
  developmentStatus: () => request<LabStatus>("/api/development/status"),
  datasetSummary: () => request<DatasetSummary>("/api/dataset/summary"),
  datasetSamples: () => request<SampleCollection>("/api/dataset/samples"),
  datasetSampleImage: (split: string, relativePath: string) => assetUrl(`/api/dataset/samples/${encodeURIComponent(split)}/${relativePath.split("/").map(encodeURIComponent).join("/")}`),
  experiments: async () => (await request<{ experiments: Experiment[] }>("/api/experiments")).experiments,
  experiment: (id: string) => request<Experiment>(`/api/experiments/${id}`),
  startTraining: (config: TrainingConfig) =>
    request<{ job_id: string; experiment_id: string; status: string; message: string }>("/api/training/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    }),
  trainingJob: (jobId: string) => request<TrainingJob>(`/api/training/${jobId}`),
  previewAugmentation: (file: File, settings: AugmentationSettings) => {
    const data = new FormData();
    data.append("image", file);
    data.append("brightness", String(settings.brightness));
    data.append("contrast", String(settings.contrast));
    data.append("blur_radius", String(settings.blurRadius));
    data.append("horizontal_flip", String(settings.horizontalFlip));
    return request<AugmentationPreview>("/api/augmentation/preview", { method: "POST", body: data });
  },
  predict: (experimentId: string, confidence: number, file: File) => {
    const data = new FormData();
    data.append("experiment_id", experimentId);
    data.append("confidence", String(confidence));
    data.append("image", file);
    return request<Prediction>("/api/predict", { method: "POST", body: data });
  },
  errors: (experimentId: string, refresh = false) => request<ErrorReport>(`/api/errors/${experimentId}?refresh=${refresh}`),
  saveReflection: (experimentId: string, sampleId: string, hypotheses: string[], note: string) =>
    request<{ saved: boolean; reflection_count: number }>(`/api/errors/${experimentId}/reflection`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sample_id: sampleId, hypotheses, note }),
    }),
  assetUrl,
};
