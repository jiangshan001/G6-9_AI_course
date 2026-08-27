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
  base_training_images: number;
  student_contribution: number;
  effective_training_images: number;
  validation_images: number;
  test_images: number;
  classes: string[];
  class_distribution: ClassCount[];
  active_version?: DatasetVersionSummary | null;
  base_dataset_revision?: string | null;
  setup_instructions?: string;
};

export type DatasetVersionSummary = {
  id: string;
  name: string;
  version_number: number;
  parent_version?: string | null;
  created_at: string;
  total_images: number;
  train_images: number;
  base_training_images: number;
  student_contribution: number;
  effective_training_images: number;
  validation_images: number;
  test_images: number;
  added_images_count: number;
  annotation_count: number;
  base_dataset_revision?: string | null;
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
  model: string;
  dataset_percentage: 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100;
  epochs: number;
  image_size: 320 | 416 | 512 | 640;
  batch_size: number;
  augmentation: boolean;
  optimizer: "auto" | "SGD" | "Adam" | "AdamW";
  learning_rate: number;
  patience: number;
  random_seed: number;
};

export type TrainingStartRequest = TrainingConfig & { hypothesis: string };

export type TrainingStartResponse = {
  job_id: string;
  experiment_id: string;
  status: string;
  message: string;
  base_training_images: number;
  student_contribution: number;
  effective_training_images: number;
};

export type ModelVariant = {
  id: string;
  variant: "nano" | "small";
  filename: string;
  label: string;
  description: string;
  available: boolean;
  downloadable: boolean;
};

export type MetricPoint = {
  epoch?: number;
  training_loss?: number;
  precision?: number;
  recall?: number;
  map50?: number;
  map50_95?: number;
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
  base_training_images?: number;
  student_contribution?: number;
  effective_training_images?: number;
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
  hypothesis?: string;
  parameters: Partial<TrainingConfig> & {
    model_variant?: "nano" | "small";
    training_images?: number;
    base_training_images?: number;
    student_contribution?: number;
    effective_training_images?: number;
    selected_base_training_images?: number;
    dataset_version_id?: string;
    dataset_version_name?: string;
    learning_rate_applied?: boolean;
    applied_optimizer?: string;
    applied_learning_rate?: number;
  };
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
  ground_truth: Array<{ class_id?: number; class_name: string; box: number[] }>;
  predictions: Array<{ class_id?: number; class_name: string; confidence: number; box: number[] }>;
  outcomes: Array<{
    outcome: string;
    iou: number | null;
    ground_truth?: { class_id?: number; class_name: string; box: number[] } | null;
    prediction?: { class_id?: number; class_name: string; confidence: number; box: number[] } | null;
  }>;
  evidence: ErrorEvidence[];
};

export type ErrorReport = {
  configured: boolean;
  reason?: string;
  experiment_id?: string;
  source_split?: string;
  iou_threshold: number;
  prediction_confidence_threshold?: number;
  max_detections_per_image?: number;
  capped_images?: number;
  items: ErrorItem[];
  summary: Record<string, number>;
};

export type AnnotationBox = {
  id?: string;
  class_name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ContributionImage = {
  id: string;
  filename: string;
  storage_name: string;
  sha256: string;
  width: number;
  height: number;
  image_url: string;
};

export type ContributionIssue = {
  image_id: string;
  box_id?: string;
  code: string;
  message: string;
};

export type ContributionReview = {
  ready: boolean;
  image_count: number;
  box_count: number;
  class_counts: Record<string, number>;
  issues: ContributionIssue[];
};

export type ContributionSubmission = {
  id: string;
  status: "draft" | "reviewed" | "committed";
  created_at: string;
  updated_at?: string;
  committed_at?: string;
  images: ContributionImage[];
  rejected: Array<{ filename: string; reason: string }>;
  annotations: Array<{ image_id: string; annotations: AnnotationBox[] }>;
  review?: ContributionReview | null;
  dataset_version?: DatasetVersionSummary;
};

export type ContributionCommit = { dataset_version: DatasetVersionSummary; review: ContributionReview };
