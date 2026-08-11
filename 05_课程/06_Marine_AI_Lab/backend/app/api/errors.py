from fastapi import APIRouter, HTTPException, Query

from app.schemas.common import ReflectionRequest
from app.services.error_analysis_service import ErrorAnalysisUnavailableError, error_analysis_service


router = APIRouter(prefix="/errors", tags=["errors"])


@router.get("/{experiment_id}")
def errors(experiment_id: str, refresh: bool = Query(default=False)):
    try:
        return error_analysis_service.report(experiment_id, refresh=refresh)
    except ErrorAnalysisUnavailableError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error


@router.post("/{experiment_id}/reflection")
def save_reflection(experiment_id: str, request: ReflectionRequest):
    try:
        return error_analysis_service.save_reflection(experiment_id, request.model_dump())
    except ErrorAnalysisUnavailableError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
