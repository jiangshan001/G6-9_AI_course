from fastapi import APIRouter, HTTPException

from app.services.experiment_service import ExperimentNotFoundError, experiment_service


router = APIRouter(prefix="/experiments", tags=["experiments"])


@router.get("")
def experiments():
    return {"experiments": experiment_service.list()}


@router.get("/{experiment_id}")
def experiment(experiment_id: str):
    try:
        return experiment_service.details(experiment_id)
    except ExperimentNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
