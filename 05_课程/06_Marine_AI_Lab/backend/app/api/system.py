import platform

from fastapi import APIRouter

from app.core.device import detect_device
from app.services.lab_status_service import lab_status_service


router = APIRouter(tags=["system"])


@router.get("/system")
def system() -> dict[str, object]:
    device = detect_device()
    return {
        "mode": "local",
        "device": device.to_dict(),
        "python_version": platform.python_version(),
        "lab_status": lab_status_service.summary(),
    }
