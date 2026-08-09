# Lesson 2 手动下载素材清单

研究日期：2026-08-04。

当前课堂 PDF 有 **0 项必需缺失图片**：核心图示由课件内原创 TikZ 绘制，Turing 照片和海洋垃圾照片已保存在本地。下面列出的是教师可在条件允许时加入的可选增强素材；加入前请重新核实链接、清晰度和许可，并同步更新 `assets_manifest.csv` 与 TeX 页脚来源。

## 可选增强项

### 1. Slide 4：生活中的 AI 应用截图（可选）

- Placeholder title：手机人脸解锁、推荐系统或语音助手的真实界面截图
- Source organisation：Code.org / Google Creative Lab
- Source title：AI Discoveries / Teachable Machine
- URL/DOI：<https://code.org/en-US/curriculum/artificial-intelligence-discoveries>；<https://teachablemachine.withgoogle.com/>
- Page：网页，无固定页码
- Figure/Table number：无
- Required crop：只保留一个功能和必要的界面标签，删除账号名、头像、通知和个人信息
- Suggested filename：`fig_life_ai_example.png`
- Usage note：放在 Slide 4 左侧或作为教师投影演示；不得用个人账号截图
- Licence note：使用官方媒体包或明确允许教育引用的截图；不要把网页截图当作开放许可图片
- Current status：未插入；当前 Slide 4 使用原创图标和案例文字，可直接授课

### 2. Slide 11：AlphaGo 历史照片或官方示意（可选）

- Placeholder title：AlphaGo 与围棋棋盘的历史案例图
- Source organisation：Google DeepMind / Nature
- Source title：AlphaGo / Mastering the Game of Go with Deep Neural Networks and Tree Search
- URL/DOI：<https://deepmind.google/discover/blog/alphago/>；<https://doi.org/10.1038/nature16961>
- Page：论文正文；照片页面无固定页码
- Figure/Table number：仅在使用论文图时写明实际 Figure 编号
- Required crop：保留人物、棋盘或官方标题，不裁掉来源信息；不使用新闻站点再压缩图片
- Suggested filename：`fig_alphago_history.jpg`
- Usage note：替换时间线中“AlphaGo”旁的空白区域，图片只承担历史记忆点
- Licence note：优先官方新闻图片或可授权素材；未获得明确许可时只使用文字和原创示意
- Current status：未插入；无此素材不影响课程完整性

### 3. Slide 15：计算机视觉任务案例图（可选）

- Placeholder title：同一张照片中的分类、检测和分割结果
- Source organisation：AI4K12 / Google for Developers
- Source title：Five Big Ideas in AI Poster / Machine Learning Glossary
- URL/DOI：<https://ai4k12.org/wp-content/uploads/2021/01/AI4K12_Five_Big_Ideas_Poster-1.pdf>；<https://developers.google.com/machine-learning/glossary>
- Page：海报需以下载版本的实际页码为准
- Figure/Table number：原资料无对应本课 Figure；若使用外部示例需记录实际编号
- Required crop：保留完整原图、图例、标签和来源；不要只保留彩色框而删除任务名称
- Suggested filename：`fig_cv_classification_detection_segmentation.png`
- Usage note：放在三类任务对比图下方，作为真实案例
- Licence note：优先 CC BY-NC-SA 或官方可教育使用图；当前课件使用原创 TikZ 图
- Current status：未插入；当前 PDF 已有清晰的原创对比图

### 4. Slide 28：Prompt 体验网页或短视频（可选）

- Placeholder title：Prompt 修改前后输出对比
- Source organisation：MIT RAISE / Day of AI；Google Creative Lab
- Source title：Day of AI Teacher Resources / Teachable Machine
- URL/DOI：<https://dayofai.org/teachers/>；<https://teachablemachine.withgoogle.com/>
- Page：网页，无固定页码
- Figure/Table number：无
- Required crop：不下载学生对话或个人信息；只保存教师准备的、无隐私的示例
- Suggested filename：`fig_prompt_before_after.png`
- Usage note：课堂可实时演示 3–5 分钟；网络不通时直接使用 Slide 27–29 的文字案例
- Licence note：优先使用教师自己编写的示例；不把第三方学生作品作为公开素材
- Current status：未插入；当前 PDF 已提供离线 Prompt 挑战

### 5. Slide 33–35：RAG / Agent 官方示意（可选）

- Placeholder title：检索、工具调用和 Agent 工作流的官方概念图
- Source organisation：Anthropic；NeurIPS / Lewis et al.
- Source title：Building Effective AI Agents / Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks
- URL/DOI：<https://www.anthropic.com/engineering/building-effective-agents>；<https://doi.org/10.48550/arXiv.2005.11401>
- Page：论文或网页的实际页码需由教师下载后确认
- Figure/Table number：下载后按实际 Figure 编号记录
- Required crop：保留图标题、箭头、图例和来源；不把复杂架构图缩小到投影不可读
- Suggested filename：`fig_rag_agent_official_schematic.png`
- Usage note：只作为教师备课补充，不替换学生版原创简图
- Licence note：论文图表使用前确认出版商许可；优先使用作者公开版本或只引用链接
- Current status：未插入；当前 PDF 使用原创教学图，避免版权和可读性问题

## 教师操作提醒

1. 先下载到本目录对应子文件夹，再改 TeX；不要在 TeX 中引用在线 URL。
2. 文件名使用英文、数字和下划线；路径使用相对路径。
3. 图下保留作者/机构、年份、页码或 Figure 编号和许可说明。
4. 下载后先检查投影清晰度，再连续 XeLaTeX 编译两次。
5. 不要为了“图文并茂”加入不能解释来源或与本页问题无关的装饰图。
