from pydantic import BaseModel, Field


class ClassCount(BaseModel):
    name: str
    count: int = 0


class DatasetVersionSummary(BaseModel):
    id: str
    name: str
    version_number: int
    parent_version: str | None = None
    created_at: str
    total_images: int = 0
    train_images: int = 0
    base_training_images: int = 0
    student_contribution: int = 0
    effective_training_images: int = 0
    validation_images: int = 0
    test_images: int = 0
    added_images_count: int = 0
    annotation_count: int = 0
    base_dataset_revision: str | None = None


class DatasetSummary(BaseModel):
    configured: bool
    name: str
    total_images: int = 0
    train_images: int = 0
    base_training_images: int = 0
    student_contribution: int = 0
    effective_training_images: int = 0
    validation_images: int = 0
    test_images: int = 0
    classes: list[str] = Field(default_factory=list)
    class_distribution: list[ClassCount] = Field(default_factory=list)
    active_version: DatasetVersionSummary | None = None
    base_dataset_revision: str | None = None
    setup_instructions: str | None = None


class DatasetSample(BaseModel):
    id: str
    split: str
    relative_path: str
    filename: str
    image_url: str


class SampleCollection(BaseModel):
    configured: bool
    samples: list[DatasetSample] = Field(default_factory=list)
    setup_instructions: str | None = None
