# Lesson 4 课堂活动包

本活动包配合 03_课件/zh/lesson04_slides_zh.pdf 和 Student / Teacher Notebook 使用。建议总时长约 180 分钟，每个活动都遵循：

QUESTION → PREDICT → RUN → OBSERVE → EXPLAIN

## 活动 A｜基础统计快问快答（20 分钟）

数据：5、7、8、8、10。

- 手工计算 Mean；
- 排序找 Median；
- 判断 Mode；
- 计算 Range；
- 口头说明这组数据的典型值和范围。

然后加入 30，比较 Mean、Median、Mode 的变化。

## 活动 B｜Spread 侦探（12 分钟）

比较：

- A：9、10、10、10、11
- B：1、5、10、15、19

先猜哪组更分散，再运行 Notebook 读取 Range、Variance 和 Standard Deviation。小组必须用“聚得紧”或“更分散”写一句解释。

## 活动 C｜图表选择（15 分钟）

为问题配图：

- 哪种垃圾类别最多？→ Bar Chart
- 各类别占整体多少？→ Pie Chart
- 一次调查的垃圾总件数如何分布？→ Histogram
- 哪个海滩可能有异常记录？→ Box Plot
- 游客人数和垃圾数量是否一起变化？→ Scatter Plot

随后将 Histogram 的 bins 改为 5、10、20，写下图形发生的变化。

## 活动 D｜Missing Value 和 Outlier（8 分钟）

学生找到：

- S047 的 weight_kg 缺失；
- turtle_point 的 after_storm 记录。

每组回答：

1. 这条记录可能发生了什么？
2. 你会检查哪个来源？
3. 你为什么不会直接填 0 或删除？

## 活动 E｜Correlation Challenge（12 分钟）

观看三张散点图，先标记 positive、negative 或 no clear，再运行 pearsonr。

扩展问题：

- 哪一张是 strong positive？
- 哪一张是 weak positive？
- r 接近 +1、-1、0 时，点图可能怎样？

## 活动 F｜Outlier Challenge（8 分钟）

比较加入极端点前后的 r：

- 先预测 r 会变大、变小还是不变；
- 运行 Notebook；
- 解释一个点为什么可能改变整体关系；
- 说明为什么要回看原始记录。

## 活动 G｜Correlation 不等于 Causation（8 分钟）

案例：天气更热时，冰淇淋销量和游泳人数都上升。

学生画出：

天气 → 冰淇淋销量

天气 → 游泳人数

再用一句话解释：冰淇淋销量和游泳人数相关，不表示冰淇淋造成游泳。

## 活动 H｜Linear Regression：从关系到估计（15 分钟）

对应 Notebook Experiment 11 和 Slide 34–40。

- 先看游客人数与垃圾件数的 Scatter Plot，猜回归线大致会向上还是向下；
- 运行回归模型，观察输入 X、输出 y、Slope、Intercept；
- 用 40、60、80 位游客做范围内预测；
- 观察真实值与预测值之间的 Error。

学生必须说出：回归给的是“根据已有记录的估计”，不是保证发生的数字；它也不能证明游客人数造成垃圾，不能把远远超出调查范围的输入当成可靠预测。

## 活动 I｜ANOVA 三海滩投票（20 分钟）

先看 Beach A、Beach B、Beach C 的点和 Box Plot。

- 哪个场景组间距离大、组内集中？
- 哪个场景组内很散？
- 如果三个海滩真的没有差别，这么大的差异会不会很罕见？

最后运行 f_oneway，只解释 F 和 p 的直觉含义。禁止要求学生手算 F statistic。

## 活动 J｜PCA 换一个观察方向（20 分钟）

用六类垃圾 features：

1. 先看原始表格；
2. 讨论为什么 6 维不容易直接画；
3. 运行 StandardScaler；
4. 运行 PCA(n_components=2)；
5. 观察 PC1、PC2 Scatter Plot；
6. 回看 loadings，讨论哪些原始列可能贡献较大。

学生需要说出：PCA 是探索和可视化工具，不是分类器。

## 活动 K｜无标签找群（20 分钟）

给学生一张没有颜色、没有标签的散点图。

- 先圈出你认为的自然分组；
- 预测 K；
- 运行 K-means；
- 观察临时中心、分配、更新；
- 改 K=2、3、4、5；
- 写下“最容易解释的 K”和理由。

## 活动 L｜PCA + K-means（10 分钟）

把复杂垃圾 features 先压缩成 PC1、PC2，再显示 K-means 颜色。

学生回答：

- 哪些调查记录看起来相似？
- 改变 K 后哪一条结论不稳定？
- Cluster 编号能不能直接当成垃圾类别？

## 活动 M｜Marine Debris Data Investigation（20 分钟）

小组提交一张证据卡：

1. 数据集有多少行、哪些主要字段？
2. Typical value 是什么？
3. Spread 如何？有无 Outlier？
4. 游客人数和垃圾数量的 relationship 怎样？r 能说明什么，不能说明什么？
5. Linear Regression 能估计什么？Slope、Prediction 和 Error 应该怎样解释？
6. 三个海滩看起来是否有差异？ANOVA 提供什么信息？
7. PCA 如何帮助观察 features？
8. Clustering 有没有自然分组？
9. 给清理团队一条有边界的建议。

结论必须遵循：

DATA → EVIDENCE → INTERPRETATION → DECISION

并补充一句：

“这份模拟数据不能直接证明 ______，下一步需要检查或收集 ______。”
