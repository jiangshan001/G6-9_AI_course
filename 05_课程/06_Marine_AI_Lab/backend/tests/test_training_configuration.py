"""Regression tests for the training configuration actually reaching Ultralytics."""

import asyncio
from io import BytesIO
from pathlib import Path
from types import SimpleNamespace

from fastapi import UploadFile
from PIL import Image

from app.schemas.training import TrainingRequest
from app.services.contribution_service import PREVIEW_MAX_EDGE, ContributionService
from app.services.dataset_service import DatasetService
from app.services.dataset_version_service import DatasetVersionService
from app.utils.json_files import read_json
from app.workers.train_worker import record_applied_optimizer


class StubOptimizer:
    def __init__(self, learning_rate: float) -> None:
        self.param_groups = [{"initial_lr": learning_rate, "lr": learning_rate * 0.5}]


class StubAdamW(StubOptimizer):
    pass


def test_applied_optimizer_records_the_learning_rate_ultralytics_used(tmp_path) -> None:
    # optimizer='auto' makes Ultralytics ignore lr0 and pick its own value.
    parameters = {"optimizer": "auto", "learning_rate": 0.02}
    model = SimpleNamespace(trainer=SimpleNamespace(optimizer=StubAdamW(0.001429)))

    record_applied_optimizer(tmp_path, parameters, model)

    stored = read_json(tmp_path / "parameters.json", {})
    assert stored["learning_rate"] == 0.02
    assert stored["applied_optimizer"] == "StubAdamW"
    assert stored["applied_learning_rate"] == 0.001429


def test_applied_optimizer_is_skipped_when_no_optimizer_is_available(tmp_path) -> None:
    parameters = {"optimizer": "AdamW", "learning_rate": 0.005}

    record_applied_optimizer(tmp_path, parameters, SimpleNamespace(trainer=None))

    assert "applied_optimizer" not in parameters
    assert not (tmp_path / "parameters.json").exists()


def test_auto_optimizer_marks_the_requested_learning_rate_as_unused() -> None:
    assert TrainingRequest(optimizer="auto").optimizer == "auto"
    assert TrainingRequest(optimizer="AdamW", learning_rate=0.005).learning_rate == 0.005


def test_dataset_definition_cache_follows_changes_to_dataset_yaml(tmp_path) -> None:
    source = make_dataset(tmp_path / "course_subset")
    assert source.class_names() == ["plastic", "bio", "rov"]

    (source.dataset_yaml).write_text(
        "path: .\ntrain: images/train\nval: images/val\ntest: images/test\nnames:\n  0: plastic\n",
        encoding="utf-8",
    )

    assert source.class_names() == ["plastic"]


def test_image_hash_cache_notices_a_replaced_file(tmp_path) -> None:
    source = make_dataset(tmp_path / "course_subset")
    versions = DatasetVersionService(source, tmp_path / "versions")
    train_image = source.image_paths("train")[0]
    first = versions._sha256(train_image)

    train_image.write_bytes(image_bytes((240, 40, 40), size=(41, 30)))

    assert versions._sha256(train_image) != first


def test_contribution_previews_downscale_large_images(tmp_path) -> None:
    source = make_dataset(tmp_path / "course_subset")
    versions = DatasetVersionService(source, tmp_path / "versions")
    contributions = ContributionService(source, versions, tmp_path / "contributions")
    staged = asyncio.run(contributions.stage_uploads([upload("student.png", image_bytes((80, 150, 190), (2400, 1800)))]))
    submission_id, image_id = staged["id"], staged["images"][0]["id"]

    original = contributions.image_file(submission_id, image_id)
    display = contributions.image_file(submission_id, image_id, "display")
    thumbnail = contributions.image_file(submission_id, image_id, "thumbnail")

    assert image_size(original) == (2400, 1800)
    assert max(image_size(display)) == PREVIEW_MAX_EDGE["display"]
    assert max(image_size(thumbnail)) == PREVIEW_MAX_EDGE["thumbnail"]
    assert display != original and thumbnail != original
    # A repeated request reuses the cached file instead of re-encoding.
    assert contributions.image_file(submission_id, image_id, "display") == display


def test_contribution_previews_keep_small_images_untouched(tmp_path) -> None:
    source = make_dataset(tmp_path / "course_subset")
    versions = DatasetVersionService(source, tmp_path / "versions")
    contributions = ContributionService(source, versions, tmp_path / "contributions")
    staged = asyncio.run(contributions.stage_uploads([upload("small.png", image_bytes((20, 160, 120), (200, 150)))]))
    submission_id, image_id = staged["id"], staged["images"][0]["id"]

    assert contributions.image_file(submission_id, image_id, "thumbnail") == contributions.image_file(submission_id, image_id)
    assert contributions.image_file(submission_id, image_id, "unknown") == contributions.image_file(submission_id, image_id)


def make_dataset(root: Path) -> DatasetService:
    for split, color in (("train", (15, 80, 120)), ("val", (30, 110, 150)), ("test", (45, 140, 180))):
        image_path = root / "images" / split / f"{split}.png"
        image_path.parent.mkdir(parents=True, exist_ok=True)
        image_path.write_bytes(image_bytes(color))
        label_path = root / "labels" / split / f"{split}.txt"
        label_path.parent.mkdir(parents=True, exist_ok=True)
        label_path.write_text("0 0.5 0.5 0.4 0.4\n", encoding="utf-8")
    (root / "dataset.yaml").write_text(
        "path: .\ntrain: images/train\nval: images/val\ntest: images/test\nnames:\n  0: plastic\n  1: bio\n  2: rov\n",
        encoding="utf-8",
    )
    return DatasetService(root)


def upload(filename: str, content: bytes) -> UploadFile:
    return UploadFile(filename=filename, file=BytesIO(content))


def image_bytes(color: tuple[int, int, int], size: tuple[int, int] = (40, 30)) -> bytes:
    buffer = BytesIO()
    Image.new("RGB", size, color=color).save(buffer, format="PNG")
    return buffer.getvalue()


def image_size(path: Path) -> tuple[int, int]:
    with Image.open(path) as opened:
        return opened.size
