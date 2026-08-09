# Noto Sans SC 字体说明

`NotoSansSC-VF.ttf` 是用于第一节 Beamer 幻灯片的开源中文字体文件。课件使用相对路径加载该文件，以确保“珺”等 Fandol 本机缺失字符不会因教师电脑字体不同而丢失。

- 字体：Noto Sans SC Variable Font
- 上游项目：Google Noto Fonts / Noto CJK
- 来源：<https://github.com/notofonts/noto-cjk>
- 许可：SIL Open Font License 1.1（OFL-1.1）
- 许可文本：<https://openfontlicense.org/open-font-license-official-text/>
- 本地用途：仅作为本课程 XeLaTeX 课件的可再现排版依赖；不用于图片或数据生成。

若更新字体文件，请同时复编 `lesson01_slides_zh.tex` 与 `lesson01_slides_en.tex`，并检查编译日志中的 `Missing character`。
