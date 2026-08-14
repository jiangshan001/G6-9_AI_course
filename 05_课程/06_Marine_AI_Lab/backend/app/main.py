from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api import augmentation, contributions, dataset, development, errors, experiments, health, models, prediction, system, training
from app.core.config import settings
from app.core.paths import FRONTEND_DIST_DIR, ensure_runtime_directories


@asynccontextmanager
async def lifespan(_: FastAPI):
    ensure_runtime_directories()
    yield


app = FastAPI(title=settings.application_name, version=settings.version, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (health.router, system.router, models.router, dataset.router, contributions.router, augmentation.router, training.router, experiments.router, prediction.router, errors.router):
    app.include_router(router, prefix=settings.api_prefix)

if settings.is_development:
    app.include_router(development.router, prefix=settings.api_prefix)


def _mount_production_frontend() -> None:
    """Serve the checked-in Vite build without changing the Vite dev workflow."""
    dist_dir = FRONTEND_DIST_DIR.resolve()
    index_path = dist_dir / "index.html"
    assets_dir = dist_dir / "assets"
    if not index_path.is_file():
        return

    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="frontend-assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def frontend_route(full_path: str):
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")
        requested_path = (dist_dir / full_path).resolve()
        if requested_path.is_relative_to(dist_dir) and requested_path.is_file():
            return FileResponse(requested_path)
        return FileResponse(index_path)


_mount_production_frontend()
