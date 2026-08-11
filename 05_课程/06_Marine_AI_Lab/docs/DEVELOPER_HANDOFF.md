# Marine AI Lab V1.1 Developer Handoff

## A. Project purpose

Marine AI Lab is the primary interactive teaching platform for Lessons 6-8 of the AI Sea Turtle / Marine Debris course. It is designed around a visible scientific-learning loop:

```text
Data -> Augment -> Train -> Compare -> Test -> Error Analysis -> Next Experiment
```

Students learn by changing bounded data and experiment choices, observing a real training run, comparing models, testing unseen images, investigating failures, and forming a hypothesis for the next controlled experiment.

## B. Current implementation status

**V1.1 is implemented.** The first real Trash-ICRA19 end-to-end smoke test passed:

```text
END-TO-END PIPELINE: PASS
```

The validated local workflow is:

```text
Trash-ICRA19 -> deterministic course subset -> React -> FastAPI -> Ultralytics
-> exp_001 -> trained weight -> Test Lab -> Error Detective -> saved Student Hypothesis
```

The following functionality was exercised with real local data or artifacts, rather than fabricated values:

- React frontend and FastAPI backend integration
- Trash-ICRA19 preparation and validation
- Dataset Lab with real statistics and sample images
- Data Playground with a real dataset image
- YOLO fine-tuning, progress, and experiment storage
- Test Lab prediction and confidence-threshold behavior
- Error Detective on labelled validation/test data
- Student Hypothesis persistence

The raw dataset, course subset, downloaded base weight, trained weight, and generated experiment output stay local in this handoff. Their absence from Git does not invalidate the verified local smoke test.

## C. Mandatory architecture rules

Preserve these constraints:

- Frontend: React + Vite + TypeScript.
- Backend: Python + FastAPI.
- Keep a strict frontend/backend separation; frontend calls the backend through the API service layer.
- The project virtual environment is `backend/venv`.
- Every frontend source file must be **350 lines or fewer**. This is a hard rule.
- V1 uses no database, Redis, Celery, Docker requirement, or cloud server.
- Keep the product local-first. The classroom hardware target is an Intel Mac.
- All student-facing UI text is English.
- Never fabricate metrics, detections, experiment results, or image examples.
- There is no built-in annotation editor. Use an external tool when annotation is needed.

## D. Repository structure

| Path | Purpose | Handoff Git policy |
| --- | --- | --- |
| `frontend/` | React/Vite/TypeScript student application | Commit source and lockfile; ignore `node_modules/` and `dist/`. |
| `backend/` | FastAPI routes, services, worker, schemas, and tests | Commit source/tests/requirements; ignore `backend/venv/`. |
| `scripts/` | Dataset preparation/validation, setup, checks, and benchmark helpers | Commit. |
| `data/` | Documentation plus local prepared data | Commit `data/README.md`; ignore raw uploads and `course_subset/` pending dataset permission. |
| `trash_ICRA19/` | Local official archive extraction | Ignore. Do not publish until explicit redistribution terms are established. |
| `models/` | Model documentation and local weights | Commit documentation only; ignore pretrained and trained weight binaries. |
| `experiments/` | Local real-run artifacts | Commit `experiments/README.md` only; ignore `exp_###/` output, weights, predictions, logs, datasets, and student reflections. |
| `reference/` | Research notes and local reference-project guidance | Commit notes; ignore `reference/repos/` clones. |
| `docs/` | Technical, environment, smoke-test, API, storage, and handoff documentation | Commit. |
| `tmp/` | Launcher logs, temporary uploads, and recoverable local backups | Ignore. |

The handoff `.gitignore` deliberately protects the local verified artifacts. Do not use `git add .` when future data or experiments are present.

## E. How to start the system

Run commands from the Marine AI Lab root.

Windows:

```powershell
.\start_marine_ai_lab.ps1
```

macOS:

```bash
./start_marine_ai_lab.sh
```

The launchers expect `backend/venv` and `frontend/node_modules`, start FastAPI at <http://127.0.0.1:8000>, start Vite at <http://localhost:5173>, wait for health checks, and write local launcher logs under `tmp/launcher/`.

- Student frontend: <http://localhost:5173>
- Backend API: <http://127.0.0.1:8000>
- Development readiness page: <http://localhost:5173/dev/status>
- FastAPI Swagger UI: <http://127.0.0.1:8000/docs>

Stop launcher-owned processes with `stop_marine_ai_lab.ps1` on Windows or `stop_marine_ai_lab.sh` on macOS. Use the launcher options `-NoBrowser` / `--no-browser` for headless work and `-FollowLogs` / `--follow-logs` for local log tailing.

## F. Environment

The current development machine successfully ran the smoke test with:

- Python 3.14.3 in `backend/venv`
- PyTorch 2.13.0 CPU
- Ultralytics 8.4.117

The intended stable classroom baseline is **Python 3.12**. The Python migration has **not** been completed, and this handoff did not recreate, reinstall, or migrate `backend/venv`. Before changing environments, read [PYTHON_ENVIRONMENT_MIGRATION.md](PYTHON_ENVIRONMENT_MIGRATION.md). Keep the required virtual environment location as `backend/venv` so the setup and start scripts continue to work.

## G. Trash-ICRA19

The actual local archive contains 7,684 images. The current training taxonomy has exactly three classes:

| ID | Class |
| ---: | --- |
| 0 | `plastic` |
| 1 | `bio` |
| 2 | `rov` |

The source annotations are PASCAL VOC XML. They also contain auxiliary labels or metadata (for example, timestamps and non-training labels). Those auxiliary labels are deliberately not promoted into detector classes: the current course model is trained only on the archive configuration's `plastic`, `bio`, and `rov` taxonomy.

Use [scripts/prepare_trash_icra19.py](../scripts/prepare_trash_icra19.py) to inspect valid JPEG/XML pairs, convert supported VOC boxes to YOLO labels, create a deterministic split, and write `dataset.yaml` and `dataset_manifest.json`. Use [scripts/validate_course_subset.py](../scripts/validate_course_subset.py) to verify pair completeness, classes, box geometry, split separation, YAML, and manifest. Preparation applies safe six-decimal YOLO quantization so boxes remain within normalized image bounds.

The official source and citation are recorded in [TRASH_ICRA19_NOTES.md](../reference/research/TRASH_ICRA19_NOTES.md). Do not fetch from mirrors or automatically download the archive from this project.

## H. Current smoke-test dataset

The verified local smoke-test subset is deterministic with seed 42:

| Measure | Value |
| --- | ---: |
| Images | 100 |
| Train | 70 |
| Validation | 15 |
| Test | 15 |
| `plastic` objects | 78 |
| `bio` objects | 34 |
| `rov` objects | 30 |

The reference evidence is [TRASH_ICRA19_SMOKE_TEST.md](TRASH_ICRA19_SMOKE_TEST.md). The subset is deliberately not in this public handoff because it contains derived dataset images and redistribution permission could not be established. After obtaining the official archive locally, reproduce the exact fixture with `--max-images 100 --seed 42` and validate it before running the app.

## I. Current smoke experiment

`exp_001` is the single real smoke run. Its settings were:

| Setting | Value |
| --- | --- |
| Dataset selector | 25% |
| Actual training images | 18 |
| Epochs | 1 |
| Augmentation | Off |
| Image size | 320 px |
| Batch size | 2 |
| Device | Automatic local CPU |
| Approximate duration | 22.7 seconds on the current Windows development machine |

**This is a pipeline smoke test, not a model-quality result.** Do not use its metrics as educational performance claims. It only proves the real request path through React, FastAPI, the training worker, Ultralytics, experiment storage, local `best.pt`, frontend metrics, Test Lab, Error Detective, and reflection persistence.

The trained weights and generated `exp_001` files remain local and ignored. The verified base model was retrieved using the official Ultralytics package and stored locally at `models/pretrained/yolo26n.pt`; do not use unofficial model mirrors and do not add that binary to Git without a separate licensing and storage review.

## J. API architecture

The frontend uses `frontend/src/services/api.ts` as the API boundary. React pages and hooks call typed client functions; FastAPI route modules delegate to backend services and the training worker.

Major endpoints are:

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Backend health check. |
| `GET /api/system` | Local device and real lab readiness. |
| `GET /api/development/status` | Development-only status used by `/dev/status`. |
| `GET /api/dataset/summary` | Dataset statistics and setup state. |
| `GET /api/dataset/samples` | Dataset gallery metadata. |
| `GET /api/dataset/samples/{split}/{relative_path}` | A real local dataset image. |
| `POST /api/augmentation/preview` | Pillow-based preview for an uploaded or selected image. |
| `POST /api/training/start` | Create a real local training job. |
| `GET /api/training/{job_id}` | Training polling/progress. |
| `GET /api/experiments` | Real local experiment collection. |
| `GET /api/experiments/{experiment_id}` | One experiment's persisted details. |
| `POST /api/predict` | Real model prediction and annotated output. |
| `GET /api/errors/{experiment_id}` | Label-aware error analysis. |
| `POST /api/errors/{experiment_id}/reflection` | Persist a Student Hypothesis. |

For the integration evidence, route/client mapping, and live smoke-test addendum, see [API_INTEGRATION_AUDIT.md](API_INTEGRATION_AUDIT.md).

## K. Reference projects

Marine AI Lab was informed by these projects; their source code was not copied:

| Project | Idea adapted independently |
| --- | --- |
| FiftyOne | Dataset/sample inspection and label-aware evaluation concepts. |
| Aim | Readable local run metadata and comparison ideas. |
| TensorBoard | Scalar metric grouping and chart interaction ideas. |
| Ultralytics | Detector API usage and real local training/output conventions. |
| Label Studio | The boundary between the learning app and an external annotation workflow. |

Reference repositories are intentionally local and ignored under `reference/repos/`. Licensing observations and research records are in `reference/research/`.

## L. CRITICAL KNOWN ISSUE #1 - sequence leakage

**This is the highest-priority data issue.** The current smoke-test preparation guarantees image-level train/validation/test separation only. Trash-ICRA19 contains sequential video frames with names such as `obj0760_frame0000008.jpg`. A random image-level split can place frames from one source sequence in more than one split.

Before building the production course dataset, implement **sequence-aware/group-aware train-validation-test splitting**. Frames from the same source sequence must be assigned to one split only. Do not simply random-split individual frames. This is mandatory before creating the approximately 300-image production course dataset.

## M. CRITICAL KNOWN ISSUE #2 - Error Detective threshold

Current low-level Error Detective evaluation uses a confidence threshold of `0.001` and keeps up to 300 predictions per image. That exposed the real smoke model's raw outcomes:

| Outcome | Count |
| --- | ---: |
| False negatives | 10 |
| False positives | 4,490 |
| Wrong-class outcomes | 9 |

Those results are technically real but are not an appropriate default student-facing inspection view. Future work should separate a teacher/raw evaluation threshold from a student error-inspection threshold. Keep low-confidence evaluation capability; do not simply delete it.

## N. Next production dataset

The planned next stage is approximately 300 images with a conceptual 70/15/15 split. Do not create it yet. First complete group-aware/sequence-aware splitting and validate that no sequence leaks across splits. Then inspect class coverage rather than blindly selecting a random sample.

## O. Planned classroom experiments

The intended controlled sequence is:

1. Experiment A: small dataset versus Experiment B: larger dataset, keeping epochs, augmentation, and image size fixed.
2. Augmentation off versus augmentation on, changing only augmentation.
3. Later, fewer epochs versus more epochs.

The Compare page should continue to encourage changing one variable at a time. Do not present smoke-run metrics as a comparison result.

## P. Intel Mac requirement

The current Windows CPU pipeline passes. The classroom target is an Intel MacBook, and an actual classroom benchmark has not been completed. The next developer must benchmark real Intel Mac hardware before choosing final live-training presets. Do not infer Intel Mac timing from the Windows smoke-test duration.

## Q. UI and product philosophy

Marine AI Lab should feel like a premium scientific student laboratory, not an enterprise admin panel and not a gaming HUD. Student involvement comes from controlled choices, visible training, comparisons, testing unseen images, failure investigation, and hypothesis formation.

## R. Development workflow

Before a change:

1. Pull the latest `main`.
2. Create a feature branch.
3. Implement a focused change.
4. Run the relevant checks:

   ```powershell
   # From the Marine AI Lab root
   Push-Location .\backend
   .\venv\Scripts\python.exe -m pytest -q
   Pop-Location
   Push-Location .\frontend
   npm run build
   npx tsc -b
   Pop-Location
   .\backend\venv\Scripts\python.exe -m compileall -q .\backend\app
   .\backend\venv\Scripts\python.exe .\scripts\check_frontend_file_lengths.py
   ```

5. Run API/integration checks appropriate to the change, and use the real `/dev/status` readiness page when services are running.
6. Review `git diff --check`, stage explicit intended paths, and open a PR into `main`.

Do not push experimental work directly to `main`. Do not commit virtual environments, package directories, raw data, temporary files, generated weights, or real student reflections.

## S. Current documentation index

- [MARINE_AI_LAB_V1_REPORT.md](../MARINE_AI_LAB_V1_REPORT.md)
- [MARINE_AI_LAB_V1_1_REPORT.md](../MARINE_AI_LAB_V1_1_REPORT.md)
- [API_INTEGRATION_AUDIT.md](API_INTEGRATION_AUDIT.md)
- [PYTHON_ENVIRONMENT_MIGRATION.md](PYTHON_ENVIRONMENT_MIGRATION.md)
- [TRASH_ICRA19_SMOKE_TEST.md](TRASH_ICRA19_SMOKE_TEST.md)
- [DATASET_GITHUB_STORAGE_AUDIT.md](DATASET_GITHUB_STORAGE_AUDIT.md)
- [REFERENCE_RESEARCH_REPORT.md](../reference/research/REFERENCE_RESEARCH_REPORT.md)
- [ARCHITECTURE_PATTERNS.md](../reference/research/ARCHITECTURE_PATTERNS.md)
- [LICENSE_NOTES.md](../reference/research/LICENSE_NOTES.md)

## T. Recommended next developer tasks

Prioritize work in this order:

1. Implement group/sequence-aware dataset splitting.
2. Validate that no sequence leaks across splits.
3. Build the production approximately 300-image course dataset.
4. Redesign the Error Detective inspection threshold.
5. Create controlled Experiment A/B.
6. Benchmark an Intel Mac.
7. Migrate the classroom environment to Python 3.12.
8. Prepare real teacher Prepared Classroom Runs.
9. Only then continue Lesson 6-8 classroom-content refinement.

Do not begin items 3-9 as part of this frozen V1.1 handoff.
