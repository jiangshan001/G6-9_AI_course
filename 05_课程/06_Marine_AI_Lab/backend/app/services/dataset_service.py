from __future__ import annotations

import json
import random
from collections import Counter
from pathlib import Path
from typing import Iterable
from urllib.parse import quote

import yaml

from app.core.paths import COURSE_SUBSET_DIR, resolved_inside
from app.schemas.dataset import ClassCount, DatasetSample, DatasetSummary, SampleCollection


IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
SPLITS = ("train", "val", "test")
MISSING_DATASET_MESSAGE = "The Trash-ICRA19 classroom dataset has not been prepared yet."


class DatasetNotConfiguredError(RuntimeError):
    pass


class DatasetService:
    def __init__(self, course_subset_dir: Path = COURSE_SUBSET_DIR) -> None:
        self.course_subset_dir = course_subset_dir
        self.dataset_yaml = self.course_subset_dir / "dataset.yaml"
        self._definition_cache: tuple[tuple[str, int, int], dict] | None = None
        self._label_cache: dict[tuple[str, int, int], list[int]] = {}

    def is_configured(self) -> bool:
        return self.dataset_yaml.exists()

    def summary(self) -> DatasetSummary:
        if not self.is_configured():
            return DatasetSummary(
                configured=False,
                name="Trash-ICRA19 Course Subset",
                setup_instructions=MISSING_DATASET_MESSAGE,
            )
        names = self.class_names()
        image_counts = {split: len(self.image_paths(split)) for split in SPLITS}
        distribution = self.class_distribution(names)
        from app.services.dataset_version_service import dataset_version_service

        active_version = dataset_version_service.active_summary()
        base_training_images = image_counts["train"]
        student_contribution = active_version.student_contribution if active_version else 0
        effective_training_images = (
            active_version.effective_training_images if active_version else base_training_images
        )
        return DatasetSummary(
            configured=True,
            name="Trash-ICRA19 Course Subset",
            total_images=effective_training_images + image_counts["val"] + image_counts["test"],
            train_images=effective_training_images,
            base_training_images=base_training_images,
            student_contribution=student_contribution,
            effective_training_images=effective_training_images,
            validation_images=image_counts["val"],
            test_images=image_counts["test"],
            classes=names,
            class_distribution=distribution,
            active_version=active_version,
            base_dataset_revision=self.base_dataset_revision(),
        )

    def sample_collection(self, limit: int = 12) -> SampleCollection:
        if not self.is_configured():
            return SampleCollection(configured=False, setup_instructions=MISSING_DATASET_MESSAGE)
        samples: list[DatasetSample] = []
        images_by_split = {split: self.image_paths(split) for split in SPLITS}
        longest_split = max((len(images) for images in images_by_split.values()), default=0)
        for index in range(longest_split):
            for split in SPLITS:
                images = images_by_split[split]
                if index >= len(images):
                    continue
                image_path = images[index]
                relative = image_path.relative_to(self.split_image_directory(split)).as_posix()
                samples.append(
                    DatasetSample(
                        id=f"{split}:{relative}",
                        split=split,
                        relative_path=relative,
                        filename=image_path.name,
                        image_url=f"/api/dataset/samples/{split}/{quote(relative)}",
                    )
                )
                if len(samples) >= limit:
                    return SampleCollection(configured=True, samples=samples)
        return SampleCollection(configured=True, samples=samples)

    def class_names(self) -> list[str]:
        definition = self.definition()
        names = definition.get("names", [])
        if isinstance(names, dict):
            ordered_keys = sorted(names, key=lambda value: int(value))
            return [str(names[key]) for key in ordered_keys]
        return [str(name) for name in names]

    def base_dataset_revision(self) -> str | None:
        manifest_path = self.course_subset_dir / "dataset_manifest.json"
        if not manifest_path.is_file():
            return None
        try:
            with manifest_path.open("r", encoding="utf-8") as file:
                manifest = json.load(file)
        except (OSError, ValueError, TypeError):
            return None
        return str(manifest.get("base_dataset_revision")) if isinstance(manifest, dict) and manifest.get("base_dataset_revision") else None

    def definition(self) -> dict:
        """Return dataset.yaml, reparsing it only when the file itself changes.

        ``label_file`` resolves a split directory for every image, so an
        uncached parse here costs one YAML load per image in the subset.
        """
        if not self.is_configured():
            raise DatasetNotConfiguredError(MISSING_DATASET_MESSAGE)
        status = self.dataset_yaml.stat()
        signature = (str(self.dataset_yaml), status.st_mtime_ns, status.st_size)
        cached = self._definition_cache
        if cached is not None and cached[0] == signature:
            return dict(cached[1])
        with self.dataset_yaml.open("r", encoding="utf-8") as file:
            definition = yaml.safe_load(file) or {}
        if not isinstance(definition, dict):
            raise DatasetNotConfiguredError("dataset.yaml must contain a mapping.")
        self._definition_cache = (signature, definition)
        return dict(definition)

    def split_image_directory(self, split: str) -> Path:
        definition = self.definition()
        configured_path = definition.get(split, f"images/{split}")
        base_path = Path(definition.get("path", self.course_subset_dir))
        if not base_path.is_absolute():
            base_path = (self.dataset_yaml.parent / base_path).resolve()
        if isinstance(configured_path, list):
            raise DatasetNotConfiguredError("This V1 expects one image directory or list file per dataset split.")
        candidate = Path(str(configured_path))
        if not candidate.is_absolute():
            candidate = base_path / candidate
        return candidate

    def image_paths(self, split: str) -> list[Path]:
        if split not in SPLITS:
            raise ValueError(f"Unsupported split: {split}")
        directory = self.split_image_directory(split)
        if directory.is_file() and directory.suffix.lower() == ".txt":
            return self._paths_from_list(directory)
        if not directory.exists():
            return []
        return sorted(path for path in directory.rglob("*") if path.suffix.lower() in IMAGE_SUFFIXES)

    def image_file(self, split: str, relative_path: str) -> Path:
        image_directory = self.split_image_directory(split)
        return resolved_inside(image_directory / relative_path, image_directory)

    def label_file(self, image_path: Path, split: str) -> Path:
        image_root = self.split_image_directory(split)
        relative = image_path.relative_to(image_root).with_suffix(".txt")
        return self.course_subset_dir / "labels" / split / relative

    def class_distribution(self, names: list[str] | None = None) -> list[ClassCount]:
        names = names if names is not None else self.class_names()
        counts: Counter[int] = Counter()
        for split in SPLITS:
            for image_path in self.image_paths(split):
                label_path = self.label_file(image_path, split)
                counts.update(self._class_ids(label_path))
        return [ClassCount(name=name, count=counts[index]) for index, name in enumerate(names)]

    def create_training_list(self, percentage: int, destination: Path, seed: int = 42) -> tuple[Path, int]:
        """Create a deterministic training-image list without changing the holdout splits."""
        training_images = self.image_paths("train")
        if not training_images:
            raise DatasetNotConfiguredError("The configured course subset contains no training images.")
        chosen_count = max(1, round(len(training_images) * percentage / 100))
        ordered = list(training_images)
        random.Random(seed).shuffle(ordered)
        selected = sorted(ordered[:chosen_count])
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text("\n".join(str(path.resolve()) for path in selected) + "\n", encoding="utf-8")
        return destination, chosen_count

    def _class_ids(self, label_path: Path) -> Iterable[int]:
        """Read the class ids of one YOLO label file, cached per unchanged file."""
        try:
            status = label_path.stat()
        except OSError:
            return []
        key = (str(label_path), status.st_size, status.st_mtime_ns)
        cached = self._label_cache.get(key)
        if cached is not None:
            return cached
        parsed = self._parse_class_ids(label_path)
        self._label_cache[key] = parsed
        return parsed

    @staticmethod
    def _parse_class_ids(label_path: Path) -> list[int]:
        class_ids: list[int] = []
        for line in label_path.read_text(encoding="utf-8").splitlines():
            parts = line.split()
            if parts:
                try:
                    class_ids.append(int(float(parts[0])))
                except ValueError:
                    continue
        return class_ids

    @staticmethod
    def _paths_from_list(list_file: Path) -> list[Path]:
        paths: list[Path] = []
        for line in list_file.read_text(encoding="utf-8").splitlines():
            candidate = Path(line.strip())
            if candidate.exists() and candidate.suffix.lower() in IMAGE_SUFFIXES:
                paths.append(candidate)
        return sorted(paths)


dataset_service = DatasetService()
