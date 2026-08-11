export type DeviceInfo = {
  mode: "cpu" | "mps" | "gpu";
  device: string;
  operating_system: string;
  architecture: string;
  display_name: string;
  torch_available: boolean;
  cuda_available: boolean;
  mps_available: boolean;
};

export type SystemResponse = {
  mode: "local";
  device: DeviceInfo;
  python_version: string;
  lab_status: LabStatus;
};

export type LabStatus = {
  dataset_ready: boolean;
  base_model_available: boolean;
  completed_experiments: number;
  prediction_ready: boolean;
  prediction_experiment_ids: string[];
  error_analysis_ready: boolean;
};

export type ClassCount = { name: string; count: number };

export type DatasetSummary = {
  configured: boolean;
  name: string;
  total_images: number;
  train_images: number;
  validation_images: number;
  test_images: number;
  classes: string[];
  class_distribution: ClassCount[];
  setup_instructions?: string;
};

export type DatasetSample = {
  id: string;
  split: string;
  relative_path: string;
  filename: string;
  image_url: string;
};

export type SampleCollection = {
  configured: boolean;
  samples: DatasetSample[];
  setup_instructions?: string;
};

export type AugmentationSettings = {
  brightness: number;
  contrast: number;
  blurRadius: number;
  horizontalFlip: boolean;
};

export type AugmentationPreview = {
  original_image: string;
  augmented_image: string;
  settings: Record<string, number | boolean>;
};

export type TrainingConfig = {
  model: "yolo26n.pt";
  dataset_percentage: 25 | 50 | 100;
  epochs: number;
  image_size: 320 | 416 | 512 | 640;
  batch_size: number;
  augmentation: boolean;
};

export type MetricPoint = {
  epoch?: number;
  training_loss?: number;
  precision?: number;
  recall?: number;
  map50?: number;
};

export type TrainingJob = {
  job_id: string;
  experiment_id: string;
  status: string;
  current_epoch?: number;
  total_epochs?: number;
  recent_metrics: MetricPoint[];
  elapsed_time_seconds?: number;
  message?: string;
};

export type Experiment = {
  id: string;
  kind: "live" | "prepared";
  status: string;
  created_at: string;
  started_at?: string;
  ended_at?: string;
  training_time_seconds?: number;
  dataset_image_count?: number;
  error?: string;
  parameters: Partial<TrainingConfig> & { training_images?: number };
  metrics: { history: MetricPoint[]; latest: MetricPoint };
};

export type Prediction = {
  experiment_id: string;
  confidence_threshold: number;
  annotated_image: string;
  detections: Array<{ class_id: number; class_name: string; confidence: number; box: number[] }>;
};

export type ErrorEvidence = {
  outcome: string;
  class_name: string;
  box_area_percent?: number;
  near_image_edge?: boolean;
  nearby_objects?: number;
  class_instances_in_subset?: number;
  prediction_confidence?: number | null;
};

export type ErrorItem = {
  id: string;
  filename: string;
  image_url: string;
  image_width: number;
  image_height: number;
  ground_truth: Array<{ class_name: string; box: number[] }>;
  predictions: Array<{ class_name: string; confidence: number; box: number[] }>;
  outcomes: Array<{ outcome: string; iou: number | null }>;
  evidence: ErrorEvidence[];
};

export type ErrorReport = {
  configured: boolean;
  reason?: string;
  experiment_id?: string;
  source_split?: string;
  iou_threshold: number;
  items: ErrorItem[];
  summary: Record<string, number>;
};
