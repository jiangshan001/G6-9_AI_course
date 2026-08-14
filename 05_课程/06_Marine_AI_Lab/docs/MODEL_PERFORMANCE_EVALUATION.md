# Marine AI Lab 第一轮真实模型性能评估

测试日期：2026-08-12（Europe/London）
设备：Windows 11，Intel Core i5-14400，CPU training
训练框架：Ultralytics 8.4.117，Torch 2.13.0+cpu

## 1. 测试问题与控制变量

本轮回答的问题是：在当前 100-image Trash-ICRA19 课程子集上，仅增加 Epochs 时，当前 `yolo26n.pt` 是否能学出有意义的三类 detector。

所有新实验都从同一个 pretrained model 独立开始，不是从前一轮 checkpoint 接着训练。固定条件如下：

```text
Dataset Size: 100%
Actual Training Images: 70
Augmentation: OFF
Image Size: 320
Batch Size: 2
Model: yolo26n.pt
Device: CPU
Train/Validation/Test split: unchanged
```

`exp_003`、`exp_004`、`exp_005`、`exp_006` 的 `train_images.txt` SHA256 均为：

```text
3C505A635A249CC8F37ABE278F1785D67F2F9A2F95D89BE5445A8608002AEDD9
```

课程数据集仍为 70/15/15 images。训练 split 的对象数为 plastic 55、bio 24、rov 20；包含这些类别的训练图片数分别为 53、19、14。数据集 YAML 与 manifest 未修改。

Ultralytics 实际输出包含 `metrics/mAP50-95(B)`，因此本报告记录真实 mAP50-95。表中的 Training Loss 与 Marine AI Lab 图表一致：当前 YOLO26 CSV 提供 box/cls/l1 loss，而项目的归一化逻辑对可匹配的 `train/box_loss` 和 `train/cls_loss` 取平均；它不是 validation loss。

## 2. 最终 epoch 结果

| Experiment | Epochs | Train Images | Duration | Final Training Loss | Precision | Recall | mAP50 | mAP50-95 |
| ---------- | -----: | -----------: | -------: | ------------------: | --------: | -----: | ----: | -------: |
| `exp_003` baseline | 2 | 70 | 19.0 s | 3.200935 | 0.00292 | 0.66162 | 0.05066 | 0.01263 |
| `exp_004` | 5 | 70 | 120.5 s | 2.675625 | 0.85072 | 0.03030 | 0.21456 | 0.08420 |
| `exp_005` | 10 | 70 | 77.2 s | 2.332610 | 0.80393 | 0.10696 | 0.09570 | 0.05859 |
| `exp_006` | 20 | 70 | 149.9 s | 1.751530 | 0.16638 | 0.26263 | 0.25146 | 0.13322 |

5-epoch run 是本次服务启动后的第一轮训练，包含明显的首次模型/CPU初始化开销，所以 duration 没有随 epochs 单调变化。20 epochs 在本机约为 2.5 分钟。

### Validation 峰值而非只看最终值

| Experiment | Peak mAP50 | Epoch | Peak mAP50-95 | Epoch |
|---|---:|---:|---:|---:|
| `exp_003` | 0.05127 | 1 | 0.02384 | 1 |
| `exp_004` | 0.23984 | 3 | 0.10466 | 3 |
| `exp_005` | 0.13669 | 4 | 0.07569 | 7 |
| `exp_006` | 0.26001 | 15 | 0.13322 | 20 |

## 3. 逐 epoch 真实曲线数据

### exp_003 — 2 epochs baseline

| Epoch | Training Loss | Precision | Recall | mAP50 | mAP50-95 |
|---:|---:|---:|---:|---:|---:|
| 1 | 3.413575 | 0.00258 | 0.60606 | 0.05127 | 0.02384 |
| 2 | 3.200935 | 0.00292 | 0.66162 | 0.05066 | 0.01263 |

### exp_004 — 5 epochs

| Epoch | Training Loss | Precision | Recall | mAP50 | mAP50-95 |
|---:|---:|---:|---:|---:|---:|
| 1 | 3.352530 | 0.00242 | 0.57576 | 0.03152 | 0.01597 |
| 2 | 3.106150 | 0.00292 | 0.66162 | 0.03744 | 0.02009 |
| 3 | 2.953455 | 0.00296 | 0.66162 | 0.23984 | 0.10466 |
| 4 | 2.850145 | 1.00000 | 0.05333 | 0.22157 | 0.10344 |
| 5 | 2.675625 | 0.85072 | 0.03030 | 0.21456 | 0.08420 |

### exp_005 — 10 epochs

| Epoch | Training Loss | Precision | Recall | mAP50 | mAP50-95 |
|---:|---:|---:|---:|---:|---:|
| 1 | 3.418910 | 0.00285 | 0.66162 | 0.01450 | 0.00609 |
| 2 | 3.131835 | 0.00223 | 0.52020 | 0.02323 | 0.00712 |
| 3 | 2.942405 | 0.00225 | 0.43939 | 0.08158 | 0.03544 |
| 4 | 2.847070 | 0.00266 | 0.52525 | 0.13669 | 0.06735 |
| 5 | 2.712305 | 0.43743 | 0.09091 | 0.08096 | 0.05577 |
| 6 | 2.593270 | 0.43001 | 0.09091 | 0.09804 | 0.06415 |
| 7 | 2.476605 | 0.50337 | 0.09091 | 0.10702 | 0.07569 |
| 8 | 2.416130 | 0.46424 | 0.09091 | 0.08714 | 0.06089 |
| 9 | 2.332890 | 0.79080 | 0.09091 | 0.09388 | 0.06191 |
| 10 | 2.332610 | 0.80393 | 0.10696 | 0.09570 | 0.05859 |

### exp_006 — 20 epochs

| Epoch | Training Loss | Precision | Recall | mAP50 | mAP50-95 |
|---:|---:|---:|---:|---:|---:|
| 1 | 3.352530 | 0.00242 | 0.57576 | 0.03152 | 0.01597 |
| 2 | 3.094550 | 0.00315 | 0.71717 | 0.16847 | 0.04118 |
| 3 | 2.899765 | 0.00315 | 0.71717 | 0.18816 | 0.09150 |
| 4 | 2.796665 | 0.56137 | 0.06061 | 0.24089 | 0.09058 |
| 5 | 2.617415 | 0.79305 | 0.09091 | 0.15372 | 0.05903 |
| 6 | 2.575330 | 0.83684 | 0.09091 | 0.16162 | 0.08019 |
| 7 | 2.387320 | 0.78331 | 0.09091 | 0.11547 | 0.06753 |
| 8 | 2.448190 | 0.82695 | 0.09091 | 0.12009 | 0.08198 |
| 9 | 2.319405 | 0.96605 | 0.09091 | 0.15474 | 0.10494 |
| 10 | 2.202105 | 0.50386 | 0.12121 | 0.17492 | 0.10147 |
| 11 | 2.139660 | 0.48262 | 0.17677 | 0.17828 | 0.10207 |
| 12 | 2.013725 | 0.47169 | 0.20707 | 0.17937 | 0.09700 |
| 13 | 2.020165 | 0.56430 | 0.09091 | 0.18079 | 0.09608 |
| 14 | 1.988740 | 0.41758 | 0.12121 | 0.16508 | 0.08746 |
| 15 | 1.879550 | 0.41183 | 0.12121 | 0.26001 | 0.12683 |
| 16 | 1.821610 | 0.34816 | 0.26263 | 0.25030 | 0.12676 |
| 17 | 1.802560 | 0.23172 | 0.26263 | 0.25125 | 0.11562 |
| 18 | 1.781945 | 0.23215 | 0.26263 | 0.24186 | 0.12872 |
| 19 | 1.783240 | 0.18914 | 0.29233 | 0.24065 | 0.12541 |
| 20 | 1.751530 | 0.16638 | 0.26263 | 0.25146 | 0.13322 |

## 4. 学习趋势与 30-epoch 决策

- 从 2 到 20 epochs，最终 mAP50 从 0.05066 增加到 0.25146，mAP50-95 从 0.01263 增加到 0.13322；模型确实学到了检测能力。
- Precision 从 2-epoch 的 0.00292 提高到 20-epoch 的 0.16638，但波动极大。5/10-epoch 的 0.85/0.80 与极低 Recall 同时出现，表示模型只保留极少数预测，不代表 detector 全面可靠。
- 20-epoch Recall 最终为 0.26263，明显低于 baseline 的 0.66162；baseline 的极低 Precision 意味着它通过大量低质量候选换取了高 Recall，因此二者不能孤立比较。
- `exp_006` 的 Training Loss 持续下降，但 mAP50 在 epoch 15–20 停留在约 0.24–0.26，Precision 同期由 0.41183 降到 0.16638。validation box/cls loss 也处于震荡/平台，而非跟随 training loss 持续改善。
- 这不是灾难性 overfitting 的充分证据，因为 validation 只有 15 images、20 objects，指标天然高方差；但它是明显的收益递减和潜在过拟合/类别不稳定信号。
- 每个 epoch 设置都是独立训练。Ultralytics 的 total epochs 会影响优化/学习率计划，因此 5/10/20 曲线不是同一条训练轨迹的简单截断；小 validation set 也放大了差异。

20 epochs 后 mAP50 没有继续明显上升，而且 Precision 已出现退化，所以不满足追加 30 epochs 的条件。本轮没有运行 30-epoch experiment。

## 5. 最佳模型 Test Lab held-out 测试

选择 `exp_006/weights/best.pt`。从未参与训练或 validation 的 test split 固定选择 5 张图片，覆盖 plastic、bio、rov，并保留无检测和错误检测样本。所有预测均通过 Test Lab 使用的 `/api/predict` 真实端点完成；页面也实际显示了 `exp_006` 的 annotated image 和 Detection List。

匹配审计使用 IoU 0.50。下表中的 FP/FN 是这 5 张图片的人工/几何核对，不是 Ultralytics 全 validation 指标。

| Held-out image | Ground truth | Confidence | Real predictions | Obvious FP / FN | Bounding-box quality |
|---|---|---:|---|---|---|
| `test_0001_obj0760_frame0000008.jpg` | plastic | 0.10 | plastic 0.304, 0.281, 0.214, 0.172 | 1 TP + 3 duplicate FP；0 FN | 最佳 IoU 0.824，主框质量好，但重复框明显 |
| 同上 | plastic | 0.25 | plastic 0.304, 0.281 | 1 TP + 1 duplicate FP；0 FN | 两框均约 IoU 0.812 |
| 同上 | plastic | 0.50 | none | 0 FP；1 FN | 无框 |
| `test_0005_bio0004_frame0000361.jpg` | bio | 0.10 | none | 0 FP；1 FN | 无框 |
| 同上 | bio | 0.25 | none | 0 FP；1 FN | 无框 |
| 同上 | bio | 0.50 | none | 0 FP；1 FN | 无框 |
| `test_0003_obj1654_frame0000345.jpg` | rov + plastic | 0.10 | none | 0 FP；2 FN | 无框 |
| 同上 | rov + plastic | 0.25 | none | 0 FP；2 FN | 无框 |
| 同上 | rov + plastic | 0.50 | none | 0 FP；2 FN | 无框 |
| `test_0014_bio0015_frame0000102.jpg` | bio + bio + rov | 0.10 | plastic 0.336, 0.174 | 2 FP；3 FN | 两框落在 ROV 局部，最佳 IoU 0.347，类别和覆盖范围都差 |
| 同上 | bio + bio + rov | 0.25 | plastic 0.336 | 1 FP；3 FN | 对 ROV 的最佳 IoU 0.342；因低于 0.50，正式匹配为 FP+FN |
| 同上 | bio + bio + rov | 0.50 | none | 0 FP；3 FN | 无框 |
| `test_0008_obj0248_frame0000071.jpg` | plastic | 0.10 | plastic 0.526, bio 0.105 | 1 TP + 1 duplicate/wrong-class FP；0 FN | 两框都约 IoU 0.843，plastic 主框质量好 |
| 同上 | plastic | 0.25 | plastic 0.526 | 1 TP；0 FP/FN | IoU 0.843，框质量好 |
| 同上 | plastic | 0.50 | plastic 0.526 | 1 TP；0 FP/FN | IoU 0.843，框质量好 |

### 5-image 子集汇总

| Confidence | TP | FP | FN | 观察 |
|---:|---:|---:|---:|---|
| 0.10 | 2 | 6 | 6 | 找到两张 plastic，但重复框和错误类别较多 |
| 0.25 | 2 | 2 | 6 | 本组样本中最合理；仍完全漏掉所选 bio/rov ground truth |
| 0.50 | 1 | 0 | 7 | 很干净，但过于保守，只保留一张 plastic |

结论不能只看两张表现好的 plastic：五张样本中，模型没有正确检测任何 bio 或 rov。它已经能对部分外观清晰的 plastic 产生 IoU 0.81–0.84 的好框，但三类泛化远未可靠。

## 6. Error Detective 对比

| Experiment | Epochs | False Positives | False Negatives | Wrong Classes | Total raw errors |
|---|---:|---:|---:|---:|---:|
| `exp_003` | 2 | 4489 | 9 | 8 | 4506 |
| `exp_006` | 20 | 4483 | 3 | 8 | 4494 |
| Change | +18 | -6 | -6 | 0 | -12 |

`exp_006` 的 False Negatives 从 9 降到 3，但 Wrong Classes 没有改善，raw False Positives 仅减少 6。Error Detective 为了展示错误案例使用极低 confidence raw predictions（并受每图最大预测数影响），因此 4483 个 raw FP 不能直接解释成 Ultralytics validation Precision，也不能与 Test Lab 0.25 threshold 的 FP 数量直接比较。

## 7. 问题回答

### 1. 模型有没有真正学起来？

有，但只是“开始学起来”。20-epoch mAP50/mAP50-95 显著高于 2-epoch baseline，Test Lab 也出现真实、位置良好的 plastic 检测框。另一方面，validation 指标波动大，held-out bio/rov 失败，不能称为可靠三类 detector。

### 2. 5 / 10 / 20 epochs 中哪个最好？

20 epochs 最好。它具有最高最终 mAP50（0.25146）、最高最终/峰值 mAP50-95（0.13322）和三者中最高最终 Recall（0.26263）。5 epochs 的最终 Precision 很高，但 Recall 只有 0.03030；10 epochs 的最终 mAP50 只有 0.09570，二者均不如 20 epochs 平衡。

### 3. Precision 低的问题是否明显改善？

数值上明显改善：0.00292 → 0.16638。但 0.16638 仍低，且 5–20 epochs 中 Precision 与 Recall 大幅摆动。5/10 epochs 的高 Precision 是以漏掉绝大多数对象为代价，不能视为问题已经解决。

### 4. 当前 100-image dataset 是否足以产生有意义的 detector？

足以产生“有学习信号、可用于课堂分析”的 detector，不足以产生可靠的三类 detector。训练集只有 19 张含 bio、14 张含 rov 的图片；本次 5 张 held-out 审计中没有正确命中 bio/rov，说明当前数据量和类别覆盖是核心限制。

### 5. 下一步更应该做什么？

优先顺序：

1. **检查数据/label**：重点审查 bio/rov 的类别定义、框范围、一致性，以及大框/遮挡/类别边界；Test Lab 中 `test_0014` 的 ROV 只被局部框住并预测为 plastic。
2. **增加 dataset size**：增加独立且多样的 labelled images，优先补 bio/rov，而不是继续复制 plastic 主导的数据分布。
3. **使用 augmentation**：在标签审计和类别补充后做独立 ON/OFF 实验；当前结果只验证 OFF，不能预设 augmentation 一定改善。
4. **提高 image size**：若错误审计确认主要是小目标，再比较 320 与 416；当前失败样本包含大目标，因此它不是第一优先级。
5. **增加 epochs**：暂不优先。15–20 epochs 已进入 validation 平台，继续到 30 缺少证据支持。

### 6. 当前推荐的课堂训练设置

这是当前已实测设置中最合理的配置，不代表最终生产配置：

```text
Dataset Size: 100% (70 training images)
Epochs: 20
Augmentation: OFF
Image Size: 320
Batch Size: 2
Model: yolo26n.pt
Expected Runtime: about 150 seconds on the tested i5-14400 CPU
```

课堂上应同时说明预期结果边界：大约 mAP50 0.25、mAP50-95 0.13，能检测部分 plastic，但 bio/rov 可能大量漏检。Confidence 0.25 是这 5 张 held-out 样本中最合理的演示阈值；它不是全数据集校准后的通用最佳阈值。

## 8. 最终结论

**MODEL PERFORMANCE TEST: NEEDS IMPROVEMENT**

模型已经从“链路 smoke model”进步到能产生部分真实 plastic detection，但当前 100-image 课程子集不足以支持稳定的三类性能。下一步最可能需要的是 bio/rov 数据和标签审计、随后补充平衡且多样的数据；不建议在现状下直接追加更多 epochs。
