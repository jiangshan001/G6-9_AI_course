from __future__ import annotations

import os
import subprocess
import sys
from datetime import datetime, timezone
from importlib.util import find_spec
from pathlib import Path
from typing import Any

import yaml

from app.core.device import detect_device
from app.core.paths import BACKEND_DIR
from app.schemas.training import TrainingJobResponse, TrainingRequest, TrainingStartResponse
from app.services.dataset_service import DatasetNotConfiguredError, dataset_service
from app.services.dataset_version_service import DatasetVersionError, dataset_version_service
from app.services.experiment_service import ExperimentNotFoundError, experiment_service
from app.services.model_service import BaseModelUnavailableError, base_model_service
from app.utils.json_files import write_json


class TrainingUnavailableError(RuntimeError):
    pass


class TrainingService:
    def __init__(self) -> None:
        self.processes: dict[str, subprocess.Popen[bytes]] = {}

    def start(self, request: TrainingRequest) -> TrainingStartResponse:
        if not dataset_service.is_configured():
            raise TrainingUnavailableError("Dataset Not Configured. Prepare the local Trash-ICRA19 course subset first.")
        if find_spec("ultralytics") is None:
            raise TrainingUnavailableError("Ultralytics is not installed in backend/venv. Run the backend setup script first.")
        try:
            variant = base_model_service.variant(request.model)
            model_path = base_model_service.ensure_available(variant.filename)
        except BaseModelUnavailableError as error:
            raise TrainingUnavailableError(str(error)) from error

        device = detect_device()
        parameters = request.model_dump(exclude={"hypothesis"})
        parameters["model"] = variant.filename
        parameters["model_variant"] = variant.key
        # Ultralytics decides optimizer, lr0 and momentum itself when
        # optimizer='auto', so the requested learning rate is not applied then.
        parameters["learning_rate_applied"] = request.optimizer != "auto"
        parameters["device"] = device.device
        parameters["model_path"] = str(model_path)
        active_version = dataset_version_service.active_manifest()
        if active_version is None:
            raise TrainingUnavailableError("No active dataset version is available. Configure the course dataset first.")
        parameters["dataset_version_id"] = active_version["id"]
        parameters["dataset_version_name"] = active_version["name"]
        breakdown = dataset_version_service.training_breakdown(
            str(active_version["id"]),
            request.dataset_percentage,
        )
        parameters.update(breakdown)
        experiment_id, experiment_dir = experiment_service.create(parameters, device.to_dict(), request.hypothesis)
        try:
            dataset_path, image_count, breakdown = self._write_runtime_dataset(
                experiment_dir,
                request.dataset_percentage,
                str(active_version["id"]),
                request.random_seed,
            )
            parameters["training_images"] = image_count
            parameters.update(breakdown)
            parameters["dataset_config"] = str(dataset_path)
            write_json(experiment_dir / "parameters.json", parameters)
            experiment_service.update(
                experiment_id,
                {"status": "queued", "total_epochs": request.epochs, "dataset_image_count": image_count},
            )
            process = self._launch_worker(experiment_id, experiment_dir, dataset_path)
            self.processes[experiment_id] = process
            experiment_service.update(experiment_id, {"status": "running", "started_at": self._now()})
        except Exception as error:
            experiment_service.update(experiment_id, {"status": "failed", "error": str(error), "ended_at": self._now()})
            raise TrainingUnavailableError(str(error)) from error

        return TrainingStartResponse(
            job_id=experiment_id,
            experiment_id=experiment_id,
            status="running",
            message="Local training started. Progress appears when the training process writes real result rows.",
            base_training_images=breakdown["base_training_images"],
            student_contribution=breakdown["student_contribution"],
            effective_training_images=breakdown["effective_training_images"],
        )

    def status(self, job_id: str) -> TrainingJobResponse:
        try:
            details = experiment_service.details(job_id)
            directory = experiment_service.directory(job_id)
        except ExperimentNotFoundError as error:
            raise TrainingUnavailableError(str(error)) from error

        process = self.processes.get(job_id)
        if process and process.poll() is not None and details.get("status") in {"queued", "running"}:
            experiment_service.update(
                job_id,
                {
                    "status": "failed",
                    "error": f"Training worker stopped with exit code {process.returncode}.",
                    "ended_at": self._now(),
                },
            )
            details = experiment_service.details(job_id)

        csv_path = directory / "metrics.csv"
        if not csv_path.exists():
            csv_path = directory / "training" / "results.csv"
        metrics = experiment_service.metrics_from_csv(csv_path)
        if metrics["history"]:
            write_json(directory / "metrics.json", metrics)
        elapsed = self._elapsed_seconds(details)
        latest_epoch = metrics["latest"].get("epoch") if metrics["latest"] else None
        return TrainingJobResponse(
            job_id=job_id,
            experiment_id=job_id,
            status=details.get("status", "unknown"),
            current_epoch=int(latest_epoch) if latest_epoch is not None else None,
            total_epochs=details.get("total_epochs") or details.get("parameters", {}).get("epochs"),
            recent_metrics=metrics["history"][-30:],
            elapsed_time_seconds=elapsed,
            message=details.get("error"),
            base_training_images=details.get("parameters", {}).get("base_training_images"),
            student_contribution=details.get("parameters", {}).get("student_contribution"),
            effective_training_images=details.get("parameters", {}).get("effective_training_images"),
        )

    def _write_runtime_dataset(
        self,
        experiment_dir: Path,
        percentage: int,
        version_id: str,
        seed: int,
    ) -> tuple[Path, int, dict[str, int]]:
        try:
            source_definition = dataset_service.definition()
            names = dataset_service.class_names()
            training_list, image_count = dataset_version_service.create_training_list(
                version_id,
                percentage,
                experiment_dir / "dataset" / "train_images.txt",
                seed,
            )
            breakdown = dataset_version_service.training_breakdown(version_id, percentage)
            breakdown["effective_training_images"] = image_count
        except (DatasetNotConfiguredError, DatasetVersionError) as error:
            raise TrainingUnavailableError(str(error)) from error
        dataset_config = {
            "path": str(dataset_service.course_subset_dir.resolve()),
            "train": str(training_list.resolve()),
            "val": str(dataset_service.split_image_directory("val").resolve()),
            "test": str(dataset_service.split_image_directory("test").resolve()),
            "names": names or source_definition.get("names", []),
        }
        destination = experiment_dir / "dataset" / "dataset.yaml"
        destination.parent.mkdir(parents=True, exist_ok=True)
        with destination.open("w", encoding="utf-8") as file:
            yaml.safe_dump(dataset_config, file, sort_keys=False, allow_unicode=True)
        return destination, image_count, breakdown

    def _launch_worker(self, experiment_id: str, experiment_dir: Path, dataset_path: Path) -> subprocess.Popen[bytes]:
        log_path = experiment_dir / "logs" / "training.log"
        log_path.parent.mkdir(parents=True, exist_ok=True)
        command = [
            sys.executable,
            "-m",
            "app.workers.train_worker",
            "--experiment-id",
            experiment_id,
            "--experiment-dir",
            str(experiment_dir),
            "--dataset",
            str(dataset_path),
        ]
        environment = os.environ.copy()
        existing_path = environment.get("PYTHONPATH", "")
        environment["PYTHONPATH"] = str(BACKEND_DIR) + (os.pathsep + existing_path if existing_path else "")
        with log_path.open("ab") as log_file:
            return subprocess.Popen(
                command,
                cwd=BACKEND_DIR,
                env=environment,
                stdout=log_file,
                stderr=subprocess.STDOUT,
            )

    @staticmethod
    def _now() -> str:
        return datetime.now(timezone.utc).isoformat()

    @staticmethod
    def _elapsed_seconds(details: dict[str, Any]) -> float | None:
        started = details.get("started_at")
        if not started:
            return None
        try:
            start_time = datetime.fromisoformat(started)
            end_time = datetime.fromisoformat(details["ended_at"]) if details.get("ended_at") else datetime.now(timezone.utc)
            return round(max(0, (end_time - start_time).total_seconds()), 1)
        except ValueError:
            return None


training_service = TrainingService()
