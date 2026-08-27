from typing import Literal

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.schemas.contribution import ContributionReviewRequest
from app.services.contribution_service import ContributionError, ContributionValidationError, contribution_service
from app.services.dataset_version_service import DatasetVersionError, dataset_version_service


Variant = Literal["original", "display", "thumbnail"]

router = APIRouter(prefix="/contributions", tags=["contributions"])


@router.get("/versions")
def versions() -> dict[str, object]:
    try:
        return {"active": dataset_version_service.active_summary(), "versions": dataset_version_service.list_versions()}
    except DatasetVersionError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error


@router.post("/upload")
async def upload_images(images: list[UploadFile] = File(...)) -> dict[str, object]:
    try:
        return await contribution_service.stage_uploads(images)
    except ContributionValidationError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except ContributionError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error


@router.get("/{submission_id}")
def submission(submission_id: str) -> dict[str, object]:
    try:
        return contribution_service.submission(submission_id)
    except ContributionError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.get("/{submission_id}/images/{image_id}")
def contribution_image(submission_id: str, image_id: str, variant: Variant = "original"):
    try:
        return FileResponse(contribution_service.image_file(submission_id, image_id, variant))
    except ContributionError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.post("/{submission_id}/review")
def review(submission_id: str, request: ContributionReviewRequest) -> dict[str, object]:
    try:
        return contribution_service.review(submission_id, request)
    except ContributionError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error


@router.post("/{submission_id}/commit")
def commit(submission_id: str, request: ContributionReviewRequest) -> dict[str, object]:
    try:
        return contribution_service.commit(submission_id, request)
    except ContributionValidationError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except (ContributionError, DatasetVersionError) as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
