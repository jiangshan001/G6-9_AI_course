# API Integration Audit – V1.1

## Real-data smoke-test addendum (2026-08-11)

The initial table below records the truthful no-dataset/no-model state at the time of the first V1.1 audit. A real 100-image Trash-ICRA19 subset and completed `exp_001` now exist locally. All 13 requested endpoints were exercised against the running FastAPI service (with Vite proxy used for training, prediction, error analysis, and reflection) and are **CONNECTED** with real data or model artifacts:

- Dataset summary, samples, and sample-image delivery returned the real 100-image subset and JPEG files.
- Augmentation transformed a real subset image while preserving the returned original and Reset behavior.
- Training start and status created and reported the completed local `exp_001` job and its real metric row.
- Experiment collection and detail returned that actual experiment.
- Prediction loaded its real `best.pt` and returned a real annotated test image at four confidence thresholds.
- Error analysis evaluated the labelled validation split with the existing IoU 0.50 logic; reflection persistence saved a real student hypothesis separately in `reflections.json`.

See [TRASH_ICRA19_SMOKE_TEST.md](TRASH_ICRA19_SMOKE_TEST.md) for the exact request results and observed metrics.

Audited from the actual FastAPI route modules, service modules, TypeScript client, and React call sites on 2026-08-11. “Live tested” means a request was sent to the running local FastAPI server during this pass; it does not claim that unavailable data, jobs, weights, or errors were fabricated.

| Endpoint | Backend route | Backend service | Frontend client | React caller | Manually/live tested | Current status |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /api/health` | Yes — `api/health.py` | No separate service; direct route response | Yes — `api.health` | `DevStatusPage` | Yes — 200 | **CONNECTED** |
| `GET /api/system` | Yes — `api/system.py` | Yes — `core/device.py` and `lab_status_service.py` | Yes — `api.system` | Dashboard, Train, Test, Error Detective, Dev Status | Yes — 200; also through Vite proxy | **CONNECTED** |
| `GET /api/dataset/summary` | Yes — `api/dataset.py` | Yes — `dataset_service.summary()` | Yes — `api.datasetSummary` | Dashboard, Dataset Lab, Training Lab | Yes — 200 setup-state response | **CONNECTED**; the returned state truthfully says the dataset is not configured |
| `GET /api/dataset/samples` | Yes — `api/dataset.py` | Yes — `dataset_service.sample_collection()` | Yes — `api.datasetSamples` | Dataset Lab | Yes — 200 setup-state response | **CONNECTED**; real samples await the dataset |
| `GET /api/dataset/samples/{split}/{relative_path}` | Yes — `api/dataset.py` | Yes — `dataset_service.image_file()` | Yes — `api.datasetSampleImage` | Dataset Lab gallery; `LabelOverlay` in Error Detective uses the returned error-report image URL | Yes — 400 truthful setup response for a requested non-existent sample | **BLOCKED BY MISSING DATASET** |
| `POST /api/augmentation/preview` | Yes — `api/augmentation.py` | Yes — `augmentation_service.preview()` | Yes — `api.previewAugmentation` | Data Playground | Yes — 200 with a real in-memory PNG upload and two returned data URLs | **CONNECTED** |
| `POST /api/training/start` | Yes — `api/training.py` | Yes — `training_service.start()` | Yes — `api.startTraining` | Training Lab | Yes — 409 truthful dataset prerequisite | **BLOCKED BY MISSING DATASET** |
| `GET /api/training/{job_id}` | Yes — `api/training.py` | Yes — `training_service.status()` | Yes — `api.trainingJob` | Training Lab polling | Yes — 404 for an unknown job ID | **BLOCKED BY MISSING DATASET**; no real job can exist until preparation |
| `GET /api/experiments` | Yes — `api/experiments.py` | Yes — `experiment_service.list()` | Yes — `api.experiments` | Dashboard, Training Lab, Compare, Test Lab, Error Detective | Yes — 200 empty real collection; also through Vite proxy | **CONNECTED** |
| `GET /api/experiments/{experiment_id}` | Yes — `api/experiments.py` | Yes — `experiment_service.details()` | Yes — `api.experiment` | `useExperimentDetail`, used by Experiment Compare after selection | Yes — 404 for an unknown experiment ID | **BLOCKED BY MISSING DATASET**; the client connection is now wired, but no real experiment exists |
| `POST /api/predict` | Yes — `api/prediction.py` | Yes — `prediction_service.predict()` | Yes — `api.predict` | Test Lab | Yes — 409 for an unknown experiment/model | **BLOCKED BY MISSING TRAINED MODEL** |
| `GET /api/errors/{experiment_id}` | Yes — `api/errors.py` | Yes — `error_analysis_service.report()` | Yes — `api.errors` | Error Detective | Yes — 200 truthful `configured: false` response | **BLOCKED BY MISSING DATASET**; a trained weight is also required |
| `POST /api/errors/{experiment_id}/reflection` | Yes — `api/errors.py` | Yes — `error_analysis_service.save_reflection()` | Yes — `api.saveReflection` | `ErrorDetail`, used by Error Detective | Yes — 404 for an unknown experiment ID | **BLOCKED BY MISSING TRAINED MODEL**; there is no real selected error to reflect on |

## Corrections made during the audit

- The previously unused experiment-detail client method is now invoked by Experiment Compare through `useExperimentDetail` after an experiment is selected.
- Dataset setup text returned by the backend is student-safe. The raw Trash-ICRA19 preparation command remains in teacher documentation only.
- `GET /api/system` now includes real derived lab capabilities so student navigation can use actual dataset/model/experiment state without inventing progress.
- A development-only `GET /api/development/status` endpoint backs the unlinked Vite `/dev/status` page. It reports only real local readiness conditions.

## Integrated transport verification

- FastAPI: `http://127.0.0.1:8000`
- Vite frontend: `http://localhost:5173`
- Direct CORS request from `Origin: http://localhost:5173` to `http://127.0.0.1:8000/api/system`: 200 with `Access-Control-Allow-Origin: http://localhost:5173`.
- POST preflight to `/api/predict`: 200 with the same allowed origin.
- Vite proxy requests to `/api/system`, `/api/dataset/summary`, `/api/experiments`, and `/api/development/status`: all 200 from the live FastAPI backend.

The browser-control connector failed to initialize in this environment with `failed to write kernel assets: 系统找不到指定的路径 (os error 3)`, so DOM-console inspection was not available. The live Vite-proxy and CORS checks above verify the actual frontend server-to-backend transport; a teacher can additionally open `/dev/status` in a normal local browser after starting the app.
