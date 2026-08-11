from typing import Literal

from pydantic import BaseModel, Field


class TrainingRequest(BaseModel):
    model: Literal["yolo26n.pt"] = "yolo26n.pt"
    dataset_percentage: Literal[25, 50, 100] = 100
    epochs: int = Field(default=5, ge=1, le=200)
    image_size: Literal[320, 416, 512, 640] = 416
    batch_size: int = Field(default=2, ge=1, le=16)
    augmentation: bool = True


class TrainingStartResponse(BaseModel):
    job_id: str
    experiment_id: str
    status: str
    message: str


class TrainingJobResponse(BaseModel):
    job_id: str
    experiment_id: str
    status: str
    current_epoch: int | None = None
    total_epochs: int | None = None
    recent_metrics: list[dict[str, float | int]] = Field(default_factory=list)
    elapsed_time_seconds: float | None = None
    message: str | None = None
