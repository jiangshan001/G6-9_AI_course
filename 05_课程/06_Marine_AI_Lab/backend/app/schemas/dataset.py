from pydantic import BaseModel, Field


class ClassCount(BaseModel):
    name: str
    count: int = 0


class DatasetSummary(BaseModel):
    configured: bool
    name: str
    total_images: int = 0
    train_images: int = 0
    validation_images: int = 0
    test_images: int = 0
    classes: list[str] = Field(default_factory=list)
    class_distribution: list[ClassCount] = Field(default_factory=list)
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
