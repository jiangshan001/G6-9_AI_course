# Lesson 5 QA Report

> 说明：本文件保留了课件与拆分前单一 Notebook 的历史 QA。旧单一 Notebook 已移除；Student / Teacher 拆分后的当前 Notebook QA 请看 `../../lesson05_notebook_QA.md`。

更新时间：2026-08-08  
结论：教学包、Notebook 和 PDF 均通过当前环境验证；Practical2 原始素材的公开再分发许可仍需发布前单独确认。

## 1. 交付物检查

- [x] `lesson05_zh.tex` / `lesson05_zh.pdf`
- [x] `lesson05_slides_zh.tex` / `lesson05_slides_zh.pdf`
- [x] `lesson05_slides_zh_teacher_notes.md`
- [x] `lesson05_references.bib`
- [x] `05_Notebook/lesson05_image_processing_student.ipynb`
- [x] `05_Notebook/lesson05_image_processing_teacher.ipynb`
- [x] `02_素材/assets_manifest.csv`
- [x] `02_素材/manual_download_list.md`
- [x] `README.md`
- [x] `LESSON5_DEVELOPMENT_REPORT.md`

## 2. Notebook QA

验证命令：

```powershell
jupyter nbconvert --to notebook --execute --inplace `
  --ExecutePreprocessor.timeout=180 `
  --ExecutePreprocessor.kernel_name=python3 lesson05_image_processing_teacher.ipynb
```

结果：

- Run All 退出码：`0`；
- 当前 Teacher Notebook：`99` 个 Cell、`44` 个 Code Cell；执行输出：`44`；Notebook error output：`0`；
- 相对路径检查：通过；代码只从当前 Lesson 的 `02_素材/` 候选目录寻找图片；
- Peas label image shape：`(512, 512)`；Peas connected components：`64`（包含原始 mask 中的碎片，随后使用面积规则解释）；
- Coins 人工计数：`9`；Python 计数：`9`；一致性：`True`；
- Notebook 包含连续的 RGB / Threshold / Peas 教学，以及集中 Part A–C Challenge、Bounding Box、Area、Orientation、Skeleton 和海洋垃圾 Final Challenge；
- 执行时 Windows Jupyter 控制台会出现 ZMQ event-loop / TCP 安全提示，但它们没有写入 Notebook error output，不影响 Run All。

## 3. TeX / PDF QA

### 讲义

- XeLaTeX 连续编译两次：通过；
- 输出：A4、`15` 页；
- 日志：`lesson05_compile.log`；
- 关键检查：无 `!`、`Error`、`Overfull`、`Missing character` 标记；
- 检查了标题页、目录、三小时路线表、HSV 图、Threshold 表、Peas 练习、Final Challenge 和参考资料页。

### Slide

- XeLaTeX 连续编译两次：通过；
- 输出：16:9、`58` 页；
- 日志：`lesson05_slides_compile.log`；
- 关键检查：最后一轮日志无 `!`、`Error`、`Overfull`、`Underfull`、`Missing character` 标记；
- 页脚页码显示为 `n/58`；标题线、DeepBlue、Teal、Accent、白底和圆角活动框保持前四节课程语言。

## 4. 渲染检查

- Slides 58 页全部用 Poppler 渲染为 PNG；讲义 15 页全部渲染为 PNG；
- 人工抽查 Slide 01、03、04、07、10、12、15、17、20、27、35、38、44、46、50、51、52、54、57、58；
- 人工抽查讲义封面、目录、Pixel、Channels/HSV、Threshold、Components、Measurement、练习和 Final Challenge 页；
- 未发现图片裁切、标题越界、页码缺失、表格横向溢出或中文缺字；Slide 50 与 52 已改为左右分栏，保证练习图在投影上可见。

## 5. 素材 QA

- Coins、Leaves、Long thin objects、Simple beach litter、Hard marine debris 及示意图由项目脚本生成；
- Peas 主图及 Practical2 预计算数组保存在 `02_素材/Peas案例/`，来源和限制写入 `assets_manifest.csv`；
- `manual_download_list.md` 明确说明当前版本不依赖联网下载；
- 需要发布到公开仓库时，必须先核对 BIOE70036 Practical2 原始素材的再分发许可，或替换成明确开放许可图像。

## 6. 未解决问题

没有影响课堂运行、PDF 排版或 Notebook Run All 的未解决技术问题。唯一的发布前事项是 Practical2 Peas 素材的公开再分发许可确认。
