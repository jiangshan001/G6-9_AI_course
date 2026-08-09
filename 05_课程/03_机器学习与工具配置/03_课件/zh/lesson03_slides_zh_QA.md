# Lesson 3 Slide QA

本文件记录最终输出后的检查结果。编译和渲染完成后更新“结果”列；任何失败项都必须在交付前修复。

| 检查项 | 结果 | 记录 |
|---|---|---|
| XeLaTeX 编译至少两次 | PASS | 两次编译成功；32 页；见 `lesson03_slides_zh_compile.log` |
| PDF 页面比例为 16:9 | PASS | `453.54 x 255.12 pt`，与 Lesson 1/2 相同 |
| 页面编号为 `当前页/总页数` | PASS | 抽查首页、概念页、RL 页和末页，显示 `x/32` |
| 中文字体可显示 | PASS | Fandol 字体正常显示中文 |
| 训练/验证/测试、过拟合、欠拟合、准确率 | PASS | 已覆盖并连接到“没见过的数据”考试比喻 |
| Classification / Regression 互动题 | PASS | 已覆盖二分类、多分类、confidence 与四道判断题 |
| 强化学习奖惩迷宫、六个术语、探索/利用 | PASS | 奖励 +1/+10、-5、-10、-0.1；术语和路线选择均已覆盖 |
| 后续图像识别不是强化学习 | PASS | 项目连接页明确为计算机视觉 + 监督学习/预训练模型 |
| 表格使用顶部对齐可换行列 | PASS | 使用 `tabularx`、`p{}` 和顶部对齐列定义 |
| 无 overfull / underfull 文字盒 | PASS | 最终日志未发现 `Overfull` 或 `Underfull` |
| 无缺失图片 | PASS | 已核验 `assets/l3_classification_cat_dog.jpg`、`l3_confidence_gauge.png`、`l3_linear_regression.png` 均能嵌入并渲染 |
| 图片来源可追溯 | PASS | 来源页、许可和下载日期登记在 assets manifest、references 与 Teacher Notes |
| 教室投影字号可读 | PASS | 已渲染抽查封面、Confidence、Accuracy、RL 术语、项目连接和参考页 |

## 本次视觉修订复核（2026-08-08）

- Slide 3：将分类卡片与提问框收窄到同一组居中区域，减少两侧空隙。
- Slide 7：放大 Classification 左侧照片，保留说明文字与右侧流程。
- Slide 17：表格居中，`课堂追问` 独立放在表格下方；重新编译后无纵向溢出。
- Slide 25：双语表头改为单元格内的左对齐双行文本，和正文列严格对齐。
- Slide 30：放大项目核心总结，保留五步流程和边缘相连箭头。
- 复查页：3、7、17、25、30；PDF 共 32 页，页面尺寸仍为 `453.54 x 255.12 pt`。
