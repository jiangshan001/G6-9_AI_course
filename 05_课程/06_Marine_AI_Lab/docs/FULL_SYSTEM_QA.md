# Marine AI Lab — Full System QA

Date: 2026-08-13
Environment: local Windows checkout, React + Vite + TypeScript frontend, Python + FastAPI backend
Runtime: `http://localhost:5173/`
Backend: `http://localhost:8000/`

## QA result

All requested core flows completed with real local data. No fake metrics, fake experiments, or synthetic training images were used.

| Area | Result | Evidence |
|---|---|---|
| Dashboard | PASS | Loaded live dataset, experiment count, readiness signals, and latest EXP_012 after restart. |
| Dataset Lab | PASS | Real dataset summary loaded; selector exposes 10%, 20%, 30%, 40%, 50%, 60%, 70%, 80%, 90%, 100%. |
| Base dataset arithmetic | PASS | 10% showed Base 100, Student +3, Effective 103; 100% showed Base 1000, Student +3, Effective 1003. |
| Data Playground | PASS | Uploaded a real Trash-ICRA19 image, changed brightness/contrast/blur/flip, and rendered a real before/after preview. |
| Student Contribution upload | PASS | Uploaded real `bio0000_frame0000016.jpg` from `data/raw/trash_ICRA19`. |
| Bounding-box create/move/resize/delete | PASS | Created a box, moved it, resized it from 109 × 120 px to 130 × 107 px, deleted temporary boxes, and retained the valid final box. |
| Class selection | PASS | Final annotation was assigned to `bio`; class summary updated. |
| Review Before Add | PASS | Review reported 1 image and 1 bounding box with no blocking issues. |
| Dataset Version creation | PASS | Created Course Dataset v5 as a child of Course Dataset v4. |
| Student data persistence | PASS | Active version after creation: Base 1000, Student +3, Effective 1003, Train 1003, Val 100, Test 100. |
| Training Lab basic/advanced settings | PASS | Basic/Advanced switch, image size, batch size, optimizer, learning rate, patience, and random seed were exercised. |
| Nano / Small model variant | PASS | Small was selected and returned to Nano; Nano was used for the real run. Both are real locally cached model options. |
| One-variable Experiment Check | PASS | Correctly reported multiple changed settings; after creating the next-experiment draft it no longer counted missing derived breakdown fields as false changes. |
| Hypothesis | PASS | Training hypothesis was saved with EXP_012; Error Detective hypothesis was also saved as one reflection. |
| Model Journey animation | PASS | Observed `Information flow running` during training and `Training completed` afterward. |
| Training curves | PASS | Loss, precision, recall, and both mAP curves appeared from the real Ultralytics result file. |
| Compare Lab | PASS | Compared EXP_012 and EXP_011; comparison now shows Base Training Images, Selected Base Images, Student Images Added, and Effective Training Images. |
| Test Lab | PASS | Ran EXP_012 `best.pt` against a real dataset image and received a real annotated prediction and detection list. |
| Error Detective | PASS | Recalculated real validation errors, filtered False Positive cases, saved a measured hypothesis, and created a next-experiment draft. |
| Page refresh | PASS | Training page restored Course Dataset v5, EXP_012, and completed curves after refresh. |
| Backend restart persistence | PASS | Stopped and relaunched with `start_marine_ai_lab.ps1 -NoBrowser`; dataset version, student count, experiment, and metrics remained available. |

## Base dataset validation

The base pool was expanded from the real `data/raw/trash_ICRA19` source using a sequence-aware selection. Validation and test were copied from the prior prepared subset and verified byte-for-byte unchanged.

| Split | Images | Sequences |
|---|---:|---:|
| Base Train | 1000 | 112 |
| Validation | 100 | 14 |
| Test | 100 | 22 |
| Total | 1200 | 148 |

Class image coverage in the base subset:

- Train: plastic 584, bio 518, rov 518
- Validation: plastic 80, bio 50, rov 51
- Test: plastic 57, bio 55, rov 56

The validator reported `sequence_leakage_check: true`; no sequence appeared in more than one split. The revision is `course-base-1000-v2`. The prior 500/100/100 base is retained at `data/dataset_versions/base/course-base-500-v1` for historical v1–v3 lineage.

## Real training run

EXP_012 completed through the browser UI and the actual FastAPI worker → Ultralytics path:

- Dataset version: Course Dataset v5
- Dataset size: 10% of the Base Training pool
- Selected Base Training images: 100
- Student Contribution: +3
- Effective Training images: 103
- Epochs: 1
- Model: `yolo26n.pt` / Nano
- Image size: 416
- Batch size: 2
- Augmentation: ON
- Optimizer: AdamW
- Learning rate: 0.01
- Patience: 10
- Random seed: 42
- Device: CPU
- Status: completed

Raw latest metrics saved in `experiments/exp_012/metrics.json`:

- Loss: 3.30551
- Precision: 0.00014
- Recall: 0.03622
- mAP@0.5: 0.00001
- mAP@0.5:0.95: 0.00000

Saved evidence includes `best.pt`, `last.pt`, `results.csv`, `metrics.csv`, `metrics.json`, training curves, confusion matrices, dataset YAML, and the 103-image training list.

## Bugs found and fixed

1. The old base subset had only 500 training images. It is now a real 1000-image, sequence-aware base pool with frozen 100-image validation and 100-image test splits.
2. Dataset controls previously exposed only 25/50/100. The selector now exposes every requested 10% increment from 10% through 100%.
3. Student images could be included in the percentage denominator. Training selection now samples only the fixed Base Training pool and appends every student image separately.
4. The UI did not show the arithmetic breakdown. Dataset Lab and Training Lab now show Base Training, Student Contribution, and Effective Training explicitly.
5. Historical v1–v3 manifests pointed at the replaced base directory. A retained 500-image base snapshot now backs their source metadata, while v4/v5 use `course-base-1000-v2`.
6. A restored committed contribution had no way to start another contribution, which blocked new uploads. The completion state now has `Start New Contribution` without deleting the old submission or version.
7. Konva Transformer resize interactions did not persist reliable coordinates in browser QA. The annotation canvas now uses deterministic draggable corner handles; the resized box was re-checked through the browser before review.
8. The Training Lab hint described the percentage as applying to the active effective Train split. It now explicitly describes the 1000-image Base Training pool and additive student images.
9. Derived Base/Student/Effective fields could appear as false changes after `Create Next Experiment` because the new draft had not yet materialized those fields. The fairness check now ignores undefined derived draft values.

## Automated and artifact QA

- Backend tests: `17 passed, 1 warning` from `backend` using `.\venv\Scripts\python.exe -m pytest -q`.
- Python compilation: changed backend and dataset scripts compiled successfully.
- TypeScript and frontend production build: passed with the existing Vite large-chunk advisory only.
- Frontend source length: passed; 60 source files, maximum 350 lines.
- Base dataset validator: passed with 1000/100/100 and no sequence leakage.
- Frozen holdout check: validation/test file names, records, and SHA-256 content matched the prior frozen subset.
- Excel formula import check: formulas were present in E5, G5, U5, and V5; an in-memory spot check produced Base 100, Effective 110, and Score 60 for a 10%/+10 example, left the first Score Change blank, and produced -9.00 for the following 20% example; formula error scan matched 0 entries.
- Git safety: no commit and no push were performed.

## Student workbook

Created:

`docs/Marine_AI_Model_Optimisation_Log.xlsx`

The workbook contains a styled `Experiment Log` sheet with formulas, dropdown validation, frozen headers, score-change formatting, best-score highlighting, and a bilingual `Parameter Guide` sheet. It includes the required note:

> This is a classroom composite score for tracking experiments. It is not an official machine-learning metric.
