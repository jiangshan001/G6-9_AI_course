# Lesson 4 Notebook 执行检查

执行日期：2026-08-08

## 执行方式

- 工作目录：`05_课程/04_数据分析与统计/05_Notebook`
- 命令：`py -3.13 -m jupyter nbconvert --to notebook --execute --ExecutePreprocessor.timeout=120 --ExecutePreprocessor.kernel_name=python3 --output-dir=../07_输出/executed --output=lesson04_data_analysis_executed.ipynb lesson04_data_analysis.ipynb`
- 目标：等同于 Restart Kernel 后从第一格运行到最后一格。

## 结果

- 状态：PASS
- 总单元：51
- Markdown 单元：30
- Code 单元：21
- 执行计数：1–21，连续无跳号
- 输出对象：26
- Python 错误：0
- 绝对路径依赖：0；Notebook 使用相对路径候选读取 `06_数据/marine_debris_data.csv`
- Cell id：51 个单元均已补齐
- 执行结果：`07_输出/executed/lesson04_data_analysis_executed.ipynb`

## 数据核对

- CSV 行数：120（不含表头）
- CSV 列数：10
- 海滩：4 个
- 垃圾类别：6 个
- 缺失重量：1 条，保留为缺失值供课堂讨论
- 暴雨标记记录：6 条，保留 `after_storm` 备注供 Outlier 讨论

Windows Anaconda/Jupyter 在控制台产生了 Proactor event-loop 运行时提示，但没有影响执行，也没有生成 Notebook 错误输出。
