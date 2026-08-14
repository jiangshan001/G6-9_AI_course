#!/usr/bin/env python3
"""Validate a generated Marine AI Lab course subset without changing it."""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

import yaml


IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
SPLITS = ("train", "val", "test")
SEQUENCE_PATTERN = re.compile(r"(?i)(obj|bio)\d+")


def main() -> int:
    subset = parse_arguments().subset.resolve()
    try:
        report = validate(subset)
    except ValidationError as error:
        print(json.dumps({"valid": False, "error": str(error)}, indent=2), file=sys.stderr)
        return 1
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--subset", type=Path, required=True, help="Generated data/course_subset directory.")
    return parser.parse_args()


def validate(subset: Path) -> dict[str, Any]:
    dataset_yaml = subset / "dataset.yaml"
    manifest_path = subset / "dataset_manifest.json"
    if not dataset_yaml.is_file() or not manifest_path.is_file():
        raise ValidationError("dataset.yaml and dataset_manifest.json are both required.")

    definition = read_yaml(dataset_yaml)
    names = class_names(definition)
    if not names:
        raise ValidationError("dataset.yaml has no class names.")
    dataset_root = resolve_dataset_root(dataset_yaml, definition)
    if dataset_root != subset:
        raise ValidationError(f"dataset.yaml resolves to {dataset_root}, not the requested subset {subset}.")

    manifest = read_json(manifest_path)
    split_paths: dict[str, list[Path]] = {}
    label_counts: Counter[int] = Counter()
    image_class_counts: Counter[int] = Counter()
    object_counts_by_split: dict[str, int] = {}
    class_object_counts_by_split: dict[str, Counter[int]] = {}
    class_image_counts_by_split: dict[str, Counter[int]] = {}
    generated_paths: set[str] = set()

    for split in SPLITS:
        image_root = split_directory(dataset_root, definition, split)
        if not image_root.is_dir():
            raise ValidationError(f"{split} image directory is missing: {image_root}")
        images = sorted(path for path in image_root.rglob("*") if path.is_file() and path.suffix.lower() in IMAGE_SUFFIXES)
        if not images:
            raise ValidationError(f"{split} has no images.")
        split_paths[split] = images
        split_objects = 0
        split_class_objects: Counter[int] = Counter()
        split_class_images: Counter[int] = Counter()
        for image_path in images:
            relative = image_path.relative_to(image_root)
            generated_relative = image_path.relative_to(subset).as_posix()
            if generated_relative in generated_paths:
                raise ValidationError(f"Generated image appears more than once: {generated_relative}")
            generated_paths.add(generated_relative)
            label_path = subset / "labels" / split / relative.with_suffix(".txt")
            if not label_path.is_file():
                raise ValidationError(f"Label is missing for {generated_relative}: {label_path}")
            class_ids = validate_label(label_path, len(names))
            label_counts.update(class_ids)
            image_class_counts.update(set(class_ids))
            split_class_objects.update(class_ids)
            split_class_images.update(set(class_ids))
            split_objects += len(class_ids)
        object_counts_by_split[split] = split_objects
        class_object_counts_by_split[split] = split_class_objects
        class_image_counts_by_split[split] = split_class_images

    sequence_counts = validate_manifest(manifest, subset, split_paths, names, label_counts, image_class_counts)
    split_counts = {split: len(paths) for split, paths in split_paths.items()}
    return {
        "valid": True,
        "dataset_root": str(dataset_root),
        "class_names": names,
        "total_images": sum(split_counts.values()),
        "split_counts": split_counts,
        "object_counts": {names[index]: label_counts[index] for index in range(len(names))},
        "class_image_counts": {names[index]: image_class_counts[index] for index in range(len(names))},
        "object_counts_by_split": object_counts_by_split,
        "class_object_counts_by_split": {
            split: {names[index]: class_object_counts_by_split[split][index] for index in range(len(names))}
            for split in SPLITS
        },
        "class_image_counts_by_split": {
            split: {names[index]: class_image_counts_by_split[split][index] for index in range(len(names))}
            for split in SPLITS
        },
        "total_sequences": sum(sequence_counts.values()),
        "sequence_counts_by_split": sequence_counts,
        "sequence_leakage_check": True,
        "sequence_leakage": [],
        "manifest_matches_files": True,
        "data_yaml_resolves": True,
    }


def read_yaml(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as file:
        value = yaml.safe_load(file) or {}
    if not isinstance(value, dict):
        raise ValidationError("dataset.yaml must contain a mapping.")
    return value


def read_json(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise ValidationError(f"Invalid dataset_manifest.json: {error}") from error
    if not isinstance(value, dict):
        raise ValidationError("dataset_manifest.json must contain an object.")
    return value


def class_names(definition: dict[str, Any]) -> list[str]:
    names = definition.get("names", [])
    if isinstance(names, dict):
        return [str(names[key]) for key in sorted(names, key=lambda key: int(key))]
    if isinstance(names, list):
        return [str(name) for name in names]
    raise ValidationError("dataset.yaml names must be a list or numeric mapping.")


def resolve_dataset_root(dataset_yaml: Path, definition: dict[str, Any]) -> Path:
    configured = Path(str(definition.get("path", ".")))
    return configured.resolve() if configured.is_absolute() else (dataset_yaml.parent / configured).resolve()


def split_directory(dataset_root: Path, definition: dict[str, Any], split: str) -> Path:
    configured = definition.get(split, f"images/{split}")
    if isinstance(configured, list):
        raise ValidationError(f"{split} must be one image directory, not a list file.")
    candidate = Path(str(configured))
    return candidate if candidate.is_absolute() else dataset_root / candidate


def validate_label(path: Path, class_count: int) -> list[int]:
    class_ids: list[int] = []
    for line_number, raw_line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if not raw_line.strip():
            continue
        fields = raw_line.split()
        if len(fields) != 5:
            raise ValidationError(f"{path}: line {line_number} has {len(fields)} fields, expected 5.")
        try:
            class_id = int(fields[0])
            x_center, y_center, width, height = (float(value) for value in fields[1:])
        except ValueError as error:
            raise ValidationError(f"{path}: line {line_number} is not valid YOLO numeric data.") from error
        if class_id < 0 or class_id >= class_count:
            raise ValidationError(f"{path}: line {line_number} has class ID {class_id} outside 0..{class_count - 1}.")
        if not 0.0 <= x_center <= 1.0 or not 0.0 <= y_center <= 1.0:
            raise ValidationError(f"{path}: line {line_number} has center coordinates outside 0..1.")
        if not 0.0 < width <= 1.0 or not 0.0 < height <= 1.0:
            raise ValidationError(f"{path}: line {line_number} has non-positive or out-of-range dimensions.")
        if x_center - width / 2 < 0.0 or x_center + width / 2 > 1.0:
            raise ValidationError(f"{path}: line {line_number} extends beyond the image horizontally.")
        if y_center - height / 2 < 0.0 or y_center + height / 2 > 1.0:
            raise ValidationError(f"{path}: line {line_number} extends beyond the image vertically.")
        class_ids.append(class_id)
    return class_ids


def validate_manifest(
    manifest: dict[str, Any],
    subset: Path,
    split_paths: dict[str, list[Path]],
    names: list[str],
    label_counts: Counter[int],
    image_class_counts: Counter[int],
) -> dict[str, int]:
    expected_splits = {split: len(paths) for split, paths in split_paths.items()}
    if manifest.get("selected_images") != sum(expected_splits.values()):
        raise ValidationError("dataset_manifest.json selected_images does not match the generated files.")
    if manifest.get("splits") != expected_splits:
        raise ValidationError("dataset_manifest.json split counts do not match the generated files.")
    if manifest.get("class_names") != names:
        raise ValidationError("dataset_manifest.json class_names do not match dataset.yaml.")

    records = manifest.get("records")
    if not isinstance(records, dict):
        raise ValidationError("dataset_manifest.json records must be a mapping.")
    seen_sources: set[str] = set()
    seen_generated: set[str] = set()
    sequence_splits: dict[str, set[str]] = defaultdict(set)
    for split, images in split_paths.items():
        records_for_split = records.get(split)
        if not isinstance(records_for_split, list) or len(records_for_split) != len(images):
            raise ValidationError(f"dataset_manifest.json records for {split} do not match generated images.")
        expected_generated = {image.relative_to(subset).as_posix() for image in images}
        for record in records_for_split:
            if not isinstance(record, dict):
                raise ValidationError(f"dataset_manifest.json has an invalid {split} record.")
            generated = str(record.get("image", ""))
            source = str(record.get("source_image", ""))
            if generated not in expected_generated or generated in seen_generated:
                raise ValidationError(f"dataset_manifest.json has an invalid or duplicate generated path: {generated}")
            if not source or source in seen_sources:
                raise ValidationError(f"dataset_manifest.json has a missing or duplicate source image: {source}")
            derived_sequence = source_sequence_id(Path(source).stem)
            declared_sequence = str(record.get("sequence_id", derived_sequence))
            if declared_sequence != derived_sequence:
                raise ValidationError(
                    f"dataset_manifest.json sequence_id {declared_sequence} does not match source {derived_sequence}."
                )
            sequence_splits[derived_sequence].add(split)
            seen_generated.add(generated)
            seen_sources.add(source)

    expected_objects = {name: label_counts[index] for index, name in enumerate(names)}
    actual_objects = {name: int(manifest.get("object_counts", {}).get(name, 0)) for name in names}
    if actual_objects != expected_objects:
        raise ValidationError("dataset_manifest.json object_counts do not match generated labels.")
    expected_image_counts = {name: image_class_counts[index] for index, name in enumerate(names)}
    actual_image_counts = {name: int(manifest.get("class_image_counts", {}).get(name, 0)) for name in names}
    if actual_image_counts != expected_image_counts:
        raise ValidationError("dataset_manifest.json class_image_counts do not match generated labels.")
    leakage = {identifier: sorted(splits) for identifier, splits in sequence_splits.items() if len(splits) > 1}
    if leakage:
        raise ValidationError(f"Source sequence leakage across splits: {leakage}")
    sequence_counts = {
        split: sum(1 for splits in sequence_splits.values() if split in splits) for split in SPLITS
    }
    declared_counts = manifest.get("sequence_counts_by_split")
    if declared_counts is not None and declared_counts != sequence_counts:
        raise ValidationError("dataset_manifest.json sequence_counts_by_split does not match source records.")
    declared_total = manifest.get("total_sequences")
    if declared_total is not None and declared_total != len(sequence_splits):
        raise ValidationError("dataset_manifest.json total_sequences does not match source records.")
    return sequence_counts


def source_sequence_id(stem: str) -> str:
    match = SEQUENCE_PATTERN.search(stem)
    return match.group(0).lower() if match else stem.lower().split("_frame", maxsplit=1)[0]


class ValidationError(RuntimeError):
    pass


if __name__ == "__main__":
    raise SystemExit(main())
