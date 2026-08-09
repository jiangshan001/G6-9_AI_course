# Lesson 4 讲义 QA

| 检查项 | 结果 | 记录 |
|---|---|---|
| XeLaTeX 编译至少两次 | PASS | 三次 XeLaTeX + BibTeX 流程成功；6 页；见 `lesson04_zh_compile.log` |
| 保留公共报告模板、字体、页眉页脚 | PASS | 继续使用 `report_zh_preamble.tex` |
| 讲义与主 Notebook 五级结构对应 | PASS | Level 1--5 与主 Notebook 顺序一致 |
| 讲清 Mean、Median、Mode、Range | PASS | 统计量章节和互动预测 |
| 讲清 Variance、Standard Deviation | PASS | 使用“平均数相同、分散不同”两组数据 |
| 讲清图表差别、Distribution、Outlier、Missing Value | PASS | 图表选择、分布、异常和清洗边界均已覆盖 |
| 讲清 Correlation ≠ Causation | PASS | 明确写出因果不能由相关单独证明 |
| 讲清 Groupby 和诚实结论 | PASS | 三步拆解 Groupby，并加入范围与下一步 |
| 无 overfull / underfull 文字盒 | PASS | 最终日志未发现 `Overfull` 或 `Underfull` |
| 引用与数据身份声明存在 | PASS | BibTeX 成功；数据身份和限制与 `data_dictionary.md` 一致 |
