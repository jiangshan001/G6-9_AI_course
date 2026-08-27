from dataclasses import dataclass
from os import getenv


@dataclass(frozen=True)
class Settings:
    api_prefix: str = "/api"
    application_name: str = "Marine AI Lab API"
    version: str = "0.1.1"
    # 5718 is the Vite dev port configured in frontend/vite.config.ts and both launchers.
    cors_origins: tuple[str, ...] = (
        "http://localhost:5718",
        "http://127.0.0.1:5718",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    )

    @property
    def is_development(self) -> bool:
        return getenv("MARINE_AI_LAB_ENV", "development") == "development"


settings = Settings()
