# Model Storage

`pretrained/` holds local copies of the official Ultralytics pretrained weights used by Marine AI Lab. The Training Lab supports the real `yolo26n.pt` Nano and `yolo26s.pt` Small variants. Nano is faster and lighter; Small is larger, potentially stronger, and slower.

If a selected weight is not already cached, the backend asks the installed official Ultralytics package to load that exact filename. Ultralytics may download the official asset, then Marine AI Lab copies the verified file into this directory for later runs. If the machine is offline and the weight is not cached, the real experiment fails with an explicit error. Do not use third-party mirrors.

`trained/` is reserved for deliberately promoted local models. Individual experiment weights belong in `experiments/exp_###/weights/` and are ignored by Git because they can be large.

No model weight is supplied or represented as trained by this repository.
