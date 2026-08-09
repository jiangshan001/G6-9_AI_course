# 海洋垃圾教学数据字典

## 数据身份

本课 Notebook 使用 marine_debris_data.csv。它是 Synthetic Teaching Dataset / 模拟教学数据，由课程团队为课堂练习生成，用来练习描述统计、图表、分组比较、Correlation、ANOVA、PCA 和 Clustering。

它不是 NOAA 的观测数据，不对应任何真实地理位置，也不能用来估计真实海滩、海龟或全球海洋垃圾的数量与风险。数据结构借鉴了公开海岸线调查中常见的“日期、地点、类别、数量”组织方式，但每个数值都是教学用模拟值。

文件共有 120 行：4 个模拟海滩 × 5 个月 × 6 类垃圾。survey_id 只用于课堂定位记录。

## 原始字段

| 字段 | 类型 / 单位 | 含义 | 来源与限制 |
|---|---|---|---|
| survey_id | 字符串 | 一条模拟调查记录的编号 | 课程生成；没有真实调查含义 |
| survey_date | 日期 YYYY-MM-DD | 模拟调查日期 | 用于排序和练习时间变化 |
| beach | 类别 | coral_bay、moon_sand、river_mouth、turtle_point | 模拟地点名，不是真实海滩 |
| region | 类别 | east、west、delta、south | 仅用于分组练习 |
| trash_type | 类别 | plastic_bottle、plastic_bag、fishing_net、aluminum_can、fishing_line、other | 六类简化标签；真实调查需要遵循明确的分类手册 |
| item_count | 整数 / 件 | 这条记录清点到的垃圾件数 | 模拟整数，不是现场测量 |
| weight_kg | 数值 / 千克 | 这条记录的教学用重量 | 有一行故意留空；空白不等于 0 |
| visitor_count | 数值 / 人次 | 同一次调查的教学用游客数 | 用于 Scatter Plot 和 Correlation 练习，不代表真实客流 |
| survey_note | 类别 | routine、after_storm、not_weighed | 帮助解释异常值和缺失值 |
| data_kind | 类别 | 固定为 simulated_teaching_data | 提醒读者不要把练习数据当成新闻数据 |

## Notebook 中的派生表

Notebook 会把六类垃圾按 survey_date + beach 合并成一次调查：

| 派生字段 | 含义 | 用途 |
|---|---|---|
| survey_level.item_count | 一次调查六类垃圾的总件数 | Histogram、Box Plot、Scatter Plot、ANOVA |
| survey_level.weight_kg | 一次调查各类重量的合计 | 多列数据练习；缺失值仍需谨慎解释 |
| survey_level.visitor_count | 同一次调查的游客数 | 与总垃圾件数比较 |

PCA 使用每次调查的六个垃圾类别计数作为 features：

plastic_bottle、plastic_bag、fishing_net、aluminum_can、fishing_line、other

PCA 产生的 PC1 和 PC2 不是原始字段，而是帮助我们观察多列数据的两个新方向。K-means 的 cluster 编号也不是官方类别，必须回看原始数据后才能解释。

## 教学用特殊记录

- S047 的 weight_kg 为空，survey_note 为 not_weighed。它用来说明缺失值需要查原因，不能自动填成 0。
- S115--S120 是 turtle_point 的暴雨后记录，survey_note 为 after_storm，其中部分 item_count 较高。它们用来讨论异常值：先检查天气和记录来源，再决定怎样解释。
- 每个海滩每个月都有 6 条类别记录，因此本课总量比较较整齐；真实项目仍要检查调查面积、样带长度、调查次数和观察努力是否一致。

## 使用边界

- Notebook 的结论只描述这 120 行模拟记录。
- 不要把 visitor_count 与 item_count 的相关关系写成因果结论。
- ANOVA 的 p-value 只是教学中的证据提示，不等于“结论为真的概率”。
- PCA 和 Clustering 用来探索图形和相似性，不是自动分类器，也不直接产生清理优先级。
- 真实项目还应记录采样面积、样带长度、天气、潮汐、观察者、称重方法、重复调查和分类版本。
- 如果未来换成真实数据，必须重新写数据字典、来源、许可和清洗记录。

## 延伸来源

- NOAA Marine Debris Monitoring and Assessment Project: https://marinedebris.noaa.gov/our-work/monitoring/marine-debris-monitoring-and-assessment-project
- NOAA Shoreline Survey Guide: https://repository.library.noaa.gov/view/noaa/33282/noaa_33282_DS1.pdf
- SeaClear underwater image dataset paper: https://doi.org/10.1038/s41597-024-03759-2
