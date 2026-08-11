# Lesson 4 / Lesson 5 Notebook Split Report

检查日期：2026-08-11

本次修改按修正后的课堂节奏完成：**完整 Part 教学 → 一个集中 Challenge**。没有把每个小知识点拆成一题；旧单一 Notebook 已在正式版本验证后移除。

2026-08-11 补充：Teacher Notebook 已将每个 Code Cell 顶部的总说明改为紧贴具体语句的中文行内注释；四本正式 Notebook 的变量名、代码输出和所有图表标题 / 图例 / 坐标轴均统一为英文（真实数据、素材目录名和课堂 Markdown 保持原样）。

## Lesson 4

### 原 Notebook 结构

原 `lesson04_data_analysis.ipynb` 是一个约 3 小时的单一 Notebook，实际 Part 为：

- Part A：基础描述统计、DataFrame / Missing Value、Bar Chart、Pie Chart、Histogram、bins、Box Plot、Outlier；
- Part B：Scatter Plot、Positive / Negative / No clear、Strong / Weak、Correlation、Correlation ≠ Causation、Groupby、Linear Regression；
- Part C：三个海滩的组间 / 组内差异、ANOVA、p-value；
- Part D：多 features、StandardScaler、PCA、PC1 / PC2、loadings；
- Part E：无标签散点、K-means、改变 K、PCA + Clustering；
- Final：Marine Debris Data Investigation 综合证据卡。

### 新的 Part Challenge 与数据

| Part | Challenge 数据集 | 字段 |
|---|---|---|
| A | `lesson04_exercise_a_basic_statistics.csv` | `survey_id`, `survey_date`, `beach_zone`, `plastic_bottle_count`, `survey_note` |
| B | `lesson04_exercise_b_correlation_regression.csv` | `survey_id`, `survey_date`, `beach_zone`, `visitor_count`, `litter_count`, `wind_speed_kmh`, `survey_note` |
| C | `lesson04_exercise_c_anova.csv` | `survey_id`, `survey_date`, `beach`, `total_litter_count`, `weather` |
| D | `lesson04_exercise_d_pca.csv` | `survey_id`, `survey_date`, `plastic_bottle_count`, `plastic_bag_count`, `fishing_net_count`, `aluminum_can_count`, `total_weight_kg`, `visitor_count` |
| E | `lesson04_exercise_e_clustering.csv` | `survey_id`, `survey_date`, `plastic_bottle_count`, `plastic_bag_count`, `fishing_net_count`, `aluminum_can_count`, `total_weight_kg`, `visitor_count` |

每个文件都是小型 **Synthetic Teaching Dataset / 模拟教学数据**，并已写入 `06_数据/data_dictionary.md`。Part A–E 各有且只有一个集中 Challenge；Final 使用原有 `marine_debris_data.csv`，但 Teacher Final 会重新加载变量，不依赖学生前面是否完成 Challenge。

### Student / Teacher 结果

| 文件 | Cell | Code | Markdown | 空白 Challenge Cell |
|---|---:|---:|---:|---:|
| `lesson04_data_analysis_student.ipynb` | 144 | 70 | 74 | 25（A–E 各 4，Final 5） |
| `lesson04_data_analysis_teacher.ipynb` | 150 | 70 | 80 | 0 |

Student 版本完整保留教学示例；Challenge 只保留 Scenario、Mission、Hints、连续空白 Code Cell 和 Think 问题。Teacher 版本在对应位置提供完整代码、输出图表、预期结果、教师提示，以及紧贴关键语句的中文行内讲解注释。

### Lesson 4 QA

- Teacher Restart Kernel → Run All：**PASS**，0 个 Python error output。
- Student 首个 Challenge 之前运行：**PASS**；跳过空白 Challenge 后继续运行：**PASS**。
- 正式 Notebook 无绝对路径；数据读取使用 `pathlib.Path` 相对候选目录，兼容 Windows / macOS。
- 详细记录：`05_课程/04_数据分析与统计/lesson04_notebook_QA.md`。

## Lesson 5

### 原 Notebook 与集中化调整

原 `lesson05_image_processing.ipynb` 已经有完整 Peas 教学，但 Part D 中把 Coins / Buttons、Leaves、Long Thin Objects、Simple Beach Litter 和 Final 分成多个小 Exercise。现在保留完整教学内容，把练习重新组织为：

- Part A Image Basics Challenge：使用 `simple_beach_litter.png`，完成 RGB、Grayscale、Histogram、Colour Map inspection；
- Part B Object Detection Challenge：使用 `coins_buttons.png`，完成 channel、threshold、binary、clean、label、count；
- Part C Shape Analysis Challenge：使用 `leaves.png`，完成 boundary、bbox、area、centroid、orientation、skeleton；
- Part C 教学示例仍保留 `long_thin_objects.png` 的 skeleton；
- Final Marine Debris Challenge：使用 `marine_debris_hard.png`，完成传统规则 pipeline 并解释误检 / 漏检。

RGB Detective 和 Threshold Sweep 保留为完整教学中的 Guided Demo，不再打断 Part 成为独立 Challenge。Student 中删除的是原 Exercise / Final 的答案代码；示例代码、Peas 素材、Challenge 图片、任务和 Hints 均保留。

### Student / Teacher 结果

| 文件 | Cell | Code | Markdown | 空白 Challenge Cell |
|---|---:|---:|---:|---:|
| `lesson05_image_processing_student.ipynb` | 95 | 44 | 51 | 17（A 4、B 4、C 4、Final 5） |
| `lesson05_image_processing_teacher.ipynb` | 99 | 44 | 55 | 0 |

Teacher 版本保留完整 Peas pipeline，并为四个集中 Challenge 生成参考输出；每条关键代码语句都有中文行内讲解注释。Student 版本没有 Challenge 解答变量、隐藏答案或 solution metadata。

### Lesson 5 QA

- Teacher Restart Kernel → Run All：**PASS**，0 个 Python error output。
- Student 首个 Challenge 之前运行：**PASS**；跳过空白 Challenge 后继续运行：**PASS**。
- Teacher 已核对 RGB、Grayscale、Histogram、Threshold、Binary、Boundary、Connected Components、Label、Counting、Bounding Box、Area、Centroid、Orientation、Skeleton 和 Final Challenge。
- Peas connected components 为 64；Coins / Buttons count 为 9；Leaves shape metrics 和 Hard Marine Debris bounding boxes 均成功生成。
- 正式 Notebook 无绝对路径；图片使用相对 `pathlib.Path` 读取，兼容 Windows / macOS。
- 详细记录：`05_课程/05_图像处理与计算机视觉/lesson05_notebook_QA.md`。

## QA 与教师人工确认

- Student / Teacher Challenge 结构、标题、数据 / 图片、顺序已逐项对应。
- 两个 Teacher Notebook 均已实际执行并保存带输出的 Notebook；Windows 控制台的 ZMQ / Proactor warning 不属于 Notebook error。
- 2026-08-11 复测：Teacher 代码行内注释覆盖 L4 的 576 条与 L5 的 482 条可执行语句；四本 Notebook 没有中文变量名、中文代码输出或中文图表文字。
- 没有发现会阻断课堂运行的未解决 Bug。
- Lesson 5 的 Practical / Peas 参考素材对外再分发许可仍需教师按现有素材清单在发布前人工确认；这不影响本地课堂运行。
- Lesson 5 存在过一份 `05_图像处理与计算机视觉/` 根目录下的同名 Teacher Notebook 输出；已删除重复副本，正式文件只保留在 `05_Notebook/`。
- Lesson 4 Challenge B–E 的目录外重复 CSV 已按 SHA-256 比对后删除，`06_数据/` 是唯一正式数据目录。
