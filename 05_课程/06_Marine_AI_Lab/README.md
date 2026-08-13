# Marine AI Lab

Marine AI Lab is the local, interactive teaching platform for Lessons 6–7 of the *Save the Sea Turtles* AI course. It teaches a visible learning cycle:

```text
Data → Augment → Train → Compare → Test → Analyze Errors → Design a Better Experiment
```

It is a classroom laboratory, not a cloud MLOps product. It runs on one machine, stores experiments as readable files, has no accounts or database, and is designed with Intel Mac CPU use in mind.

## What V1.1 includes

- React + Vite + TypeScript student interface with seven stable lab pages
- FastAPI backend with typed REST endpoints
- Automatic local hardware detection (CPU, MPS, CUDA)
- Dataset summary/gallery that shows a truthful setup state without Trash-ICRA19
- Real Pillow-based augmentation preview
- Real local Ultralytics fine-tuning job architecture using the official `yolo26n.pt` Nano and `yolo26s.pt` Small variants
- Transparent, local experiment metadata and comparison
- Upload prediction and confidence filtering when a trained model is available
- Label-aware error-analysis architecture using IoU 0.50 matching
- Deterministic Trash-ICRA19 subset preparation and classroom benchmark scripts
- Development-only integration status at `/dev/status` while Vite is in development mode
- Stateful classroom learning cycle and evidence-led empty states, with no fabricated metrics or images
- One-click local launchers for Windows and macOS

No placeholder metrics, fake training runs, or fabricated detections are shipped.

## Architecture

```text
React + Vite frontend
        ↓ REST / polling
FastAPI local backend
        ↓
Dataset | Augmentation | Training | Experiments | Prediction | Error Analysis services
        ↓
Trash-ICRA19 course subset | local experiments | local model weights
```

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the rationale and [reference/research](reference/research) for the reference-study record.

## Developer Handoff

The frozen V1.1 state, local-data policy, verified smoke-test facts, and next-developer priorities are documented in [docs/DEVELOPER_HANDOFF.md](docs/DEVELOPER_HANDOFF.md).

## User Guide

For complete Windows startup, lab workflow, training, comparison, testing, error-analysis, dataset-preparation, and troubleshooting instructions, read the [Marine AI Lab User Guide](docs/MARINE_AI_LAB_USER_GUIDE.md).

## Prerequisites

- Node.js 20+ and npm
- Python 3.12 is the recommended and validated classroom baseline
- The official Trash-ICRA19 archive only when you are ready to prepare real course data

Python 3.14 is currently present in this development environment, but it is not the classroom baseline. Read [docs/PYTHON_ENVIRONMENT_MIGRATION.md](docs/PYTHON_ENVIRONMENT_MIGRATION.md) before replacing an existing virtual environment.

## Local setup

From this folder, use the platform scripts. The backend setup scripts require Python 3.12 and will inspect an existing `backend/venv` before replacing it:

```powershell
./scripts/setup_backend_windows.ps1
./scripts/setup_frontend_windows.ps1
```

```bash
./scripts/setup_backend_macos.sh
./scripts/setup_frontend_macos.sh
```

The backend environment is deliberately created at `backend/venv`. If the existing environment uses another Python version, follow the migration guide and explicitly use `-Recreate` on Windows or `--recreate` on macOS after inspecting it.

For a Windows VS Code walkthrough with the configured local ports, read [docs/VSCODE_RUN.md](docs/VSCODE_RUN.md).

## One-click local startup

After setup, a teacher or student can start both services with one launcher:

```powershell
./start_marine_ai_lab.ps1
```

```bash
./start_marine_ai_lab.sh
```

The Windows launcher checks `backend/venv` and `frontend/node_modules`, starts FastAPI on `127.0.0.1:8008` and Vite on `127.0.0.1:5718`, waits for both health checks, opens the browser, and records readable logs in `tmp/launcher/`. Add `-NoBrowser` for headless checks, or `-FollowLogs` to tail backend logs. Stop only launcher-owned processes with `stop_marine_ai_lab.ps1`.

Start two terminals:

```powershell
./backend/venv/Scripts/python -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8008
cd frontend
npm run dev -- --host 127.0.0.1 --port 5718 --strictPort
```

On macOS, activate `backend/venv/bin/activate`, start `uvicorn app.main:app --reload --host 127.0.0.1 --port 8008` from `backend/`, and run `npm run dev -- --host 127.0.0.1 --port 5718 --strictPort` from `frontend/`.

Open the Vite URL at <http://127.0.0.1:5718>.

## Mac course package

For a teacher/student-friendly Intel MacBook Air package, use [DEPLOYMENT_README.md](DEPLOYMENT_README.md) for the shortest path or [MAC_INSTALLATION_GUIDE.md](MAC_INSTALLATION_GUIDE.md) for the complete guide. The Mac release includes the checked-in React production build and serves it from FastAPI, so students do not need Node.js for daily startup. The Mac package is targeted at Intel `x86_64`; physical Mac validation is still required.

The Lesson 6 slide PDF, editable slide source, teacher notes, and example assets are in [docs/teaching_materials](docs/teaching_materials).

During Vite development, teachers and developers can open <http://127.0.0.1:5718/dev/status> to confirm API, dataset, base-model, prediction, and error-analysis readiness. It is deliberately not linked from the student navigation.

## Configure Trash-ICRA19

Marine AI Lab does not download the dataset. Download `Trash_ICRA19.zip` manually from the [official University of Minnesota repository](https://conservancy.umn.edu/handle/11299/214366), read its licence/terms, extract it, and run:

```powershell
.\backend\venv\Scripts\python.exe .\scripts\prepare_trash_icra19.py --source .\trash_ICRA19 --output .\data\course_subset --max-images 100 --seed 42
.\backend\venv\Scripts\python.exe .\scripts\validate_course_subset.py --subset .\data\course_subset
```

This is the small smoke-test subset. The script converts the archive's declared PASCAL VOC classes into YOLO labels, makes a deterministic train/validation/test split, and writes `dataset.yaml` plus `dataset_manifest.json`; the validator checks the resulting split, labels, manifest, and YAML without changing them. See [docs/TRASH_ICRA19_SMOKE_TEST.md](docs/TRASH_ICRA19_SMOKE_TEST.md) and [reference/research/TRASH_ICRA19_NOTES.md](reference/research/TRASH_ICRA19_NOTES.md) for data facts and cautions.

Before real training, the selected official Nano or Small weight must be available either in `models/pretrained/` or through the installed Ultralytics package. If it is missing, the backend uses the official Ultralytics loader to prepare that exact weight and caches it locally. No unofficial mirror is used; an offline missing-weight request fails explicitly.

## Experiments

Each actual run lives in `experiments/exp_###/` and retains its parameters, status, metrics, logs, generated dataset list, weights, predictions, and student reflections. This makes each experiment inspectable without a database.

Prepared teacher-generated runs are supported by setting `kind` to `prepared` in their `experiment.json`. They must be the result of real training and the interface labels them as **Prepared Classroom Run**.

## Intel Mac compatibility

The backend defaults to CPU when CUDA and Apple MPS are unavailable. It never asks students to choose a device. Once the data and model environment are installed, measure the real classroom computer with:

```powershell
python scripts/benchmark_classroom.py --output CLASSROOM_BENCHMARK.md
```

Add `--image <path>` for an actual inference measurement and `--tiny-train` only when a prepared course subset exists. Do not quote or show training times before measuring them.

## V1 limitations

- No dataset images or model weights are included.
- Training, prediction, and error analysis require a configured dataset and a compatible local Ultralytics/PyTorch installation.
- Annotation is intentionally performed in an external tool such as Label Studio; V1 does not include an annotation editor.
- A classroom should benchmark its own machine before presenting any timing preset.
- Ultralytics is AGPL-3.0; review its licence before public distribution. No Ultralytics source is copied into this project.

## QA

```powershell
python scripts/check_frontend_file_lengths.py
cd frontend; npm run build
cd ../backend; ../backend/venv/Scripts/python -m pytest
```

All frontend source files are kept below the 350-line architectural limit.
