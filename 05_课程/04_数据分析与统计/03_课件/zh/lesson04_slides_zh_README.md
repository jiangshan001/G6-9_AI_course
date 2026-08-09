# Lesson 4 Classroom Slides

## 输出

- `lesson04_slides_zh.tex`：XeLaTeX / ctexbeamer / 16:9 中文课堂 Slide；
- `lesson04_slides_zh.pdf`：与主 Notebook 同步的课堂投影版；
- `lesson04_slides_zh_teacher_notes.md`：Slide 页码到 Notebook cell/Experiment 的课堂脚本；
- `lesson04_slides_zh_references.bib`：概念和数据来源登记；
- `lesson04_slides_zh_assets_manifest.csv`：素材清单；
- `lesson04_slides_zh_QA.md`：编译、渲染和同步检查记录。

## 同步原则

Slide 只讲概念、问题、预测和观察，不堆 Python 代码；具体代码放在唯一主 Notebook `../../05_Notebook/lesson04_data_analysis.ipynb`。课堂节奏按下面的顺序循环：

`Slide 概念 → 打开 Notebook Experiment → 先预测 → 运行 → 看图/数字 → Slide 总结 → 下一 Experiment`。

Experiment 1--6 对应数字统计；Experiment 7--8 对应 DataFrame 和缺失值；Experiment 9--13 对应类别图、分布图和离群值；Experiment 14--17 对应散点图、相关、Groupby 和时间趋势；最后进入 Mini Project。

## 编译

从本目录运行 XeLaTeX 两次：

```powershell
xelatex -interaction=nonstopmode -halt-on-error lesson04_slides_zh.tex
xelatex -interaction=nonstopmode -halt-on-error lesson04_slides_zh.tex
```

主要流程图仍使用 inline TikZ；Bar Chart 页保留 TeX 示意，Pie Chart 和 Box Plot 页使用 `assets/` 中的下载素材。图片来源、许可和裁剪说明记录在 `lesson04_slides_zh_assets_manifest.csv`、`lesson04_slides_zh_references.bib` 与 Teacher Notes 中。
