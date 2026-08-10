# Lesson 4 教师备注

## 课程目标

本课约 180 分钟，教师使用完整答案 Notebook，学生使用对应的 Student Notebook：

- `05_Notebook/lesson04_data_analysis_teacher.ipynb`
- `05_Notebook/lesson04_data_analysis_student.ipynb`

旧的单一 `lesson04_data_analysis.ipynb` 已在正式 Student / Teacher 文件验证后移除，不用于新课堂。

学生需要能够：

- 用 Mean、Median、Mode、Range、Variance 和 Standard Deviation 描述一组数据；
- 根据问题选择 Bar Chart、Pie Chart、Histogram、Box Plot 和 Scatter Plot；
- 解释 Positive、Negative、No clear、Strong、Weak 和 Correlation coefficient；
- 说出 Correlation 不等于 Causation，并能举出隐藏变量例子；
- 用 Linear Regression 解释输入 X、输出 y、回归线、slope、intercept、prediction 和 error，并知道它不能证明因果或支持随意外推；
- 解释 ANOVA 比较组间差异和组内波动，理解 p-value 的基础直觉；
- 说出 PCA 是帮助观察高维数据的重新组合方向，不是分类器；
- 说出 Clustering 没有 Label，K-means 会重复分配点和更新中心；
- 用 DATA → EVIDENCE → INTERPRETATION → DECISION 写一条有边界的建议。

## 分段时间

| 时间 | 内容 | Notebook 区域 |
|---:|---|---:|
| 0–8 分钟 | 课程节奏与 Notebook 规则 | 开场与统一导入 |
| 8–45 分钟 | 基础统计、图表、缺失值、异常值 | Part A 教学 → Part A Challenge |
| 45–80 分钟 | Scatter、Correlation、r、因果限制、Groupby | Part B 教学 → Part B Challenge |
| 80–105 分钟 | Linear Regression：回归线、斜率、预测和误差 | Part B 教学后半段与 Challenge 回顾 |
| 105–130 分钟 | ANOVA | Part C 教学 → Part C Challenge |
| 130–155 分钟 | PCA | Part D 教学 → Part D Challenge |
| 155–172 分钟 | K-means 与 PCA + Clustering | Part E 教学 → Part E Challenge |
| 172–180 分钟 | Part Challenge 汇总、Final Integrated Challenge 与退出检查 | Final Integrated Challenge |

## 使用细节

逐页 Slide → Notebook 对应关系、建议提问、预期观察、常见误解和过渡语句见：

03_课件/zh/lesson04_slides_zh_teacher_notes.md

教师注意：

1. Teacher Notebook 每个非空代码 Cell 顶部都有“教师讲解”中文注释；先用注释说清本格目标和逻辑，再带学生分段运行；
2. Cell 1–3 是 Markdown 规则，Cell 4 才是统一导入；
3. 先让学生预测，再运行代码；不要直接跳到结果；
4. Linear Regression 只讲趋势估计、范围内预测和误差，不讲最小二乘手算、R²、显著性或多元回归；
5. ANOVA 只讲整体差异和 p-value 直觉，不讲 Tukey、MANOVA 或 F 分布推导；
6. PCA 不讲 eigenvalue、eigenvector、covariance matrix 和矩阵分解；
7. K-means 不讲优化证明和复杂 K 选择，只改变 K 观察结果；
8. 模拟数据必须始终标注为模拟数据；
9. 看到缺失值或异常值先问来源，不要自动填 0 或删除。

## 课后检查

教师版执行 Restart Kernel → Run All，检查输出图表、相对路径、SciPy 和 scikit-learn 依赖，以及随机种子 random_state=7。Student 版的空白 Challenge Cell 不应阻断后续 Part；详细结果见 `lesson04_notebook_QA.md`。
