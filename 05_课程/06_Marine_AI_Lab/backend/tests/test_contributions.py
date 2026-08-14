import asyncio
from io import BytesIO
from pathlib import Path

from fastapi import UploadFile
from PIL import Image

from app.schemas.contribution import ContributionReviewRequest
from app.services.contribution_service import ContributionService
from app.services.dataset_service import DatasetService
from app.services.dataset_version_service import DatasetVersionService


def test_student_contribution_creates_train_only_child_version(tmp_path) -> None:
    source = make_dataset(tmp_path / "course_subset")
    for index in range(2, 11):
        image_path = source.course_subset_dir / "images" / "train" / f"train-{index}.png"
        label_path = source.course_subset_dir / "labels" / "train" / f"train-{index}.txt"
        image_path.write_bytes(image_bytes((15 + index, 80, 120)))
        label_path.write_text("0 0.5 0.5 0.4 0.4\n", encoding="utf-8")
    versions = DatasetVersionService(source, tmp_path / "versions")
    contributions = ContributionService(source, versions, tmp_path / "contributions")
    staged = asyncio.run(contributions.stage_uploads([upload("student.png", image_bytes((80, 150, 190)))]))
    image_id = staged["images"][0]["id"]
    request = ContributionReviewRequest(images=[{"image_id": image_id, "annotations": [{"id": "box-one", "class_name": "plastic", "x": 0.1, "y": 0.2, "width": 0.4, "height": 0.3}]}])

    result = contributions.commit(staged["id"], request)

    assert result["dataset_version"]["name"] == "Course Dataset v2"
    assert result["dataset_version"]["train_images"] == 11
    assert result["dataset_version"]["validation_images"] == 1
    assert result["dataset_version"]["test_images"] == 1
    assert len(versions.training_image_paths("course-v2")) == 11
    breakdown = versions.training_breakdown("course-v2", 10)
    assert breakdown == {
        "base_training_images": 10,
        "student_contribution": 1,
        "selected_base_training_images": 1,
        "effective_training_images": 2,
    }
    training_list, training_count = versions.create_training_list("course-v2", 10, tmp_path / "train.txt", 42)
    assert training_count == 2
    assert len(training_list.read_text(encoding="utf-8").splitlines()) == 2
    assert len(source.image_paths("val")) == 1
    assert len(source.image_paths("test")) == 1
    manifest = versions.manifest("course-v2")
    assert manifest["parent_version"] == "course-v1"
    assert manifest["frozen_splits"] == {"validation": True, "test": True}
    assert manifest["annotations"] == [{"image_id": image_id, "annotations": request.model_dump()["images"][0]["annotations"]}]
    assert (tmp_path / "versions" / "versions" / "course-v2" / manifest["added_images"][0]["label_path"]).read_text(encoding="utf-8").startswith("0 ")


def test_contribution_review_reports_missing_class_and_duplicate_image(tmp_path) -> None:
    source = make_dataset(tmp_path / "course_subset")
    versions = DatasetVersionService(source, tmp_path / "versions")
    contributions = ContributionService(source, versions, tmp_path / "contributions")
    content = image_bytes((200, 130, 80))
    staged = asyncio.run(contributions.stage_uploads([upload("student.png", content)]))
    image_id = staged["images"][0]["id"]
    invalid = ContributionReviewRequest(images=[{"image_id": image_id, "annotations": [{"id": "box-one", "class_name": "", "x": 0.1, "y": 0.2, "width": 0.4, "height": 0.3}]}])

    review = contributions.review(staged["id"], invalid)
    repeated = asyncio.run(contributions.stage_uploads([upload("student-copy.png", content)]))

    assert review["ready"] is False
    assert review["issues"][0]["code"] == "missing_class"
    assert repeated["images"] == []
    assert "Duplicate image" in repeated["rejected"][0]["reason"]


def test_contribution_checks_empty_out_of_image_and_unsupported_files(tmp_path) -> None:
    source = make_dataset(tmp_path / "course_subset")
    versions = DatasetVersionService(source, tmp_path / "versions")
    contributions = ContributionService(source, versions, tmp_path / "contributions")
    unsupported = asyncio.run(contributions.stage_uploads([upload("notes.txt", b"not an image")]))
    staged = asyncio.run(contributions.stage_uploads([upload("student.png", image_bytes((20, 160, 120)))]))
    image_id = staged["images"][0]["id"]

    empty = contributions.review(staged["id"], ContributionReviewRequest(images=[{"image_id": image_id, "annotations": [{"class_name": "bio", "x": 0.1, "y": 0.1, "width": 0, "height": 0.2}]}]))
    outside = contributions.review(staged["id"], ContributionReviewRequest(images=[{"image_id": image_id, "annotations": [{"class_name": "bio", "x": 0.9, "y": 0.1, "width": 0.2, "height": 0.2}]}]))

    assert unsupported["images"] == []
    assert "Unsupported image type" in unsupported["rejected"][0]["reason"]
    assert empty["issues"][0]["code"] == "empty_box"
    assert outside["issues"][0]["code"] == "out_of_image"


def make_dataset(root: Path) -> DatasetService:
    for split, color in (("train", (15, 80, 120)), ("val", (30, 110, 150)), ("test", (45, 140, 180))):
        image_path = root / "images" / split / f"{split}.png"
        image_path.parent.mkdir(parents=True, exist_ok=True)
        image_path.write_bytes(image_bytes(color))
        label_path = root / "labels" / split / f"{split}.txt"
        label_path.parent.mkdir(parents=True, exist_ok=True)
        label_path.write_text("0 0.5 0.5 0.4 0.4\n", encoding="utf-8")
    (root / "dataset.yaml").write_text("path: .\ntrain: images/train\nval: images/val\ntest: images/test\nnames:\n  0: plastic\n  1: bio\n  2: rov\n", encoding="utf-8")
    return DatasetService(root)


def upload(filename: str, content: bytes) -> UploadFile:
    return UploadFile(filename=filename, file=BytesIO(content))


def image_bytes(color: tuple[int, int, int]) -> bytes:
    buffer = BytesIO()
    Image.new("RGB", (40, 30), color=color).save(buffer, format="PNG")
    return buffer.getvalue()
