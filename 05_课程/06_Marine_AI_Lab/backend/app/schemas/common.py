from pydantic import BaseModel, Field


class MessageResponse(BaseModel):
    message: str


class SetupState(BaseModel):
    configured: bool
    title: str
    detail: str


class ReflectionRequest(BaseModel):
    sample_id: str = Field(min_length=1, max_length=500)
    hypotheses: list[str] = Field(min_length=1, max_length=8)
    note: str = Field(default="", max_length=1000)
