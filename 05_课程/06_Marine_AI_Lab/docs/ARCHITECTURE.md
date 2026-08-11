# Marine AI Lab V1 Architecture

```mermaid
flowchart LR
    UI[React + Vite + TypeScript] -->|REST / polling| API[FastAPI local API]
    API --> DS[Dataset Service]
    API --> AS[Augmentation Service]
    API --> TS[Training Service]
    API --> ES[Experiment Service]
    API --> PS[Prediction Service]
    API --> ER[Error Analysis Service]
    TS --> YOLO[Ultralytics YOLO26n]
    PS --> YOLO
    ER --> YOLO
    DS --> DATA[Trash-ICRA19 Course Subset]
    TS --> EXP[Local Experiment Folders]
    ES --> EXP
    YOLO --> MODELS[Local Model Weights]
```

## Frontend

The frontend is a React + Vite + TypeScript single-page application. React Router owns the stable lesson navigation. A typed `services/api.ts` module is the only browser-to-backend communication layer. Components never contain raw `fetch()` calls.

Student pages are Dashboard, Dataset, Augment, Train, Compare, Test, and Error Analysis. All pages render a genuine setup/error state if their local data source is unavailable.

## Backend

FastAPI exposes REST endpoints for system state, datasets, augmentation previews, training jobs, experiments, prediction, and error analysis. Services use `pathlib.Path` relative to a calculated project root; the application source contains no hard-coded developer machine paths.

Training runs in a local child Python process rather than in the API request handler. The API polls process/result-file state and the browser polls the API. This keeps the API responsive without Redis, Celery, or an external job queue.

## Local file model

V1 intentionally uses transparent local files instead of a database:

```text
experiments/
  exp_001/
    experiment.json
    parameters.json
    metrics.json
    metrics.csv
    logs/training.log
    dataset/dataset.yaml
    predictions/errors.json
    weights/best.pt
```

Actual file names created by Ultralytics may include an internal run directory; the worker normalizes the important metadata into the visible experiment folder.

## Why V1 avoids infrastructure

- **No database:** a class benefits from opening and understanding a run folder.
- **No Docker:** native local setup is simpler for Windows development and Intel Mac classrooms.
- **No remote server or GPU:** the target is a self-contained local lab.
- **No Celery or Redis:** a single local background process plus result files is enough for one classroom machine.
- **No authentication:** V1 has one local student/teacher workspace, not a multi-user service.

## Device policy

The backend detects CUDA, MPS, and the operating system. It selects CUDA when available, MPS on Apple Silicon when available, and CPU otherwise. Intel Macs default to CPU automatically. The frontend reports the detected mode but never asks a student to choose hardware.

## Evaluation policy

Error analysis uses labelled validation/test images and IoU 0.50 matching. It reports detection outcomes and measurable evidence, but it never presents an unproven cause for an error. Student reflections are saved separately from model results.
