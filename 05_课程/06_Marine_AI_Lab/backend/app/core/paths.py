from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_ROOT = BACKEND_DIR.parent
DATA_DIR = PROJECT_ROOT / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
COURSE_SUBSET_DIR = DATA_DIR / "course_subset"
UPLOADS_DIR = DATA_DIR / "uploads"
DATASET_VERSIONS_DIR = DATA_DIR / "dataset_versions"
CONTRIBUTIONS_DIR = DATA_DIR / "student_contributions"
MODELS_DIR = PROJECT_ROOT / "models"
EXPERIMENTS_DIR = PROJECT_ROOT / "experiments"
SCRIPTS_DIR = PROJECT_ROOT / "scripts"
FRONTEND_DIST_DIR = PROJECT_ROOT / "frontend" / "dist"


def ensure_runtime_directories() -> None:
    for directory in (
        DATA_DIR,
        RAW_DATA_DIR,
        COURSE_SUBSET_DIR,
        UPLOADS_DIR,
        DATASET_VERSIONS_DIR,
        CONTRIBUTIONS_DIR,
        MODELS_DIR,
        MODELS_DIR / "pretrained",
        EXPERIMENTS_DIR,
    ):
        directory.mkdir(parents=True, exist_ok=True)


def resolved_inside(path: Path, root: Path) -> Path:
    """Resolve a path and reject anything outside the intended local root."""
    resolved_path = path.resolve()
    resolved_root = root.resolve()
    if not resolved_path.is_relative_to(resolved_root):
        raise ValueError("Requested path is outside the permitted local directory.")
    return resolved_path
