# Trash-ICRA19 Real Smoke Test

Date: 2026-08-11
Result: **END-TO-END PIPELINE: PASS**

This is the first deliberately small real-data and real-model integration run. It is not a model-quality benchmark.

Post-move verification update: the live services, generated subset, existing one-epoch experiment, prediction endpoint, Error Detective report, and React screens were independently rechecked from this root. No second experiment was created.

## A. Project root after the move

The official project root is:

```text
<project-root>/05_课程/06_Marine_AI_Lab
```

Active Python, TypeScript, launcher, test, and setup files contain no reference to the former project-root path. Application code resolves project directories from `pathlib.Path`/the script directory and the frontend only calls local HTTP routes. The parent repository's Marine AI Lab ignore block was also retargeted to this moved location.

## B. Raw dataset location and protection

The downloaded source was read only from:

```text
<project-root>/05_课程/06_Marine_AI_Lab/trash_ICRA19
```

`trash_ICRA19/` is ignored by both the local project `.gitignore` and the retargeted parent rule. The preparation process copied selected files into `data/course_subset/`; it did not move, rename, edit, delete, or overwrite any source dataset file.

## C. Actual raw archive structure

```text
trash_ICRA19/
  config.yaml
  dataset/
    train/   5,720 JPG + 5,720 PASCAL VOC XML + 5,720 YOLO TXT
    val/       820 JPG +   820 PASCAL VOC XML +   820 YOLO TXT
    test/    1,144 JPG + 1,145 PASCAL VOC XML + 1,144 YOLO TXT
  videos_for_testing/
    3 MP4 files
```

- Image format: JPG.
- Annotation formats: co-located PASCAL VOC XML and YOLO TXT files.
- Class-definition file: `config.yaml`.
- The raw archive already has train/validation/test folders, but the classroom subset deliberately makes a new deterministic split from unique source images.

## D. Actual classes and raw-data findings

`config.yaml` and the shipped YOLO TXT labels define the intended training taxonomy, in order:

1. `plastic`
2. `bio`
3. `rov`

The raw XML contains these names plus auxiliary or unconfigured object names: `cloth`, `fishing`, `metal`, `paper`, `papper`, `platstic`, `rubber`, `timestamp`, `unknown`, and `wood`. The source files were not renamed. Preparation now reads the archive's own `config.yaml` and converts only its declared three-class taxonomy, matching the supplied YOLO labels rather than promoting XML auxiliary annotations into model classes.

Raw XML object-name occurrences were: `plastic` 6,370; `bio` 2,418; `rov` 2,275; `timestamp` 12,502; `unknown` 172; `metal` 83; `wood` 64; `rubber` 16; `fishing` 13; `paper` 12; `cloth` 6; `papper` 2; and `platstic` 1.

Raw-file audit:

- 7,684 images; 7,685 XML files; 7,684 TXT label files; 3 MP4 files.
- 7,684 valid *unique* image/XML pairs; no orphan images and no orphan XML paths.
- One duplicate XML pair exists for `dataset/test/bio0001_frame0000051.jpg`: `bio0001_frame0000051.xml` and `bio0001_frame0000051(1).xml`. The preparation script deterministically prefers the XML whose stem exactly matches the image.
- No malformed XML files were found.
- One XML object has a zero-height box (`dataset/train/obj1616_frame0000005.xml`); its matching shipped YOLO line is likewise invalid. The raw data remains unchanged and the converter skips non-positive boxes.

## E. Preparation-script validation

The actual command was:

```powershell
.\backend\venv\Scripts\python.exe .\scripts\prepare_trash_icra19.py --source .\trash_ICRA19 --output .\data\course_subset --max-images 100 --seed 42
```

`prepare_trash_icra19.py` now:

- discovers unique co-located image/XML pairs without changing the source;
- uses deterministic selection and splitting with seed 42;
- resolves duplicate annotations deterministically;
- reads the downloaded `config.yaml` class order;
- converts valid PASCAL VOC boxes into normalized YOLO labels;
- creates mutually exclusive train/validation/test copies;
- writes portable `dataset.yaml` (`path: .`) and `dataset_manifest.json`;
- records class image counts, object counts, excluded XML auxiliary annotations, and source provenance.

The generated labels agree with the archive's shipped YOLO labels in class and coordinates for all 100 selected images. Safe six-decimal quantization moves a center by one millionth for 13 edge-aligned boxes so every serialized box remains geometrically inside its image; this is a representation safeguard, not a source-data change.

## F. Generated course subset and validation

Output:

```text
data/course_subset/
```

The read-only validator command was:

```powershell
.\backend\venv\Scripts\python.exe .\scripts\validate_course_subset.py --subset .\data\course_subset
```

It passed all checks:

| Check | Actual result |
| --- | --- |
| Selected images | 100 |
| Train / validation / test | 70 / 15 / 15 |
| Generated-path split overlap | None |
| Source-image split overlap | None |
| Missing selected images or labels | None |
| Valid class IDs | 0–2 only |
| Invalid normalized coordinates or non-positive boxes | None |
| Serialized box edges outside the image | None |
| `dataset.yaml` resolution | Resolves to `data/course_subset` |
| Manifest/file agreement | Passed |

Object counts are `plastic: 78`, `bio: 34`, `rov: 30` (142 total). Objects by generated split are train 99, validation 20, and test 23. Images containing each class are `plastic: 76`, `bio: 27`, `rov: 22`.

## G. Application startup and development status

The existing launcher started successfully from the moved root:

```powershell
.\start_marine_ai_lab.ps1
```

- Frontend: `http://localhost:5173`
- Backend: `http://127.0.0.1:8000`
- Development status: `http://localhost:5173/dev/status`

The live status sources reported: backend health `ok`, dataset ready, base model available, one completed experiment, prediction ready, and Error Detective ready. Dataset Lab receives the actual total of 100 images; the development panel is intentionally limited to readiness diagnostics.

## H. Dataset APIs and Vite integration

All requests used the running FastAPI service, including Vite-proxy requests from `http://localhost:5173`:

- `GET /api/dataset/summary`: 200; `Trash-ICRA19 Course Subset`, 100 total, 70/15/15, and the real class distribution.
- `GET /api/dataset/samples`: 200; 12 real gallery samples interleaved across Train, Validation, and Test.
- `GET /api/dataset/samples/train/train_0001_obj0747_frame0000359.jpg`: 200 `image/jpeg` (18,829 bytes).
- Vite proxy requests for system, dataset summary, experiments, and development status all returned 200 from FastAPI.
- Direct CORS request from `Origin: http://localhost:5173` returned `Access-Control-Allow-Origin: http://localhost:5173`; the prediction preflight returned 200 with the same origin.

## I. Data Playground real preview

The real test image `test_0001_obj0760_frame0000008.jpg` was posted to `POST /api/augmentation/preview`.

- Brightness 0.6, contrast 1.4, blur 2.0, and horizontal flip each returned a changed transformed image.
- Reset values (brightness 1.0, contrast 1.0, blur 0, no flip) returned pixels identical to the original preview.
- The original-preview digest remained the same across every request.

## J. Pretrained YOLO model handling

Current code is deliberately **project-local**: `BaseModelService` accepts the official `yolo26n.pt` Nano and `yolo26s.pt` Small variants, uses a local cache when present, and otherwise lets the installed official Ultralytics package prepare the selected asset. No third-party mirror is used; an offline missing-weight request fails explicitly.

The official installed Ultralytics 8.4.117 behavior was used to obtain the weight:

```python
from ultralytics import YOLO
YOLO("yolo26n.pt")
```

The package downloaded the official `yolo26n.pt` release into the temporary local retrieval directory. The verified 5,544,453-byte file was then copied, without overwriting an existing file, to `models/pretrained/yolo26n.pt`. Source and destination SHA-256 matched:

```text
9B09CC8BF347F0FC8A5F7657480587F25DB09B34BF33B0652110FB03A8AD4FEF
```

Ultralytics loaded the copied file successfully as a `detect` model. The official workflow is documented by [Ultralytics YOLO26](https://docs.ultralytics.com/models/yolo26/). No third-party mirror was used.

The post-move check loaded the existing local file through the installed official package as a `detect` model and reconfirmed the 5,544,453-byte size and SHA-256 above. No new download was needed or attempted because the verified local teacher cache was already present.

## K. Small real training experiment

The job was started through the live Vite proxy with `POST /api/training/start`:

| Field | Actual value |
| --- | --- |
| Experiment ID | `exp_001` |
| Kind / status | `live` / `completed` |
| Dataset selector | 25% |
| Actual training images | 18 of the 70-image training partition (held-out data was not used) |
| Epochs | 1 |
| Augmentation | Off |
| Image size | 320 |
| Batch size | 2 |
| Device | CPU |
| Duration | 22.7 seconds |
| Training loss | 3.259355 |
| Precision | 0.00285 |
| Recall | 0.66162 |
| mAP@0.5 | 0.02677 |

`GET /api/training/exp_001` returned the one real metric row as `Epoch 1 / 1`. Experiment artifacts include parameters, local runtime data YAML/list, log, `metrics.csv`, `metrics.json`, Ultralytics `training/results.csv`, `training/weights/best.pt`, `training/weights/last.pt`, and normalized `weights/best.pt`.

## L. Test Lab and confidence thresholds

The held-out generated test image `test_0001_obj0760_frame0000008.jpg` was uploaded through the live Vite proxy with `exp_001`.

| Confidence threshold | Actual detections |
| --- | --- |
| 0.10 | 0 |
| 0.25 | 0 |
| 0.50 | 0 |
| 0.75 | 0 |

Every response returned a real 480 × 360 annotated image. Detections did not change for this image; this is an observed result for a one-epoch smoke-test model, not a claim that any threshold is best.

## M. Error Detective

`GET /api/errors/exp_001?refresh=true` ran the existing IoU-based backend over the 15-image validation split at IoU 0.50. It produced a real cached report:

- False negatives: 10
- False positives: 4,490
- Wrong classes: 9

The large false-positive count is real: Error Detective intentionally evaluates low-confidence raw predictions at `conf=0.001` with a maximum of 300 predictions per image, so a one-epoch model can expose many low-confidence mistakes. This smoke test did not suppress or alter them.

One opened real error was `val_0001_obj1502_frame0000336.jpg`. It has a plastic ground-truth box occupying 2.58% of the image, no near-edge condition, no nearby ground-truth object, and a training-class frequency of 55. The report delivered the real image as JPEG and recorded one false negative plus 300 false positives. These are measurements, not model-proven causes.

## N. Student-hypothesis persistence

For that actual error, the student hypothesis `Object is small` was saved through `POST /api/errors/exp_001/reflection` with an explicit note that it is not a model-proven cause.

The API returned `saved: true`, `reflection_count: 1`. Re-reading `experiments/exp_001/reflections.json` confirmed the same sample ID, hypothesis, note, and timestamp persisted in a separate local file.

## O. Bugs fixed during this smoke test

- Preparation previously treated every XML object name as a model class; it now uses the raw archive's declared class definition.
- Duplicate XML selection is deterministic and stem-preferential.
- Added a non-mutating subset validator and manifest cross-checks.
- Corrected training metrics so Ultralytics' actual epoch number is preserved; the UI no longer reports `Epoch 2 / 1`.
- Added the one-epoch option needed for a minimal smoke run to Training Lab.
- Dataset gallery samples now interleave real Train, Validation, and Test images instead of filling from Train only.
- Expanded `.gitignore` protection for the raw dataset, generated subset, training artifacts/caches, local venv, frontend modules, model weights, uploads, and reference repositories.
- Quantized emitted YOLO labels with integer millionths and strengthened the validator so decimal rounding cannot put a serialized right or bottom edge microscopically beyond the image boundary.

An initial local variable-shadowing error in the updated preparation script created one partial generated image. Its output folder was verified to contain only that new partial file and was removed before the successful retry; the raw archive was never changed.

## P. Remaining blockers and limitations

There is no core data-to-training-to-prediction-to-error-analysis blocker for this 100-image / one-epoch smoke pipeline.

- This model is intentionally not a quality result; do not use its metrics or predictions as a classroom performance claim.
- A second real completed experiment is still required before Experiment Compare can render A vs B.
- The environment remains Python 3.14.3 for this test. Python 3.12 migration is deliberately deferred until after the proven pipeline.
- The in-app browser verified the Dataset Lab statistics/gallery, Data Playground's two real-image preview panels, Test Lab's real uploaded-image result, dashboard readiness, and Error Detective's real report. The four exact confidence values were also exercised directly through the same live FastAPI prediction endpoint.

## Q. Git and generated-data policy

`git check-ignore` confirmed all of the following are ignored: `trash_ICRA19/`, `data/course_subset/`, `backend/venv/`, `frontend/node_modules/`, `reference/repos/`, model weights, uploads, and generated training output. No raw dataset, model file, generated subset, or experiment artifact was staged.

## R. Post-move verification results

- The strengthened converter rebuilt the deterministic seed-42 subset at `data/course_subset/`; it remains 100 images with a 70/15/15 non-overlapping split, `plastic: 78`, `bio: 34`, and `rov: 30` label objects.
- The rebuilt images matched their selected source-image SHA-256 values, all generated labels matched the XML conversion, and all serialized box edges passed the strict in-image check.
- The existing and only real experiment remains `exp_001`: 18 training images, 1 epoch, augmentation off, 320 px, batch 2, CPU, with the real `best.pt`, metrics files, Ultralytics artifacts, and API metric row intact.
- A real held-out test image returned 200/annotated-image responses at 0.10, 0.25, 0.50, and 0.75; this one-epoch model produced zero detections at all four values.
- Re-running Error Detective on the real 15-image validation split reproduced 10 false negatives, 4,490 false positives, and 9 wrong-class outcomes. The one existing saved hypothesis for `val_0001_obj1502_frame0000336.jpg` persisted in `experiments/exp_001/reflections.json`.
- Verification used the current Python 3.14.3 environment. Backend tests passed (10 passed), and the frontend production build completed successfully. Python-version migration remains intentionally deferred.
- The prior generated subset is retained only as a recoverable ignored backup under `tmp/course_subset_pre_smoke_backup_20260811/`; the application reads only `data/course_subset/`.
