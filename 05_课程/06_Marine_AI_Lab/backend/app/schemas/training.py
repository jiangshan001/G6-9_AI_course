from typing import Literal

from pydantic import BaseModel, Field


class TrainingRequest(BaseModel):
    model: str = "yolo26n.pt"
    dataset_percentage: Literal[10, 20, 30, 40, 50, 60, 70, 80, 90, 100] = 100
    epochs: int = Field(default=5, ge=1, le=200)
    image_size: Literal[320, 416, 512, 640] = 416
    batch_size: int = Field(default=2, ge=1, le=16)
    augmentation: bool = True
    optimizer: Literal["auto", "SGD", "Adam", "AdamW"] = "auto"
    learning_rate: float = Field(default=0.01, gt=0, le=1)
    patience: int = Field(default=20, ge=0, le=100)
    random_seed: int = Field(default=42, ge=0, le=2_147_483_647)
    hypothesis: str = Field(default="", max_length=500)


class TrainingStartResponse(BaseModel):
    job_id: str
    experiment_id: str
    status: str
    message: str
    base_training_images: int = 0
    student_contribution: int = 0
    effective_training_images: int = 0


class TrainingJobResponse(BaseModel):
    job_id: str
    experiment_id: str
    status: str
    current_epoch: int | None = None
    total_epochs: int | None = None
    recent_metrics: list[dict[str, float | int]] = Field(default_factory=list)
    elapsed_time_seconds: float | None = None
    message: str | None = None
    base_training_images: int | None = None
    student_contribution: int | None = None
    effective_training_images: int | None = None
