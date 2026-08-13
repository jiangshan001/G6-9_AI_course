# Marine AI Lab 完整操作指南

本指南对应当前 Marine AI Lab 实际版本。页面名、按钮名和参数名保留英文，说明以中文为主。

## 1. Marine AI Lab 是什么

Marine AI Lab 是《AI 拯救海龟计划》的本地教学实验平台。它让老师和学生在一台电脑上完成一条可见、可核查的学习链路：

```text
Dataset → Augment → Train → Compare → Test → Analyze Errors → Design a Better Experiment
```

它不是云端 MLOps 平台：没有账号、数据库或自动上传。数据集、模型、训练结果和学生反思都保存在项目本地的普通文件中。界面不会制造假指标；未准备数据或模型时，会如实显示 not ready。

## 2. Windows 首次准备

### 2.1 软件要求

- Node.js 20+ 和 npm。
- Python 3.12：这是项目推荐并校验的课堂基线。
- 足够的本地磁盘空间。官方 Trash-ICRA19 ZIP 约 1 GB，解压、环境和训练输出还会占用额外空间。

在项目根目录打开 PowerShell：

```powershell
cd "<project-root>\05_课程\06_Marine_AI_Lab"
```

安装 backend 和 frontend 依赖：

```powershell
.\scripts\setup_backend_windows.ps1
.\scripts\setup_frontend_windows.ps1
```

backend 虚拟环境固定为 `backend/venv`。如果已存在但不是 Python 3.12，脚本会停止并要求先阅读 `docs/PYTHON_ENVIRONMENT_MIGRATION.md`；确认后才能使用 `-Recreate`。

## 3. 启动、进入和关闭

### 启动

```powershell
.\start_marine_ai_lab.ps1
```

脚本会检查依赖，启动 FastAPI 和 Vite，等待健康检查，并打开浏览器。默认地址：

- Frontend：`http://localhost:5173`
- Backend health：`http://127.0.0.1:8000/api/health`
- 开发状态页：`http://localhost:5173/dev/status`

不希望自动打开浏览器时：

```powershell
.\start_marine_ai_lab.ps1 -NoBrowser
```

### 关闭

在项目根目录运行：

```powershell
.\stop_marine_ai_lab.ps1
```

它只停止由启动器记录的进程。日志仍保存在 `tmp/launcher/`，便于排查问题。

## 4. Dashboard 怎么看

打开 frontend 后首先进入 `Dashboard`。

- 顶部 `READY` 表示 dataset 和 base model 两项主要前置条件都已准备；`SETUP PENDING` 表示至少一项缺失。
- `Dataset` 显示课程数据是否可用。
- `Experiments` 显示 completed experiment 数量。
- `Prediction` 显示是否已有可用于 Test Lab 的训练权重。
- `Readiness checklist` 分别显示 Dataset、Base Model、Experiments 和 Prediction 状态。
- `Latest experiment` 显示最近一次实验的 Dataset Size、Epochs、Augmentation 和 mAP@0.5。
- `NEXT ACTION` 根据当前状态引导到 Dataset Lab、Training Lab、Compare Lab、Test Lab 或 Error Detective。
- 页面底部学习循环可直接进入每个阶段。

`VISUAL ON/OFF` 只控制装饰性沉浸视觉，不改变数据和训练。`中文 / EN` 切换界面语言；实际按钮和参数名仍易于与本指南对应。

## 5. Dataset Lab：检查数据和类别

进入 `Dataset Lab` 后重点看：

- `Total Images`：所有 split 的图片总数。
- `Train / Validation / Test`：三个固定 split 的图片数。
- `Classes`：当前 YAML 定义的类别数。
- `Class Distribution`：从真实 YOLO label 文件读取的各类别对象数量，不是图片数量。
- `Dataset Gallery`：从 train、val、test 轮流显示真实样本。

当前 QA 子集有 100 张真实图像，70/15/15 split，类别是 `plastic`、`bio`、`rov`。

`Dataset Size` 的 25% / 50% / 100% 选择会更新下一次 Training Lab 的草稿。它只改变 train split 中实际参与训练的图片数量；validation 和 test split 不随这个百分比缩小。

## 6. Data Playground：测试 augmentation

1. 进入 `Data Playground`。
2. 点击 `Upload image`，选择 JPG、PNG、BMP 或 WEBP。
3. 调整 `Brightness`、`Contrast`、`Blur`，或打开 `Horizontal Flip`。
4. 点击 `Preview Augmentation`。
5. 对照 `Original` 和 `Augmented`。
6. 点击 `Reset` 恢复默认值。

这里的 preview 是 Pillow 在 backend 上对上传图片做的真实变换。它用于理解 augmentation 是否仍符合水下场景，不会直接修改数据集文件。Training Lab 中的 `Augmentation` 是训练开关；Data Playground 的单张 preview 参数不会自动复制到训练配置。

## 7. Training Lab：运行真实实验

### 7.1 填写实验问题

在 `What are you testing?` 选择最接近目标的问题：

- `Custom question`
- `Does more data help?`
- `Does augmentation help?`
- `Do more epochs help?`

界面会提示 `Changed variable` 和 `Keep fixed`。问题本身用于教学组织；真正保存并影响训练的是下面的参数。

### 7.2 设置参数

- `Dataset Size`：25%、50% 或 100% 的 prepared train split。系统使用固定 seed 42 生成可复现列表；70 张 train images 对应实际 18、35、70 张。
- `Epochs`：模型遍历训练数据的轮数。当前 UI 提供 1、2、3、5、10、20。
- `Augmentation`：打开时允许 Ultralytics 训练增强；关闭时 backend 会把颜色、几何、flip、mosaic、mixup、copy-paste、erasing 等增强参数设为 0。
- `Advanced Settings` → `Image Size`：320、416、512 或 640。越大通常越慢、内存占用越高。
- `Advanced Settings` → `Batch Size`：1、2、4 或 8。CPU 或内存不足时先减小。
- `Model Variant` 支持真实的 `Nano` (`yolo26n.pt`) 和 `Small` (`yolo26s.pt`)。Nano 更快、更轻；Small 更大，可能更强，但更慢。设备由 backend 自动选择 CPU、MPS 或 CUDA。

### 7.3 开始训练

确认 `Readiness checklist` 中 Dataset、Base Model 和 Local training mode 可用，然后点击 `Start Real Training`。

每次点击会创建新的 `experiments/exp_###/`。系统用已有最大编号加一，不会复用旧目录。

### 7.4 看训练进度

`Training Progress` 会显示：

- 状态：`QUEUED`、`RUNNING`、`COMPLETED` 或 `FAILED`。
- `Epoch current / total`：只有 Ultralytics 写出 completed epoch row 后才增加。
- `Elapsed`：从真实 started_at 计算。
- 最新 `Precision`、`Recall`、`mAP@0.5`。
- `Loss` 和 `mAP@0.5` 曲线：来自 `results.csv`，不是前端生成的演示数据。

浏览器刷新不会删除实验。若训练仍在运行，当前页面不会自动重新绑定到旧 job，但 experiment folder 和 worker 不会因此被覆盖；可检查日志或训练 API。

### 7.5 结果保存在哪里

每轮位于：

```text
experiments/exp_###/
  experiment.json
  parameters.json
  metrics.json
  metrics.csv
  logs/training.log
  dataset/train_images.txt
  dataset/dataset.yaml
  training/results.csv
  training/weights/best.pt
  weights/best.pt
```

`experiment.json` 保存状态和 duration，`parameters.json` 保存真实参数与 training_images，`metrics.csv/json` 保存图表指标，`weights/best.pt` 供 Test Lab 和 Error Detective 使用。

### 7.6 理解训练指标

- `Loss`：当前页面把 Ultralytics 的 train box/cls/l1 loss 取平均，作为训练曲线。一般用于观察优化过程；不同设置间不要只凭 loss 判断检测效果。
- `Precision`：模型给出的 detection 中，有多少是正确的。高 Precision 意味着 False Positive 较少。
- `Recall`：真实对象中，有多少被找到。高 Recall 意味着 False Negative 较少。
- `mAP@0.5`：以 IoU 0.50 判断匹配，在不同 confidence 水平上综合各类别 Precision/Recall 的检测指标。越高通常越好，但极短训练和小数据实验只适合验证链路。
- `Epoch`：已完成并写入指标文件的训练轮次，不是当前正在计算的 batch。
- `Training Duration`：worker 从开始训练到结束并保存产物的 wall-clock 秒数，受 CPU/GPU、磁盘、Dataset Size、Image Size 等影响。

## 8. Compare Lab：比较两组实验

至少需要两个 `COMPLETED` experiments。

1. 进入 `Compare Lab`。
2. 在 `Experiment A` 和 `Experiment B` 选择两轮。
3. 查看 `What Changed`：不同参数会高亮。
4. 查看 `What Happened`：比较 Precision、Recall、mAP@0.5、Training Duration。
5. 查看 `Fair Comparison`。

如果只改变一个参数，页面会说明本次比较隔离了哪个变量；如果改变多个参数，结论就更难归因。比较 Dataset Size 时，应保持 Epochs、Augmentation、Image Size、Batch Size 和 Model 一致。

## 9. Test Lab：上传真实图片并检测

1. 进入 `Test Lab`。
2. 在 `Trained Experiment` 选择具有 `best.pt` 的 completed experiment。
3. 点击 `Upload image`，选择 JPG、PNG、BMP 或 WEBP，最大 15 MB。
4. 点击 `Run Detection`。
5. 查看 `Prediction Image` 上的真实框和标签，以及 `Detection List` 的 class/confidence。
6. 调整 `Confidence Threshold`（0.10–0.90）。第一次检测后，移动 slider 会延迟约 400 ms 自动重新推理。

低 threshold 会保留更多候选，也更容易出现 False Positive；高 threshold 更严格，也可能导致 False Negative。`No detections at this threshold` 不代表链路失败：模型确实完成了推理，但没有结果达到当前阈值。

## 10. Error Detective：理解并改进错误

Error Detective 使用 labelled validation images，把真实 ground truth 与模型 prediction 按 IoU 0.50 匹配。

1. 选择 `Experiment`。
2. 点击 `Inspect Errors`。已有缓存时会快速读取；`Recalculate` 会重新运行真实预测。
3. 查看汇总和筛选按钮。

三种错误：

- `False Positive`：模型画了 detection，但没有与任何 ground-truth object 达到 IoU 0.50。可能是背景误报，也可能是位置偏差太大。
- `False Negative`：ground-truth object 没有被任何 prediction 以 IoU 0.50 匹配，表示漏检。
- `Wrong Class`：位置匹配达到 IoU 0.50，但预测类别与 ground truth 不同。

详情区显示 ground truth、prediction、confidence、object size、是否靠近边缘、附近对象数和训练 class frequency。这些是 measured evidence。

### Student Hypothesis

在 `Student Hypothesis` 中选择可能原因，例如 `Object is small`、`Low contrast`、`Partially hidden`、`Complex background`、`Too few training examples` 等，可补充 observation，然后点击 `Save Hypothesis`。

Hypothesis 是学生基于证据提出的解释，不是模型证明的因果结论。保存内容进入当前 experiment 的 `reflections.json`，刷新和重启后仍在文件中。

### 设计下一次 experiment

在 `Design the next experiment` 选择：

- `Use more data`
- `Add examples`
- `Use augmentation`
- `Train more epochs`
- `Adjust confidence`

点击 `Create Next Experiment` 会回到 Training Lab。当前版本能自动预填的映射是：more data → Dataset Size 100%，augmentation → ON，more epochs → 10；`Add examples` 和 `Adjust confidence` 没有对应训练参数时只打开 Training Lab，不会虚构设置。

## 11. 导入或准备新数据集

### 当前没有“导入新数据集”的前端 UI

Dataset Lab 只能读取和展示 `data/course_subset`，不能上传 ZIP、改 annotation 或选择任意 YAML。准备数据必须在 PowerShell 使用脚本。

### 准备官方 Trash-ICRA19

1. 从 University of Minnesota 官方 repository 手动下载 `trash_ICRA19.zip`，确认许可条款。
2. 解压到例如项目下的 `trash_ICRA19/` 或 `data/raw/trash_ICRA19/`。
3. 从项目根目录运行：

```powershell
.\backend\venv\Scripts\python.exe .\scripts\prepare_trash_icra19.py `
  --source .\data\raw\trash_ICRA19 `
  --output .\data\course_subset `
  --max-images 100 `
  --seed 42

.\backend\venv\Scripts\python.exe .\scripts\validate_course_subset.py `
  --subset .\data\course_subset
```

`--output` 必须为空或不存在；脚本会拒绝覆盖已准备的数据。要重建时，先停止服务并由负责人把旧目录改名备份，再生成新的 `data/course_subset`。

### 当前数据格式

应用实际读取的是 Ultralytics YOLO detection dataset：

```text
data/course_subset/
  dataset.yaml
  dataset_manifest.json
  images/
    train/
    val/
    test/
  labels/
    train/
    val/
    test/
```

`dataset.yaml` 示例：

```yaml
path: .
train: images/train
val: images/val
test: images/test
names:
  0: plastic
  1: bio
  2: rov
```

每张 image 应有同 stem 的 `.txt` label。每行必须是：

```text
class_id x_center y_center width height
```

坐标和尺寸归一化到 0–1，class_id 必须存在于 `names`。`dataset_manifest.json` 记录 split、源文件、class counts 和 seed；项目 validator 要求它与实际文件一致。

`prepare_trash_icra19.py` 专门处理官方 Trash-ICRA19 的 PASCAL VOC XML，并读取官方 YOLO taxonomy；它不是任意数据集通用导入器。其他来源应先在外部 annotation/conversion 工具中合法整理成上述 YOLO 目录，再生成与文件一致的 manifest 并运行 validator。当前项目没有 annotation editor。

### 准备 base model

训练固定要求：

```text
models/pretrained/yolo26n.pt
```

只能通过已安装的官方 Ultralytics 包获得，不使用第三方镜像。可在临时目录或 `models/pretrained` 中运行：

```powershell
.\backend\venv\Scripts\python.exe -c "from ultralytics import YOLO; YOLO('yolo26n.pt')"
```

确认最终文件名和位置准确后重新启动应用。

## 12. 常见问题排查

### frontend 打不开

1. 确认运行的是 `start_marine_ai_lab.ps1`，终端显示 ready URL。
2. 手动打开 `http://127.0.0.1:5718`，不要写成 5173。
3. 检查 `frontend/node_modules`；缺失时运行 `scripts/setup_frontend_windows.ps1`。
4. 查看 `tmp/launcher/frontend.out.log` 和 `frontend.err.log`。
5. 检查 5718 是否被其他程序占用。

### backend 未连接

1. 打开 `http://127.0.0.1:8008/api/health`，应返回 `status: ok`。
2. 查看 `tmp/launcher/backend.out.log` 和 `backend.err.log`。
3. 确认 `backend/venv` 存在且依赖安装成功。
4. 使用 `/dev/status` 检查 API、dataset、base model、prediction 和 error-analysis readiness。

### Dataset Not Ready / dataset not ready

- `data/course_subset/dataset.yaml` 不存在，或数据尚未准备。
- 按第 11 节运行 prepare 和 validate scripts。
- 不要只复制 YAML；images、labels 和 manifest 必须齐全。

### Base Model Not Downloaded / model unavailable

- 检查 `models/pretrained/yolo26n.pt` 或 `models/pretrained/yolo26s.pt`。如果缓存不存在，确认机器可以访问官方 Ultralytics 资产，或先用官方包加载对应文件完成本地缓存。
- Test Lab 还要求被选 experiment 有 `experiments/exp_###/weights/best.pt`；仅有 base model 还不够。
- experiment 若 `FAILED`，先查看其 `logs/training.log`。

### training 很慢

- CPU training 本来就比 CUDA/MPS 慢。
- 先用 Dataset Size 25%、Image Size 320、Batch Size 1 或 2、少量 Epochs 做课堂 smoke test。
- 关闭其他高负载程序；确认数据位于本地磁盘。
- 不要把短时 QA 速度当作其他机器的保证。

### Test Lab 没有 detection

- 确认已出现 annotated image；这表示推理链路已运行。
- 把 `Confidence Threshold` 降到 0.10 再看。
- 换一张与当前三类相关、清晰的海洋图片。
- 2 epochs 或很小 Dataset Size 产生的模型可能确实没有可靠 detection。
- 若报 model unavailable，确认所选 experiment 有 `best.pt`。

### Compare Lab 没有可比较实验

- 需要至少两个 status 为 `COMPLETED` 的 experiment。
- `FAILED`、`RUNNING` 或只有参数但没有完整训练的目录不会进入 completed comparison。
- 完成第二轮训练后刷新页面。最好只改变一个参数。

### Error Detective 没有案例

- Dataset 必须有 labelled val 或 test images。
- Experiment 必须有 `best.pt`。
- 首次点击 `Inspect Errors` 可能需要等待真实推理；`Recalculate` 会重新生成缓存。
- 如果汇总为 0，可能表示本次检查范围内没有按当前规则判定的错误，不应人为制造案例。

## 13. 老师建议的第一组课堂实验

先做稳定性与公平比较，不追求模型质量：

```text
Experiment question: Does more data help?
Dataset Size: 25% / 50% / 100%
Epochs: 2
Augmentation: OFF
Image Size: 320
Batch Size: 2
```

完成后在 Compare Lab 讨论：实际训练图片数、duration、Precision、Recall、mAP@0.5 是否随 Dataset Size 单调变化；如果不单调，为什么两轮训练不足以支持强结论。最后在 Test Lab 和 Error Detective 用真实预测形成下一次 Student Hypothesis。
