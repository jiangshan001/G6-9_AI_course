from __future__ import annotations

import argparse
import shutil
import sys
import time
from pathlib import Path
from typing import Any

from app.services.experiment_service import experiment_service
from app.services.model_service import base_model_service
from app.utils.json_files import read_json, utc_now, write_json


def main() -> int:
    arguments = parse_arguments()
    experiment_dir = Path(arguments.experiment_dir)
    parameters = read_json(experiment_dir / "parameters.json", {})
    experiment_service.update(arguments.experiment_id, {"status": "running", "started_at": utc_now()})
    started_at = time.monotonic()
    try:
        from ultralytics import YOLO

        train_options = {
            "data": arguments.dataset,
            "epochs": parameters["epochs"],
            "imgsz": parameters["image_size"],
            "batch": parameters["batch_size"],
            "device": parameters["device"],
            "project": str(experiment_dir),
            "name": "training",
            "exist_ok": True,
            "workers": 0,
            "verbose": True,
            "optimizer": parameters["optimizer"],
            "lr0": parameters["learning_rate"],
            "patience": parameters["patience"],
            "seed": parameters["random_seed"],
            "deterministic": True,
        }
        if not parameters.get("augmentation", True):
            train_options.update(
                {
                    "hsv_h": 0.0,
                    "hsv_s": 0.0,
                    "hsv_v": 0.0,
                    "degrees": 0.0,
                    "translate": 0.0,
                    "scale": 0.0,
                    "shear": 0.0,
                    "perspective": 0.0,
                    "flipud": 0.0,
                    "fliplr": 0.0,
                    "mosaic": 0.0,
                    "mixup": 0.0,
                    "copy_paste": 0.0,
                    "erasing": 0.0,
                }
            )
        model = YOLO(str(parameters.get("model_path") or base_model_service.path(parameters["model"])))
        model.train(**train_options)
        record_applied_optimizer(experiment_dir, parameters, model)
        normalise_artifacts(experiment_dir)
        metrics = experiment_service.metrics_from_csv(experiment_dir / "metrics.csv")
        write_json(experiment_dir / "metrics.json", metrics)
        experiment_service.update(
            arguments.experiment_id,
            {
                "status": "completed",
                "ended_at": utc_now(),
                "training_time_seconds": round(time.monotonic() - started_at, 1),
                "model_path": "weights/best.pt" if (experiment_dir / "weights" / "best.pt").exists() else None,
            },
        )
        return 0
    except Exception as error:
        experiment_service.update(
            arguments.experiment_id,
            {
                "status": "failed",
                "ended_at": utc_now(),
                "training_time_seconds": round(time.monotonic() - started_at, 1),
                "error": str(error),
            },
        )
        print(f"Marine AI Lab training failed: {error}", file=sys.stderr)
        return 1


def record_applied_optimizer(experiment_dir: Path, parameters: dict[str, Any], model: Any) -> None:
    """Store the optimizer and learning rate Ultralytics actually used.

    With ``optimizer='auto'`` Ultralytics picks its own optimizer and lr0 and
    ignores the requested ``lr0`` entirely, so the requested value alone would
    not describe the run. The values below are read back from the real torch
    optimizer that trained the model.
    """
    optimizer = getattr(getattr(model, "trainer", None), "optimizer", None)
    groups = getattr(optimizer, "param_groups", None)
    if optimizer is None or not groups:
        return
    first = groups[0]
    learning_rate = first.get("initial_lr", first.get("lr"))
    parameters["applied_optimizer"] = type(optimizer).__name__
    if learning_rate is not None:
        parameters["applied_learning_rate"] = round(float(learning_rate), 8)
    write_json(experiment_dir / "parameters.json", parameters)


def normalise_artifacts(experiment_dir: Path) -> None:
    training_dir = experiment_dir / "training"
    source_csv = training_dir / "results.csv"
    if source_csv.exists():
        shutil.copy2(source_csv, experiment_dir / "metrics.csv")
    source_weights = training_dir / "weights" / "best.pt"
    if source_weights.exists():
        destination = experiment_dir / "weights" / "best.pt"
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source_weights, destination)


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run one local Marine AI Lab training experiment.")
    parser.add_argument("--experiment-id", required=True)
    parser.add_argument("--experiment-dir", required=True)
    parser.add_argument("--dataset", required=True)
    return parser.parse_args()


if __name__ == "__main__":
    raise SystemExit(main())
