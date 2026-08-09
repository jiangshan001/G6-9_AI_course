# Lesson 4 Slide QA

检查日期：2026-08-09

| 检查项 | 结果 | 记录 |
|---|---|---|
| XeLaTeX 至少编译两次 | PASS | 正式 PDF 连续两次 XeLaTeX 编译成功并覆盖原文件 |
| 页面比例 | PASS | 16:9，453.54 × 255.12 pt |
| 页面编号 | PASS | 页脚为当前页 / 总页数，正式文件为 x/67 |
| 中文字体 | PASS | ctexbeamer + Fandol 字体正常 |
| 基础统计 | PASS | Slide 4–21，Mean、Median、Mode、Range、Variance、SD |
| 图表选择 | PASS | Bar、Pie、Histogram、bins、Box Plot |
| Correlation | PASS | Slide 22–33，方向、强弱、r 的先定义、Outlier、Causation |
| Linear Regression | PASS | Slide 34–40，输入/输出、回归线、斜率、预测、误差与边界 |
| ANOVA | PASS | Slide 41–48，组间/组内、p-value 先定义、边界 |
| PCA | PASS | Slide 49–55，features、Standardize、PC1/PC2、非分类器 |
| Clustering | PASS | Slide 56–63，K-means 分配/更新、K、无标签 |
| 综合挑战 | PASS | Slide 64–67，证据链和 Run All |
| 表格自动换行 | PASS | 使用 tabularx、p{}、固定顶部对齐列 |
| Overfull / Underfull | PASS | 最终测试日志无有效 Overfull/Underfull；小于 3 pt 的排版噪声由 hfuzz 控制 |
| 图片 | PASS | Pie Chart 和 Box Plot 均嵌入；路径相对 assets |
| 数据和引用 | PASS | 数据字典、BIOE70037 参考课件和 SciPy/sklearn 参考已登记 |
| Slide ↔ Notebook 顺序 | PASS | 逐页备注按 Cell 1–103 映射；Regression 为 Cell 61–70 |

| 观众页右下角标注 | PASS | Slide TeX 已删除素材、来源和 Q1/Q3/IQR 等非课堂正文标注；来源仍在 manifest/references |

## 视觉抽查

已抽查封面、基础统计、DataFrame、Pie/Box、Scatter、ANOVA、PCA、K-means 和 Final Challenge 页面。白底、深蓝标题、蓝绿色强调、细标题线和页码与 Lesson 1–3 保持一致。
