# Marine AI Lab：500-image 真实性能评估

测试日期：2026-08-12（Europe/London）
运行环境：Windows，CPU training
模型：`yolo26n.pt`
实验：`exp_007`

## 1. 数据集重新准备

数据源为只读使用的原始 Trash-ICRA19：

```text
data/raw/trash_ICRA19
```

原始目录包含 7,684 组有效 image/XML 和 175 个 `objXXXX` / `bioXXXX` sequence。准备脚本先按 sequence 分组，再把完整 sequence 分配到唯一 split，最后在各 split 内按类别覆盖和 sequence 多样性选择指定数量。连续 frame 不会跨 split。

旧的 100-image smoke subset 没有删除，已移动到：

```text
data/course_subset_smoke_100_20260812
```

新数据集位于 `data/course_subset`。原始数据在准备前后的指纹完全相同：23,058 files、230,328,950 bytes、最新修改时间 `2020-10-08T07:39:36Z`。

### 新数据集结构与类别覆盖

“Class Images”表示至少含有该类别一个 object 的图片数；同一张 mixed image 可以计入多个类别。

| Split | Images | Sequences | Objects | Plastic objects / images | Bio objects / images | ROV objects / images |
|---|---:|---:|---:|---:|---:|---:|
| Train | 500 | 78 | 974 | 342 / 330 | 312 / 265 | 320 / 265 |
| Validation | 100 | 14 | 199 | 80 / 80 | 67 / 50 | 52 / 51 |
| Test | 100 | 22 | 273 | 78 / 57 | 125 / 55 | 70 / 56 |
| **Total** | **700** | **114** | **1,446** | **500 / 467** | **504 / 370** | **442 / 372** |

Validator 结果：

```text
valid: true
manifest_matches_files: true
data_yaml_resolves: true
sequence_leakage_check: true
sequence_leakage: []
```

即 Train / Validation / Test 图片不重叠，114 个已选 sequence 中没有任何 sequence 跨 split。

## 2. 前端数据与训练可视化 QA

Dataset Lab 从真实 API 显示：

```text
Total Images: 700
Train / Validation / Test: 500 / 100 / 100
Class Distribution (objects): plastic 500 / bio 504 / rov 442
Sample Gallery: real train / val / test images
```

训练从 Training Lab 前端启动。页面在每个 Ultralytics epoch 写入 `results.csv` 后持续更新，而不是在训练结束后一次性生成曲线。实际观察到：

- Epoch 1 和 Epoch 2 分别出现第 1、2 个真实点；
- Epoch 10 刷新页面后，页面自动重新连接 `exp_007` 并恢复 Epoch 1–10；
- Epoch 16 时 Loss、Precision、Recall、mAP50 均有 Epoch 1–16；
- 完成时显示 `Epoch 20 / 20`、`100% of epochs recorded`、`Elapsed 37m 59s`，四张图均含 20 个点；
- backend 重启后全新打开 Training Lab，仍会自动加载最新的 `EXP_007 · completed` 和全部 20 个曲线点；
- mAP50-95 存在于真实 Ultralytics CSV，但当前 UI/API 没有该字段，因此本报告直接记录 CSV 值，没有在 UI 中虚构该曲线。

本轮修复了与观察真实训练直接相关的几个小 bug：页面刷新后不能重新连接 running job、刷新后表单误显示默认参数、Precision/Recall 没有逐 epoch 曲线、Windows 并发读写 `metrics.json` 偶发 500、Compare Lab 未比较 actual training images 且 mAP 差值符号相反。没有重新设计 UI。

## 3. 训练设置与最终结果

```text
Experiment ID: exp_007
Dataset Size: 100%
Actual Training Images: 500
Epochs: 20
Augmentation: OFF
Image Size: 320
Batch Size: 2
Model: yolo26n.pt
Device: CPU
Training Duration: 2278.8 s (37m 58.8s)
```

Training Loss 与 Training Lab 一致，为 CSV 中 `train/box_loss` 与 `train/cls_loss` 的平均值。

| Result | Epoch | Training Loss | Precision | Recall | mAP50 | mAP50-95 |
|---|---:|---:|---:|---:|---:|---:|
| Final epoch | 20 | 0.415890 | 0.46302 | 0.38952 | 0.39207 | 0.23860 |
| Peak mAP50 | 17 | 0.475015 | 0.48727 | 0.40766 | **0.40891** | 0.24391 |
| Peak mAP50-95 / saved `best.pt` | 15 | 0.527975 | 0.51852 | 0.38778 | 0.40705 | **0.24406** |

Ultralytics 在训练后重新验证保存的 `best.pt`，四舍五入结果为 P=0.513、R=0.388、mAP50=0.407、mAP50-95=0.244。`best.pt` 对应 Epoch 15（最高 fitness / mAP50-95），而最高 mAP50 单独出现在 Epoch 17。

### 每 epoch 真实曲线数据

| Epoch | Training Loss | Precision | Recall | mAP50 | mAP50-95 |
|---:|---:|---:|---:|---:|---:|
| 1 | 2.659995 | 0.14112 | 0.25894 | 0.12483 | 0.07354 |
| 2 | 2.184180 | 0.19813 | 0.23260 | 0.15779 | 0.08707 |
| 3 | 1.893415 | 0.21468 | 0.30071 | 0.19827 | 0.12211 |
| 4 | 1.684190 | 0.34624 | 0.28818 | 0.27113 | 0.16080 |
| 5 | 1.466515 | 0.33460 | 0.37415 | 0.30315 | 0.16998 |
| 6 | 1.253260 | 0.45506 | 0.32403 | 0.33025 | 0.19257 |
| 7 | 1.109915 | 0.42387 | 0.35089 | 0.34275 | 0.19992 |
| 8 | 0.985455 | 0.31838 | 0.34624 | 0.28341 | 0.16557 |
| 9 | 0.884350 | 0.37069 | 0.41547 | 0.35279 | 0.20076 |
| 10 | 0.812495 | 0.43987 | 0.42803 | 0.37754 | 0.21536 |
| 11 | 0.735530 | 0.39597 | 0.40889 | 0.36132 | 0.21168 |
| 12 | 0.669820 | 0.42462 | 0.38119 | 0.33719 | 0.20902 |
| 13 | 0.606225 | 0.47609 | 0.43278 | 0.40641 | 0.23280 |
| 14 | 0.559500 | 0.43581 | 0.39833 | 0.38146 | 0.22608 |
| 15 | 0.527975 | 0.51852 | 0.38778 | 0.40705 | 0.24406 |
| 16 | 0.507765 | 0.43602 | 0.40319 | 0.39355 | 0.23649 |
| 17 | 0.475015 | 0.48727 | 0.40766 | **0.40891** | 0.24391 |
| 18 | 0.444970 | 0.52966 | 0.37640 | 0.40053 | 0.23946 |
| 19 | 0.426045 | 0.52290 | 0.41167 | 0.40037 | 0.23586 |
| 20 | 0.415890 | 0.46302 | 0.38952 | 0.39207 | 0.23860 |

学习趋势：Epoch 1–7 快速改善；Epoch 8 有一次回落；Epoch 9–13 恢复并进入 mAP50 约 0.38–0.41 的平台；Epoch 13–20 的 training loss 继续从 0.606 降到 0.416，但 validation mAP50 没有继续稳定上升。没有灾难性 overfitting，不过 final mAP50 比 peak 低 0.01684，已出现收益递减和轻微过拟合风险信号。继续单纯增加 epochs 不是当前最有证据的方向。

### `best.pt` 的 validation 分类别结果

| Class | Validation images | Objects | Precision | Recall | mAP50 | mAP50-95 |
|---|---:|---:|---:|---:|---:|---:|
| plastic | 80 | 80 | 0.637 | 0.526 | 0.618 | 0.414 |
| bio | 50 | 67 | 0.503 | **0.254** | 0.263 | 0.133 |
| rov | 51 | 52 | **0.398** | 0.385 | 0.339 | 0.186 |

主要瓶颈不是 plastic，而是 bio 的低 Recall、rov 的低 Precision，以及 mixed/复杂场景中的类别混淆和漏检。

## 4. Test Lab：8 张 held-out test images

使用 `exp_007/weights/best.pt`，固定选择 8 张没有参与 train/validation 的 test images。样本覆盖 plastic-only、bio-only、rov-only 和 mixed 场景，来自 8 个不同 source sequence；失败样本保留在结果中。所有预测均通过 Test Lab 使用的 `/api/predict` 真实端点完成，页面也实际显示了 annotated image 和 Detection List。

| Held-out image | Ground truth | Conf 0.10 | Conf 0.25 | Conf 0.50 | 0.25 box / error audit |
|---|---|---|---|---|---|
| `test_0072_obj1655_frame0000145.jpg` | plastic | plastic 0.366 | plastic 0.366 | none | TP，IoU 0.736；框良好 |
| `test_0095_obj1664_frame0000284.jpg` | plastic | plastic 0.942 | plastic 0.942 | plastic 0.942 | TP，IoU 0.831；框良好 |
| `test_0028_bio0015_frame0000490.jpg` | bio | bio 0.411 | bio 0.411 | none | 预测框与 label 不重叠：1 FP + 1 FN |
| `test_0088_obj1663_frame0000505.jpg` | bio | bio 0.656 | bio 0.656 | bio 0.656 | TP，IoU 0.786；框良好 |
| `test_0086_obj1662_frame0000305.jpg` | rov | rov 0.430 | rov 0.430 | none | TP，IoU 0.946；框优秀 |
| `test_0007_obj1656_frame0000001.jpg` | rov | none | none | none | 1 FN |
| `test_0048_obj0749_frame0000125.jpg` | plastic×2 + rov + bio×2 | bio 0.926 / 0.478 / 0.142 | bio 0.926 / 0.478 | bio 0.926 | 1 bio TP（IoU 0.708）；1 plastic 被错分为 bio（IoU 0.794）；另有 3 FN |
| `test_0044_obj0310_frame0000033.jpg` | plastic + rov | none | none | none | 2 FN |

### 阈值汇总（13 个 ground-truth objects）

| Confidence | Detections | True Positives | False Positives | False Negatives | Wrong Classes |
|---:|---:|---:|---:|---:|---:|
| 0.10 | 8 | 5 | 2 | 7 | 1 |
| 0.25 | 7 | 5 | 1 | 7 | 1 |
| 0.50 | 3 | 3 | 0 | 10 | 0 |

Confidence 0.25 在这组固定样本上最平衡。正确定位的框通常较好（IoU 0.708–0.946），但检测覆盖不足：13 个真实对象中仍有 7 个 FN，并有一个高 IoU 但类别错误的 plastic→bio。Confidence 0.50 太保守；0.10 只增加了低质量候选，没有提高 TP。

原始逐图/逐阈值预测和 IoU 匹配结果保存在：

```text
experiments/exp_007/predictions/test_lab_held_out_evaluation.json
```

## 5. Error Detective

Error Detective 默认检查前 30 张 labelled validation images，IoU=0.50，并故意使用 `conf=0.001`、`max_det=300` 收集 raw 候选。本次 30 张图含 45 个 ground-truth objects：

| Outcome | Count |
|---|---:|
| True Positives | 30 |
| False Positives | 576 |
| False Negatives | 3 |
| Wrong Classes | 12 |
| Total displayed mistakes | 591 |

Raw FP 按预测类为 bio 286、rov 201、plastic 89。12 个 Wrong Class 中存在 bio↔rov、bio↔plastic、rov→plastic 混淆。576 个 raw FP 不能解释为 Ultralytics validation Precision，也不能与 Test Lab 的 Confidence 0.25 FP 直接比较。

旧 `exp_006` 的缓存 Error Detective 结果为 FP 4,483、FN 3、Wrong Class 8，但它只检查旧数据集的 15 张 validation images。新旧 validation 内容和样本数均不同，因此不能把绝对数量当成严格 benchmark。按每图 raw FP 看，新模型从约 299 降到 19，说明极低阈值候选泛滥定性上明显减少；Wrong Class 仍是主要问题之一。

## 6. 与旧 70-training-image 模型的定性比较

`exp_006` 与 `exp_007` 的模型、20 epochs、Augmentation OFF、Image Size 320、Batch Size 2 都相同，actual training images 从 70 增加到 500。Compare Lab 现在会把这个差异显示为唯一改变的参数。

| Experiment | Actual train images | Final Precision | Final Recall | Final mAP50 | Final mAP50-95 |
|---|---:|---:|---:|---:|---:|
| `exp_006` | 70 | 0.16638 | 0.26263 | 0.25146 | 0.13322 |
| `exp_007` | 500 | 0.46302 | 0.38952 | 0.39207 | 0.23860 |
| Numeric difference | +430 | +0.29664 | +0.12689 | +0.14061 | +0.10538 |

这些数值显示明显改善，但**不是严格同一 benchmark**：新 dataset 重建后，validation/test split 也改变了。可以下的稳妥结论是：

- 新 validation 有 100 images / 199 objects，指标比旧 15-image validation 更稳定；
- 新模型的 P/R 平衡明显好于旧模型；
- 旧模型在先前固定的 5 张 test audit 中只正确检测到部分 plastic，没有正确命中 bio/rov；新模型在新的 8 张 held-out audit 中对 plastic、bio、rov 都至少有一个真实 TP；
- 新模型仍在 mixed 场景漏掉多数对象，且 bio/rov 分类仍不稳定，不能称为可靠 detector。

## 7. 结论与下一步

### 500-image training 是否明显解决了之前模型性能过低的问题？

**明显缓解，但没有完全解决。** 如果“解决”指获得可用于课堂展示、能对三类都产生真实检测的模型，答案是基本达到；如果“解决”指获得稳定、可靠的三类 detector，答案是否定的。mAP50 从旧实验的约 0.25 提升到新实验约 0.40，Test Lab 也首次在固定抽样中同时出现 plastic、bio、rov TP，但 Confidence 0.25 仍漏掉 13 个对象中的 7 个。

### 当前最主要的模型瓶颈

1. 500 frames 只来自 78 个 training sequences，相邻 frame 仍高度相关；需要增加独立场景/sequence，而不是继续大量抽取同一 sequence 的相似帧。
2. bio Recall=0.254，rov Precision=0.398；mixed image 中出现高 IoU 的 plastic→bio，说明 label/taxonomy 一致性和类别视觉边界需要审核。
3. Epoch 13–20 已进入平台，继续增加 epochs 的边际收益很小。

### 下一步优先级

1. **E. 检查 label/taxonomy**：抽查 bio/rov/plastic 的类别边界、框范围、mixed scenes 和相邻 frame 标注一致性。
2. **A. 增加到更多数据**：优先增加新的独立 sequence、复杂背景和困难 bio/rov，不要只增加相邻帧。
3. **B. 开启 augmentation**：完成 label audit 后，做唯一变量为 Augmentation ON/OFF 的公平实验。
4. **C. 增加 image size**：若错误审计确认主要漏掉小目标，再比较 320 与 416。
5. **D. 换更大的 YOLO model**：在数据/标签瓶颈验证后再做；当前没有证据表明这是首要限制。

当前可复现的课堂设置为：

```text
Dataset Size: 100% (500 training images)
Epochs: 20
Augmentation: OFF
Image Size: 320
Batch Size: 2
Model: yolo26n.pt
Device: CPU
Expected Runtime: about 38 minutes on this machine
```

## 8. 最终 QA

```text
Course dataset validator: PASS
Sequence leakage validation: PASS
Backend tests: 11 passed
Frontend production build: PASS
Training Lab 20-point live visualization: PASS
Test Lab best.pt inference: PASS
Error Detective raw evaluation: PASS
Frontend http://localhost:5173: RUNNING
Backend http://127.0.0.1:8000: RUNNING
```

最终判断：**500-image model is materially better, but further data/label work is still required.**
