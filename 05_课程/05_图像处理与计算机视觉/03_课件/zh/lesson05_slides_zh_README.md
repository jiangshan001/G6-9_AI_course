# Lesson 5 Slide 使用说明

## 交付物

- `lesson05_slides_zh.tex`：中文课堂 Slide 源文件。
- `lesson05_slides_zh.pdf`：58 页、16:9、适合投影的 PDF。
- `lesson05_slides_zh_teacher_notes.md`：逐页教学脚本；每页都标出 Slide → Notebook 的对应关系。
- `lesson05_references.bib`：本课参考资料。
- `lesson05_slides_compile.log`：最后一轮两次 XeLaTeX 编译日志。

## 视觉规范

本套 Slide 延续 Lesson 1–4，尤其是 Lesson 2 的课堂模板：

- `ctexbeamer`、XeLaTeX、16:9；
- 白色背景、DeepBlue 标题与标题下装饰线；
- 黑/深灰正文，Teal 与 Accent 只作少量强调；
- 相同的页脚页码、留白、圆角 `tcolorbox` 活动框和流程框；
- 图片本身承担“图像处理”主题，不另造深色或科技 HUD 模板。

为保证中文 PDF 的字形完整，源文件使用项目内已有的 `02_公共素材库/字体/NotoSansSC-VF.ttf`；这只替换字体文件，不改变前四节的版式语言。

## 课堂同步

| Slide | Notebook | 课堂动作 |
|---|---|---|
| 01–08 | Experiment 1：Inspect Pixels | 看 Peas 图、读 `shape`、选择一个像素 |
| 09–11 | Experiment 2：RGB Detective | 猜 RGB 色块，再运行并改数字 |
| 12–22 | Experiment 3–4：Channels / HSV / Grayscale / Histogram | 拆 channel、换 colour map、看灰度和 histogram |
| 23–30 | Experiment 5–7：Threshold / Binary / Noise / Boundary | 先猜 threshold，运行后比较白色区域和边界 |
| 31–37 | Experiment 8–9：Components / Labels / Count | 做格子小游戏，再数 Peas |
| 38–46 | Experiment 10–14：BBox / Area / Centroid / Orientation / Skeleton | 从 Peas 结果读取“物体信息卡” |
| 47–51 | Exercise 2–8 | Coins、Leaves、Long thin objects、Simple beach litter |
| 52–55 | Final Challenge | 尝试 Hard marine debris，记录误报、漏报和失败原因 |
| 56–58 | Exit Ticket | 总结传统图像处理并预告 Lesson 6 |

## 编译

在本目录执行两次：

```powershell
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson05_slides_zh.tex
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson05_slides_zh.tex
```

外部图片、Practical2 Peas 素材和本项目原创图片的记录统一放在 `../../02_素材/assets_manifest.csv`；对外发布前请先阅读 `manual_download_list.md` 中的许可核对项。
