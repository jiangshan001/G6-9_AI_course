# Lesson 5 Notebook QA

检查日期：2026-08-11
检查环境：Python 3.13、Jupyter nbconvert 7.16.6、numpy / matplotlib / Pillow / scikit-image

## 1. 正式文件

- `05_Notebook/lesson05_image_processing_student.ipynb`
- `05_Notebook/lesson05_image_processing_teacher.ipynb`

旧单一 `lesson05_image_processing.ipynb` 与目录外重复的 Teacher Notebook 已在两本正式 Notebook 完整验证后移除。

## 2. 结构检查

| 项目 | Student | Teacher |
|---|---:|---:|
| Notebook Cell | 95 | 99 |
| Markdown Cell | 51 | 55 |
| Code Cell | 44 | 44 |
| Challenge 留空 Code Cell | 17（A 4、B 4、C 4、Final 5） | 0 |
| 运行后含输出的 Code Cell | 0 | 44 |

- [x] 教学内容连续：Part A 图像基础 → Part B Peas 完整分割与计数 → Part C 测量 → Final。
- [x] 原来分散的 Exercise 2–8 已合并到三个集中 Part Challenge；RGB Detective 和 Threshold Sweep 保留为教学中的 Guided Demo，不再成为独立练习段。
- [x] Student Challenge 只保留图片、任务、Hints、空白 Code Cell 和 Think 问题。
- [x] Student 没有保留 Challenge 答案代码，也没有隐藏答案元数据。
- [x] Teacher Challenge 与 Student 的标题、图片、任务、Hints 和顺序一致，并提供完整参考代码。
- [x] Teacher 的 44 个非空 Code Cell 中，482 条可执行语句均在对应代码行末尾附有中文行内注释；不再使用 Cell 顶部的集中讲解块。
- [x] 代码变量名、代码输出、图表标题、图例和坐标轴均使用英文；中文仅保留在课堂 Markdown、Teacher 注释和真实素材目录名中。

## 3. Challenge 与图片

| Challenge | 图片 | 完整流程 |
|---|---|---|
| Part A Image Basics Challenge | `02_素材/海洋垃圾/simple_beach_litter.png` | RGB、Grayscale、Histogram、Colour Map |
| Part B Object Detection Challenge | `02_素材/练习图片/coins_buttons.png` | Channel、Threshold、Binary、Clean、Label、Count |
| Part C Shape Analysis Challenge | `02_素材/练习图片/leaves.png` | Boundary、Bounding Box、Area、Centroid、Orientation、Skeleton |
| Part C Guided Teaching Example | `02_素材/练习图片/long_thin_objects.png` | Skeleton 基础示例 |
| Final Marine Debris Challenge | `02_素材/海洋垃圾/marine_debris_hard.png` | Grayscale、Threshold、Components、Count、Bounding Box、解释失败原因 |

- [x] Peas 案例图片及示例素材保留。
- [x] 所有当前 Exercise 图片仍在 `02_素材/`，Student Notebook 用相对 Markdown 图片链接显示。

## 4. 执行检查

- Teacher Notebook Restart Kernel → Run All：**PASS**。
  - 命令：`py -3.13 -m jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=240 --ExecutePreprocessor.kernel_name=python3 lesson05_image_processing_teacher.ipynb`
  - Python error output：0。
  - Peas connected components：64；Coins / buttons Python count：9；Leaves shape analysis 输出 area、bbox、centroid、orientation 和 skeleton；Final threshold、label、count、bounding box 均可运行。
- Student Notebook 从开头运行到第一个空白 Challenge 之前：**PASS**（首个空白 Code Cell 为 30）。
- Student Notebook 跳过所有空白 Challenge、继续运行后续教学和 Final 空白区：**PASS**。
- Student Notebook 完整 `nbconvert --execute`（所有空白 Cell 原样执行）：**PASS**；后续教学与 Final 不依赖学生 Challenge 答案变量。

## 5. 路径与依赖

- [x] 正式 Student / Teacher Notebook 没有 `C:\Users\...`、`C:/Users/...` 或 `/Users/...` 绝对路径。
- [x] 图片通过 `pathlib.Path` 相对路径候选目录读取；不使用 Windows 专属反斜杠路径，兼容 macOS。
- [x] Student Notebook 中 4 个 Markdown Challenge 图片路径均已解析到本地 `02_素材/` 文件；Teacher Run All 同时验证所有由代码读取的图片。
- [x] `requirements.txt` / `environment.yml` 覆盖 numpy、matplotlib、Pillow、scikit-image、Jupyter；未新增 seaborn 或不必要的依赖。

## 6. 未解决问题与人工确认

没有发现会阻断课堂运行的 Notebook Bug。复杂海洋垃圾图的传统 threshold 结果本来就可能包含误检和漏检，这是 Final Challenge 的教学目标。Peas / Practical 参考素材的对外再分发许可仍按原有 `assets_manifest.csv` 与 `manual_download_list.md` 做教师发布前确认；这不是运行错误。
