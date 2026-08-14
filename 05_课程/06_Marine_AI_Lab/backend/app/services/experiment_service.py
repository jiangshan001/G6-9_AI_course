from __future__ import annotations

import csv
from pathlib import Path
from typing import Any

from app.core.paths import EXPERIMENTS_DIR
from app.utils.json_files import read_json, utc_now, write_json


class ExperimentNotFoundError(RuntimeError):
    pass


class ExperimentService:
    def __init__(self, experiments_dir: Path = EXPERIMENTS_DIR) -> None:
        self.experiments_dir = experiments_dir

    def create(self, parameters: dict[str, Any], device: dict[str, Any], hypothesis: str = "") -> tuple[str, Path]:
        self.experiments_dir.mkdir(parents=True, exist_ok=True)
        experiment_id = self._next_id()
        experiment_dir = self.experiments_dir / experiment_id
        experiment_dir.mkdir(parents=True, exist_ok=False)
        experiment = {
            "id": experiment_id,
            "kind": "live",
            "status": "queued",
            "created_at": utc_now(),
            "device": device,
        }
        if hypothesis.strip():
            experiment["hypothesis"] = hypothesis.strip()
        write_json(experiment_dir / "experiment.json", experiment)
        write_json(experiment_dir / "parameters.json", parameters)
        write_json(experiment_dir / "metrics.json", {"history": [], "latest": {}})
        return experiment_id, experiment_dir

    def list(self) -> list[dict[str, Any]]:
        if not self.experiments_dir.exists():
            return []
        experiments: list[dict[str, Any]] = []
        for directory in self.experiments_dir.glob("exp_*"):
            if not directory.is_dir():
                continue
            try:
                experiments.append(self.details(directory.name))
            except ExperimentNotFoundError:
                continue
        return sorted(experiments, key=lambda item: item.get("created_at", ""), reverse=True)

    def details(self, experiment_id: str) -> dict[str, Any]:
        directory = self.directory(experiment_id)
        experiment = read_json(directory / "experiment.json", {})
        if not experiment:
            raise ExperimentNotFoundError(f"Experiment {experiment_id} does not contain experiment.json.")
        return {
            **experiment,
            "parameters": read_json(directory / "parameters.json", {}),
            "metrics": read_json(directory / "metrics.json", {"history": [], "latest": {}}),
        }

    def directory(self, experiment_id: str) -> Path:
        directory = self.experiments_dir / experiment_id
        if not directory.exists() or not directory.is_dir() or not experiment_id.startswith("exp_"):
            raise ExperimentNotFoundError(f"Experiment {experiment_id} was not found.")
        return directory

    def update(self, experiment_id: str, values: dict[str, Any]) -> dict[str, Any]:
        directory = self.directory(experiment_id)
        experiment = read_json(directory / "experiment.json", {})
        experiment.update(values)
        write_json(directory / "experiment.json", experiment)
        return experiment

    def metrics_from_csv(self, csv_path: Path) -> dict[str, Any]:
        if not csv_path.exists():
            return {"history": [], "latest": {}}
        history: list[dict[str, float | int]] = []
        with csv_path.open("r", encoding="utf-8", newline="") as file:
            for row in csv.DictReader(file):
                parsed = self._parse_metric_row(row)
                if parsed:
                    history.append(parsed)
        return {"history": history, "latest": history[-1] if history else {}}

    @staticmethod
    def _parse_metric_row(row: dict[str, str]) -> dict[str, float | int]:
        aliases = {
            "epoch": ("epoch",),
            "training_loss": ("train/box_loss", "train/cls_loss", "train/dfl_loss"),
            "precision": ("metrics/precision(B)", "metrics/precision"),
            "recall": ("metrics/recall(B)", "metrics/recall"),
            "map50": ("metrics/mAP50(B)", "metrics/mAP50"),
            "map50_95": ("metrics/mAP50-95(B)", "metrics/mAP50-95"),
        }
        clean = {key.strip(): value.strip() for key, value in row.items() if key and value}
        result: dict[str, float | int] = {}
        epoch = ExperimentService._first_number(clean, aliases["epoch"])
        if epoch is not None:
            # Ultralytics 8.4 writes the completed epoch number directly. Preserve
            # the file value so the student UI never claims an epoch that did not run.
            result["epoch"] = int(epoch)
        losses = [ExperimentService._first_number(clean, (key,)) for key in aliases["training_loss"]]
        valid_losses = [value for value in losses if value is not None]
        if valid_losses:
            result["training_loss"] = round(sum(valid_losses) / len(valid_losses), 6)
        for key in ("precision", "recall", "map50", "map50_95"):
            value = ExperimentService._first_number(clean, aliases[key])
            if value is not None:
                result[key] = value
        return result

    @staticmethod
    def _first_number(values: dict[str, str], keys: tuple[str, ...]) -> float | None:
        for key in keys:
            try:
                return float(values[key])
            except (KeyError, ValueError):
                continue
        return None

    def _next_id(self) -> str:
        numeric_ids = []
        for directory in self.experiments_dir.glob("exp_*"):
            try:
                numeric_ids.append(int(directory.name.split("_")[1]))
            except (IndexError, ValueError):
                continue
        return f"exp_{max(numeric_ids, default=0) + 1:03d}"


experiment_service = ExperimentService()
