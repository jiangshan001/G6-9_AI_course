# 第一课课堂PPT（中文）

`lesson01_slides_zh.pdf` 是可直接投影的16:9 Beamer课堂课件，共49页。第1--46页支持约120分钟授课；第47--49页为备课参考。详细教学报告请使用同目录的 `lesson01_zh.pdf`。

## 文件

- `lesson01_slides_zh.tex`：中文Beamer源文件，含每页教师注释。
- `lesson01_slides_zh.pdf`：双编译后的课堂PDF。
- `lesson01_slides_zh_references.bib`：真实参考文献的独立BibTeX库。
- `lesson01_slides_zh_compile.log`：两次XeLaTeX的编译记录和检查计数。
- `lesson01_slides_zh_teacher_notes.md`：逐页教学目的、提问、误区和过渡。

## 课前准备

1. 打开 `../../02_素材/manual_download_list.md`。第12页仍保留精确的UNEP官方图表占位框；第16页已插入用户提供的 Figure 2 原图。若替换第12页，请按清单中的页码、图号和裁切要求操作，并保留坐标、图例和来源。
2. 可直接使用的七个本地图片/图表以及来源、许可、裁切和页码均在 `../../02_素材/assets_manifest.csv` 登记；第16页素材文件为 `fig_02_unep_direct_impacts.png`。
3. 课件使用项目内相对路径的开源 Noto Sans SC 字体，以覆盖Fandol中未覆盖的扩展汉字（包括“珺”）；字体说明在 `../../../../02_公共素材库/字体/README.md`。不依赖教师电脑的私人中文字体。

## 编译

推荐命令：

```powershell
latexmk -xelatex lesson01_slides_zh.tex
```

本机的MiKTeX `latexmk` 包装器缺少 Perl，因此本交付采用等效的两次XeLaTeX：

```powershell
xelatex -interaction=nonstopmode -halt-on-error lesson01_slides_zh.tex
xelatex -interaction=nonstopmode -halt-on-error lesson01_slides_zh.tex
```

请从本文件所在目录运行命令，保证所有图片和字体均走相对路径。最终检查：49页、两次编译成功、0个缺字、0个Overfull盒子、0个LaTeX错误。
