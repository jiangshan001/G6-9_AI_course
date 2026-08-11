from fastapi import APIRouter

from app.services.lab_status_service import lab_status_service


router = APIRouter(prefix="/development", tags=["development"])


@router.get("/status")
def development_status() -> dict[str, object]:
    """Development-only capability readout; no student-facing diagnostics are exposed."""
    return lab_status_service.summary()
