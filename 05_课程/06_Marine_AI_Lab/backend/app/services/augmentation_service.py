from __future__ import annotations

import base64
import io
from dataclasses import dataclass

from PIL import Image, ImageEnhance, ImageFilter


@dataclass(frozen=True)
class AugmentationSettings:
    brightness: float = 1.0
    contrast: float = 1.0
    blur_radius: float = 0.0
    horizontal_flip: bool = False


class AugmentationService:
    def preview(self, raw_image: bytes, settings: AugmentationSettings) -> dict[str, str | dict[str, float | bool]]:
        if not raw_image:
            raise ValueError("Choose an image before requesting an augmentation preview.")
        try:
            source = Image.open(io.BytesIO(raw_image)).convert("RGB")
        except Exception as error:
            raise ValueError("The selected file could not be opened as an image.") from error
        augmented = ImageEnhance.Brightness(source).enhance(settings.brightness)
        augmented = ImageEnhance.Contrast(augmented).enhance(settings.contrast)
        if settings.blur_radius > 0:
            augmented = augmented.filter(ImageFilter.GaussianBlur(radius=settings.blur_radius))
        if settings.horizontal_flip:
            augmented = augmented.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        return {
            "original_image": self._as_data_url(source),
            "augmented_image": self._as_data_url(augmented),
            "settings": {
                "brightness": settings.brightness,
                "contrast": settings.contrast,
                "blur_radius": settings.blur_radius,
                "horizontal_flip": settings.horizontal_flip,
            },
        }

    @staticmethod
    def _as_data_url(image: Image.Image) -> str:
        output = io.BytesIO()
        image.save(output, format="JPEG", quality=92)
        encoded = base64.b64encode(output.getvalue()).decode("ascii")
        return f"data:image/jpeg;base64,{encoded}"


augmentation_service = AugmentationService()
