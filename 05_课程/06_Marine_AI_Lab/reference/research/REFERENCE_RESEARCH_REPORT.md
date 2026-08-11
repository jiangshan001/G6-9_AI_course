# Marine AI Lab: Reference Research Report

Research completed: 2026-08-11. This report documents the architectural ideas used in Marine AI Lab V1; it is not a dependency plan for the complete reference products.

## FiftyOne

**Problem solved.** FiftyOne is a visual, data-centric AI toolkit for curating datasets, inspecting samples, evaluating predictions, and identifying poor-performing slices of data.

**Relevant to Marine AI Lab.** Its most useful lesson is that a score alone is not an explanation. Detection evaluation becomes actionable when a learner can move from aggregate metrics to individual images, compare ground truth with predictions, and inspect false positives, false negatives, and class confusion.

**UI patterns to adapt.** Marine AI Lab adapts a small sample gallery, a ground-truth/prediction comparison, outcome badges, and evidence-first inspection. It intentionally omits advanced query builders, embeddings, similarity search, plugins, workspaces, and rich dataset operations.

**Backend patterns to adapt.** Keep labels and predictions separate; calculate matches with a documented IoU threshold; store inspectable evaluation artefacts beside the experiment that produced them. The V1 error service writes a transparent `errors.json` cache only after it evaluates a real model against labels.

**Too complex for class.** MongoDB-backed dataset management, view expressions, delegation, plugin systems, large-scale media storage, and collaborative curation are out of scope.

**Dependencies not brought in.** FiftyOne, MongoDB, its GraphQL server, and its browser application are not dependencies.

**Grade 6–10 simplification.** Show a small number of labelled examples and ask “What happened?” before asking “Why might it have happened?” The software reports evidence; students record hypotheses rather than receiving invented causal explanations.

## Aim

**Problem solved.** Aim is a self-hosted experiment tracker that records run metadata and metrics, then supports querying and comparison across many training runs.

**Relevant to Marine AI Lab.** Its run-centered mental model maps directly to teaching fair experiments: each training attempt has parameters, a status, metrics, output artefacts, and a history.

**UI patterns to adapt.** Marine AI Lab uses two selected experiment cards, an aligned parameter/results table, and a difference indicator. Only values that exist in real local experiment files are shown.

**Backend patterns to adapt.** Persist a durable run directory and make run metadata explicit rather than hiding it in a database. The V1 representation is a readable local folder containing `experiment.json`, `parameters.json`, `metrics.json`, `metrics.csv`, and generated artefacts.

**Too complex for class.** Search languages, thousands-of-runs performance, a tracking server, remote repositories, dashboards, authentication, and integrations are unnecessary.

**Dependencies not brought in.** Aim, its tracker/server/storage layer, and any database are not dependencies.

**Grade 6–10 simplification.** Students compare two experiments at a time. When more than one setting differs, the interface explicitly says that it cannot identify a single cause.

## TensorBoard

**Problem solved.** TensorBoard turns training logs into interactive time-series visualizations. Its Scalar Dashboard is especially relevant: it groups measurements by run and shows values over training steps or epochs.

**Relevant to Marine AI Lab.** Learners need a short, legible view of actual training loss and validation quality over epochs.

**UI patterns to adapt.** Marine AI Lab uses two compact line charts with a clear epoch axis, hover values, and a limited metric set: loss, mAP@0.5, precision, and recall where the training result provides them.

**Backend patterns to adapt.** Read append-only metric files produced by the training process, expose the latest valid row through the API, and let the client poll. This makes training state observable without Redis, Celery, or a separate visualization server.

**Too complex for class.** Event files, tensor histograms, graph exploration, embeddings, profiles, plugin dashboards, and generic scalar query tools are not needed.

**Dependencies not brought in.** TensorBoard and TensorFlow are not dependencies. The V1 reads Ultralytics result CSV files directly.

**Grade 6–10 simplification.** The chart answers “is the model learning over time?” without presenting every internal loss component.

## Ultralytics

**Problem solved.** Ultralytics supplies a current object-detection API for loading pretrained models, fine-tuning, validation, prediction, and writing result artefacts.

**Relevant to Marine AI Lab.** It is the local detection engine behind real training, validation, inference, and confidence-threshold experiments.

**Current selection.** The checked reference commit `12d61b8` reports `ultralytics` version **8.4.117** and current detection documentation identifies **`yolo26n.pt`** as the smallest YOLO26 pretrained detection model. Marine AI Lab V1 pins `ultralytics==8.4.117` and uses `yolo26n.pt` as its configured starting model. It is fine-tuned; V1 never trains a detector from scratch.

**UI patterns to adapt.** A deliberately small set of controls, a visible pretrained-to-fine-tuned journey, an upload-and-predict flow, and a confidence threshold control all derive from the documented train/predict modes.

**Backend patterns to adapt.** Start local training in a child Python process, write artifacts inside the experiment directory, parse `results.csv`, and use a detected device. The safe classroom default is CPU; Apple MPS and CUDA are detected automatically rather than manually selected.

**Too complex for class.** Ultralytics HUB, cloud training, deployment/export formats, model families, tracking, segmentation, pose, and exhaustive augmentation settings are excluded.

**Dependencies not brought in.** No Ultralytics source files are copied. The application calls its installed Python package only when a real dataset/model action is requested.

**Grade 6–10 simplification.** Learners choose a small pretrained detector and a few experiment variables, then investigate outcomes. The UI does not offer a model marketplace or dozens of parameters.

## Label Studio

**Problem solved.** Label Studio is a broad, configurable data annotation product that imports data, supports image bounding-box workflows, and exports labelled data to common model formats including YOLO-compatible exports.

**Relevant to Marine AI Lab.** It validates the course workflow of using a dedicated external annotation tool, then importing a documented export into the training pipeline.

**UI patterns to adapt.** The V1 documentation uses an explicit hand-off: prepare/annotate externally, export in a supported format, validate the local course subset. There is no embedded editor.

**Backend patterns to adapt.** Keep conversion/import separate from training and validate an export before use.

**Too complex for class.** Annotation canvas, user accounts, projects, collaboration, reviews, cloud storage connectors, and ML backends are all excluded.

**Dependencies not brought in.** Label Studio, Django, PostgreSQL, Redis/RQ, and its frontend are not dependencies.

**Grade 6–10 simplification.** The lab focuses on the model-learning cycle and makes annotation an external, teacher-supported preparation step.

## Research conclusion

The V1 architecture is intentionally small: a React dashboard, a REST API, transparent files, one local background process per live training job, and a small number of educational views. It borrows no branding, layouts, or implementation code from the reference products.
