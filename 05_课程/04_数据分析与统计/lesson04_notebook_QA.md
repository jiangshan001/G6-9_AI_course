# Lesson 4 Notebook QA

检查日期：2026-08-11
检查环境：Python 3.13、Jupyter nbconvert 7.16.6、numpy / pandas / matplotlib / scipy / scikit-learn

## 1. 正式文件

- `05_Notebook/lesson04_data_analysis_student.ipynb`
- `05_Notebook/lesson04_data_analysis_teacher.ipynb`

旧单一 `lesson04_data_analysis.ipynb` 已在两本正式 Notebook 完整验证后移除；`05_Notebook/99_archive/` 中的历史材料保持原样。

## 2. 结构检查

| 项目 | Student | Teacher |
|---|---:|---:|
| Notebook Cell | 144 | 150 |
| Markdown Cell | 74 | 80 |
| Code Cell | 70 | 70 |
| Challenge 留空 Code Cell | 25（A–E 各 4，Final 5） | 0 |
| 运行后含输出的 Code Cell | 0 | 70 |

- [x] Part A–E 每个 Part 只有一个主要集中 Challenge。
- [x] Challenge 位于对应 Part 的完整教学之后。
- [x] Student 和 Teacher 的 Part、Challenge 标题、任务说明、Hints、数据文件和学习顺序对应。
- [x] Student 的 Challenge Code Cell 真正没有代码；没有 `solution`、`hidden`、`collapsed` 或 `tag=solution` 元数据。
- [x] Teacher 对每个 Challenge 都有完整答案、图表和教师提示。
- [x] Teacher 的 70 个非空 Code Cell 中，576 条可执行语句均在对应代码行末尾附有中文行内注释；不再使用 Cell 顶部的集中讲解块。
- [x] 代码变量名、代码输出、DataFrame 显示列名、图表标题、图例和坐标轴均使用英文；中文仅保留在课堂 Markdown、Teacher 注释和真实目录名中。

## 3. Part Challenge 与数据

| Challenge | 数据文件 | 主要流程 |
|---|---|---|
| Part A | `lesson04_exercise_a_basic_statistics.csv` | 描述统计 + Histogram / Box Plot |
| Part B | `lesson04_exercise_b_correlation_regression.csv` | Scatter、Correlation、outlier、groupby、Linear Regression |
| Part C | `lesson04_exercise_c_anova.csv` | Group means、Box Plot、one-way ANOVA、p-value |
| Part D | `lesson04_exercise_d_pca.csv` | Features、StandardScaler、PCA、PC1 / PC2、loadings |
| Part E | `lesson04_exercise_e_clustering.csv` | PCA + K-means，比较 K=2、3、4 |
| Final Integrated Challenge | `marine_debris_data.csv` | 统计、关系、回归、ANOVA、PCA + Clustering 综合调查 |

所有新增 CSV 均在 `06_数据/data_dictionary.md` 中标记为 **Synthetic Teaching Dataset / 模拟教学数据**，并记录字段与课堂用途。

### 数据目录整理

| 审计位置 | 文件 | 结果 |
|---|---|---|
| `05_课程/04_数据/` | Challenge B–E 四个 CSV | 与 `06_数据/` 同名文件的 SHA-256 完全一致；删除重复副本。 |
| `06_数据/` | `marine_debris_data.csv` | 当前正式 Notebook 主数据；保留。 |
| `06_数据/` | `marine_debris_sample.csv` | 现有 Slide、输出指南与历史归档仍引用；保留。 |

## 4. 执行检查

- Teacher Notebook Restart Kernel → Run All：**PASS**。
  - 命令：`py -3.13 -m jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=240 --ExecutePreprocessor.kernel_name=python3 lesson04_data_analysis_teacher.ipynb`
  - Python error output：0。
  - 示例结果：Part C Challenge ANOVA `p ≈ 0.0000`；Part D Challenge PC1 + PC2 explained `≈ 0.904`；Part E Challenge 可运行 K=2、3、4；Final 可完成完整摘要。
- Student Notebook 从开头运行到第一个空白 Challenge 之前：**PASS**（首个空白 Code Cell 为 45）。
- Student Notebook 跳过空白 Challenge、继续运行后续教学和 Final 空白区：**PASS**。
- Student Notebook 完整 `nbconvert --execute`（所有空白 Cell 原样执行）：**PASS**；证明后续 Part 和 Final 不依赖学生 Challenge 答案变量。
- Teacher Challenge A–E 与 Student Challenge A–E 数据文件一致：**PASS**。

## 5. 路径与依赖

- [x] 正式 Student / Teacher Notebook 没有 `C:\Users\...`、`C:/Users/...` 或 `/Users/...` 绝对路径。
- [x] Lesson 4 数据通过 `pathlib.Path` 和相对目录候选路径读取；路径使用 `/`，可在 Windows 与 macOS 使用。
- [x] Box Plot 使用当前 Matplotlib 的 `tick_labels=` 参数；最终执行后的 Teacher Notebook 没有 Matplotlib deprecation output。
- [x] `requirements.txt` / `environment.yml` 覆盖 numpy、pandas、matplotlib、scipy、scikit-learn、Jupyter。
- [x] Notebook 不依赖 seaborn；没有新增不必要的外部安装 Cell。

## 6. 未解决问题

没有发现会阻断课堂运行的 Bug。Jupyter 在 Windows 控制台可能打印 ZMQ / Proactor event-loop warning；它不是 Notebook error output，也不影响 Run All。
