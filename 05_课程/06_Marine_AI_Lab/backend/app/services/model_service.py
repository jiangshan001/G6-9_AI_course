from dataclasses import dataclass
from pathlib import Path
import shutil
import tempfile
from threading import Lock

from app.core.paths import MODELS_DIR


@dataclass(frozen=True)
class ModelVariant:
    key: str
    filename: str
    label: str
    description: str

    def to_dict(self, available: bool) -> dict[str, str | bool]:
        return {
            "id": self.filename,
            "variant": self.key,
            "filename": self.filename,
            "label": self.label,
            "description": self.description,
            "available": available,
            "downloadable": True,
        }


# These names are official Ultralytics assets supported by the pinned package.
MODEL_VARIANTS = (
    ModelVariant(
        "nano",
        "yolo26n.pt",
        "Nano",
        "Nano = faster, lighter. A good first run on local classroom hardware.",
    ),
    ModelVariant(
        "small",
        "yolo26s.pt",
        "Small",
        "Small = larger, potentially stronger, slower. It may use more memory and take longer.",
    ),
)
BASE_MODEL_FILENAME = MODEL_VARIANTS[0].filename


class BaseModelUnavailableError(RuntimeError):
    pass


class BaseModelService:
    """Keep official Ultralytics pretrained weights inside the local project cache."""

    def __init__(self, models_dir: Path = MODELS_DIR) -> None:
        self.models_dir = models_dir
        self.local_path = self.models_dir / "pretrained" / BASE_MODEL_FILENAME
        self._download_lock = Lock()

    def is_available(self, identifier: str = BASE_MODEL_FILENAME) -> bool:
        return self._path_for(identifier).is_file()

    def path(self, identifier: str = BASE_MODEL_FILENAME) -> Path:
        path = self._path_for(identifier)
        if not path.is_file():
            raise BaseModelUnavailableError(
                f"Model Variant Unavailable. The approved local weight '{path.name}' is not installed."
            )
        return path

    def available_variants(self) -> list[dict[str, str | bool]]:
        """Return every supported official variant plus its local cache state."""
        return [variant.to_dict(self.is_available(variant.filename)) for variant in MODEL_VARIANTS]

    def variant(self, identifier: str) -> ModelVariant:
        for variant in MODEL_VARIANTS:
            if identifier in {variant.key, variant.filename}:
                return variant
        raise BaseModelUnavailableError(f"Unsupported Model Variant: {identifier}.")

    def ensure_available(self, identifier: str) -> Path:
        """Return a cached weight, using the official Ultralytics loader when needed.

        ``YOLO(filename)`` is deliberately used with an absolute temporary target.
        The Ultralytics package then resolves and downloads only its own official
        asset, after which the verified file is copied into this project's cache.
        """
        variant = self.variant(identifier)
        destination = self._path_for(variant.filename)
        if destination.is_file():
            return destination

        with self._download_lock:
            if destination.is_file():
                return destination
            destination.parent.mkdir(parents=True, exist_ok=True)
            try:
                from ultralytics import YOLO

                with tempfile.TemporaryDirectory(prefix=f".{variant.key}-", dir=destination.parent) as temp_dir:
                    temporary_target = Path(temp_dir) / variant.filename
                    model = YOLO(str(temporary_target), verbose=False)
                    source = Path(str(getattr(model, "ckpt_path", temporary_target))).resolve()
                    if not source.is_file():
                        source = temporary_target
                    if not source.is_file():
                        raise FileNotFoundError(f"Ultralytics did not produce {variant.filename}.")
                    shutil.copy2(source, destination)
            except Exception as error:
                destination.unlink(missing_ok=True)
                raise BaseModelUnavailableError(
                    f"Model Variant Unavailable. Official Ultralytics could not prepare '{variant.filename}': {error}"
                ) from error
        return destination

    def _path_for(self, identifier: str) -> Path:
        return self.models_dir / "pretrained" / self.variant(identifier).filename


base_model_service = BaseModelService()
