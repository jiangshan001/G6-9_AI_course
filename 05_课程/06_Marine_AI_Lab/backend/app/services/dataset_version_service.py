from __future__ import annotations

import hashlib
import random
import re
import shutil
from pathlib import Path
from typing import Any

from app.core.paths import DATASET_VERSIONS_DIR, resolved_inside
from app.schemas.dataset import DatasetVersionSummary
from app.services.dataset_service import DatasetNotConfiguredError, DatasetService, dataset_service
from app.utils.json_files import read_json, utc_now, write_json


VERSION_ID = re.compile(r"^course-v\d+$")


class DatasetVersionError(RuntimeError):
    pass


class DatasetVersionService:
    """Create append-only train overlays while keeping course holdout splits untouched."""

    def __init__(self, source: DatasetService = dataset_service, root: Path = DATASET_VERSIONS_DIR) -> None:
        self.source = source
        self.root = root
        self.versions_dir = self.root / "versions"
        self.active_path = self.root / "active.json"
        self._hash_cache: dict[tuple[str, int, int], str] = {}

    def active_summary(self) -> DatasetVersionSummary | None:
        manifest = self.active_manifest()
        return self._summary(manifest) if manifest else None

    def active_manifest(self) -> dict[str, Any] | None:
        if not self.source.is_configured():
            return None
        self._ensure_baseline()
        active = read_json(self.active_path, {})
        version_id = active.get("active_version_id", "course-v1")
        return self.manifest(str(version_id))

    def manifest(self, version_id: str) -> dict[str, Any]:
        if not VERSION_ID.fullmatch(version_id):
            raise DatasetVersionError("Unknown dataset version.")
        path = self.versions_dir / version_id / "manifest.json"
        manifest = read_json(path, {})
        if not manifest:
            raise DatasetVersionError(f"Dataset version '{version_id}' was not found.")
        if "annotations" not in manifest:
            manifest["annotations"] = [
                {"image_id": image["image_id"], "annotations": image.get("annotations", [])}
                for image in manifest.get("added_images", [])
            ]
            write_json(path, manifest)
        return manifest

    def list_versions(self) -> list[DatasetVersionSummary]:
        if not self.source.is_configured():
            return []
        self._ensure_baseline()
        manifests = [self.manifest(path.parent.name) for path in self.versions_dir.glob("course-v*/manifest.json")]
        return sorted((self._summary(manifest) for manifest in manifests), key=lambda item: item.version_number, reverse=True)

    def known_image_hashes(self) -> set[str]:
        if not self.source.is_configured():
            return set()
        self._ensure_baseline()
        hashes: set[str] = set()
        for split in ("train", "val", "test"):
            hashes.update(self._sha256(path) for path in self.source.image_paths(split))
        for version in self.list_versions():
            manifest = self.manifest(version.id)
            hashes.update(str(value) for value in manifest.get("source_image_hashes", []))
            hashes.update(str(item.get("sha256")) for item in manifest.get("added_images", []) if item.get("sha256"))
        return hashes

    def training_image_paths(self, version_id: str | None = None) -> list[Path]:
        active = self.active_manifest()
        if active is None:
            raise DatasetNotConfiguredError("The course dataset must be configured before a version can be used.")
        current = self.manifest(version_id or active["id"])
        paths = list(self.source.image_paths("train"))
        for manifest in self._version_chain(current):
            version_dir = self.versions_dir / str(manifest["id"])
            for image in manifest.get("added_images", []):
                relative = image.get("image_path")
                if not relative:
                    continue
                path = resolved_inside(version_dir / str(relative), version_dir)
                if path.is_file():
                    paths.append(path)
        return sorted(paths)

    def student_training_image_paths(self, version_id: str | None = None) -> list[Path]:
        active = self.active_manifest()
        if active is None:
            raise DatasetNotConfiguredError("The course dataset must be configured before a version can be used.")
        current = self.manifest(version_id or active["id"])
        paths: list[Path] = []
        for manifest in self._version_chain(current):
            version_dir = self.versions_dir / str(manifest["id"])
            for image in manifest.get("added_images", []):
                relative = image.get("image_path")
                if not relative:
                    continue
                path = resolved_inside(version_dir / str(relative), version_dir)
                if path.is_file():
                    paths.append(path)
        return sorted(paths)

    def training_breakdown(self, version_id: str, percentage: int) -> dict[str, int]:
        base_images = self.source.image_paths("train")
        student_images = self.student_training_image_paths(version_id)
        selected_base = max(1, round(len(base_images) * percentage / 100)) if base_images else 0
        return {
            "base_training_images": len(base_images),
            "student_contribution": len(student_images),
            "selected_base_training_images": selected_base,
            "effective_training_images": selected_base + len(student_images),
        }

    def create_training_list(self, version_id: str, percentage: int, destination: Path, seed: int) -> tuple[Path, int]:
        base_images = self.source.image_paths("train")
        student_images = self.student_training_image_paths(version_id)
        if not base_images and not student_images:
            raise DatasetVersionError("The active dataset version has no training images.")
        chosen_base_count = max(1, round(len(base_images) * percentage / 100)) if base_images else 0
        ordered = list(base_images)
        random.Random(seed).shuffle(ordered)
        selected = sorted(ordered[:chosen_base_count] + student_images)
        chosen_count = len(selected)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text("\n".join(str(path.resolve()) for path in selected) + "\n", encoding="utf-8")
        return destination, chosen_count

    def create_version(self, submission_id: str, submission_dir: Path, images: list[dict[str, Any]]) -> DatasetVersionSummary:
        parent = self.active_manifest()
        if parent is None:
            raise DatasetVersionError("The course dataset must be configured before contributions can be added.")
        number = int(parent["version_number"]) + 1
        version_id = f"course-v{number}"
        version_dir = self.versions_dir / version_id
        if version_dir.exists():
            raise DatasetVersionError(f"Dataset version '{version_id}' already exists.")
        image_dir = version_dir / "images" / "train"
        label_dir = version_dir / "labels" / "train"
        image_dir.mkdir(parents=True, exist_ok=False)
        label_dir.mkdir(parents=True, exist_ok=True)
        added_images: list[dict[str, Any]] = []
        try:
            for index, image in enumerate(images, start=1):
                source = resolved_inside(submission_dir / str(image["storage_name"]), submission_dir)
                suffix = source.suffix.lower()
                stored_name = f"student_{index:03d}_{str(image['sha256'])[:12]}{suffix}"
                destination = image_dir / stored_name
                shutil.copy2(source, destination)
                label_destination = label_dir / f"{Path(stored_name).stem}.txt"
                annotations = list(image.get("annotations", []))
                label_destination.write_text(self._yolo_labels(annotations), encoding="utf-8")
                added_images.append(
                    {
                        "image_id": image["id"],
                        "original_filename": image["filename"],
                        "storage_name": stored_name,
                        "image_path": (Path("images") / "train" / stored_name).as_posix(),
                        "label_path": (Path("labels") / "train" / f"{Path(stored_name).stem}.txt").as_posix(),
                        "sha256": image["sha256"],
                        "width": image["width"],
                        "height": image["height"],
                        "annotations": annotations,
                    }
                )
        except Exception:
            shutil.rmtree(version_dir, ignore_errors=True)
            raise
        manifest = {
            "id": version_id,
            "name": f"Course Dataset v{number}",
            "version_number": number,
            "parent_version": parent["id"],
            "created_at": utc_now(),
            "source_dataset": str(self.source.course_subset_dir.resolve()),
            "source_image_hashes": [],
            "added_images": added_images,
            "annotations": [{"image_id": image["image_id"], "annotations": image["annotations"]} for image in added_images],
            "submission_id": submission_id,
            "frozen_splits": {"validation": True, "test": True},
        }
        base_metadata = self._base_metadata()
        manifest.update(
            {
                "base_training_images": base_metadata["base_training_images"],
                "base_validation_images": base_metadata["base_validation_images"],
                "base_test_images": base_metadata["base_test_images"],
                "base_dataset_revision": base_metadata["base_dataset_revision"],
            }
        )
        write_json(version_dir / "manifest.json", manifest)
        write_json(self.active_path, {"active_version_id": version_id, "updated_at": utc_now()})
        return self._summary(manifest)

    def _ensure_baseline(self) -> None:
        self.versions_dir.mkdir(parents=True, exist_ok=True)
        baseline_dir = self.versions_dir / "course-v1"
        if not (baseline_dir / "manifest.json").exists():
            images = {split: self.source.image_paths(split) for split in ("train", "val", "test")}
            manifest = {
                "id": "course-v1",
                "name": "Course Dataset v1",
                "version_number": 1,
                "parent_version": None,
                "created_at": utc_now(),
                "source_dataset": str(self.source.course_subset_dir.resolve()),
                "source_image_hashes": sorted(self._sha256(path) for paths in images.values() for path in paths),
                "added_images": [],
                "annotations": [],
                "frozen_splits": {"validation": True, "test": True},
            }
            base_metadata = self._base_metadata()
            manifest.update(
                {
                    "base_training_images": base_metadata["base_training_images"],
                    "base_validation_images": base_metadata["base_validation_images"],
                    "base_test_images": base_metadata["base_test_images"],
                    "base_dataset_revision": base_metadata["base_dataset_revision"],
                }
            )
            write_json(baseline_dir / "manifest.json", manifest)
        if not self.active_path.exists():
            write_json(self.active_path, {"active_version_id": "course-v1", "updated_at": utc_now()})

    def _version_chain(self, current: dict[str, Any]) -> list[dict[str, Any]]:
        chain: list[dict[str, Any]] = []
        manifest: dict[str, Any] | None = current
        while manifest:
            chain.append(manifest)
            parent = manifest.get("parent_version")
            manifest = self.manifest(str(parent)) if parent else None
        return list(reversed(chain))

    def _summary(self, manifest: dict[str, Any]) -> DatasetVersionSummary:
        additions = sum(len(item.get("added_images", [])) for item in self._version_chain(manifest))
        annotations = sum(
            len(image.get("annotations", []))
            for item in self._version_chain(manifest)
            for image in item.get("added_images", [])
        )
        base = self._base_metadata(manifest)
        effective_training_images = base["base_training_images"] + additions
        validation_images = base["base_validation_images"]
        test_images = base["base_test_images"]
        return DatasetVersionSummary(
            id=str(manifest["id"]),
            name=str(manifest["name"]),
            version_number=int(manifest["version_number"]),
            parent_version=manifest.get("parent_version"),
            created_at=str(manifest["created_at"]),
            total_images=effective_training_images + validation_images + test_images,
            train_images=effective_training_images,
            base_training_images=base["base_training_images"],
            student_contribution=additions,
            effective_training_images=effective_training_images,
            validation_images=validation_images,
            test_images=test_images,
            added_images_count=additions,
            annotation_count=annotations,
            base_dataset_revision=base["base_dataset_revision"],
        )

    def _base_metadata(self, manifest: dict[str, Any] | None = None) -> dict[str, Any]:
        current_manifest = read_json(self.source.course_subset_dir / "dataset_manifest.json", {})
        fallback = {
            "base_training_images": len(self.source.image_paths("train")),
            "base_validation_images": len(self.source.image_paths("val")),
            "base_test_images": len(self.source.image_paths("test")),
            "base_dataset_revision": None,
        }
        if isinstance(manifest, dict) and manifest.get("base_training_images") is not None:
            return {
                "base_training_images": int(manifest.get("base_training_images", fallback["base_training_images"])),
                "base_validation_images": int(manifest.get("base_validation_images", fallback["base_validation_images"])),
                "base_test_images": int(manifest.get("base_test_images", fallback["base_test_images"])),
                "base_dataset_revision": manifest.get("base_dataset_revision"),
            }
        return {
            "base_training_images": int(current_manifest.get("base_training_images", fallback["base_training_images"])),
            "base_validation_images": int(current_manifest.get("base_validation_images", fallback["base_validation_images"])),
            "base_test_images": int(current_manifest.get("base_test_images", fallback["base_test_images"])),
            "base_dataset_revision": current_manifest.get("base_dataset_revision"),
        }

    def _yolo_labels(self, annotations: list[dict[str, Any]]) -> str:
        names = self.source.class_names()
        class_ids = {name: index for index, name in enumerate(names)}
        rows = []
        for annotation in annotations:
            x = float(annotation["x"])
            y = float(annotation["y"])
            width = float(annotation["width"])
            height = float(annotation["height"])
            center_x = x + width / 2
            center_y = y + height / 2
            rows.append(f"{class_ids[str(annotation['class_name'])]} {center_x:.6f} {center_y:.6f} {width:.6f} {height:.6f}")
        return "\n".join(rows) + ("\n" if rows else "")

    def _sha256(self, path: Path) -> str:
        """Hash a dataset image, reusing the digest while the file is untouched.

        Duplicate detection hashes the whole course subset on every student
        upload, so the cache is keyed on identity plus size and modification
        time and recomputes as soon as a file actually changes.
        """
        try:
            status = path.stat()
        except OSError:
            return self._digest(path)
        key = (str(path), status.st_size, status.st_mtime_ns)
        cached = self._hash_cache.get(key)
        if cached is not None:
            return cached
        digest = self._digest(path)
        self._hash_cache[key] = digest
        return digest

    @staticmethod
    def _digest(path: Path) -> str:
        digest = hashlib.sha256()
        with path.open("rb") as file:
            for block in iter(lambda: file.read(1024 * 1024), b""):
                digest.update(block)
        return digest.hexdigest()


dataset_version_service = DatasetVersionService()
