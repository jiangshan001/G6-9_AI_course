from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.augmentation_service import AugmentationSettings, augmentation_service


router = APIRouter(prefix="/augmentation", tags=["augmentation"])


@router.post("/preview")
async def augmentation_preview(
    image: UploadFile = File(...),
    brightness: float = Form(default=1.0),
    contrast: float = Form(default=1.0),
    blur_radius: float = Form(default=0.0),
    horizontal_flip: bool = Form(default=False),
):
    if not 0.4 <= brightness <= 1.6 or not 0.4 <= contrast <= 1.6 or not 0 <= blur_radius <= 8:
        raise HTTPException(status_code=422, detail="Augmentation values are outside the classroom-safe range.")
    try:
        content = await image.read()
        return augmentation_service.preview(content, AugmentationSettings(brightness, contrast, blur_radius, horizontal_flip))
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
