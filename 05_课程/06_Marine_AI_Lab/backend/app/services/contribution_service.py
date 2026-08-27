from __future__ import annotations

import hashlib
import math
from io import BytesIO
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import UploadFile
from PIL import Image, UnidentifiedImageError

from app.core.paths import CONTRIBUTIONS_DIR, resolved_inside
from app.schemas.contribution import ContributionReviewRequest
from app.services.dataset_service import IMAGE_SUFFIXES, DatasetService, dataset_service
from app.services.dataset_version_service import DatasetVersionService, dataset_version_service
from app.utils.json_files import read_json, utc_now, write_json


# Cached display sizes keep the annotation page responsive with phone photos.
PREVIEW_DIR_NAME = "previews"
PREVIEW_MAX_EDGE = {"thumbnail": 320, "display": 1600}


class ContributionError(RuntimeError):
    pass


class ContributionValidationError(ContributionError):
    def __init__(self, message: str, issues: list[dict[str, str]] | None = None) -> None:
        super().__init__(message)
        self.issues = issues or []


class ContributionService:
    def __init__(
        self,
        source: DatasetService = dataset_service,
        versions: DatasetVersionService = dataset_version_service,
        root: Path = CONTRIBUTIONS_DIR,
    ) -> None:
        self.source = source
        self.versions = versions
        self.root = root
        self.submissions_dir = self.root / "submissions"

    async def stage_uploads(self, uploads: list[UploadFile]) -> dict[str, Any]:
        if not self.source.is_configured():
            raise ContributionError("The course dataset must be configured before student images can be added.")
        if not uploads:
            raise ContributionValidationError("Choose at least one image before uploading.")
        submission_id = f"submission_{uuid4().hex}"
        directory = self.submissions_dir / submission_id
        directory.mkdir(parents=True, exist_ok=False)
        known_hashes = self.versions.known_image_hashes() | self._staged_hashes()
        staged: list[dict[str, Any]] = []
        rejected: list[dict[str, str]] = []
        for upload in uploads:
            filename = Path(upload.filename or "untitled").name
            suffix = Path(filename).suffix.lower()
            if suffix not in IMAGE_SUFFIXES:
                rejected.append({"filename": filename, "reason": "Unsupported image type. Use JPG, PNG, BMP, or WEBP."})
                continue
            content = await upload.read()
            try:
                width, height = self._image_dimensions(content)
            except ValueError as error:
                rejected.append({"filename": filename, "reason": str(error)})
                continue
            digest = hashlib.sha256(content).hexdigest()
            if digest in known_hashes or any(image["sha256"] == digest for image in staged):
                rejected.append({"filename": filename, "reason": "Duplicate image. This image is already staged or exists in a dataset version."})
                continue
            image_id = f"image_{uuid4().hex[:12]}"
            storage_name = f"{image_id}{suffix}"
            (directory / storage_name).write_bytes(content)
            staged.append(
                {
                    "id": image_id,
                    "filename": filename,
                    "storage_name": storage_name,
                    "sha256": digest,
                    "width": width,
                    "height": height,
                    "image_url": f"/api/contributions/{submission_id}/images/{image_id}",
                }
            )
        submission = {"id": submission_id, "status": "draft", "created_at": utc_now(), "images": staged, "rejected": rejected, "annotations": [], "review": None}
        write_json(directory / "submission.json", submission)
        return self._public_submission(submission)

    def submission(self, submission_id: str) -> dict[str, Any]:
        return self._public_submission(self._load_submission(submission_id))

    def review(self, submission_id: str, request: ContributionReviewRequest) -> dict[str, Any]:
        submission = self._load_submission(submission_id)
        result = self._validate(submission, request.model_dump())
        submission["annotations"] = request.model_dump()["images"]
        submission["review"] = result
        submission["status"] = "reviewed" if result["ready"] else "draft"
        submission["updated_at"] = utc_now()
        write_json(self._submission_path(submission_id), submission)
        return result

    def commit(self, submission_id: str, request: ContributionReviewRequest) -> dict[str, Any]:
        submission = self._load_submission(submission_id)
        result = self._validate(submission, request.model_dump())
        if not result["ready"]:
            raise ContributionValidationError("Fix the annotation issues before adding images to the dataset.", result["issues"])
        annotations_by_id = {item["image_id"]: item["annotations"] for item in request.model_dump()["images"]}
        version_images = [{**image, "annotations": annotations_by_id[image["id"]]} for image in submission["images"]]
        version = self.versions.create_version(submission_id, self._submission_dir(submission_id), version_images)
        submission.update({"status": "committed", "annotations": request.model_dump()["images"], "review": result, "dataset_version": version.model_dump(), "committed_at": utc_now()})
        write_json(self._submission_path(submission_id), submission)
        return {"dataset_version": version.model_dump(), "review": result}

    def image_file(self, submission_id: str, image_id: str, variant: str = "original") -> Path:
        submission = self._load_submission(submission_id)
        image = next((item for item in submission["images"] if item["id"] == image_id), None)
        if not image:
            raise ContributionError("Student image was not found.")
        directory = self._submission_dir(submission_id)
        path = resolved_inside(directory / str(image["storage_name"]), directory)
        if not path.is_file():
            raise ContributionError("Student image file is no longer available.")
        if variant not in PREVIEW_MAX_EDGE:
            return path
        return self._preview_file(directory, image_id, path, PREVIEW_MAX_EDGE[variant])

    def _preview_file(self, directory: Path, image_id: str, source: Path, max_edge: int) -> Path:
        """Return a cached downscaled copy so the browser never decodes a full phone photo.

        Annotation coordinates are stored normalised, so a smaller display copy
        keeps every box exactly where the student drew it.
        """
        preview = directory / PREVIEW_DIR_NAME / f"{image_id}_{max_edge}.jpg"
        if preview.is_file() and preview.stat().st_mtime_ns >= source.stat().st_mtime_ns:
            return preview
        try:
            with Image.open(source) as opened:
                if max(opened.size) <= max_edge:
                    return source
                copy = opened.convert("RGB")
                copy.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
                preview.parent.mkdir(parents=True, exist_ok=True)
                copy.save(preview, format="JPEG", quality=82, optimize=True)
        except (UnidentifiedImageError, OSError, ValueError):
            return source
        return preview

    def _validate(self, submission: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
        images = submission.get("images", [])
        request_images = {item["image_id"]: item["annotations"] for item in payload.get("images", [])}
        allowed_classes = set(self.source.class_names())
        issues: list[dict[str, str]] = []
        class_counts = {name: 0 for name in self.source.class_names()}
        box_count = 0
        for image in images:
            annotations = request_images.get(image["id"])
            if annotations is None:
                issues.append({"image_id": image["id"], "code": "missing_image", "message": "This uploaded image is missing from the annotation request."})
                continue
            if not annotations:
                issues.append({"image_id": image["id"], "code": "empty_boxes", "message": "Draw at least one bounding box for this image."})
                continue
            for index, box in enumerate(annotations, start=1):
                prefix = {"image_id": image["id"], "box_id": str(box.get("id") or index)}
                class_name = box.get("class_name")
                if not class_name:
                    issues.append({**prefix, "code": "missing_class", "message": "Select a class for every bounding box."})
                    continue
                if class_name not in allowed_classes:
                    issues.append({**prefix, "code": "invalid_class", "message": f"'{class_name}' is not a class in the course dataset."})
                    continue
                values = [box.get("x"), box.get("y"), box.get("width"), box.get("height")]
                if not all(isinstance(value, (int, float)) and math.isfinite(value) for value in values):
                    issues.append({**prefix, "code": "invalid_box", "message": "Bounding box coordinates must be finite numbers."})
                    continue
                x, y, width, height = (float(value) for value in values)
                if width <= 0 or height <= 0:
                    issues.append({**prefix, "code": "empty_box", "message": "Bounding boxes need positive width and height."})
                    continue
                if x < 0 or y < 0 or x + width > 1 or y + height > 1:
                    issues.append({**prefix, "code": "out_of_image", "message": "Bounding boxes must stay inside the image."})
                    continue
                class_counts[str(class_name)] += 1
                box_count += 1
        return {"ready": not issues and bool(images), "image_count": len(images), "box_count": box_count, "class_counts": class_counts, "issues": issues}

    def _load_submission(self, submission_id: str) -> dict[str, Any]:
        if not submission_id.startswith("submission_") or not re_safe_identifier(submission_id):
            raise ContributionError("Unknown student contribution submission.")
        submission = read_json(self._submission_path(submission_id), {})
        if not submission:
            raise ContributionError("Student contribution submission was not found.")
        return submission

    def _submission_dir(self, submission_id: str) -> Path:
        return self.submissions_dir / submission_id

    def _submission_path(self, submission_id: str) -> Path:
        return self._submission_dir(submission_id) / "submission.json"

    def _staged_hashes(self) -> set[str]:
        if not self.submissions_dir.exists():
            return set()
        hashes: set[str] = set()
        for path in self.submissions_dir.glob("submission_*/submission.json"):
            submission = read_json(path, {})
            hashes.update(str(image["sha256"]) for image in submission.get("images", []) if image.get("sha256"))
        return hashes

    @staticmethod
    def _image_dimensions(content: bytes) -> tuple[int, int]:
        try:
            with Image.open(BytesIO(content)) as opened:
                opened.verify()
            with Image.open(BytesIO(content)) as opened:
                width, height = opened.size
        except (UnidentifiedImageError, OSError, ValueError) as error:
            raise ValueError("Unsupported image content. Upload a valid JPG, PNG, BMP, or WEBP image.") from error
        if width < 2 or height < 2:
            raise ValueError("Image is too small to annotate.")
        return width, height

    @staticmethod
    def _public_submission(submission: dict[str, Any]) -> dict[str, Any]:
        return {key: value for key, value in submission.items() if key not in {"storage_path"}}


def re_safe_identifier(value: str) -> bool:
    return all(character.isalnum() or character == "_" for character in value)


contribution_service = ContributionService()
