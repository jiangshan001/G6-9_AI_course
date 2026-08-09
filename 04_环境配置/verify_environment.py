"""Check the local teaching environment without using absolute project paths."""

from __future__ import annotations

import importlib
import platform
import sys
from pathlib import Path


REQUIRED_MODULES = {
    "numpy": "numpy",
    "pandas": "pandas",
    "matplotlib": "matplotlib",
    "SciPy": "scipy",
    "scikit-learn": "sklearn",
    "Pillow": "PIL",
    "OpenCV": "cv2",
    "JupyterLab": "jupyterlab",
    "nbconvert": "nbconvert",
    "nbformat": "nbformat",
    "ipykernel": "ipykernel",
}


def main() -> int:
    print("AI_拯救海龟计划 environment check")
    print(f"Python: {sys.version.split()[0]}")
    print(f"Platform: {platform.platform()}")
    print(f"Working directory: {Path.cwd()}")

    if sys.version_info < (3, 12):
        print("ERROR: Python 3.12 or newer is required for this course.")
        return 1

    failures = []
    for display_name, module_name in REQUIRED_MODULES.items():
        try:
            module = importlib.import_module(module_name)
            version = getattr(module, "__version__", "version not exposed")
            print(f"OK   {display_name:12} {version}")
        except Exception as exc:  # pragma: no cover - friendly command-line report
            print(f"FAIL {display_name:12} {exc}")
            failures.append(display_name)

    if failures:
        print("\nMissing or broken packages: " + ", ".join(failures))
        print("Run install_windows.bat from this folder, then run this file again.")
        return 1

    print("\nAll required packages imported successfully.")
    print("Next: open the Lesson 4 main Notebook and run all cells.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
