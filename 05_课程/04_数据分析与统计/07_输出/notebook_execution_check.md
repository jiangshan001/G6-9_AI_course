# Lesson 4 Notebook 执行检查

> 说明：本文件保留的是拆分前单一 Notebook 的历史执行记录；旧文件已移除。Student / Teacher 拆分后的当前 QA 请看 `../lesson04_notebook_QA.md`。

执行日期：2026-08-09

## 执行方式

工作目录：05_Notebook

命令：

    py -3.13 -m jupyter nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=180 --ExecutePreprocessor.kernel_name=python3 lesson04_data_analysis_teacher.ipynb

这相当于 Restart Kernel 后从第一格运行到最后一格。

## 结果

- 状态：PASS
- 总 Cell：103
- Markdown Cell：57
- Code Cell：46
- Python error output：0
- 执行顺序：1 → 103，连续完成
- 执行结果：07_输出/executed/lesson04_data_analysis_executed.ipynb

## 路径检查

- Notebook 没有使用 C:\Users\... 绝对数据路径。
- CSV 通过相对路径候选查找：
  - ../06_数据/marine_debris_data.csv
  - 06_数据/marine_debris_data.csv
  - 05_课程/04_数据分析与统计/06_数据/marine_debris_data.csv
- 当前正式文件为：05_Notebook/lesson04_data_analysis_student.ipynb 与 lesson04_data_analysis_teacher.ipynb。

## 依赖检查

执行环境为 Python 3.13。实际课堂环境的目标依赖写入 04_环境配置/requirements.txt 和 environment.yml：

- numpy
- pandas
- matplotlib
- scipy
- scikit-learn
- jupyter / nbconvert / nbformat / ipykernel

Notebook 在导入 scikit-learn 前固定 OMP_NUM_THREADS=1，并在 PCA 和 K-means 中使用固定 random_state=7，保证课堂结果可重复。

## 数值和图表检查

- Mean、Median、Mode、Range、Variance、Standard Deviation Cell 均有输出。
- Bar Chart、Pie Chart、Histogram bins=5/10/20、Box Plot 均有输出。
- Correlation 使用 Scatter Plot 和 pearsonr；Outlier Challenge 计算加入极端点前后的 r。
- Linear Regression 使用 visitor_count 预测 item_count，分别检查回归线、Slope、Intercept、Prediction 和 Error；预测输入保持在已有调查范围内。
- ANOVA 使用三个海滩的 f_oneway；输出 F 和 p。
- PCA 输出 PC1、PC2 的 explained variance ratio，并生成二维 Scatter Plot。
- K-means 输出 K=3 的标签和中心，并比较 K=2、3、4、5。
- PCA + K-means 生成最终二维探索图。

PowerShell/Jupyter 可能打印 Windows Proactor event-loop warning；它不是 Notebook error，也没有写入 error output。
