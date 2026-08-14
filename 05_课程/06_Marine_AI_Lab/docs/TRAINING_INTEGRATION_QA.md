# Marine AI Lab Training Integration QA

测试日期：2026-08-12（Europe/London）
项目：Marine AI Lab 当前工作区版本
设备：Windows 11，Intel Core i5-14400，CPU training
QA 环境：Python 3.11.0（本机没有 3.12；项目声明的课堂基线仍是 Python 3.12）、Ultralytics 8.4.117、Torch 2.13.0+cpu、Node 24.16.0、npm 11.13.0。

## 1. 测试数据与模型

- 数据来源：University of Minnesota DRUM 官方 `trash_ICRA19.zip`。
- 官方文件大小：1,027,746,495 bytes。
- 下载后 MD5：`7c070de2d654497941776f32a1c2c687`，与官方 DSpace 元数据一致。
- 课程子集由 `scripts/prepare_trash_icra19.py` 使用 `--max-images 100 --seed 42` 生成，并由 `scripts/validate_course_subset.py` 验证通过。
- 子集：100 张真实图片，train/val/test = 70/15/15；类别为 `plastic`、`bio`、`rov`；标注对象数为 78/34/30。
- 基础模型：通过已安装的官方 Ultralytics 包获取 `yolo26n.pt`，保存到 `models/pretrained/yolo26n.pt`。
- 三次训练均使用：Epochs 2、Augmentation OFF、Image Size 320、Batch Size 2、CPU。唯一计划变量为 Dataset Size。

## 2. 真实训练实验

表中 Loss 是项目用于图表的 `training_loss`：当前实现对 Ultralytics `train/box_loss`、`train/cls_loss`、`train/l1_loss` 取算术平均。Precision、Recall 和 mAP50 是最后一个真实 epoch 的验证指标。

| Experiment ID | Dataset Size | Actual Training Images | Epochs | Duration | Loss | Precision | Recall | mAP50 | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `exp_001` | 25% | 18 | 2 | 15.2 s | 3.208860 | 0.002580 | 0.606060 | 0.028830 | completed |
| `exp_002` | 50% | 35 | 2 | 14.0 s | 3.248200 | 0.002330 | 0.550510 | 0.013170 | completed |
| `exp_003` | 100% | 70 | 2 | 19.0 s | 3.200935 | 0.002920 | 0.661620 | 0.050660 | completed |

这些是 2-epoch 集成测试结果，不是模型质量基准。较低指标符合“验证链路而非优化模型”的测试目标。

## 3. 训练与可视化核对

- Frontend → FastAPI → Ultralytics：通过。三轮均从 Training Lab 页面启动；后端为每轮创建独立 worker 和 `experiments/exp_###`。
- 多轮训练：通过。依次产生 `exp_001`、`exp_002`、`exp_003`，旧目录、权重、CSV 和 JSON 均未被覆盖。
- 真实进度：通过。页面轮询 `/api/training/{id}`；`exp_003` 在中途只返回 Epoch 1，随后才返回 Epoch 2 和 completed。
- 指标：通过。页面显示 Epoch、elapsed time、Precision、Recall、mAP@0.5；Loss 和 mAP 图表读取同一 `recent_metrics` 数据。
- 一致性：通过。逐项比对 `training/results.csv`、归一化后的 `metrics.csv`、`metrics.json`、训练状态 API 和 UI。UI 按设计显示三位小数，源文件保留更多小数。
- 持久化：通过。完全停止并重新启动前后端后，三个 completed experiments、metrics、duration 和三个 `weights/best.pt` 仍存在，`/api/system` 报告 completed_experiments = 3。

## 4. 页面与功能 QA

### Dashboard / Dataset Lab / Data Playground

- Dashboard 正确显示 dataset/base model ready、experiment 数和下一步动作。
- Dataset Lab 显示真实 100 张图片、70/15/15 split、三类分布和本地 sample gallery。
- Data Playground 使用真实图片完成 brightness/contrast/flip preview；页面同时显示 original 和 augmented 两张实际图片。

### Compare Lab

- 通过。默认比较 `exp_003` 与 `exp_002`。
- 页面正确指出唯一改变的参数为 Dataset Size，并显示 100% 对 50%。
- Epochs、Augmentation、Image Size、Batch Size、Model 均显示相同。
- Precision、Recall、mAP@0.5、Training Duration 与保存结果一致。
- 视觉证据：`docs/qa_compare_lab.png`。

### Test Lab

- 通过。页面列出三个具有 `best.pt` 的实验。
- 使用 `exp_003` 检测真实 test 图片 `test_0001_obj0760_frame0000008.jpg`，后端返回真实 annotated JPEG data URL。
- Confidence Threshold 0.25 和 0.10 均可触发推理。该 2-epoch smoke model 在这张图片上没有超过阈值的 detection；UI 正确显示 annotated image 和 “No detections at this threshold”，没有伪造框。

### Error Detective

- 通过。`exp_003` 对 15 张真实 validation images 运行低阈值预测并与 YOLO ground truth 按 IoU 0.50 匹配。
- 实际汇总：False Negative 9、False Positive 4489、Wrong Class 8，共 4506 个错误 outcome。
- 页面可按三种错误类型过滤，并显示 ground truth、prediction、confidence、box evidence 和 training class frequency。
- 已为 `val_0001_obj1502_frame0000336.jpg` 保存 Student Hypothesis：`Object is small`，并明确记录这不是模型证明的原因。
- hypothesis 持久化到 `experiments/exp_003/reflections.json`；页面显示 `Saved (1 reflections)`。
- “Train more epochs” → “Create Next Experiment” 正确打开 `/train?suggestion=more-epochs`，Training Lab 预填 10 epochs。
- 视觉证据：`docs/qa_error_detective.png`。

## 5. 发现并修复的问题

1. 当前前端引用多个缺失模块，导致 TypeScript/Vite build 失败，页面无法启动。补齐现有页面所要求的最小 i18n、navigation/workflow、telemetry、experiment summary、layout toggle 和 ambient visual 模块，未重做页面或 API。
2. Training Lab 的 Epochs 下拉缺少任务要求和 API 已支持的值 `2`。加入 `2` 选项。
3. 当前官方 ZIP 没有根目录 `config.yaml`，原准备脚本会把 XML 辅助框 `timestamp`、`unknown` 错当模型类别。脚本现在优先回退到官方 `cfgs_and_weights/yolo/cfg/yolo.names`，正确得到 `plastic / bio / rov`。
## 6. 最终验证

- Backend tests：10 passed（仅有 FastAPI/Starlette 关于 TestClient/httpx 的第三方 deprecation warning）。
- Frontend production build：通过；Vite 仅提示主 bundle 大于 500 kB，无 build error。
- Frontend file-length check：49 个 source files 全部不超过 350 行。
- Dataset validator：valid = true，manifest/files/YAML/labels 全部一致。
- Launcher：Windows start/stop/restart 通过；restart 后实验与模型可用。
- 浏览器 console：关键页面未出现 error/warning。

## 结论

**TRAINING + VISUALIZATION PIPELINE: PASS**

当前真实数据、训练、指标图表、实验持久化、比较、推理、错误分析和 hypothesis/next experiment 链路均可工作。这里的 PASS 表示集成稳定性通过，不表示 2-epoch 模型具备生产级检测精度。
