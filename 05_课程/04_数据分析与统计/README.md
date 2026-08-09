# Lesson 4：数据分析与统计

## 课程定位

本课约 3 小时，从小数字和基础统计开始，逐步进入两个变量的 Correlation 与 Linear Regression、多个组的 ANOVA、多特征数据的 PCA，以及没有 Label 时的 K-means Clustering。

课堂节奏固定为：

QUESTION → PREDICT → RUN → OBSERVE → EXPLAIN → CONNECT

学生不需要先学习复杂公式。每个新概念先回答“它在帮助我们解决什么问题”，再在 Notebook 中做一个小实验。

## 主要文件

- 讲义：03_课件/zh/lesson04_zh.tex 和 lesson04_zh.pdf
- 课堂 Slide：03_课件/zh/lesson04_slides_zh.tex 和 lesson04_slides_zh.pdf
- Slide 教师备注：03_课件/zh/lesson04_slides_zh_teacher_notes.md
- 唯一主 Notebook：05_Notebook/lesson04_data_analysis.ipynb
- 教学数据：06_数据/marine_debris_data.csv
- 数据字典：06_数据/data_dictionary.md
- 执行后的 Notebook：07_输出/executed/lesson04_data_analysis_executed.ipynb
- 执行记录：07_输出/notebook_execution_check.md
- 高级内容开发报告：LESSON4_ADVANCED_UPDATE_REPORT.md

旧版 Student / Teacher / Demo Notebook 已移动到 05_Notebook/99_archive，不删除原始数据或参考资料。

## Notebook 结构

1. 基础描述统计：Mean、Median、Mode、Range、Variance、Standard Deviation；
2. 数据身份、DataFrame、Missing Value；
3. Bar Chart、Pie Chart、Histogram、bins、Box Plot、Outlier；
4. Scatter Plot、Positive / Negative / No clear、Strong / Weak、Correlation coefficient；
5. Outlier 对 r 的影响、Correlation 不等于 Causation、Groupby；
6. Linear Regression：输入/输出、回归线、Slope、Intercept、Prediction、Error 与边界；
7. ANOVA：组间差异、组内波动、p-value 直觉；
8. PCA：多 features、Standardize、PC1、PC2、解释边界；
9. Clustering：无标签散点、K=3、最近中心、更新、改变 K；
10. PCA + K-means 与 Marine Debris Data Investigation 综合挑战。

## 运行方式

建议从 05_Notebook 目录启动 JupyterLab。Notebook 使用相对路径，也支持从 Lesson 4 根目录启动。课堂结束必须执行 Restart Kernel → Run All，确认 103 个 Cell 从头到尾成功。

依赖 SciPy 和 scikit-learn，具体版本见项目根目录 04_环境配置/requirements.txt 与 environment.yml。

## 数据边界

marine_debris_data.csv 明确标记为 Synthetic Teaching Dataset。它不是 NOAA 观测数据，不代表真实海滩，也不能支持全球海洋垃圾或清理优先级的现实结论。异常记录、缺失值、派生表和字段限制见 data_dictionary.md。
