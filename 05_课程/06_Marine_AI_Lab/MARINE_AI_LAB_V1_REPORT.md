# Marine AI Lab V1 Report

Completed: 2026-08-11

## 1. References studied

The local `reference/repos/` shelf contains shallow, metadata-first clones of FiftyOne (`67fd6b8`), Aim (`6e098e3`), TensorBoard (`1f190fd`), Ultralytics (`12d61b8`), and Label Studio (`f010f38`). The folder is ignored by Git; no third-party source is vendored.

The detailed review is in [reference/research/REFERENCE_RESEARCH_REPORT.md](reference/research/REFERENCE_RESEARCH_REPORT.md).

## 2. Key patterns adopted from FiftyOne

- Aggregate data statistics paired with a small real-image gallery.
- Separate ground truth from model prediction.
- IoU 0.50 matching and error outcomes (true positive, false positive, false negative, wrong class).
- Evidence-first error inspection rather than automatic causal claims.

## 3. Key patterns adopted from Aim

- Every run is a durable experiment directory with parameters, status, metrics, and artefacts.
- Two-run comparison exposes every changed parameter.
- Fair-comparison feedback avoids inferring a cause when more than one variable changes.

## 4. Key patterns adopted from TensorBoard

- Polling a local metric file while a process runs.
- Short scalar charts for training loss and validation mAP@0.5.
- Charts stay empty until a real result row exists.

## 5. Key patterns adopted from Ultralytics

- Local pretrained-model loading, fine-tuning, validation outputs, and image prediction.
- V1 selects `yolo26n.pt`, the current smallest documented YOLO26 detector at the reviewed source commit.
- `backend/requirements.txt` pins `ultralytics==8.4.117`; the installed local environment resolved that exact version.
- A FastAPI request starts a child Python process, which writes real Ultralytics artefacts inside the experiment folder.

## 6. Key patterns adopted from Label Studio

- Annotation is an explicit external hand-off, not an embedded editor.
- The preparation script validates a manually obtained PASCAL VOC XML export/source and converts it to YOLO labels.

## 7. Licence findings

FiftyOne, Aim, TensorBoard, and Label Studio were observed under Apache-2.0. Ultralytics was observed under AGPL-3.0. No code from any reference is copied. Using or distributing the Ultralytics-dependent feature requires an institutional licence review; a public distribution may require an enterprise licence or a compatible alternative. The official Trash-ICRA19 landing page did not expose a licence in the reviewed public metadata; read the official archive's licence/terms before redistribution.

See [reference/research/LICENSE_NOTES.md](reference/research/LICENSE_NOTES.md).

## 8. Trash-ICRA19 findings

The official source is the University of Minnesota Data Repository, DOI `10.13020/x0qn-y082`. Public source descriptions report real underwater variation and bounding boxes. Published/catalogue figures differ between an official 5,700-image description and commonly reported 5,720/820/1,144 split figures; the application does not assume either. It calculates local counts after preparation.

The deterministic course-subset script records exact source pairs, split, seed, classes, and object counts in `data/course_subset/dataset_manifest.json`.

## 9. Final frontend architecture

`frontend/src/` is a React + Vite + TypeScript application, with React Router, a single typed API layer, reusable layout/common/chart components, and separate pages. The 25 source files are all under the 350-line limit.

## 10. Final backend architecture

FastAPI route modules call distinct Dataset, Augmentation, Training, Experiment, Prediction, and Error Analysis services. Paths are computed through `pathlib` from the project root. Local files are the V1 persistence model; no database, Redis, Celery, Docker, cloud server, or user system is used.

## 11. API list

- `GET /api/health`
- `GET /api/system`
- `GET /api/dataset/summary`
- `GET /api/dataset/samples`
- `GET /api/dataset/samples/{split}/{relative_path}`
- `POST /api/augmentation/preview`
- `POST /api/training/start`
- `GET /api/training/{job_id}`
- `GET /api/experiments`
- `GET /api/experiments/{experiment_id}`
- `POST /api/predict`
- `GET /api/errors/{experiment_id}`
- `POST /api/errors/{experiment_id}/reflection`

## 12. Implemented pages

Dashboard, Dataset Lab, Data Playground, Training Lab, Experiment Compare, Test Lab, and Error Analysis are implemented. All student-facing text is English. Every data/model-dependent page has an explicit empty or setup state.

## 13. YOLO integration status

Implemented. The backend dynamically invokes the installed Ultralytics package for `yolo26n.pt` training, prediction, and error evaluation. It does not download a model or claim a trained model until an actual action requests it. No weights are included in the repository.

## 14. Training status

Implemented but not run against Trash-ICRA19 because the official dataset is not installed locally. The Training Lab sends a real request; the service creates `exp_###`, builds a deterministic training list, starts `app.workers.train_worker`, polls actual `results.csv` rows, and stores status/errors transparently.

## 15. Experiment tracking status

Implemented. Local experiments expose `experiment.json`, `parameters.json`, `metrics.json`, `metrics.csv`, logs, data-list configuration, weights, predictions, and reflections. The interface accepts teacher-created real prepared runs via `kind: "prepared"` and labels them clearly.

## 16. Error-analysis status

Implemented for a completed trained model plus labelled validation/test subset. It invokes real predictions, matches boxes at IoU 0.50, stores a cache in the experiment, overlays ground-truth/prediction boxes in the UI, and saves student hypotheses independently from model outcomes.

## 17. Intel Mac compatibility considerations

Device detection defaults to CPU on Intel Macs, uses MPS only when it is truly available, and uses CUDA only when available. No student hardware selector exists. `scripts/benchmark_classroom.py` records actual OS, architecture, CPU, RAM, Python, PyTorch, Ultralytics, device availability, and optional real inference/tiny-training measurements. No duration is presented before measurement.

## 18. Test results

| Check | Result |
| --- | --- |
| Backend virtual environment | Created at `backend/venv` using Python 3.14.3 |
| Backend requirements | Installed, including `torch 2.13.0` and `ultralytics 8.4.117` |
| Backend pytest | **8 passed**; one upstream Starlette `TestClient` deprecation warning |
| Python syntax/import compilation | `compileall` passed for `backend/app` and `scripts` |
| Frontend TypeScript + production build | Passed with `npm run build` |
| Frontend file-length check | Passed: 25 source files, all at most 350 lines |
| API smoke test | Passed: health, system, missing-dataset setup state, experiments endpoint |
| Frontend local HTTP smoke test | Passed: Vite returned HTTP 200 with the expected app root/title |
| Dataset/model live operations | Not run: official data and trained weights are intentionally absent |

The Vite build emits a non-blocking bundle-size warning because React, Recharts, and UI dependencies are currently loaded together; the build still succeeds.

## 19. Frontend file-length check result

`python scripts/check_frontend_file_lengths.py` passed. The checker is included in the repository and fails any frontend source file above 350 lines.

## 20. Known limitations

- Trash-ICRA19 must be manually downloaded from the official source and its terms checked before course use.
- There are no bundled weights, prepared classroom runs, or data images.
- Full live training and error analysis require a compatible local Ultralytics/PyTorch installation and prepared labels.
- The current environment used Python 3.14.3; classroom setup should prefer a PyTorch-supported Python version as documented at install time.
- Annotation remains external by design.

## 21. Next recommended development step

Obtain the official dataset under approved terms, run the deterministic preparation script on a teacher machine, benchmark an Intel Mac, complete one or more real teacher-generated runs, and place only those real runs in `experiments/` as clearly labelled prepared classroom examples.
