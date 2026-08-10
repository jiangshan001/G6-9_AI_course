# Lesson 4 Classroom Slides

## 输出

- lesson04_slides_zh.tex：XeLaTeX、ctexbeamer、16:9 中文课堂 Slide
- lesson04_slides_zh.pdf：67 页课堂 Slide
- lesson04_slides_zh_teacher_notes.md：Slide → Notebook Cell 的逐页课堂脚本
- lesson04_slides_zh_references.bib：数据、官方文档和研发参考登记
- lesson04_slides_zh_assets_manifest.csv：图片和原始素材清单
- lesson04_slides_zh_QA.md：编译、渲染、同步和视觉检查

## 同步原则

Slide 只负责概念、问题、预测、观察和总结；具体 Python 代码放在结构对应的 Student / Teacher Notebook：

- `05_Notebook/lesson04_data_analysis_student.ipynb`
- `05_Notebook/lesson04_data_analysis_teacher.ipynb`

课堂循环：

Slide 概念 → Notebook Experiment → 先预测 → 运行 → 看图/数字 → Slide 总结 → 下一 Experiment

Slide 4–21 对应基础统计，22–33 对应 Correlation，34–40 对应 Linear Regression，41–48 对应 ANOVA，49–55 对应 PCA，56–63 对应 Clustering，64–67 对应综合挑战和退出检查。

Slide 28 先定义 correlation coefficient（相关系数）r，再让学生观察 r 的范围；Slide 45 先定义 p-value，再运行 ANOVA。观众页不放右下角素材或课程提示标注，素材来源和教学备注分别保留在 manifest、references 和 Teacher Notes 中。

## 编译

从本目录运行 XeLaTeX 至少两次：

    xelatex -interaction=nonstopmode -halt-on-error lesson04_slides_zh.tex
    xelatex -interaction=nonstopmode -halt-on-error lesson04_slides_zh.tex

主要概念图使用 inline TikZ；Pie Chart 和 Box Plot 使用 assets 目录中的下载素材。图像来源、许可和裁剪说明见 assets manifest 与 references bib。
