from fastapi import APIRouter, HTTPException

from app.schemas.training import TrainingRequest
from app.services.training_service import TrainingUnavailableError, training_service


router = APIRouter(prefix="/training", tags=["training"])


@router.post("/start")
def start_training(request: TrainingRequest):
    try:
        return training_service.start(request)
    except TrainingUnavailableError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error


@router.get("/{job_id}")
def training_status(job_id: str):
    try:
        return training_service.status(job_id)
    except TrainingUnavailableError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
