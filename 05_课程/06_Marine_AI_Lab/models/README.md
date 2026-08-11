# Model Storage

`pretrained/` holds teacher-managed copies of approved pretrained weights. Marine AI Lab deliberately requires the default V1 weight at `pretrained/yolo26n.pt` before it starts a training job; a student request never triggers a download.

Obtain the weight only through the installed official Ultralytics package, for example by loading `YOLO("yolo26n.pt")` in a temporary local directory, then verify the file and copy it to `pretrained/yolo26n.pt`. The 2026-08-11 smoke test recorded this exact process in [docs/TRASH_ICRA19_SMOKE_TEST.md](../docs/TRASH_ICRA19_SMOKE_TEST.md). Do not use third-party mirrors.

`trained/` is reserved for deliberately promoted local models. Individual experiment weights belong in `experiments/exp_###/weights/` and are ignored by Git because they can be large.

No model weight is supplied or represented as trained by this repository.
