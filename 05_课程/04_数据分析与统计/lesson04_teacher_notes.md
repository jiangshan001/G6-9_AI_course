# 第 4 课教师说明

## 学习目标

学生能够：

- 解释 Mean、Median、Mode、Range、Variance 和 Standard Deviation 的直观意义；
- 区分 row、column、head、shape 和缺失值；
- 区分 Bar Chart、Pie Chart、Histogram、Box Plot 和 Scatter Plot 的问题类型；
- 观察 Distribution、Outlier、Missing Value 和简单时间趋势；
- 用简单的 `groupby` 按海滩比较平均件数和总件数；
- 看到相关关系时主动写出“不能单独证明因果”；
- 用“观察 + 范围 + 下一步”写出一条不夸大的结论。

## 建议节奏（120 分钟）

| 时间 | Slide / Notebook | 课堂动作 |
|---:|---|---|
| 0--8 | Slide 1--2 | 说明 Concept → Code → Observe → Think，打开唯一主 Notebook |
| 8--28 | Slide 3--8 / Experiment 1--6 | 手算与运行 Mean、Median、Mode、Range、Variance、Standard Deviation |
| 28--40 | Slide 9--11 / Experiment 7--8 | 读取 CSV，认识 DataFrame，检查 Missing Value |
| 40--68 | Slide 12--16 / Experiment 9--13 | Bar、Pie、Histogram、bins、Box Plot、Outlier |
| 68--88 | Slide 17--20 / Experiment 14--17 | Scatter、Correlation、Groupby、时间趋势 |
| 88--110 | Slide 21--22 / Mini Project | 选证据、画图、写有边界的清理优先级结论 |
| 110--120 | Slide 23--24 / Exit Ticket | Restart Kernel and Run All，回收五个问题 |

## 课堂执行规则

1. 每个 Experiment 先停在 Markdown 问题处，让学生口头预测；
2. 运行后先让学生描述“看见了什么”，再补充术语；
3. 解释必须同时说数据范围、单位和限制；
4. 空白不自动等于 0，离群值不自动删除，相关不自动等于因果；
5. 只有在最后的 Mini Project 才使用 `groupby`，避免一开始就把大表格和复杂语法压给学生。

## 常见错误

- 平均数、中位数和众数混淆；
- 中位数没有先排序；
- 把条形图和直方图当成同一种图；
- bins 改变后以为数据本身改变了；
- 把箱线图的远点当成错误并删除；
- 把 `NaN` 当成 0；
- 把游客数量与垃圾件数的相关写成因果；
- 把模拟 CSV 的结果写成真实海滩新闻。

## 运行前检查

- 先在教师电脑上打开 `05_Notebook/lesson04_data_analysis.ipynb`；
- 确认 `06_数据/marine_debris_data.csv` 存在；
- 从第一格执行到最后一格；
- 确认图表可显示、字体可读、学生能看到相对路径；
- 保存执行检查结果，不要把执行后的输出当作新的教学源文件。
