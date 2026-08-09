# Lesson 2 资料参考报告：认识人工智能

## 1. 报告范围

本报告记录第二节课堂 Slide 的知识来源、儿童 AI 教学参考、素材来源和内容判断。课件主题仍然服务于“海洋垃圾智能监测 AI 项目”：学生先建立 AI 的整体地图，再学习如何提出问题、检查答案、调用工具并承担项目责任。

研究与整理日期：2026-08-04。

课件入口：`../03_课件/zh/lesson02_slides_zh.tex`。

## 2. 主要权威资料与使用位置

### 2.1 儿童与中学 AI 教育资源

1. **MIT RAISE / Day of AI — Teacher Resources**  
   链接：<https://dayofai.org/teachers/>  
   用途：参考“先活动、后术语”、伦理与社会影响并置、面向 K–12 的任务设计。用于 Slide 2、3、25、28、31、36、42、45，以及 `04_课堂活动/` 的活动节奏。网页说明该课程免费、开放，并强调动手任务与 AI 伦理。未下载整套课程包，保留网页链接供教师课前选择。

2. **Code.org — AI Discoveries**  
   链接：<https://code.org/en-US/curriculum/artificial-intelligence-discoveries>  
   用途：参考六至八年级、初学者、实践导向的 AI 素养路线。用于 Slide 2、4、5、14、19、21 和 Prompt/AI 识别活动。未复制其课程正文；仅借鉴学习目标粒度和“可观察、可操作”的活动形式。

3. **Google Creative Lab — Teachable Machine**  
   链接：<https://teachablemachine.withgoogle.com/>  
   用途：作为教师可选的 3–5 分钟演示资源，说明“给例子—训练—测试”这一体验。当前 PDF 不依赖网页运行，也没有把网页截图嵌入课件；可在课堂网络允许时用于 Slide 14 或 Slide 28 的延伸演示。

4. **AI4K12 Initiative — Five Big Ideas in AI Poster**  
   链接：<https://ai4k12.org/wp-content/uploads/2021/01/AI4K12_Five_Big_Ideas_Poster-1.pdf>  
   用途：为“感知、学习、表示与推理、自然交互、社会影响”提供课程地图。用于 Slide 2、13、15、19、32、40。PDF 已保存至 `01_资料/官方资料/AI4K12_Five_Big_Ideas_Poster.pdf`。海报标注 CC BY-NC-SA 4.0；本课没有直接截取海报图，而是制作了注明来源的原创 TikZ 教学图。

### 2.2 历史与技术原始资料

5. **Turing, A. M. (1950). “Computing Machinery and Intelligence.” Mind, 59(236), 433–460.**  
   DOI：<https://doi.org/10.1093/mind/LIX.236.433>  
   用途：Slide 9 的“机器能思考吗？”和测试思想。课件把图灵测试讲成历史问题与课堂提问，不把它包装成今天衡量所有 AI 的唯一标准。

6. **McCarthy, Minsky, Rochester & Shannon. “A Proposal for the Dartmouth Summer Research Project on Artificial Intelligence.”**  
   DOI：<https://doi.org/10.1609/aimag.v27i4.1904>  
   用途：Slide 11 的历史时间线。记录 2006 年 AI Magazine 重印版本，同时在课件中说明原提案日期为 1955，避免把出版年份误写成会议发生年份。

7. **LeCun, Bengio & Hinton (2015). “Deep Learning.” Nature, 521, 436–444.**  
   DOI：<https://doi.org/10.1038/nature14539>  
   用途：Slide 11、13、14，支持深度学习在 AI/机器学习关系中的位置。课件只作概念层解释，不复制论文图表。

8. **Silver et al. (2016). “Mastering the Game of Go with Deep Neural Networks and Tree Search.” Nature, 529, 484–489.**  
   DOI：<https://doi.org/10.1038/nature16961>  
   用途：Slide 11 的 AlphaGo 故事，用来说明数据、模型和搜索共同推动能力提升。未下载比赛照片，避免无必要的版权风险。

9. **Vaswani et al. (2017). “Attention Is All You Need.”**  
   链接：<https://arxiv.org/abs/1706.03762>  
   用途：Slide 11、17、22–24，核实 Transformer 与注意力机制的历史位置。课件使用原创“关注不同词块”的示意，不直接重绘论文 Figure 1。

10. **Brown et al. (2020). “Language Models are Few-Shot Learners.”**  
    链接：<https://papers.nips.cc/paper/2020/hash/1457c0d6bfcb4967418bfb8ac142f64a-Abstract.html>  
    用途：Slide 11、22，作为大语言模型时代的代表性论文记录。课堂只保留“从大量文本学习语言规律、根据上下文生成”的入门层级。

11. **Google for Developers — Machine Learning Glossary**  
    链接：<https://developers.google.com/machine-learning/glossary>  
    用途：核实 machine learning、deep learning、token、context、prompt、retrieval-augmented generation 等术语。用于 Slide 6–8、13–14、22–33、37–39。网页没有稳定的单一出版年份，本报告按访问日期记录，不把访问年份冒充发表年份。

12. **Google for Developers — LLMs / Transformers**  
    链接：<https://developers.google.com/machine-learning/crash-course/llm/transformers>  
    用途：为“token、context、预测下一个 token、Transformer”提供更适合初学者的技术背景。用于 Slide 11、22–24。

13. **Lewis et al. (2020). “Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks.” NeurIPS 33.**  
    链接：<https://papers.nips.cc/paper/2020/hash/6b493230205f780e1bc26945df7481e5-Abstract.html>  
    用途：Slide 33 的 RAG“先检索、再回答”直观解释。课件不讲检索器和生成器的数学结构，也不把 RAG 说成自动保证正确。

14. **Anthropic — Building Effective AI Agents**  
    链接：<https://www.anthropic.com/engineering/building-effective-agents>  
    用途：Slide 34–36，区分预先安排的 workflow 与根据环境动态决定步骤的 agent，并用于“目标—步骤—工具—复核”的儿童友好化表达。

### 2.3 可靠使用与安全

15. **NIST — Artificial Intelligence Risk Management Framework (AI RMF 1.0)**  
    DOI：<https://doi.org/10.6028/NIST.AI.100-1>  
    本地文件：`01_资料/官方资料/NIST_AI_RMF_1.0.pdf`。  
    用途：Slide 32、39–41，支持“识别风险、核查证据、保持人类监督”的习惯。它不是给小学生背诵的法规，而是教师用于校准安全语言的框架。

16. **UNESCO — Guidance for Generative AI in Education and Research (2023)**  
    链接：<https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research>  
    用途：Slide 39–42，核实隐私、年龄适宜性、人类责任和安全、公平、有意义使用等方向。课件把它转成学生可以执行的检查问题，不复制原文段落。

17. **OpenAI — Why Language Models Hallucinate**  
    链接：<https://openai.com/index/why-language-models-hallucinate/>  
    用途：Slide 30–32，支持“听起来像真的，但可能不正确”和“不要因回答流畅就跳过核实”的解释。课件没有把 hallucination 译成神秘或恐吓性的故事。

## 3. 本地下载和原创素材

- 已下载：AI4K12 海报 PDF、NIST AI RMF 1.0 PDF、Wikimedia Commons 的 Alan Turing 1951 公共领域照片。
- 已复制：Lesson 1 已有的项目照片 `plastic_in_ocean.jpg` 与 `green_sea_turtle.jpg`，仅为独立 Lesson 2 素材目录使用；Lesson 1 的原始来源记录仍是版权判断依据。
- 已制作：AI 时间线、AI–ML–DL 关系图、视觉任务图、Token/Context 图、RAG/Agent 流程图均为本课 TeX 中的原创 TikZ 示意。它们不是对外部统计图或论文 Figure 的替代性重绘，而是概念教学图。
- 未嵌入：AlphaGo 比赛照片、Transformer 论文 Figure、网页截图和视频。因为当前课件可以依靠原创示意完整授课，避免让核心课堂依赖版权不明或网络不稳定的素材。

## 4. 与原 Lesson 2 讲义的关系

原文件 `03_课件/zh/lesson02_zh.pdf` 是本课知识范围的主要依据，提供了以下主线：AI 定义、普通程序与机器学习、历史、AI/ML/DL、计算机视觉、自然语言处理、Transformer、生成式 AI、LLM、多模态、Prompt、Context、Token、Hallucination、RAG、Agent、Tool Calling、Vibe Coding，以及隐私、公平、版权和人类责任。

本次新增研究主要做了三件事：

1. 用 AI4K12、Code.org、Day of AI 的 K–12 教学框架重新组织顺序，先让学生判断生活案例，再给术语；
2. 用 Google、Transformer、RAG、Anthropic、OpenAI、NIST、UNESCO 等资料校准术语和安全表达；
3. 把散落的术语串成 “Turtle Guardian AI” 的连续任务：看图、理解文字、接受 Prompt、查资料、调用工具、完成任务、让人检查。

## 5. 更新与澄清

- **“会自动运行”不等于 AI**：课件区分固定规则自动化与从数据中学习规律的系统；搜索引擎和推荐系统被保留为需要讨论边界的案例，而不是简单贴标签。
- **LLM 不是“像人一样理解一切”**：课件使用“超级文字接龙”作为入门类比，但在同页和教师备注中强调这是帮助入门的比喻，不是完整技术原理。
- **RAG 不等于事实保证**：课件解释为“先查指定资料，再生成回答”，并继续要求学生检查来源和适用范围。
- **Agent 不等于完全自主机器人**：使用 Anthropic 对 workflow/agent 的区分，并加入权限、工具、人类复核和错误处理。
- **AI 安全不只是‘不要相信 AI’**：课程把安全转成可执行的四问：输入是什么？证据在哪里？结果可能伤害谁？谁来检查？

## 6. 使用限制与待教师确认

- 课件核心内容可离线播放；可选网页演示（Teachable Machine、Day of AI、Code.org）需要教师提前测试网络和账号状态。
- 课件没有直接复制第三方图表或视频。若教师后续加入外部图片，应按 `02_素材/assets_manifest.csv` 和 `manual_download_list.md` 补全作者、年份、URL、页码/图号和授权信息。
- “普通程序 vs AI”的分类是教学简化。教师应提醒学生：现实产品常常由规则、搜索、统计模型和机器学习混合组成，不能只看一个功能下结论。
- 当前课件使用访问日期 2026-08-04；正式公开发布前，建议教师重新打开链接确认网页内容、版权和服务可用性。
