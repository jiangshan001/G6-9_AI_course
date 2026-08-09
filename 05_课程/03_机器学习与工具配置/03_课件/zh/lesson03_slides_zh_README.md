# Lesson 3 Classroom Slides

## 输出

- `lesson03_slides_zh.tex`：XeLaTeX / ctexbeamer / 16:9 中文课堂 Slide；
- `lesson03_slides_zh.pdf`：课堂投影版 PDF；
- `lesson03_slides_zh_teacher_notes.md`：按最终页码编写的教师备注；
- `lesson03_slides_zh_references.bib`：概念和项目来源登记；
- `lesson03_slides_zh_assets_manifest.csv`：本 Slide 使用的素材清单；
- `lesson03_slides_zh_QA.md`：编译和视觉检查记录。

## 叙事结构

1. 从学生自己分类垃圾开始，给 sample、feature、label、training、prediction 命名；
2. 用照片分类、二分类/多分类、confidence、回归和互动题建立监督学习直觉；
3. 用训练/验证/测试、没见过的数据、过拟合、欠拟合、准确率和错误模式解释模型为什么会犯错；
4. 用“海龟清洁机器人走迷宫”的奖惩故事引出 Agent、Environment、State、Action、Reward、Policy、Episode、Exploration、Exploitation；
5. 连接 Python/Jupyter 工具配置，明确后续图像识别主要是计算机视觉 + 监督学习/预训练模型，而不是强化学习。

## 编译

从本目录运行 XeLaTeX 两次：

```powershell
xelatex -interaction=nonstopmode -halt-on-error lesson03_slides_zh.tex
xelatex -interaction=nonstopmode -halt-on-error lesson03_slides_zh.tex
```

Slide 3 的课堂卡片、流程图和迷宫图仍由 TeX 绘制；Classification、Confidence、Regression 页另外使用 `assets/` 中的三张公开素材。素材来源、许可和下载日期记录在 `lesson03_slides_zh_assets_manifest.csv`、`lesson03_slides_zh_references.bib` 与 Teacher Notes 中。
