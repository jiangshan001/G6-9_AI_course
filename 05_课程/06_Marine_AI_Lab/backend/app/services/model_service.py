from pathlib import Path

from app.core.paths import MODELS_DIR


BASE_MODEL_FILENAME = "yolo26n.pt"


class BaseModelUnavailableError(RuntimeError):
    pass


class BaseModelService:
    """Keep the approved pretrained weight inside the local project cache."""

    def __init__(self, models_dir: Path = MODELS_DIR) -> None:
        self.local_path = models_dir / "pretrained" / BASE_MODEL_FILENAME

    def is_available(self) -> bool:
        return self.local_path.is_file()

    def path(self) -> Path:
        if not self.is_available():
            raise BaseModelUnavailableError(
                "Base Model Not Downloaded. A teacher needs to prepare the approved YOLO26n pretrained weight before training."
            )
        return self.local_path


base_model_service = BaseModelService()
