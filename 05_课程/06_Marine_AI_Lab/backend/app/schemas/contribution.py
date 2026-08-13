from pydantic import BaseModel, Field


class AnnotationBox(BaseModel):
    id: str | None = None
    class_name: str | None = None
    x: float
    y: float
    width: float
    height: float


class ImageAnnotations(BaseModel):
    image_id: str
    annotations: list[AnnotationBox] = Field(default_factory=list)


class ContributionReviewRequest(BaseModel):
    images: list[ImageAnnotations] = Field(default_factory=list)
