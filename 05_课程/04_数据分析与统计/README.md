# 第 4 课：数据分析与统计

## 本课定位

本课把“数据侦探”做成一条明显的五级阶梯：

1. 认识数据：从 5 个数字开始；
2. 描述数据：Mean、Median、Mode、Range、Variance、Standard Deviation；
3. 画图看数据：Bar Chart、Pie Chart、Histogram、Box Plot、Scatter Plot；
4. 比较数据：Missing Value、Outlier、Correlation、时间趋势和简单 Groupby；
5. 发现规律：完成“哪个海滩最需要优先清理”的 Mini Project。

## 文件导航

- `03_课件/zh/lesson04_zh.tex`、`lesson04_zh.pdf`：重新组织后的中文讲义；
- `03_课件/zh/lesson04_slides_zh.tex`、`lesson04_slides_zh.pdf`：与 Notebook 同步的课堂 Slide；
- `03_课件/zh/lesson04_slides_zh_teacher_notes.md`：Slide 到 Notebook Experiment 的逐页课堂脚本；
- `05_Notebook/lesson04_data_analysis.ipynb`：本课唯一主 Notebook，教师和学生使用同一个文件；
- `06_数据/marine_debris_data.csv`：120 行模拟教学数据；
- `06_数据/data_dictionary.md`：每列含义、单位、特殊记录、来源与限制；
- `05_Notebook/99_archive/old_notebooks_20260808/`：旧学生版、教师版、演示版及其说明，作为可恢复历史归档；
- `03_课件/zh/*_QA.md`：讲义和 Slide 检查记录；
- `07_输出/notebook_execution_check.md`：Restart Kernel and Run All 执行检查记录。

## 启动和运行

建议从 `05_Notebook/` 文件夹启动 JupyterLab，打开 `lesson04_data_analysis.ipynb`。Notebook 同时支持从 Lesson 4 根目录启动，因为它会尝试项目内的相对路径候选；不使用任何 `C:\Users\...` 绝对路径。

课堂上每个主要段落都使用“先预测 - 再运行 - 观察 - 解释 - 连接项目”的节奏。完成课堂后选择 **Restart Kernel and Run All**，从第一格到最后一格运行一次。

## 数据边界

CSV 明确标记为 `simulated_teaching_data`，不是 NOAA 数据子集，也不代表真实海滩污染趋势。学生的结论必须写出数据范围和限制；真实项目还要记录调查面积、天气、潮汐、观察者、重复调查和分类规则。
