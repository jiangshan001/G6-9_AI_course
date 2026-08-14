from fastapi import APIRouter

from app.services.model_service import base_model_service


router = APIRouter(prefix="/models", tags=["models"])


@router.get("/variants")
def model_variants() -> dict[str, list[dict[str, str | bool]]]:
    """Expose only approved local weights that are actually present."""
    return {"variants": base_model_service.available_variants()}
