from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.prediction_service import PredictionUnavailableError, prediction_service


router = APIRouter(prefix="/predict", tags=["prediction"])


@router.post("")
async def predict(
    experiment_id: str = Form(...),
    confidence: float = Form(default=0.25),
    image: UploadFile = File(...),
):
    if not 0.10 <= confidence <= 0.90:
        raise HTTPException(status_code=422, detail="Confidence must be between 0.10 and 0.90.")
    try:
        return await prediction_service.predict(experiment_id, image, confidence)
    except PredictionUnavailableError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
