# Lesson 2 Classroom Slide Deck（中文）

## 课件用途

这是第二节课“认识人工智能：AI 是什么，它如何发展到今天？”的课堂播放版 Beamer 课件。它不是详细讲义的缩小版，而是按照“生活案例 → 历史地图 → AI 能力 → LLM/Prompt/RAG/Agent → 可靠使用 → 海龟项目”重新组织的投影页面。

- 建议授课时长：120 分钟
- 最终页数：47 页（45 页教学/互动页 + 2 页参考资料）
- 目标学生：刚小学六年级毕业、没有系统 AI 基础的学生
- 主要入口：`lesson02_slides_zh.tex`
- 课堂 PDF：`lesson02_slides_zh.pdf`
- 教师备注：`lesson02_slides_zh_teacher_notes.md`
- 参考文献：`lesson02_slides_zh_references.bib`
- 编译日志：`lesson02_slides_zh_compile.log`
- 质量记录：`lesson02_slides_zh_QA.md`

## 编译方式

源文件使用：

```tex
\documentclass[aspectratio=169,10pt]{ctexbeamer}
```

字体使用 TeX 发行版内的 Fandol 字体名称，不依赖电脑本地绝对字体路径。标准 TeX Live 或 Overleaf 中选择 **XeLaTeX** 后，可在本文件夹运行：

```text
latexmk -xelatex lesson02_slides_zh.tex
```

本机 MiKTeX 的 `latexmk` 因缺少 Perl 脚本引擎无法启动；本次已用等价的直接命令连续编译两次：

```text
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson02_slides_zh.tex
xelatex -interaction=nonstopmode -halt-on-error -file-line-error lesson02_slides_zh.tex
```

第二次会直接覆盖 `lesson02_slides_zh.pdf`。不要把辅助文件复制成 `final_v2` 或 `final_final`。

## 图片与来源

- TeX 使用的图片相对路径为 `../../02_素材/图片/`。
- 当前 PDF 直接插入 `alan_turing_1951.jpg` 和 `plastic_in_ocean_lesson02.jpg` 两张本地图片。
- AI 时间线、AI–ML–DL 关系图、视觉任务图、Token/Context、RAG/Agent 流程图均在 TeX 中由 TikZ 绘制。
- 完整素材来源在 `../../02_素材/assets_manifest.csv`。
- 可选外部图片/视频和精确下载信息在 `../../02_素材/manual_download_list.md`。当前没有必需缺失素材；可选增强素材不影响离线授课。
- 2026-08-07 投影修订后，页面不再显示右下角来源/访问日期文字；完整来源仍保留在上述素材清单、课程资料报告、链接清单和 BibTeX 文件中。

## 如何快速开始上课

1. 打开 `lesson02_slides_zh.pdf`，先看封面、互动页和最后的 Exit Ticket。
2. 同时打开 `lesson02_slides_zh_teacher_notes.md`，按 Slide 编号查阅讲解重点、参考答案、误区和过渡语。
3. 打印或复制 `../../04_课堂活动/` 中的五份活动文件；核心互动不需要联网。
4. 准备一个白板或共享文档，用来记录 Slide 3 的 AI 判断、Slide 28 的 Prompt 改写和 Slide 36 的 Agent 流程。
5. 如果网络稳定，可把 Teachable Machine 或 Day of AI 作为 3–5 分钟可选演示；打不开时直接使用 PDF 内的原创图示和文字任务。

## Overleaf 使用

将 `lesson02_slides_zh.tex`、`lesson02_slides_zh_references.bib` 和 `../../02_素材/图片/` 中的图片上传到同一项目的相对目录，或从整个课程目录上传后保持相对路径不变。编译器选择 XeLaTeX；不需要上传本机字体，也不要改成 pdfLaTeX。

## 缺失图片处理

如果教师后续新增图片：

1. 先保存到 `02_素材/图片/` 或对应子文件夹；
2. 在 `assets_manifest.csv` 记录作者/机构、年份、原始链接、页码或 Figure、许可和使用页码；
3. 在 TeX 中使用相对路径并加简短来源；
4. 如果暂时拿不到合法图片，不要用无关装饰图替代；使用 `manual_download_list.md` 中的具体占位信息，并保留现有原创示意图。

## 是否需要联网

播放核心 PDF、完成 Slide 3/28/31/36/42/45 的活动不需要联网。联网只用于可选网页演示、重新核查来源或下载教师扩展素材。正式公开或长期使用前，请重新打开链接检查网页版本和使用许可。
