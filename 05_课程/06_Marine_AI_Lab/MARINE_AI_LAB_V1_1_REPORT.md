# Marine AI Lab V1.1 Report

## V1.1.1 relocation and real smoke-test follow-up

The official project root moved to `C:\Users\young\Desktop\zq\UCharm\AI课程\AI_拯救海龟计划\05_课程\06_Marine_AI_Lab`. Active source, setup scripts, launchers, and current documentation now use relative paths or paths derived from the project root; historical reports were left intact.

On 2026-08-11, the first real Trash-ICRA19 smoke test completed with a deterministic 100-image subset and one real local `exp_001` training run. Dataset, augmentation, training, experiment, prediction, Error Detective, reflection persistence, Vite proxy, and CORS paths all used real local files and responses. See [docs/TRASH_ICRA19_SMOKE_TEST.md](docs/TRASH_ICRA19_SMOKE_TEST.md) for exact counts, metrics, artifacts, and the browser-tooling limitation. This addendum supersedes the time-sensitive missing-dataset/model prerequisite statements in the initial V1.1 audit record below.

## 1. API integration audit summary

The code-level audit is recorded in [docs/API_INTEGRATION_AUDIT.md](docs/API_INTEGRATION_AUDIT.md). Every requested endpoint has a FastAPI route and a corresponding frontend client method. The previously unused `GET /api/experiments/{experiment_id}` client method is now connected through Experiment Compare.

## 2. Endpoints confirmed connected

- Health, system, dataset summary, dataset samples, augmentation preview, and experiment collection are connected and returned live responses.
- Training, prediction, error analysis, experiment detail, sample-image, and reflection routes are connected in code and returned their truthful prerequisite/unknown-resource states in live requests.
- The augmentation request was verified with a real in-memory PNG upload and returned distinct original and augmented image data URLs.

## 3. Endpoints blocked only by missing real prerequisites

- **Missing dataset:** sample-image delivery, training start/status, experiment detail for a real run, and error analysis.
- **Missing trained model:** prediction and saving a reflection against a real selected error.
- No responses, metrics, experiments, curves, detections, images, or dataset statistics were fabricated to unblock these paths.

## 4. UI changes

- Preserved the dark marine navy, cyan/teal, scientific visual direction.
- Added a reusable educational empty-state component to replace large blank regions with learning questions, next availability, and truthful status.
- Kept student pages free of raw Trash-ICRA19 setup commands.

## 5. Dashboard learning-cycle changes

- Replaced static navigation-style steps with `ACTIVE`, `READY`, `COMPLETE`, and waiting states derived from backend dataset, base-model, experiment, prediction, and error-analysis readiness.
- Replaced the misleading “Current Model YOLO26n” with separate **Base Model — YOLO26n Pretrained** and **Fine-tuned Model** cards.
- Made the teaching journey explicit: Pretrained Model → Fine-tune on Marine Debris Data → Our Marine Debris Detector.

## 6. Dataset empty-state changes

- Dataset Lab now says **Dataset Not Ready** and explains what students will investigate once a teacher prepares the course subset.
- It provides **Check Again** without revealing a raw setup command.
- When real data exists, it renders metric cards, class distribution, a real 25/50/100 dataset-size selector for the next training plan, split explanations, and a sample gallery.

## 7. Augmentation UX changes

- Data Playground now centers **Original Image vs Augmented Image** as the primary visual region.
- Brightness, contrast, blur, horizontal flip, Reset, and a restrained learning challenge remain available below it.
- Preview remains a real Pillow-backed upload request; no illustrative prediction data was added.

## 8. Training UX changes

- Added **What are you testing?** question choices with changed-variable and keep-fixed guidance.
- Standard controls are Dataset Size, Epochs, and Augmentation. Image Size and Batch Size moved into collapsed Advanced Settings; learning rate remains absent.
- Added comparison guidance against a selected previous completed run. It identifies a fair one-variable plan or warns about multiple changed variables without blocking training.
- Active jobs retain real polling and now emphasize epoch, progress only when an epoch has actually been written, elapsed time, loss/mAP charts, and metric cards only when actual values exist.

## 9. Compare UX changes

- Requires two real completed experiments before comparison becomes available.
- Uses Experiment A vs Experiment B selection, a highlighted **What Changed?** table, an observed **What Happened?** table, and fairness guidance.
- It reports observed recorded outcomes without claiming that a setting caused them.

## 10. Test UX changes

- Shows an educational **No Trained Model Yet** state when no local trained weight exists.
- When ready, the hierarchy is upload → large real prediction image → confidence threshold → real detection list.
- Confidence changes rerun the real prediction after an initial result and describe the false-alarm/missed-object tradeoff.

## 11. Error Detective changes

- Added the **ERROR DETECTIVE** workflow: real mistake summary, outcome filters, selected image/box overlay, ground truth vs model prediction, and outcome badges.
- Added real available evidence: object size, box area, near edge, nearby objects, prediction confidence, and training-class frequency.
- Hypotheses are clearly labelled **STUDENT HYPOTHESIS**; they are never presented as model-proven causes.
- “Create Next Experiment” carries compatible suggestions into Training Lab without inventing an experiment.

## 12. Python 3.12 migration status

- Target baseline: **Python 3.12**.
- Current inspected `backend/venv`: **Python 3.14.3**, with `torch 2.13.0` and `ultralytics 8.4.117`.
- Python 3.12 is not installed on this development machine (the launcher reports 3.14, 3.13, and 3.11), so `backend/venv` was not deleted or recreated.
- Setup scripts now require Python 3.12, inspect an existing environment, and require explicit `-Recreate` / `--recreate` before replacing only `backend/venv`.
- See [docs/PYTHON_ENVIRONMENT_MIGRATION.md](docs/PYTHON_ENVIRONMENT_MIGRATION.md).

## 13. One-click launcher status

- Added `start_marine_ai_lab.ps1`, `stop_marine_ai_lab.ps1`, `start_marine_ai_lab.sh`, and `stop_marine_ai_lab.sh`.
- Windows lifecycle was run successfully: start on clean ports, health wait, Vite wait, fresh logs, then stop only launcher-recorded process trees.
- Launchers show log locations, refuse occupied ports rather than falsely attaching to another process, and warn when the existing environment is not Python 3.12.

## 14. Integrated frontend/backend test result

**PASS (transport):** FastAPI on `127.0.0.1:8000` and Vite on `localhost:5173` were run together by the launcher. Vite-proxy requests for system, dataset summary, experiments, and development status all returned 200 from FastAPI.

**PASS (CORS):** direct requests from `Origin: http://localhost:5173` received the expected allow-origin header, and the `POST /api/predict` preflight returned 200.

The in-app browser-control connector could not initialize because it failed to write its own kernel assets (`os error 3`); that prevents DOM-console inspection in this environment, not the live Vite-to-FastAPI transport test. `/dev/status` is available for a teacher’s normal-browser verification.

## 15. Frontend file-length result

`backend/venv/Scripts/python scripts/check_frontend_file_lengths.py` passed: **33 frontend source files**, all at or below **350 lines**. The largest is `frontend/src/types/api.ts` at 147 lines.

## 16. Remaining blockers

- Trash-ICRA19 course subset is not configured.
- The approved project-local `models/pretrained/yolo26n.pt` weight is not present.
- No real completed experiment, trained weight, prediction, or error report exists yet.
- Python 3.12 must be installed through an approved channel before the stable classroom environment can be recreated.

## 17. Next step for Trash-ICRA19 integration

1. Install Python 3.12 through the approved channel and recreate `backend/venv` using the migration guide.
2. Manually obtain the official Trash-ICRA19 archive under its terms, then use the documented teacher preparation workflow to create `data/course_subset`.
3. Place the approved YOLO26n pretrained weight at `models/pretrained/yolo26n.pt`.
4. Start one real local run, then use Test Lab and Error Detective to seed the second, fair comparison experiment.

## Verification record

- Backend tests: `9 passed` (one upstream Starlette TestClient deprecation warning)
- TypeScript checks and frontend build: passed
- Python compile/import check: passed
- OpenAPI route verification: all 13 requested routes present
- Live API smoke: all 13 requested endpoints reached their expected connected or truthful prerequisite status
- Vite proxy and CORS preflight: passed
- Launcher shell/PowerShell syntax checks: passed
- `git diff --check`: passed except Git’s pre-existing line-ending advisory for the root `.gitignore`
