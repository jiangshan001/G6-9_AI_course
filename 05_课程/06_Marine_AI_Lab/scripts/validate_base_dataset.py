#!/usr/bin/env python3
"""Validate the Marine AI Lab 1000-image base pool and frozen holdouts."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from validate_course_subset import ValidationError, validate


def main() -> int:
    arguments = parse_arguments()
    subset = arguments.subset.resolve()
    try:
        report = validate(subset)
        manifest = json.loads((subset / "dataset_manifest.json").read_text(encoding="utf-8"))
        expected = {
            "train": arguments.base_training_images,
            "val": arguments.validation_images,
            "test": arguments.test_images,
        }
        if report["split_counts"] != expected:
            raise ValidationError(f"Expected frozen split counts {expected}, got {report['split_counts']}.")
        if manifest.get("base_training_images") != arguments.base_training_images:
            raise ValidationError("dataset_manifest.json base_training_images is not the requested pool size.")
        if manifest.get("frozen_splits") != {"validation": True, "test": True}:
            raise ValidationError("Validation and test are not marked frozen in dataset_manifest.json.")
        for split in ("train", "val", "test"):
            missing = [
                name
                for name, count in report["class_image_counts_by_split"][split].items()
                if count < 1
            ]
            if missing:
                raise ValidationError(f"{split} has no image coverage for: {', '.join(missing)}")
    except (ValidationError, OSError, json.JSONDecodeError) as error:
        print(json.dumps({"valid": False, "error": str(error)}, indent=2))
        return 1
    print(
        json.dumps(
            {
                "valid": True,
                "base_training_images": report["split_counts"]["train"],
                "validation_images": report["split_counts"]["val"],
                "test_images": report["split_counts"]["test"],
                "class_names": report["class_names"],
                "class_image_counts_by_split": report["class_image_counts_by_split"],
                "total_sequences": report["total_sequences"],
                "sequence_counts_by_split": report["sequence_counts_by_split"],
                "sequence_leakage_check": report["sequence_leakage_check"],
                "base_dataset_revision": manifest.get("base_dataset_revision"),
            },
            indent=2,
            ensure_ascii=False,
        )
    )
    return 0


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--subset", type=Path, required=True)
    parser.add_argument("--base-training-images", type=int, default=1000)
    parser.add_argument("--validation-images", type=int, default=100)
    parser.add_argument("--test-images", type=int, default=100)
    return parser.parse_args()


if __name__ == "__main__":
    raise SystemExit(main())
