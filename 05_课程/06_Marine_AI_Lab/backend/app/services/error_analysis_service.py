from __future__ import annotations

from collections import Counter
from importlib.util import find_spec
from pathlib import Path
from typing import Any
from urllib.parse import quote

from PIL import Image

from app.core.device import detect_device
from app.services.dataset_service import dataset_service
from app.services.experiment_service import ExperimentNotFoundError, experiment_service
from app.services.prediction_service import PredictionUnavailableError, prediction_service
from app.utils.json_files import read_json, utc_now, write_json


IOU_THRESHOLD = 0.50
# The UI only ever displays predictions at or above this confidence, so the
# matched outcomes and the mistake counts are measured at the same threshold.
PREDICTION_CONFIDENCE = 0.10
MAX_DETECTIONS = 100


class ErrorAnalysisUnavailableError(RuntimeError):
    pass


class ErrorAnalysisService:
    def report(self, experiment_id: str, refresh: bool = False, limit: int = 30) -> dict[str, Any]:
        if not dataset_service.is_configured():
            return self._setup_state("Dataset Not Configured. Error analysis needs labelled validation or test images.")
        try:
            experiment_dir = experiment_service.directory(experiment_id)
        except ExperimentNotFoundError as error:
            raise ErrorAnalysisUnavailableError(str(error)) from error
        cached_path = experiment_dir / "predictions" / "errors.json"
        if cached_path.exists() and not refresh:
            cached = read_json(cached_path, {})
            # Reports measured at a different confidence threshold cannot be
            # compared with new ones, so those are recomputed instead of shown.
            if cached.get("prediction_confidence_threshold") == PREDICTION_CONFIDENCE:
                return cached
        if find_spec("ultralytics") is None:
            return self._setup_state("Ultralytics is not installed in backend/venv.")
        try:
            model_path = prediction_service.model_path(experiment_id)
        except PredictionUnavailableError as error:
            return self._setup_state(str(error))

        split = "val" if dataset_service.image_paths("val") else "test"
        images = dataset_service.image_paths(split)
        if not images:
            return self._setup_state("The configured course subset has no validation or test images.")

        try:
            items, summary, capped_images = self._evaluate(model_path, images[:limit], split)
        except Exception as error:
            raise ErrorAnalysisUnavailableError(f"Error analysis failed: {error}") from error
        report = {
            "configured": True,
            "experiment_id": experiment_id,
            "source_split": split,
            "iou_threshold": IOU_THRESHOLD,
            "prediction_confidence_threshold": PREDICTION_CONFIDENCE,
            "max_detections_per_image": MAX_DETECTIONS,
            "capped_images": capped_images,
            "generated_at": utc_now(),
            "items": items,
            "summary": dict(summary),
        }
        write_json(cached_path, report)
        return report

    def save_reflection(self, experiment_id: str, payload: dict[str, Any]) -> dict[str, Any]:
        try:
            experiment_dir = experiment_service.directory(experiment_id)
        except ExperimentNotFoundError as error:
            raise ErrorAnalysisUnavailableError(str(error)) from error
        reflection_path = experiment_dir / "reflections.json"
        reflections = read_json(reflection_path, [])
        reflections.append({**payload, "created_at": utc_now()})
        write_json(reflection_path, reflections)
        return {"saved": True, "reflection_count": len(reflections)}

    def _evaluate(self, model_path: Path, image_paths: list[Path], split: str) -> tuple[list[dict[str, Any]], Counter[str], int]:
        from ultralytics import YOLO

        model = YOLO(str(model_path))
        names = dataset_service.class_names()
        class_frequency = self._training_class_frequency(names)
        results = model.predict(
            source=[str(path) for path in image_paths],
            conf=PREDICTION_CONFIDENCE,
            device=detect_device().device,
            verbose=False,
            max_det=MAX_DETECTIONS,
        )
        items: list[dict[str, Any]] = []
        summary: Counter[str] = Counter()
        capped_images = 0
        for image_path, result in zip(image_paths, results):
            ground_truth = self._ground_truth(image_path, split, names)
            predictions = self._predictions(result, names)
            if len(predictions) >= MAX_DETECTIONS:
                capped_images += 1
            outcomes = self._match(ground_truth, predictions)
            errors = [outcome for outcome in outcomes if outcome["outcome"] != "true_positive"]
            for error in errors:
                summary[error["outcome"]] += 1
            if errors:
                items.append(
                    {
                        "id": f"{split}:{image_path.name}",
                        "filename": image_path.name,
                        "image_url": self._image_url(image_path, split),
                        "image_width": int(result.orig_shape[1]),
                        "image_height": int(result.orig_shape[0]),
                        "ground_truth": ground_truth,
                        "predictions": predictions,
                        "outcomes": outcomes,
                        "evidence": self._evidence(ground_truth, errors, class_frequency),
                    }
                )
        return items, summary, capped_images

    @staticmethod
    def _training_class_frequency(names: list[str]) -> dict[str, int]:
        counts: Counter[int] = Counter()
        for image_path in dataset_service.image_paths("train"):
            label_path = dataset_service.label_file(image_path, "train")
            counts.update(dataset_service._class_ids(label_path))
        return {name: counts[index] for index, name in enumerate(names)}

    def _ground_truth(self, image_path: Path, split: str, names: list[str]) -> list[dict[str, Any]]:
        with Image.open(image_path) as image:
            width, height = image.size
        label_path = dataset_service.label_file(image_path, split)
        ground_truth: list[dict[str, Any]] = []
        if not label_path.exists():
            return ground_truth
        for line in label_path.read_text(encoding="utf-8").splitlines():
            values = line.split()
            if len(values) != 5:
                continue
            try:
                class_id = int(float(values[0]))
                center_x, center_y, box_width, box_height = (float(value) for value in values[1:])
            except ValueError:
                continue
            box = self._xywhn_to_xyxy(center_x, center_y, box_width, box_height, width, height)
            name = names[class_id] if 0 <= class_id < len(names) else f"class_{class_id}"
            ground_truth.append(
                {
                    "class_id": class_id,
                    "class_name": name,
                    "box": box,
                    "image_width": width,
                    "image_height": height,
                }
            )
        return ground_truth

    @staticmethod
    def _predictions(result: Any, names: list[str]) -> list[dict[str, Any]]:
        predictions: list[dict[str, Any]] = []
        if result.boxes is None:
            return predictions
        for box in result.boxes:
            class_id = int(box.cls[0].item())
            class_name = names[class_id] if 0 <= class_id < len(names) else f"class_{class_id}"
            predictions.append(
                {
                    "class_id": class_id,
                    "class_name": class_name,
                    "confidence": round(float(box.conf[0].item()), 4),
                    "box": [round(float(value), 1) for value in box.xyxy[0].tolist()],
                }
            )
        return predictions

    def _match(self, ground_truth: list[dict[str, Any]], predictions: list[dict[str, Any]]) -> list[dict[str, Any]]:
        outcomes: list[dict[str, Any]] = []
        unmatched_predictions = set(range(len(predictions)))
        for truth in ground_truth:
            matched_index, matched_iou = self._best_match(truth["box"], predictions, unmatched_predictions)
            if matched_index is None or matched_iou < IOU_THRESHOLD:
                outcomes.append({"outcome": "false_negative", "ground_truth": truth, "prediction": None, "iou": matched_iou})
                continue
            prediction = predictions[matched_index]
            unmatched_predictions.remove(matched_index)
            if prediction["class_id"] == truth["class_id"]:
                outcomes.append({"outcome": "true_positive", "ground_truth": truth, "prediction": prediction, "iou": matched_iou})
            else:
                outcomes.append({"outcome": "wrong_class", "ground_truth": truth, "prediction": prediction, "iou": matched_iou})
        for index in sorted(unmatched_predictions):
            outcomes.append({"outcome": "false_positive", "ground_truth": None, "prediction": predictions[index], "iou": None})
        return outcomes

    @staticmethod
    def _best_match(box: list[float], predictions: list[dict[str, Any]], remaining: set[int]) -> tuple[int | None, float]:
        best_index: int | None = None
        best_iou = 0.0
        for index in remaining:
            overlap = ErrorAnalysisService._iou(box, predictions[index]["box"])
            if overlap > best_iou:
                best_index, best_iou = index, overlap
        return best_index, round(best_iou, 4)

    @staticmethod
    def _iou(first: list[float], second: list[float]) -> float:
        left, top = max(first[0], second[0]), max(first[1], second[1])
        right, bottom = min(first[2], second[2]), min(first[3], second[3])
        intersection = max(0.0, right - left) * max(0.0, bottom - top)
        first_area = max(0.0, first[2] - first[0]) * max(0.0, first[3] - first[1])
        second_area = max(0.0, second[2] - second[0]) * max(0.0, second[3] - second[1])
        union = first_area + second_area - intersection
        return intersection / union if union > 0 else 0.0

    @staticmethod
    def _xywhn_to_xyxy(center_x: float, center_y: float, width: float, height: float, image_width: int, image_height: int) -> list[float]:
        x1 = max(0.0, (center_x - width / 2) * image_width)
        y1 = max(0.0, (center_y - height / 2) * image_height)
        x2 = min(float(image_width), (center_x + width / 2) * image_width)
        y2 = min(float(image_height), (center_y + height / 2) * image_height)
        return [round(value, 1) for value in (x1, y1, x2, y2)]

    @staticmethod
    def _image_url(image_path: Path, split: str) -> str:
        relative = image_path.relative_to(dataset_service.split_image_directory(split)).as_posix()
        return f"/api/dataset/samples/{split}/{quote(relative)}"

    @staticmethod
    def _evidence(
        ground_truth: list[dict[str, Any]],
        errors: list[dict[str, Any]],
        class_frequency: dict[str, int],
    ) -> list[dict[str, Any]]:
        evidence: list[dict[str, Any]] = []
        for error in errors:
            truth = error.get("ground_truth")
            prediction = error.get("prediction")
            if truth:
                box = truth["box"]
                image_area = max(1, truth["image_width"] * truth["image_height"])
                area_percent = round((box[2] - box[0]) * (box[3] - box[1]) / image_area * 100, 2)
                near_edge = (
                    box[0] <= 4
                    or box[1] <= 4
                    or box[2] >= truth["image_width"] - 4
                    or box[3] >= truth["image_height"] - 4
                )
                evidence.append(
                    {
                        "outcome": error["outcome"],
                        "class_name": truth["class_name"],
                        "box_area_percent": area_percent,
                        "near_image_edge": near_edge,
                        "nearby_objects": max(0, len(ground_truth) - 1),
                        "class_instances_in_subset": class_frequency.get(truth["class_name"], 0),
                        "prediction_confidence": prediction.get("confidence") if prediction else None,
                    }
                )
            elif prediction:
                evidence.append(
                    {
                        "outcome": error["outcome"],
                        "class_name": prediction["class_name"],
                        "prediction_confidence": prediction["confidence"],
                    }
                )
        return evidence

    @staticmethod
    def _setup_state(reason: str) -> dict[str, Any]:
        return {
            "configured": False,
            "reason": reason,
            "items": [],
            "summary": {},
            "iou_threshold": IOU_THRESHOLD,
            "prediction_confidence_threshold": PREDICTION_CONFIDENCE,
        }


error_analysis_service = ErrorAnalysisService()
