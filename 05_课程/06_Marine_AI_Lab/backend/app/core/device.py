from __future__ import annotations

import platform
from dataclasses import asdict, dataclass
from importlib.util import find_spec
from typing import Any


@dataclass(frozen=True)
class DeviceInfo:
    mode: str
    device: str
    operating_system: str
    architecture: str
    display_name: str
    torch_available: bool
    cuda_available: bool
    mps_available: bool

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def detect_device() -> DeviceInfo:
    system = platform.system()
    architecture = platform.machine() or "Unknown architecture"
    torch_available = find_spec("torch") is not None
    cuda_available = False
    mps_available = False

    if torch_available:
        try:
            import torch

            cuda_available = bool(torch.cuda.is_available())
            mps_backend = getattr(torch.backends, "mps", None)
            mps_available = bool(mps_backend and mps_backend.is_available())
        except Exception:
            torch_available = False

    if cuda_available:
        return DeviceInfo("gpu", "0", system, architecture, "CUDA GPU • GPU Training", True, True, mps_available)
    if system == "Darwin" and mps_available:
        return DeviceInfo("mps", "mps", system, architecture, "Apple Silicon • MPS Available", True, False, True)
    if system == "Darwin" and architecture.lower() in {"x86_64", "amd64"}:
        display_name = "Local Mode • Intel Mac • CPU Training"
    elif system == "Darwin":
        display_name = "Local Mode • Apple Silicon • CPU Training"
    else:
        display_name = f"Local Mode • {system} • CPU Training"
    return DeviceInfo("cpu", "cpu", system, architecture, display_name, torch_available, False, False)
