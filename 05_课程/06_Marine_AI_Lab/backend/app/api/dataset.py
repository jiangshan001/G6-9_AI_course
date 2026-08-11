from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse

from app.services.dataset_service import DatasetNotConfiguredError, dataset_service


router = APIRouter(prefix="/dataset", tags=["dataset"])


@router.get("/summary")
def dataset_summary():
    return dataset_service.summary()


@router.get("/samples")
def dataset_samples(limit: int = Query(default=12, ge=1, le=30)):
    return dataset_service.sample_collection(limit)


@router.get("/samples/{split}/{relative_path:path}")
def dataset_image(split: str, relative_path: str):
    try:
        image_path = dataset_service.image_file(split, relative_path)
    except (DatasetNotConfiguredError, ValueError) as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    if not image_path.exists() or not image_path.is_file():
        raise HTTPException(status_code=404, detail="Dataset image not found.")
    return FileResponse(image_path)
