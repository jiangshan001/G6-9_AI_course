#!/usr/bin/env python3
"""Expand the real course train pool while freezing the existing holdouts."""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from prepare_trash_icra19 import (
    IMAGE_SUFFIXES,
    Pair,
    balanced_select,
    discover_pairs,
    pair_classes,
    safe_stem,
    sequence_id,
    yolo_lines,
)


SPLITS = ("train", "val", "test")


def main() -> int:
    arguments = parse_arguments()
    source = arguments.source.resolve()
    existing = arguments.existing.resolve()
    output = arguments.output.resolve()
    if not source.is_dir():
        raise SystemExit(f"Raw Trash-ICRA19 directory not found: {source}")
    if not existing.is_dir():
        raise SystemExit(f"Existing course subset not found: {existing}")
    if output.exists() and any(output.iterdir()):
        raise SystemExit(f"Output directory is not empty: {output}")

    old_manifest = read_json(existing / "dataset_manifest.json")
    class_names = [str(name) for name in old_manifest.get("class_names", [])]
    if not class_names:
        raise SystemExit("Existing dataset manifest has no class names.")
    old_counts = {split: int(old_manifest.get("splits", {}).get(split, 0)) for split in SPLITS}
    if old_counts["train"] < 1 or old_counts["val"] < 1 or old_counts["test"] < 1:
        raise SystemExit("Existing subset must contain train, validation, and test images.")

    copy_dataset_files(existing, output)
    records = old_manifest.get("records", {})
    existing_sources = {
        Path(str(record["source_image"])).resolve()
        for split in SPLITS
        for record in records.get(split, [])
        if record.get("source_image")
    }
    frozen_sequences = {
        str(record.get("sequence_id") or sequence_id_from_record(record))
        for split in ("val", "test")
        for record in records.get(split, [])
    }
    class_ids = {name: index for index, name in enumerate(class_names)}
    candidates = [
        pair
        for pair in discover_pairs(source)
        if pair.image_path.resolve() not in existing_sources
        and sequence_id(pair) not in frozen_sequences
        and pair_classes(pair, class_names)
        and yolo_lines(pair.annotation_path, class_ids)[0]
    ]
    if len(candidates) < arguments.additional_train_images:
        raise SystemExit(
            f"Only {len(candidates)} sequence-safe candidates remain, "
            f"but {arguments.additional_train_images} are required."
        )
    selected = balanced_select(candidates, arguments.additional_train_images, class_names, arguments.seed)
    add_train_images(output, selected, class_names, old_counts["train"])
    manifest = update_manifest(
        old_manifest,
        output,
        selected,
        class_names,
        source,
        arguments.seed,
        arguments.base_dataset_revision,
    )
    (output / "dataset_manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    update_version_lineage(
        existing=existing,
        output=output,
        old_counts=old_counts,
        new_counts={**old_counts, "train": old_counts["train"] + len(selected)},
        base_revision=arguments.base_dataset_revision,
    )
    print(
        f"Expanded {old_counts['train']} to {old_counts['train'] + len(selected)} train images; "
        f"val={old_counts['val']}, test={old_counts['test']} remain frozen."
    )
    print(
        "Added class image coverage: "
        + ", ".join(f"{name}={count}" for name, count in image_counts(selected, class_names).items())
    )
    print(f"Output: {output}")
    return 0


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--existing", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--additional-train-images", type=int, default=500)
    parser.add_argument("--seed", type=int, default=20260813)
    parser.add_argument("--base-dataset-revision", default="course-base-1000-v2")
    return parser.parse_args()


def copy_dataset_files(existing: Path, output: Path) -> None:
    for relative in ("dataset.yaml",):
        destination = output / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(existing / relative, destination)
    for split in SPLITS:
        for folder in (f"images/{split}", f"labels/{split}"):
            source_folder = existing / folder
            destination_folder = output / folder
            destination_folder.mkdir(parents=True, exist_ok=True)
            for path in source_folder.rglob("*"):
                if path.is_file() and (path.suffix.lower() in IMAGE_SUFFIXES or path.suffix.lower() == ".txt"):
                    relative = path.relative_to(source_folder)
                    destination = destination_folder / relative
                    destination.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(path, destination)


def add_train_images(output: Path, selected: list[Pair], class_names: list[str], existing_count: int) -> None:
    class_ids = {name: index for index, name in enumerate(class_names)}
    image_directory = output / "images" / "train"
    label_directory = output / "labels" / "train"
    for index, pair in enumerate(selected, start=existing_count + 1):
        stem = f"train_{index:04d}_{safe_stem(pair.image_path.stem)}"
        image_path = image_directory / f"{stem}{pair.image_path.suffix.lower()}"
        label_path = label_directory / f"{stem}.txt"
        shutil.copy2(pair.image_path, image_path)
        lines, _, _ = yolo_lines(pair.annotation_path, class_ids)
        label_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def update_manifest(
    old_manifest: dict[str, Any],
    output: Path,
    selected: list[Pair],
    class_names: list[str],
    source: Path,
    seed: int,
    base_revision: str,
) -> dict[str, Any]:
    manifest = json.loads(json.dumps(old_manifest))
    records = manifest.setdefault("records", {})
    train_records = records.setdefault("train", [])
    class_ids = {name: index for index, name in enumerate(class_names)}
    start_index = len(train_records) + 1
    for index, pair in enumerate(selected, start=start_index):
        stem = f"train_{index:04d}_{safe_stem(pair.image_path.stem)}"
        lines, _, _ = yolo_lines(pair.annotation_path, class_ids)
        train_records.append(
            {
                "image": f"images/train/{stem}{pair.image_path.suffix.lower()}",
                "source_image": str(pair.image_path),
                "source_xml": str(pair.annotation_path),
                "source_yolo_label": str(pair.image_path.with_suffix(".txt"))
                if pair.image_path.with_suffix(".txt").is_file()
                else None,
                "sequence_id": sequence_id(pair),
                "added_by_expansion": True,
                "label_count": len(lines),
            }
        )
    manifest["source"] = str(source)
    manifest["selection_seed"] = seed
    manifest["selected_images"] = sum(len(records.get(split, [])) for split in SPLITS)
    manifest["splits"] = {split: len(records.get(split, [])) for split in SPLITS}
    manifest["base_training_images"] = len(records["train"])
    manifest["base_validation_images"] = len(records["val"])
    manifest["base_test_images"] = len(records["test"])
    manifest["base_dataset_revision"] = base_revision
    manifest["frozen_splits"] = {"validation": True, "test": True}
    manifest["sequence_counts_by_split"] = {
        split: len({str(record.get("sequence_id")) for record in records.get(split, [])})
        for split in SPLITS
    }
    manifest["total_sequences"] = len(
        {
            str(record.get("sequence_id"))
            for split in SPLITS
            for record in records.get(split, [])
        }
    )
    manifest["sequence_leakage_check"] = True
    manifest["expansion"] = {
        "previous_subset": str((output.parent / "course_subset").resolve()),
        "previous_train_images": manifest["base_training_images"] - len(selected),
        "added_train_images": len(selected),
        "holdout_policy": "Validation and test records copied unchanged from the previous subset.",
    }
    recompute_manifest_counts(manifest, output, class_names)
    manifest["manifest_sha256"] = sha256_bytes(
        json.dumps(manifest, indent=2, ensure_ascii=False).encode("utf-8")
    )
    return manifest


def recompute_manifest_counts(manifest: dict[str, Any], output: Path, class_names: list[str]) -> None:
    object_counts = Counter()
    image_counts = Counter()
    object_by_split: dict[str, Counter[str]] = {}
    image_by_split: dict[str, Counter[str]] = {}
    for split in SPLITS:
        object_by_split[split] = Counter()
        image_by_split[split] = Counter()
        for image in sorted((output / "images" / split).rglob("*")):
            if not image.is_file() or image.suffix.lower() not in IMAGE_SUFFIXES:
                continue
            label_path = output / "labels" / split / image.relative_to(output / "images" / split).with_suffix(".txt")
            for line in label_path.read_text(encoding="utf-8").splitlines():
                fields = line.split()
                if len(fields) != 5:
                    continue
                class_id = int(fields[0])
                class_name = class_names[class_id]
                object_counts[class_name] += 1
                object_by_split[split][class_name] += 1
            present = {
                class_names[int(line.split()[0])]
                for line in label_path.read_text(encoding="utf-8").splitlines()
                if len(line.split()) == 5
            }
            image_counts.update(present)
            image_by_split[split].update(present)
    manifest["class_image_counts"] = {name: image_counts[name] for name in class_names}
    manifest["object_counts"] = {name: object_counts[name] for name in class_names}
    manifest["class_image_counts_by_split"] = {
        split: {name: image_by_split[split][name] for name in class_names} for split in SPLITS
    }
    manifest["object_counts_by_split"] = {
        split: {name: object_by_split[split][name] for name in class_names} for split in SPLITS
    }


def update_version_lineage(
    existing: Path,
    output: Path,
    old_counts: dict[str, int],
    new_counts: dict[str, int],
    base_revision: str,
) -> None:
    versions_root = existing.parent / "dataset_versions"
    versions_dir = versions_root / "versions"
    versions_dir.mkdir(parents=True, exist_ok=True)
    history: list[dict[str, Any]] = []
    for manifest_path in sorted(versions_dir.glob("course-v*/manifest.json")):
        manifest = read_json(manifest_path)
        if "base_training_images" not in manifest:
            manifest.update(
                {
                    "base_training_images": old_counts["train"],
                    "base_validation_images": old_counts["val"],
                    "base_test_images": old_counts["test"],
                    "base_dataset_revision": "course-base-500-v1",
                    "frozen_splits": {"validation": True, "test": True},
                }
            )
            manifest_path.write_text(
                json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
                encoding="utf-8",
            )
        history.append(
            {
                "id": manifest.get("id"),
                "base_dataset_revision": manifest.get("base_dataset_revision"),
                "base_training_images": manifest.get("base_training_images"),
                "validation_images": manifest.get("base_validation_images"),
                "test_images": manifest.get("base_test_images"),
                "parent_version": manifest.get("parent_version"),
            }
        )
    active_path = versions_root / "active.json"
    active = read_json(active_path) if active_path.exists() else {}
    parent_id = str(active.get("active_version_id", "course-v1"))
    version_numbers = [
        int(path.parent.name.split("-v", maxsplit=1)[1])
        for path in versions_dir.glob("course-v*/manifest.json")
        if path.parent.name.split("-v", maxsplit=1)[1].isdigit()
    ]
    version_number = max(version_numbers, default=0) + 1
    version_id = f"course-v{version_number}"
    version_dir = versions_dir / version_id
    version_dir.mkdir(parents=True, exist_ok=False)
    current_manifest = read_json(output / "dataset_manifest.json")
    version_manifest = {
        "id": version_id,
        "name": f"Course Dataset v{version_number}",
        "version_number": version_number,
        "parent_version": parent_id,
        "created_at": utc_now(),
        "source_dataset": str((existing.parent / "course_subset").resolve()),
        "source_image_hashes": [],
        "added_images": [],
        "annotations": [],
        "base_training_images": new_counts["train"],
        "base_validation_images": new_counts["val"],
        "base_test_images": new_counts["test"],
        "base_dataset_revision": base_revision,
        "base_manifest_sha256": current_manifest.get("manifest_sha256"),
        "frozen_splits": {"validation": True, "test": True},
        "change": "Expanded the immutable base training pool from 500 to 1000 images.",
    }
    (version_dir / "manifest.json").write_text(
        json.dumps(version_manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    history.append(
        {
            "id": version_id,
            "base_dataset_revision": base_revision,
            "base_training_images": new_counts["train"],
            "validation_images": new_counts["val"],
            "test_images": new_counts["test"],
            "parent_version": parent_id,
        }
    )
    write_json(active_path, {"active_version_id": version_id, "updated_at": utc_now()})
    write_json(
        versions_root / "base_dataset_history.json",
        {
            "current_revision": base_revision,
            "current_base_training_images": new_counts["train"],
            "current_validation_images": new_counts["val"],
            "current_test_images": new_counts["test"],
            "frozen_splits": {"validation": True, "test": True},
            "versions": history,
        },
    )


def image_counts(pairs: list[Pair], class_names: list[str]) -> dict[str, int]:
    counts = Counter()
    for pair in pairs:
        counts.update(pair_classes(pair, class_names))
    return {name: counts[name] for name in class_names}


def sequence_id_from_record(record: dict[str, Any]) -> str:
    source = Path(str(record.get("source_image", "")))
    return source.stem.lower().split("_frame", maxsplit=1)[0]


def read_json(path: Path) -> dict[str, Any]:
    value = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(value, dict):
        raise SystemExit(f"Expected a JSON object in {path}")
    return value


def write_json(path: Path, value: dict[str, Any]) -> None:
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def sha256_bytes(value: bytes) -> str:
    return hashlib.sha256(value).hexdigest()


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


if __name__ == "__main__":
    raise SystemExit(main())
