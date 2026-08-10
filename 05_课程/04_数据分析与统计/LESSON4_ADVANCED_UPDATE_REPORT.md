# LESSON 4 Advanced Update Report

> 历史开发记录：本报告记录的是 Student / Teacher 拆分前的单一 Notebook 版本。旧单一 Notebook 已移除；当前正式 Notebook、集中 Challenge、逐段中文教师注释和最新 QA 以 `05_Notebook/lesson04_data_analysis_student.ipynb`、`lesson04_data_analysis_teacher.ipynb` 与 `lesson04_notebook_QA.md` 为准。

更新日期：2026-08-09

## 1. 更新目标

Lesson 4 在保留原有基础统计教学的基础上，升级为约 180 分钟课堂。新版本仍然只保留一个学生和教师共用的主 Notebook，并把 Slide、讲义、教师备注和 Notebook 重新对齐。

## 2. 已查阅的当前 Lesson 4 文件

本次先完整检查了：

- 03_课件/zh/lesson04_zh.tex、lesson04_zh.pdf；
- 03_课件/zh/lesson04_slides_zh.tex、lesson04_slides_zh.pdf；
- 03_课件/zh/lesson04_slides_zh_teacher_notes.md；
- README、lesson04_README.md、原教师备注、活动包；
- 02_素材/assets_manifest.csv；
- 05_Notebook/lesson04_data_analysis.ipynb（历史文件；现已移除）；
- 06_数据/marine_debris_data.csv、data_dictionary.md；
- 07_输出中的执行 Notebook、执行记录和 QA 文件。

原 Lesson 4 已经具备 Mean、Median、Mode、Range、Variance、Standard Deviation、DataFrame、Missing Value、Bar、Pie、Histogram、Box Plot、Outlier、Scatter、简单 Correlation 和 Groupby 基础。这些内容被保留，并调整了 Notebook 顺序和 Slide 对应关系。

旧版 Student / Teacher / Demo Notebook 早已在 05_Notebook/99_archive/old_notebooks_20260808/ 中归档；本次没有删除原始数据、引用或其他课程文件。

## 3. BIOE70037 参考资料

未修改 C:\Users\young\Desktop\Term1\BIOE70037 中的任何文件。实际扫描了顶层课件、PDF/PPTX、图片和 workshops 内的 9 个 Data Lab Notebook 及配套 ProblemSet 数据文件。

### 课件参考

| BIOE70037 文件 | 实际参考内容 | 本课采用方式 |
|---|---|---|
| CorrelationAnalysis.pptx | correlation 的方向和强度、Scatter Plot、Pearson r、Correlation 不等于 Causation；冰淇淋/溺水、鞋码/阅读能力、隐藏变量等案例 | 保留“先画散点，再讨论 r，再问因果限制”的顺序；改成海滩垃圾和天气故事 |
| LinearRegression&ANOVA.pptx | 一元 ANOVA、F statistic、between-group 与 within-group variance 的视觉逻辑，以及 Linear Regression 与 ANOVA 都可看作线性模型的特例 | 只保留“组间差异 vs 组内波动”和 p-value 直觉；回归部分借鉴“输入—输出—回归线—误差”的主线，不讲线性模型统一框架 |
| PCA.pptx | 高维数据、冗余信息、旋转坐标轴、PC1/PC2、解释主要变化、Iris 4D→2D 示例 | 重新用六类海洋垃圾 features 组织 Standardize → PCA → PC1/PC2 图 |
| Kclustering.pptx | K-means、centroid、最近中心、重新分配、更新中心、重复、K 选择以及 PCA 图上的 cluster | 使用儿童版“点找最近中心—中心移动—再分一次”连续图示 |
| SpatialTemporalCorrelation.pptx | 时间自相关、空间相关和 Moran’s I | 仅判断为大学进阶材料，没有放入本课 |

课件中的原始大学幻灯片图片没有复制到 Lesson 4；本课使用自己的 TikZ 示意图，并在 assets manifest 和本报告中记录参考逻辑。

### Workshop 参考

| Notebook | 实际看到的内容 | 简化后留下的内容 |
|---|---|---|
| Data_Lab1.ipynb | NumPy、Pandas、Matplotlib、SciPy 基础，Box Plot 和 Scatter Plot | 分步计算、读图和先预测再运行的结构 |
| Data_Lab2.ipynb | Shapiro、Q-Q plot、配对/非配对 t-test、p-value | 只借鉴“图先于检验”的顺序；检验本身不采用 |
| Data_Lab3.ipynb | scipy.stats.f_oneway、成对 t-test、Tukey、MANOVA | 只采用 f_oneway 的封装调用和 ANOVA 的问题逻辑 |
| Data_Lab4.ipynb | two-way ANOVA、interaction、regression、logistic 内容 | 不采用 |
| Data_Lab5.ipynb | 课程回顾和统计练习 | 只参考复习节奏 |
| Data_Lab6.ipynb | Scatter、one-way ANOVA、statsmodels 公式、OLS 回归、斜率/截距、预测和模型等价关系 | 保留 Scatter → 回归估计 → 多组比较的顺序；简化为 scikit-learn LinearRegression；不采用 statsmodels 和公式接口 |
| Data_Lab7.ipynb | Pairwise Scatter、Pearson/Spearman、p-value、时间和空间 Correlation | 只采用 Pearson r、散点图和“关系不等于因果”；不采用 Spearman、时空自相关 |
| Data_Lab8.ipynb | Mann–Whitney、Wilcoxon、Kruskal–Wallis、Bootstrap | 作为大学进阶参考，不采用 |
| Data_Lab9.ipynb | StandardScaler、PCA、explained variance、KMeans、PCA 图上 cluster | 保留 Standardize → PCA 2D → KMeans 的主线，固定 random_state=7 |

ProblemSet1、2、3a、3b、4、6、7a、7b、7c、8、9 等数据文件也被检查，用于理解大学课程的真实表格结构和分析流程；没有直接把大学数据或大学级代码搬进儿童课程。

## 4. 被主动删除或不采用的大学内容

为了适应刚小学六年级毕业的学生，本课主动不要求：

- covariance matrix、eigenvalue、eigenvector、matrix decomposition 和线性代数推导；
- ANOVA 的 sum of squares、F distribution 完整推导；
- Shapiro、Q-Q plot、t-test、Tukey、MANOVA、two-way ANOVA 和 interaction；
- OLS summary、R² 显著性解读、multiple regression、logistic regression、statsmodels 公式和回归假设检验；
- Spearman、时间自相关、空间自相关、Moran’s I；
- silhouette、复杂 K 选择、clustering 优化证明；
- PCA 的 scree plot 计算细节和大学级 Iris 分析。

这些内容可能在大学 Workshop 中有价值，但本课只回答“工具在帮助我们解决什么问题”。

## 5. 新 Notebook

文件：05_Notebook/lesson04_data_analysis.ipynb（历史文件；现已移除）

- 只有一个主 Notebook，教师和学生共用；
- 103 个 Cell：57 个 Markdown Cell、46 个 Code Cell；
- 代码按一个 Cell 一个主要动作拆开；
- 每个主要章节都有 QUESTION、PREDICT、RUN、OBSERVE、EXPLAIN；
- 使用相对路径查找 06_数据/marine_debris_data.csv；
- 在导入 scikit-learn 前设置 OMP_NUM_THREADS=1；
- PCA 和 K-means 使用固定 random_state=7；
- 新增 Experiment：Correlation direction/strength、Correlation coefficient、Outlier effect、Linear Regression（X/y、回归线、Slope、Intercept、Prediction、Error）、ANOVA three beaches、PCA high-dimensional features、K-means hidden groups、K challenge、PCA + Clustering、Marine Debris Data Investigation。

Linear Regression 的具体教学来自 LinearRegression&ANOVA.pptx 和 Data_Lab6.ipynb 的结构参考，但只要求学生观察一条趋势线、理解斜率和截距的直观含义、做调查范围内的预测，并检查误差；不要求手算最小二乘、R²、p-value 或模型诊断。

## 6. 数据集

继续使用当前项目中的 marine_debris_data.csv：

- 120 行、10 个原始字段；
- 4 个模拟海滩、5 个月、6 类垃圾；
- Synthetic Teaching Dataset / 模拟教学数据；
- 保留 S047 缺失重量，用于 Missing Value；
- 保留 S115–S120 暴雨后记录，用于 Outlier 和调查边界；
- 派生 survey_level 表用于 Scatter、Correlation 和 ANOVA；
- 六个垃圾类别计数用于 PCA；
- 具体单位、字段、来源和限制已写入 06_数据/data_dictionary.md。

本次没有把模拟数据伪装成真实数据，也没有对 BIOE70037 原始数据作任何修改。

## 7. 新 Slide

文件：03_课件/zh/lesson04_slides_zh.tex、lesson04_slides_zh.pdf

- 总页数：67 页；
- 继续使用 16:9、ctexbeamer、XeLaTeX、白底、深蓝标题、蓝绿色强调、相同页脚页码和课堂活动框；
- 基础统计集中在 Slide 4–21；
- Correlation 为 Slide 22–33：Scatter、Positive、Negative、No clear、Strong/Weak、r 的定义、Outlier、Causation、Groupby；
- Linear Regression 为 Slide 34–40：输入/输出、回归线、Slope、Intercept、Prediction、Error、不能推出因果和不能乱外推；
- ANOVA 为 Slide 41–48；
- PCA 为 Slide 49–55；
- Clustering 为 Slide 56–63；
- Slide 64–67 为综合挑战、证据链、Exit Ticket 和项目连接；
- 观众页已移除右下角素材、来源和 Q1/Q3/IQR 课程提示，来源仍记录在 manifest 和 references 中；
- Pie Chart 和 Box Plot 使用 assets 目录中的下载素材；
- Bar Chart 使用不等高柱子；
- 高级概念图使用原创 TikZ，避免复制大学原始幻灯片。

## 8. 新讲义

文件：03_课件/zh/lesson04_zh.tex、lesson04_zh.pdf

- 页数：16 页；
- 保留当前 A4 ctexart、report_zh_preamble、字体、封面、页眉页脚和 BibTeX 结构；
- 增加 Correlation、因果限制、ANOVA、p-value、PCA、Clustering 和 K 的基础概念；
- 讲义解释概念和边界，代码集中放在 Notebook；
- 使用 tabularx 和 p 列，减少长文字表格的错位风险。

## 9. 课堂时间

| Part | 内容 | 时间 |
|---|---|---:|
| A | 基础描述统计、图表、Outlier | 40 分钟 |
| B | Scatter、Correlation、r、Causation、Groupby | 35 分钟 |
| B+ | Linear Regression | 15 分钟 |
| C | ANOVA | 30 分钟 |
| D | PCA | 25 分钟 |
| E | K-means Clustering | 25 分钟 |
| 综合 | Final Challenge、Exit Ticket | 10 分钟 |
| 合计 |  | 约 180 分钟 |

## 10. QA 结果

- Notebook Restart Kernel / Run All：PASS，103/103 Cell，无 Python error output；
- 无 C:\Users\... 数据绝对路径；
- scipy 和 scikit-learn 依赖已加入 requirements.txt、environment.yml、verify_environment.py；
- XeLaTeX：67 页 Slide 已连续编译两次并覆盖正式 PDF；16 页讲义已完成 XeLaTeX + BibTeX + XeLaTeX + XeLaTeX；
- PDF 尺寸：Slide 16:9；讲义 A4；
- 已渲染并抽查封面、基础统计、DataFrame、Pie、Box、Scatter、ANOVA、PCA、K-means 和 Final Challenge；
- 表格使用自动换行和顶部对齐列；
- 图片、相对路径、引用和页码已检查。

## 11. 需要教师人工确认的事项

没有未解决的编译或运行错误。正式对外发布前仍建议教师：

1. 在目标教室投影上抽查 16pt 左右的正文是否可读；
2. 若把下载的 Wikimedia Pie/Box 素材带出课程内部，再按页面许可确认署名和再分发条件；
3. 若未来换成真实海洋垃圾数据，重新填写数据字典、数据许可和清洗记录；
4. 课堂中继续提醒学生：模拟数据、Correlation、p-value、PCA 和 cluster 都不能单独产生现实清理命令。
