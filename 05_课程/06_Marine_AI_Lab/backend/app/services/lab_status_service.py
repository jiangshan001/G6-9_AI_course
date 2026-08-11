from __future__ import annotations

from typing import Any

from app.services.dataset_service import DatasetNotConfiguredError, dataset_service
from app.services.experiment_service import experiment_service
from app.services.model_service import base_model_service
from app.services.prediction_service import PredictionUnavailableError, prediction_service


class LabStatusService:
    """Derive classroom capability states from real local files only."""

    def summary(self) -> dict[str, Any]:
        experiments = experiment_service.list()
        completed = [item for item in experiments if item.get("status") == "completed"]
        prediction_ids = [item["id"] for item in completed if self._has_prediction_model(item["id"])]
        dataset_ready = dataset_service.is_configured()
        return {
            "dataset_ready": dataset_ready,
            "base_model_available": base_model_service.is_available(),
            "completed_experiments": len(completed),
            "prediction_ready": bool(prediction_ids),
            "prediction_experiment_ids": prediction_ids,
            "error_analysis_ready": dataset_ready and bool(prediction_ids) and self._has_evaluation_images(),
        }

    @staticmethod
    def _has_prediction_model(experiment_id: str) -> bool:
        try:
            prediction_service.model_path(experiment_id)
        except PredictionUnavailableError:
            return False
        return True

    @staticmethod
    def _has_evaluation_images() -> bool:
        try:
            return bool(dataset_service.image_paths("val") or dataset_service.image_paths("test"))
        except DatasetNotConfiguredError:
            return False


lab_status_service = LabStatusService()
