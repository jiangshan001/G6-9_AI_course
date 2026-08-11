from __future__ import annotations

import base64
import io
import uuid
from importlib.util import find_spec
from pathlib import Path
from typing import Any

from fastapi import UploadFile
from PIL import Image

from app.core.device import detect_device
from app.core.paths import UPLOADS_DIR
from app.services.experiment_service import ExperimentNotFoundError, experiment_service


class PredictionUnavailableError(RuntimeError):
    pass


class PredictionService:
    allowed_suffixes = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

    async def predict(self, experiment_id: str, image: UploadFile, confidence: float) -> dict[str, Any]:
        if find_spec("ultralytics") is None:
            raise PredictionUnavailableError("Ultralytics is not installed in backend/venv.")
        model_path = self.model_path(experiment_id)
        upload_path = await self._save_upload(image)
        try:
            from ultralytics import YOLO

            results = YOLO(str(model_path)).predict(
                source=str(upload_path),
                conf=confidence,
                device=detect_device().device,
                verbose=False,
            )
            if not results:
                raise PredictionUnavailableError("The model returned no prediction result for this image.")
            result = results[0]
            return {
                "experiment_id": experiment_id,
                "confidence_threshold": confidence,
                "annotated_image": self._annotated_data_url(result),
                "detections": self._detections(result),
            }
        except PredictionUnavailableError:
            raise
        except Exception as error:
            raise PredictionUnavailableError(f"Prediction failed: {error}") from error

    def model_path(self, experiment_id: str) -> Path:
        try:
            directory = experiment_service.directory(experiment_id)
        except ExperimentNotFoundError as error:
            raise PredictionUnavailableError(str(error)) from error
        candidates = (directory / "weights" / "best.pt", directory / "training" / "weights" / "best.pt")
        for candidate in candidates:
            if candidate.exists():
                return candidate
        raise PredictionUnavailableError("This experiment does not have a trained best.pt model yet.")

    async def _save_upload(self, image: UploadFile) -> Path:
        suffix = Path(image.filename or "upload.jpg").suffix.lower()
        if suffix not in self.allowed_suffixes:
            raise PredictionUnavailableError("Upload a JPG, PNG, BMP, or WEBP image.")
        content = await image.read()
        if not content:
            raise PredictionUnavailableError("The uploaded image is empty.")
        if len(content) > 15 * 1024 * 1024:
            raise PredictionUnavailableError("The uploaded image is larger than the 15 MB local limit.")
        try:
            Image.open(io.BytesIO(content)).verify()
        except Exception as error:
            raise PredictionUnavailableError("The uploaded file is not a readable image.") from error
        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        destination = UPLOADS_DIR / f"{uuid.uuid4().hex}{suffix}"
        destination.write_bytes(content)
        return destination

    @staticmethod
    def _detections(result: Any) -> list[dict[str, Any]]:
        names = result.names
        detections: list[dict[str, Any]] = []
        boxes = result.boxes
        if boxes is None:
            return detections
        for box in boxes:
            class_id = int(box.cls[0].item())
            label = names[class_id] if isinstance(names, dict) else names[class_id]
            coordinates = [round(float(value), 1) for value in box.xyxy[0].tolist()]
            detections.append(
                {
                    "class_id": class_id,
                    "class_name": str(label),
                    "confidence": round(float(box.conf[0].item()), 4),
                    "box": coordinates,
                }
            )
        return detections

    @staticmethod
    def _annotated_data_url(result: Any) -> str:
        plotted = result.plot()
        image = Image.fromarray(plotted[:, :, ::-1])
        output = io.BytesIO()
        image.save(output, format="JPEG", quality=92)
        return "data:image/jpeg;base64," + base64.b64encode(output.getvalue()).decode("ascii")


prediction_service = PredictionService()
