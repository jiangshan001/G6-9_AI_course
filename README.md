# UCharm AI Coding Project Lab
## 拯救海龟：海洋垃圾智能监测 AI 项目

## 🌐 本地运行课程阅读站
课程阅读站位于 `site/` 文件夹。最简单的方式是直接打开 `site/index.html`；如果希望使用本地静态服务器，先在项目根目录运行：

这是一套面向中小学生的项目制 AI Coding / PBL 课程。课程围绕一个真实问题展开：如何利用数据分析、计算机视觉和人工智能，帮助理解和监测海洋垃圾问题。

学生会逐步经历：认识问题、认识 AI、理解机器学习与工具配置、进行数据分析、学习图像处理与计算机视觉，并把这些知识连接到后续的海洋垃圾识别原型和项目展示。当前公开仓库已经提供 Lesson 1–5 的主要材料；Lesson 6–8 仍属于课程整体规划或后续开发方向。

## 📝 最近更新

### 2026-08-11 | Lesson 6–8 Marine AI Lab V1.1 与真实 YOLO 工作流完成
- 完成 Marine AI Lab V1.1 第一版可运行平台，采用 React + Vite + TypeScript 前端与 Python + FastAPI 后端的前后端分离架构，本地支持 Dashboard、Dataset、Augment、Train、Compare、Test 与 Error Analysis 七个核心模块，学生界面统一使用英文；
- 正式接入 Trash-ICRA19 真实海洋垃圾数据集，并建立确定性的 100 张 Smoke Test 子集，按 70 / 15 / 15 划分 Train / Validation / Test；当前训练类别为 plastic、bio、rov，同时完成图片、标注、类别 ID、Bounding Box 与数据划分完整校验；
首次跑通真实 YOLO Fine-tuning 全流程：React → FastAPI → Ultralytics → Experiment → Model Weight → Prediction → Error Detective。exp_001 使用 18 张训练图片、1 Epoch、320 px、Batch Size 2、CPU 完成训练，并真实生成训练指标、best.pt / last.pt 与实验记录；
- Test Lab 已支持真实新图片预测与 Confidence Threshold 调节；Error Detective 已能够基于真实 Validation 数据分析 False Positive、False Negative 与 Wrong Class，并支持学生保存独立的 Student Hypothesis，形成“Train → Test → Find Errors → Form Hypothesis → New Experiment”的完整学习闭环；
- V1.1 同步完成 API Integration Audit、状态化 Learning Cycle、Dataset / Augment / Train / Compare / Test / Error Analysis 页面体验升级、/dev/status 开发诊断页，以及 Windows / macOS 一键启动与停止脚本；所有训练指标、检测结果与实验结果均来自真实运行，不使用模拟数据；
- 当前真实端到端 Smoke Test 状态为 END-TO-END PIPELINE: PASS；项目已推送至 GitHub 独立开发分支，并补充 Developer Handoff 文档，便于后续协作开发。下一阶段重点为 sequence-aware 数据划分、防止连续视频帧泄漏、正式约 300 张 Course Dataset、Error Detective 阈值优化、Lesson 6–8 Controlled Experiment A/B 设计及 Intel Mac 性能测试。

### 2026-08-11｜Lesson 4 / 5 Notebook 注释与英文代码输出统一

- Lesson 4 与 Lesson 5 的 Teacher Notebook 已将原先每个 Cell 顶部的集中讲解，改为紧贴导入、计算、绘图、模型和图像处理语句的中文行内注释，便于逐行 Debug 和课堂讲解；
- 四本正式 Notebook 的变量名、代码输出、图表标题、图例和坐标轴文字已统一为英文；中文仅保留在课堂 Markdown、Teacher 注释及实际素材 / 数据目录名中；
- 已再次实际执行两本 Teacher Notebook，并完整执行两本 Student Notebook；均通过，无 Python error output、绝对路径或隐藏答案标签。

### 2026-08-10｜Lesson 4 / 5 Notebook 正式拆分与课堂数据整理

- Lesson 4 与 Lesson 5 已分别提供 Student / Teacher Notebook；教师版的每个非空代码 Cell 都加入中文讲解注释，便于逐段演示、解释逻辑和核对结果；
- 两本 Teacher Notebook 与 Student Notebook 都已从第一格执行验证；正式 Notebook 使用相对路径，兼容 Windows 与 macOS；
- Lesson 4 的 Part A–E Challenge 数据统一放入 `05_课程/04_数据分析与统计/06_数据/`；已删除目录外的重复 CSV，保留主数据和仍被 Slide / 历史材料引用的样例数据；
- 已整理 Lesson 5 中文课件、Notebook QA 与 Lesson 2 的 Prompt 长短练习 PDF，作为本次 GitHub 同步范围；旧的单一课堂 Notebook 已由正式 Student / Teacher 文件替代并移除。

### 2026-08-09｜Lesson 4 数据分析课程升级

- Lesson 4 扩展为约 3 小时课堂，保留基础统计，并新增 Correlation 深化、Linear Regression、ANOVA、PCA 和 K-means Clustering；
- Lesson 4 改为 Student / Teacher 两个正式 Notebook；每个 Part 采用“完整教学 → 一个集中 Challenge”的节奏，旧单一 Notebook 标记为 Legacy；
- 课堂 Slide 更新为 67 页，讲义更新为 16 页；Slide 先定义 r 和 p-value，再进入计算和解释，并移除观众页右下角素材标注；
- 指定的逐页 Teacher Notes 已扩展为可直接授课的脚本，包含讲解词、提问、Cell、预期观察、常见误区和过渡；
- 新增 [Lesson 4 高级内容开发报告](./05_课程/04_数据分析与统计/LESSON4_ADVANCED_UPDATE_REPORT.md) 与完整 QA 记录。

## 📚 课程快速导航

下表是任课老师最适合先看的入口。链接均指向当前公开仓库中实际存在的文件。

| Lesson | 主题 | 讲义 | Slide | Notebook | Teacher Notes | 状态 |
|---|---|---|---|---|---|---|
| Lesson 1 | [项目背景与目标](./05_课程/01_项目背景与目标/) | [中文讲义 PDF](./05_课程/01_项目背景与目标/03_课件/zh/lesson01_zh.pdf) | [中文 Slide PDF](./05_课程/01_项目背景与目标/03_课件/zh/lesson01_slides_zh.pdf) | — | [教师说明](./05_课程/01_项目背景与目标/lesson01_teacher_notes.md) | 已上传；课前需复核部分素材 |
| Lesson 2 | [认识 AI](./05_课程/02_认识AI/) | [中文讲义 PDF](./05_课程/02_认识AI/03_课件/zh/lesson02_zh.pdf) | [中文 Slide PDF](./05_课程/02_认识AI/03_课件/zh/lesson02_slides_zh.pdf) | —（轻量文本练习） | [教师说明](./05_课程/02_认识AI/lesson02_teacher_notes.md) | 已上传 |
| Lesson 3 | [机器学习与工具配置](./05_课程/03_机器学习与工具配置/) | [中文讲义 PDF](./05_课程/03_机器学习与工具配置/03_课件/zh/lesson03_zh.pdf) | [中文 Slide PDF](./05_课程/03_机器学习与工具配置/03_课件/zh/lesson03_slides_zh.pdf) | [hello_ai](./05_课程/03_机器学习与工具配置/05_Notebook/hello_ai.ipynb)；[环境检查](./05_课程/03_机器学习与工具配置/05_Notebook/environment_check.ipynb) | [教师说明](./05_课程/03_机器学习与工具配置/lesson03_teacher_notes.md) | 已上传 |
| Lesson 4 | [数据分析与统计](./05_课程/04_数据分析与统计/) | [中文讲义 PDF](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_zh.pdf) | [中文 Slide PDF](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_slides_zh.pdf) | [Student Notebook](./05_课程/04_数据分析与统计/05_Notebook/lesson04_data_analysis_student.ipynb)；[Teacher Notebook](./05_课程/04_数据分析与统计/05_Notebook/lesson04_data_analysis_teacher.ipynb) | [课程说明](./05_课程/04_数据分析与统计/lesson04_teacher_notes.md)；[Notebook QA](./05_课程/04_数据分析与统计/lesson04_notebook_QA.md) | 已上传 |
| Lesson 5 | [图像处理与计算机视觉](./05_课程/05_图像处理与计算机视觉/) | [中文讲义 PDF](./05_课程/05_图像处理与计算机视觉/03_课件/zh/lesson05_zh.pdf) | [中文 Slide PDF](./05_课程/05_图像处理与计算机视觉/03_课件/zh/lesson05_slides_zh.pdf) | [Student Notebook](./05_课程/05_图像处理与计算机视觉/05_Notebook/lesson05_image_processing_student.ipynb)；[Teacher Notebook](./05_课程/05_图像处理与计算机视觉/05_Notebook/lesson05_image_processing_teacher.ipynb) | [Notebook README](./05_课程/05_图像处理与计算机视觉/05_Notebook/README.md)；[Notebook QA](./05_课程/05_图像处理与计算机视觉/lesson05_notebook_QA.md) | 已上传 |
| Lesson 6–8 | [Marine AI Lab：模型训练、实验优化与错误分析](./05_课程/06_Marine_AI_Lab/) | —（核心教学载体为交互式 AI Lab） | —（由 Marine AI Lab 取代传统 Slide 作为主课件） | —（由本地 React + FastAPI + YOLO 实验平台取代传统 Notebook） | [Developer Handoff](./05_课程/06_Marine_AI_Lab/docs/DEVELOPER_HANDOFF.md)；[真实数据 Smoke Test](./05_课程/06_Marine_AI_Lab/docs/TRASH_ICRA19_SMOKE_TEST.md) | V1.1 已上传；Trash-ICRA19 + YOLO 真实端到端流程已通过；支持 Dataset、Augment、Train、Compare、Test、Error Analysis，后续继续完善正式课程数据集与 Intel Mac 课堂测试 |

## 👩‍🏫 任课老师快速开始

如果你只是准备上课，通常按下面的顺序查看：

1. [课堂 Slide PDF](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_slides_zh.pdf)：课堂投影使用。
2. 对应的 *_teacher_notes.md：备课、时间安排、课堂提问和常见误区。
3. 对应的 *_zh.pdf：完整课程讲义或教师/学生阅读材料。
4. 如有实操，再打开对应的 .ipynb 和数据文件。
5. 先阅读每个 Lesson 文件夹中的 README.md，确认本课的文件关系、环境和运行方式。

每一节课的文件名不同，以上 Lesson 4 链接只是示例入口；请以[课程快速导航](#-课程快速导航)中的实际链接为准。不是每一节课都会包含 Notebook：Lesson 1 没有 .ipynb，Lesson 2 以轻量文本练习为主。

Lesson 1 课前还应查看[素材来源与手动下载清单](./05_课程/01_项目背景与目标/02_素材/manual_download_list.md)。该课 Slide 中有需要教师在公开来源处复核或替换的图表占位内容。

## 📄 常见文件说明

| 文件 | 用途 |
|---|---|
| *_slides_zh.pdf | 教师课堂投影使用的最终中文 Slide。 |
| *_slides_zh.tex | 中文 Slide 的 LaTeX 源文件；需要改 Slide 时优先修改它。 |
| *_zh.pdf | 完整课程讲义或阅读材料。 |
| *_zh.tex | 完整讲义的 LaTeX 源文件；当前 Lesson 2–5 的中文讲义源文件在仓库中。 |
| *.ipynb | Jupyter Notebook 实操材料；运行前要确认相对路径和环境。 |
| *_teacher_notes.md | 任课老师的教学节奏、提问、活动和常见错误说明。 |
| README.md | 当前课程或文件夹的说明、文件导航和使用边界。 |
| *.bib | 课件或课程使用的 BibTeX 文献引用。 |
| assets_manifest.csv | 图片和视觉素材的来源、许可或复核记录。 |
| source_register.csv | 公共文献与课程主张的统一来源登记表。 |
| *_QA.md | Slide、讲义或 Notebook 的编译、渲染和质量检查记录。 |
| *.csv | 课堂练习数据，例如 Lesson 3 的迷宫轨迹和 Lesson 4 的模拟海洋垃圾数据。 |

PDF 是课堂直接使用的输出文件；需要修改内容时，应回到对应的 .tex 源文件重新用 XeLaTeX 编译。第一课的中文完整讲义 PDF 已上传，但当前公开仓库没有对应的 lesson01_zh.tex，不要把 PDF 当作可编辑源文件。

## 🗂️ 仓库结构

~~~text
UCharm_AI_course/
├── README.md
├── .gitignore
│
├── 02_公共素材库/
│   ├── 图片/
│   │   ├── 开放许可/
│   │   └── 原始占位素材/
│   ├── 字体/
│   └── 授权与来源/
│
├── 03_公共文献与资料/
│   ├── 官方报告/
│   ├── 论文/
│   ├── references.bib
│   └── source_register.csv
│
├── 04_环境配置/
│   ├── English_Guide/
│   ├── 中文说明/
│   ├── environment.yml
│   ├── requirements.txt
│   ├── install_windows.bat
│   └── verify_environment.py
│
└── 05_课程/
    ├── 01_项目背景与目标/
    ├── 02_认识AI/
    ├── 03_机器学习与工具配置/
    ├── 04_数据分析与统计/
    └── 05_图像处理与计算机视觉/
~~~

每个 Lesson 会按需要包含 01_资料、02_素材、03_课件、04_课堂活动、05_Notebook、06_数据 和 07_输出；并不是每一课都会有全部子目录。Lesson 4 还保留了旧 Notebook 的 99_archive 归档目录，供课程组追溯历史版本。

## 📁 各文件夹说明

### 02_公共素材库

这里放跨 Lesson 共用的视觉和排版资源，包括开放许可海龟/海洋垃圾图片、原始占位素材、课程使用的 Noto Sans SC 字体，以及[授权与来源说明](./02_公共素材库/授权与来源/README.md)。

如果多个 Lesson 需要同一张图片或字体，优先在公共素材库统一维护，并在[素材授权记录](./02_公共素材库/授权与来源/README.md)或对应的 assets_manifest.csv 中保留来源和许可信息，不要在每一课复制出多个不一致版本。

### 03_公共文献与资料

这里保存课程通用的官方报告、论文、BibTeX 引用和来源登记：

- [文件夹说明](./03_公共文献与资料/README.md)；
- [公共 references.bib](./03_公共文献与资料/references.bib)；
- [统一 source_register.csv](./03_公共文献与资料/source_register.csv)；
- 官方报告和论文 PDF，用于教师备课、核对页码和理解来源。

公开仓库不等于可以任意再分发第三方全文。新增论文或报告前先确认许可证、出版社条款或官方公开条件；如果全文不适合公开，保留 DOI、URL、BibTeX 和来源说明，不要把本地全文直接提交到 GitHub。

### 04_环境配置

这是教师和学生共用的 Windows 环境配置入口，包含 Miniconda、Python、Jupyter、依赖包和环境检查：

- [中文安装指南 PDF](./04_环境配置/中文说明/install_guide_zh.pdf)；
- [English installation guide PDF](./04_环境配置/English_Guide/install_guide_en.pdf)；
- [environment.yml](./04_环境配置/environment.yml) 和 [requirements.txt](./04_环境配置/requirements.txt)；
- [install_windows.bat](./04_环境配置/install_windows.bat)；
- [verify_environment.py](./04_环境配置/verify_environment.py)；
- [中文步骤卡和截图](./04_环境配置/中文说明/screenshots/README.md)。

建议先按本目录的安装说明配置环境，再运行 Lesson 3 的 environment_check.ipynb。如果 OpenCV 安装有问题，不要让它阻塞 Lesson 3 的基础 Python、Pandas、Matplotlib 和 Jupyter 学习；先记录完整错误，再与课程组协商处理。

### 05_课程

这是老师平时最主要使用的目录。每一节课一个独立文件夹，里面按实际需要放置讲义、Slide、Notebook、课堂活动、数据、图片、Teacher Notes、References 和 QA 记录。

当前公开仓库中实际有 Lesson 1–5。Lesson 6–8 尚未创建正式课件目录，因此 README 中只把它们列为课程规划，不把它们写成已经完成的材料。

## 🧭 各 Lesson 内容索引

### Lesson 1 — 项目背景与目标

**主要内容**

从海洋垃圾、海龟误食与缠绕风险出发，把真实问题转成可以用数据、图像和 AI 原型逐步回答的项目挑战。课堂重点包括观察与推测、垃圾来源和路径、生态影响、项目边界、证据和人工复核。

**课堂使用**

- 课程说明：[Lesson 1 README](./05_课程/01_项目背景与目标/README.md)
- Slide：[中文课堂 Slide PDF](./05_课程/01_项目背景与目标/03_课件/zh/lesson01_slides_zh.pdf)
- Slide 源文件：[lesson01_slides_zh.tex](./05_课程/01_项目背景与目标/03_课件/zh/lesson01_slides_zh.tex)
- 完整讲义：[lesson01_zh.pdf](./05_课程/01_项目背景与目标/03_课件/zh/lesson01_zh.pdf)
- Teacher Notes：[课程教师说明](./05_课程/01_项目背景与目标/lesson01_teacher_notes.md)；[逐页 Slide 备注](./05_课程/01_项目背景与目标/03_课件/zh/lesson01_slides_zh_teacher_notes.md)
- 课堂活动：[lesson01_activity_pack.md](./05_课程/01_项目背景与目标/04_课堂活动/lesson01_activity_pack.md)
- 项目问题模板：[project_question_template.md](./05_课程/01_项目背景与目标/06_数据/project_question_template.md)
- QA：[lesson01_slides_QA.md](./05_课程/01_项目背景与目标/07_输出/lesson01_slides_QA.md)

本课不要求 Notebook。Slide 课前要查看[素材手动下载清单](./05_课程/01_项目背景与目标/02_素材/manual_download_list.md)，确认图表来源、许可和是否需要替换占位内容。

### Lesson 2 — 认识 AI

**主要内容**

从手机解锁、推荐系统、地图、聊天机器人和海洋垃圾识别等例子出发，区分规则程序、机器学习模型和生成式模型；认识符号主义、专家系统、机器学习、深度学习、计算机视觉、自然语言处理、Transformer 和生成式 AI。课程还介绍 Prompt、Context、Token、Hallucination、RAG、Agent、Tool use、Vibe Coding，以及验证、隐私、公平和版权边界。

**课堂使用**

- 课程说明：[Lesson 2 README](./05_课程/02_认识AI/README.md)
- Slide：[中文课堂 Slide PDF](./05_课程/02_认识AI/03_课件/zh/lesson02_slides_zh.pdf)
- Slide 源文件：[lesson02_slides_zh.tex](./05_课程/02_认识AI/03_课件/zh/lesson02_slides_zh.tex)
- 完整讲义：[lesson02_zh.pdf](./05_课程/02_认识AI/03_课件/zh/lesson02_zh.pdf)
- Teacher Notes：[课程教师说明](./05_课程/02_认识AI/lesson02_teacher_notes.md)；[逐页 Slide 备注](./05_课程/02_认识AI/03_课件/zh/lesson02_slides_zh_teacher_notes.md)
- 资料与来源：[lesson02_source_report.md](./05_课程/02_认识AI/01_资料/lesson02_source_report.md)
- QA：[lesson02_slides_zh_QA.md](./05_课程/02_认识AI/03_课件/zh/lesson02_slides_zh_QA.md)

本课没有正式 .ipynb；轻量文本练习位于 05_Notebook/，课堂活动和出口卡位于 04_课堂活动/、06_数据/ 与 07_输出/。

### Lesson 3 — 机器学习与工具配置

**主要内容**

用分类卡和迷宫理解特征、标签、样本、训练、测试、预测、过拟合、准确率和混淆矩阵；再用 Agent、Environment、State、Action、Reward、Policy 和 Episode 理解强化学习。课程后半部分完成 Windows 上的 Python、Jupyter 和数据分析包配置。

**课堂使用**

- 课程说明：[Lesson 3 README](./05_课程/03_机器学习与工具配置/README.md)
- Slide：[中文课堂 Slide PDF](./05_课程/03_机器学习与工具配置/03_课件/zh/lesson03_slides_zh.pdf)
- Slide 源文件：[lesson03_slides_zh.tex](./05_课程/03_机器学习与工具配置/03_课件/zh/lesson03_slides_zh.tex)
- 完整讲义：[lesson03_zh.pdf](./05_课程/03_机器学习与工具配置/03_课件/zh/lesson03_zh.pdf)
- Notebook：[hello_ai.ipynb](./05_课程/03_机器学习与工具配置/05_Notebook/hello_ai.ipynb)；[environment_check.ipynb](./05_课程/03_机器学习与工具配置/05_Notebook/environment_check.ipynb)
- 数据：[rl_maze_trace.csv](./05_课程/03_机器学习与工具配置/06_数据/rl_maze_trace.csv)
- Teacher Notes：[课程教师说明](./05_课程/03_机器学习与工具配置/lesson03_teacher_notes.md)；[逐页 Slide 备注](./05_课程/03_机器学习与工具配置/03_课件/zh/lesson03_slides_zh_teacher_notes.md)
- QA：[lesson03_slides_zh_QA.md](./05_课程/03_机器学习与工具配置/03_课件/zh/lesson03_slides_zh_QA.md)

建议至少提前一天在一台与学生相近的 Windows 电脑上运行[安装脚本](./04_环境配置/install_windows.bat)、[环境检查脚本](./04_环境配置/verify_environment.py)和两个 Notebook，并准备离线备用方案。

### Lesson 4 — 数据分析与统计

**主要内容**

从 Mean、Median、Mode、Range、Variance 和 Standard Deviation 开始，逐步学习 DataFrame、缺失值、分布、异常值、Bar Chart、Pie Chart、Histogram、Box Plot、Scatter Plot、Correlation、Linear Regression、ANOVA、PCA、K-means Clustering 和简单 groupby。最后用模拟海洋垃圾数据完成 Marine Debris Data Investigation，并练习写出有证据、有范围、有边界的结论。

**课堂使用**

- 课程说明：[Lesson 4 README](./05_课程/04_数据分析与统计/README.md)
- Slide：[中文课堂 Slide PDF](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_slides_zh.pdf)
- Slide 源文件：[lesson04_slides_zh.tex](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_slides_zh.tex)
- 完整讲义：[lesson04_zh.pdf](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_zh.pdf)
- Student Notebook：[lesson04_data_analysis_student.ipynb](./05_课程/04_数据分析与统计/05_Notebook/lesson04_data_analysis_student.ipynb)
- Teacher Notebook：[lesson04_data_analysis_teacher.ipynb](./05_课程/04_数据分析与统计/05_Notebook/lesson04_data_analysis_teacher.ipynb)
- 数据：[marine_debris_data.csv](./05_课程/04_数据分析与统计/06_数据/marine_debris_data.csv)、[marine_debris_sample.csv](./05_课程/04_数据分析与统计/06_数据/marine_debris_sample.csv)
- 数据字典：[data_dictionary.md](./05_课程/04_数据分析与统计/06_数据/data_dictionary.md)
- Teacher Notes：[课程教师说明](./05_课程/04_数据分析与统计/lesson04_teacher_notes.md)；[逐页 Slide 备注](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_slides_zh_teacher_notes.md)
- QA 与执行记录：[讲义 QA](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_zh_QA.md)、[Slide QA](./05_课程/04_数据分析与统计/03_课件/zh/lesson04_slides_zh_QA.md)、[Notebook 执行检查](./05_课程/04_数据分析与统计/07_输出/notebook_execution_check.md)
- 高级内容报告：[LESSON4_ADVANCED_UPDATE_REPORT.md](./05_课程/04_数据分析与统计/LESSON4_ADVANCED_UPDATE_REPORT.md)
- 历史版本：[旧 Notebook 归档](./05_课程/04_数据分析与统计/05_Notebook/99_archive/old_notebooks_20260808/)

Student 版本用于课堂自己操作，Teacher 版本用于备课、答案、演示和 QA；旧单一 Notebook 已在验证后移除。CSV 与五个 Part Challenge 数据集都是模拟教学数据，不代表真实海滩或全球海洋垃圾统计；具体边界请先看数据字典。

### Lesson 5 — 图像处理与计算机视觉

**主要内容**

本课用“Image → Pixels → Colour → Simplify → Separate objects → Find objects → Measure → Count”的路线理解计算机视觉，覆盖 Pixel、RGB、Channels、HSV、Grayscale、Colour Space、Histogram、Threshold、Binary、Connected Components、Label、Counting、Bounding Box、Area、Centroid、Orientation 和 Skeleton，并连接到海洋垃圾识别的 Final Challenge。

**课堂使用**

- 课程说明：[Lesson 5 README](./05_课程/05_图像处理与计算机视觉/README.md)
- Slide：[中文课堂 Slide PDF](./05_课程/05_图像处理与计算机视觉/03_课件/zh/lesson05_slides_zh.pdf)
- Slide 源文件：[lesson05_slides_zh.tex](./05_课程/05_图像处理与计算机视觉/03_课件/zh/lesson05_slides_zh.tex)
- 完整讲义：[lesson05_zh.pdf](./05_课程/05_图像处理与计算机视觉/03_课件/zh/lesson05_zh.pdf)
- Student Notebook：[lesson05_image_processing_student.ipynb](./05_课程/05_图像处理与计算机视觉/05_Notebook/lesson05_image_processing_student.ipynb)
- Teacher Notebook：[lesson05_image_processing_teacher.ipynb](./05_课程/05_图像处理与计算机视觉/05_Notebook/lesson05_image_processing_teacher.ipynb)
- Notebook 使用说明：[Notebook README](./05_课程/05_图像处理与计算机视觉/05_Notebook/README.md)
- Teacher Notes：[lesson05_slides_zh_teacher_notes.md](./05_课程/05_图像处理与计算机视觉/03_课件/zh/lesson05_slides_zh_teacher_notes.md)
- QA：[lesson05_QA.md](./05_课程/05_图像处理与计算机视觉/03_课件/zh/lesson05_QA.md)

状态为“开发中”的原因不是没有课件，而是公开版仍需单独确认 Practical 参考图像及相关素材的再分发许可。当前 GitHub 版本没有公开 Lesson 5 的 02_素材/ 文件夹；教师使用 Notebook 前，应先按课程组的授权安排准备素材或替换为已核验的公开素材。不要把未获许可的本地图片直接补传到公开仓库。

## 🧩 课程整体学习路线

| 阶段 | 主题 | 当前状态 |
|---|---|---|
| Lesson 1 | 真实问题与项目目标 | 已上传 |
| Lesson 2 | 认识人工智能 | 已上传 |
| Lesson 3 | 机器学习与强化学习基础、工具配置 | 已上传 |
| Lesson 4 | 数据分析与统计 | 已上传 |
| Lesson 5 | 图像处理与计算机视觉 | 🚧 开发中 |
| Lesson 6 | 预训练模型与海洋垃圾识别 | 规划中；当前没有正式材料 |
| Lesson 7 | AI 协作开发与 MVP | 规划中；当前没有正式材料 |
| Lesson 8 | 测试、展示与 Demo Day | 规划中；当前没有正式材料 |

Lesson 6–8 目前没有对应的正式文件夹或课件。本表用于说明课程整体路线，不代表这些课已经可以从仓库直接授课。

## 🤝 教师协作与更新

### 如果只是查看课件

直接使用 GitHub 中的 PDF、Teacher Notes 和 Notebook。课堂投影优先使用 *_slides_zh.pdf，完整阅读材料使用 *_zh.pdf。

### 如果需要修改 Slide

不要直接修改 PDF。修改同一目录下的 *_slides_zh.tex，使用 XeLaTeX 重新编译，并检查对应的 *_QA.md。编译后的 PDF 才是课堂投影版本。

### 如果需要修改讲义

对于仓库中存在的讲义源文件，修改对应的 *_zh.tex，再用 XeLaTeX 生成 PDF。第一课的中文完整讲义目前只有公开 PDF，没有对应的 lesson01_zh.tex；需要修改时请先向课程负责人取得确认过的源文件，不要从 PDF 反向改写。

### 如果需要修改 Notebook

修改对应的 .ipynb。提交前执行：

~~~text
Restart Kernel → Run All
~~~

确认 Teacher Notebook 从第一格到最后一格可以运行，所需的图片和 CSV 都能找到，并检查输出没有残留错误。Student Notebook 的空白 Challenge 不应阻断后续 Part；Lesson 5 还要确认公开素材已经按许可准备好。

### 修改前与修改后

修改前先获取其他老师的最新版本：

~~~bash
git pull --ff-only origin main
~~~

修改后只添加本次真正修改的文件，不要直接把整个本地项目 git add .：

~~~bash
git status
git add -- README.md "05_课程/对应的 Lesson 文件夹或文件"
git commit -m "Describe the course material update"
git push origin main
~~~

如果 GitHub 提示远程有新提交，先停止提交并与课程组确认差异；不要使用 git push --force。

## ✅ 课程文件更新约定

1. 不要直接删除其他老师的文件。
2. 修改前先 git pull，确认自己基于最新版本工作。
3. 不要创建大量 final、final2、new、new_new 等重复版本。
4. 正式版本直接维护当前标准文件名。
5. 需要保留重大历史版本时，放入已有的 archive 目录，并写清版本说明。
6. Slide 修改 .tex，不要只替换 PDF。
7. Notebook 提交前必须 Restart Kernel → Run All。
8. 新增外部图片时记录作者、来源、许可证和访问日期。
9. 新增论文、报告或数据时记录 DOI、URL、许可证和使用边界。
10. 不要上传 API key、密码、token、Cookie、账号信息或其他敏感资料。

## ☑️ 上课前 5 分钟检查

- [ ] Slide PDF 能正常打开。
- [ ] Teacher Notes 已看过，知道本课时间节奏。
- [ ] 完整讲义或学生阅读材料已准备好。
- [ ] Notebook 能打开；如有实操，已确认图片和 CSV 存在。
- [ ] Jupyter 环境正常，Notebook 已测试 Restart Kernel → Run All。
- [ ] 课堂活动需要的打印材料已准备。
- [ ] 课堂需要的网站可以访问；若使用网络 AI 工具，已确认学生设备可以登录。
- [ ] 必要的开放许可素材已提前下载，并且来源记录完整。

如果发现一个文件的来源、版权、运行依赖或内容状态不清楚，先查看该 Lesson 的 README、Teacher Notes、assets_manifest.csv、source_register.csv 和 QA 记录，再向课程负责人确认，不要为了赶课直接把不明文件公开上传。
