# Lesson 5：机器之眼：图像处理与计算机视觉基础

本节课面向刚完成小学六年级、已经完成 Lesson 1–4 的学生。课堂总时长约 3 小时，核心不是背 API，而是通过实验理解：

`Image → Pixels → Colour → Simplify → Separate objects → Find objects → Measure → Count`

## 课堂设计

| Part | 内容 | 建议时间 | 主要材料 |
|---|---|---:|---|
| A | Pixel、RGB、Channels、HSV、colour map、Grayscale、Histogram | 35–40 分钟 | Slides 1–22；Notebook 前半段 |
| B | Threshold、Binary、Noise、Boundary、Connected Components、Label、Counting | 55–65 分钟 | Slides 23–37；Peas pipeline |
| C | Bounding Box、Area、Centroid、Orientation、Skeleton | 40–45 分钟 | Slides 38–46；Notebook 测量实验 |
| D | 新图片练习、海洋垃圾 Challenge、Lesson 6 伏笔 | 30–40 分钟 | Slides 47–58；Notebook Final Challenge |

每 15–20 分钟至少安排一次 Notebook 操作、预测、改参数、人工数物体或小讨论。Slide 只承担概念、问题、图示和总结；Python 教学示例和集中 Challenge 代码放在 Student / Teacher 两个对应 Notebook 中。

## 文件夹

- `01_资料/`：Practical 参考 Notebook、图片资料、来源报告和官方链接。
- `02_素材/`：Peas 案例、项目原创练习图片、示意图、素材清单。
- `03_课件/zh/`：中文讲义、课堂 Slide、Teacher Notes、BibTeX、编译日志和 QA。
- `04_课堂活动/`：可打印的预测表、Connected Components 小游戏和 Exit Ticket。
- `05_Notebook/`：正式的 Student / Teacher Notebook；旧单一 Notebook 已在验证后移除。
- `06_数据/`：本节不依赖外部表格数据；如后续扩展，可将标注表放在这里。
- `07_输出/`：Notebook 执行记录、渲染图和 QA 辅助输出。

## Notebook 文件

- `05_Notebook/lesson05_image_processing_student.ipynb`：课堂学生版本；完整教学示例保留，Part Challenge 和 Final Challenge 留出空白 Code Cell。
- `05_Notebook/lesson05_image_processing_teacher.ipynb`：教师完整版本；与 Student 结构对应，包含所有 Challenge 参考答案、图表、教师提示和紧贴关键语句的中文行内代码注释。

Lesson 5 按“完整 Part 教学 → 集中 Challenge”组织：Part A 图像基础后做 Image Basics Challenge；Part B Peas 分割与计数后做 Object Detection Challenge；Part C 测量教学后做 Shape Analysis Challenge；最后做 Marine Debris Final Challenge。

## 使用 Notebook

学生课堂打开 `lesson05_image_processing_student.ipynb`；教师备课和演示打开 `lesson05_image_processing_teacher.ipynb`。课堂开始前选择：

`Restart Kernel → Run All`

Notebook 只使用相对路径，并会自动寻找 Lesson 5 的 `02_素材/`。推荐环境包含 `numpy`、`matplotlib`、`Pillow`、`scikit-image` 和 Jupyter。老师可以使用项目内 `tmp/verify_env/` 做离线验证，也可以在课程环境中安装同名库。

## 编译 TeX

从 `03_课件/zh/` 运行 XeLaTeX 两次：

```powershell
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson05_zh.tex
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson05_zh.tex
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson05_slides_zh.tex
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson05_slides_zh.tex
```

课件沿用 Lesson 1–4 的白底、DeepBlue 标题线、Teal/Accent 强调色、页脚页码和 `tcolorbox` 活动框；为了让当前 MiKTeX 与 Poppler 渲染中文稳定，使用项目内已有的 `NotoSansSC-VF.ttf`，不依赖教师电脑私有字体。

## 素材许可说明

新练习图片由 `01_资料/build_lesson05_assets.py` 生成，属于本项目原创合成教学素材。Peas 图片及预计算数组来自 `BIOE70036/Practical2/IMGS` 的本地课程材料，已在 `assets_manifest.csv` 和 `manual_download_list.md` 中标出来源与发布限制；对外发布课程包前，请再次确认原始材料许可。

## QA

最终状态见 `lesson05_notebook_QA.md`、`03_课件/zh/lesson05_QA.md`、`LESSON5_DEVELOPMENT_REPORT.md` 和 `07_输出/`。
