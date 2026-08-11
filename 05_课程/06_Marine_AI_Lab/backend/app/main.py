from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import augmentation, dataset, development, errors, experiments, health, prediction, system, training
from app.core.config import settings
from app.core.paths import ensure_runtime_directories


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

for router in (health.router, system.router, dataset.router, augmentation.router, training.router, experiments.router, prediction.router, errors.router):
    app.include_router(router, prefix=settings.api_prefix)

if settings.is_development:
    app.include_router(development.router, prefix=settings.api_prefix)
