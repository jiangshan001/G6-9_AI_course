# Reference Patterns Adapted for V1

| Marine AI Lab feature | Reference | Pattern to adapt | V1 simplification |
| --- | --- | --- | --- |
| Dataset Lab | FiftyOne | Browse samples and inspect label statistics | Local course-subset summary, class bars, and a small gallery only |
| Ground truth vs prediction | FiftyOne | Match detections and surface bad samples | IoU 0.50 matching and outcome badges on a bounded set of labelled images |
| Error Detective | FiftyOne | Move from aggregate evaluation to individual evidence | Show box area, confidence, class frequency, object position, and student hypotheses |
| Experiment Compare | Aim | A run has metadata, parameters, metrics, and artefacts | Two run cards and an aligned difference table backed by JSON/CSV files |
| Fair Comparison | Aim | Compare configuration metadata with results | Highlight changed fields; do not infer causation when several values changed |
| Training Charts | TensorBoard | Scalar values over epochs, grouped by run | Loss and validation-quality lines only, sourced from real result CSV rows |
| Training Lab | Ultralytics | Pretrained load, train, validate, and save run outputs | One current small detector, CPU-safe choices, child process, local artefacts |
| Test Lab | Ultralytics | Predict an uploaded image at a chosen confidence | Upload one image, make a real model call, then render/filter detections |
| Annotation hand-off | Label Studio | Keep annotation/import/export explicit | External tool only; validate an imported YOLO/VOC-derived course subset |

## Non-goals inherited from the research

- No reference product UI is reproduced.
- No reference product source code is copied.
- No database, external tracking server, message queue, or cloud runtime is introduced.
- No annotation editor, model registry, user system, or large-scale data-management system is introduced.
