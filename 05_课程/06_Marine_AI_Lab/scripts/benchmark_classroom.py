#!/usr/bin/env python3
"""Measure the actual local classroom environment; never invent performance times."""

from __future__ import annotations

import argparse
import platform
import time
from importlib.util import find_spec
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
COURSE_SUBSET = PROJECT_ROOT / "data" / "course_subset"
IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def main() -> int:
    arguments = parse_arguments()
    lines = ["# Marine AI Lab Classroom Benchmark", "", "## Environment", ""]
    lines.extend(environment_lines())
    image_path = arguments.image or first_course_image()
    if image_path:
        lines.extend(inference_lines(arguments.model, image_path))
    else:
        lines.extend(["", "## Inference benchmark", "", "Not run: supply `--image <path>` or prepare a local course subset first."])
    if arguments.tiny_train:
        lines.extend(tiny_training_lines(arguments.model))
    destination = arguments.output.resolve()
    destination.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Benchmark report written to {destination}")
    return 0


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=PROJECT_ROOT / "CLASSROOM_BENCHMARK.md")
    parser.add_argument("--model", default="yolo26n.pt", help="Ultralytics model identifier or a local model path.")
    parser.add_argument("--image", type=Path, help="A real image to use for inference timing.")
    parser.add_argument("--tiny-train", action="store_true", help="Run one real 320px / batch-1 epoch when a subset exists.")
    return parser.parse_args()


def environment_lines() -> list[str]:
    lines = [f"- OS: {platform.platform()}", f"- Architecture: {platform.machine()}", f"- CPU: {platform.processor() or 'Not reported'}", f"- Python: {platform.python_version()}"]
    if find_spec("psutil"):
        import psutil

        lines.append(f"- RAM: {round(psutil.virtual_memory().total / (1024 ** 3), 1)} GB")
    else:
        lines.append("- RAM: not measured (`psutil` is not installed)")
    if find_spec("torch"):
        import torch

        lines.extend(
            [
                f"- PyTorch: {torch.__version__}",
                f"- CUDA available: {torch.cuda.is_available()}",
                f"- MPS available: {bool(getattr(torch.backends, 'mps', None) and torch.backends.mps.is_available())}",
            ]
        )
    else:
        lines.append("- PyTorch: not installed")
    if find_spec("ultralytics"):
        import ultralytics

        lines.append(f"- Ultralytics: {ultralytics.__version__}")
    else:
        lines.append("- Ultralytics: not installed")
    return lines


def inference_lines(model_name: str, image_path: Path) -> list[str]:
    lines = ["", "## Inference benchmark", "", f"- Image: `{image_path}`"]
    if not find_spec("ultralytics"):
        return lines + ["- Not run: Ultralytics is not installed in the active Python environment."]
    try:
        from ultralytics import YOLO

        model = YOLO(model_name)
        start = time.perf_counter()
        result = model.predict(source=str(image_path), device=preferred_device(), verbose=False)
        seconds = time.perf_counter() - start
        lines.extend([f"- Model: `{model_name}`", f"- Measured elapsed time: {seconds:.3f} seconds", f"- Result images: {len(result)}"])
    except Exception as error:
        lines.append(f"- Not run successfully: {error}")
    return lines


def tiny_training_lines(model_name: str) -> list[str]:
    lines = ["", "## Tiny training benchmark", ""]
    dataset = COURSE_SUBSET / "dataset.yaml"
    if not dataset.exists():
        return lines + ["Not run: `data/course_subset/dataset.yaml` is not configured."]
    if not find_spec("ultralytics"):
        return lines + ["Not run: Ultralytics is not installed in the active Python environment."]
    try:
        from ultralytics import YOLO

        destination = PROJECT_ROOT / "experiments" / "benchmark_tiny"
        start = time.perf_counter()
        YOLO(model_name).train(
            data=str(dataset),
            epochs=1,
            imgsz=320,
            batch=1,
            device=preferred_device(),
            workers=0,
            project=str(destination),
            name="one_epoch",
            exist_ok=True,
            verbose=True,
        )
        lines.append(f"Measured one-epoch elapsed time: {time.perf_counter() - start:.3f} seconds")
    except Exception as error:
        lines.append(f"Not run successfully: {error}")
    return lines


def preferred_device() -> str:
    if not find_spec("torch"):
        return "cpu"
    import torch

    if torch.cuda.is_available():
        return "0"
    if platform.system() == "Darwin" and getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
        return "mps"
    return "cpu"


def first_course_image() -> Path | None:
    image_root = COURSE_SUBSET / "images"
    if not image_root.exists():
        return None
    return next((path for path in sorted(image_root.rglob("*")) if path.suffix.lower() in IMAGE_SUFFIXES), None)


if __name__ == "__main__":
    raise SystemExit(main())
