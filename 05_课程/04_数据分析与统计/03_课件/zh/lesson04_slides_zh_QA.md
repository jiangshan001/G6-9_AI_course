# Lesson 4 Slide QA

| 检查项 | 结果 | 记录 |
|---|---|---|
| XeLaTeX 编译至少两次 | PASS | 两次编译成功；24 页；见 `lesson04_slides_zh_compile.log` |
| PDF 页面比例为 16:9 | PASS | `453.54 x 255.12 pt` |
| 页面编号为 `当前页/总页数` | PASS | 抽查页面显示 `x/24` |
| 中文字体可显示 | PASS | Fandol 字体正常显示中文 |
| Mean / Median / Mode / Range | PASS | Experiments 1--5 |
| Variance / Standard Deviation | PASS | Experiment 6 |
| DataFrame / Missing Value | PASS | Experiments 7--8 |
| Bar / Pie / Histogram / bins | PASS | Experiments 9--11 |
| Box Plot / Outlier | PASS | Experiments 12--13 |
| Scatter / Correlation / Groupby / 时间趋势 | PASS | Experiments 14--17 |
| Mini Project 与 Notebook 顺序一致 | PASS | Slides 21--24 对应 Mini Project、结论、Exit Ticket、下一步 |
| 表格自动换行、顶部对齐 | PASS | 使用 `tabularx`、`p{}` 和顶部对齐列定义 |
| 无 overfull / underfull 文字盒 | PASS | 最终日志未发现 `Overfull` 或 `Underfull` |
| 无缺失图片 | PASS | 已核验 `assets/l4_pie_chart.png` 与 `l4_box_plot.png` 均能嵌入并渲染 |
| 图片来源可追溯 | PASS | 来源页、许可和饼图裁剪说明登记在 assets manifest、references 与 Teacher Notes |
| Notebook Experiment 编号一致 | PASS | 已逐项对照 Teacher Notes 和 51-cell Notebook |
