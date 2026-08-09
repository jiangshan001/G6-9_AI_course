# 海洋垃圾教学数据字典

## 数据身份

本课 Notebook 使用 `marine_debris_data.csv`。它是 **Synthetic Teaching Dataset / 模拟教学数据**，由课程团队为离线课堂构造，专门用于练习统计量、DataFrame、图表、分组和谨慎写结论。

它不是 NOAA 数据子集，不对应任何真实地理位置，也不能用来估计真实海滩、海龟或全球海洋垃圾的数量与风险。数据结构借鉴了 NOAA 海岸线调查中“记录日期、地点、类别和数量”的教学思想，但数值本身不是实地测量。

文件有 120 行：4 个模拟海滩 × 5 个月 × 6 类垃圾。`survey_id` 只用于课堂定位记录。

## 字段说明

| 字段 | 类型/单位 | 含义 | 来源与限制 |
|---|---|---|---|
| `survey_id` | 字符串 | 一条模拟调查记录的编号 | 本课程生成；没有现实调查含义 |
| `survey_date` | 日期 `YYYY-MM-DD` | 模拟调查日期 | 用于排序和练习时间趋势 |
| `beach` | 分类 | `coral_bay`、`moon_sand`、`river_mouth`、`turtle_point` | 模拟地点名，不是真实海滩 |
| `region` | 分类 | `east`、`west`、`delta`、`south` | 仅用于分组练习 |
| `trash_type` | 分类 | `plastic_bottle`、`plastic_bag`、`fishing_net`、`aluminum_can`、`fishing_line`、`other` | 六类简化标签；真实调查应使用明确的分类手册 |
| `item_count` | 数值/件 | 这一条记录清点到的垃圾件数 | 模拟整数，不是实地测量 |
| `weight_kg` | 数值/千克 | 这一条记录的教学用重量 | 有一行故意留空；空白不等于 0 |
| `visitor_count` | 数值/人次 | 同一次调查记录的教学用游客数 | 用于散点图和相关的练习，不表示真实客流 |
| `survey_note` | 分类 | `routine`、`after_storm`、`not_weighed` | 帮助解释异常值和缺失值 |
| `data_kind` | 分类 | 固定为 `simulated_teaching_data` | 提醒读者不要把练习数据当新闻数字 |

## 教学设计中的特殊记录

- `S047` 的 `weight_kg` 为空，`survey_note` 为 `not_weighed`。它用来说明缺失值需要调查原因，不能自动填成 0。
- `S115`--`S120` 是 `turtle_point` 暴雨后的记录，`survey_note` 为 `after_storm`，其中部分 `item_count` 较高。它们用来讨论离群值：先检查天气和记录来源，再决定如何解释。
- 每个海滩每个月都有 6 条类别记录，因此本课的总量比较比较整齐；真实项目仍要检查调查面积、调查次数和观察努力量是否相同。

## 使用边界

- Notebook 中的结论只描述这 120 行模拟记录；
- 不要把 `visitor_count` 与 `item_count` 的相关关系写成因果结论；
- 真实项目还应记录采样面积、样带长度、天气、潮汐、观察者、重复调查、称重方法和分类版本；
- 如果未来换用真实数据，需要重新写数据字典、来源、许可证和清洗记录。

## 延伸真实来源

- NOAA Marine Debris Monitoring and Assessment Project：<https://marinedebris.noaa.gov/our-work/monitoring/marine-debris-monitoring-and-assessment-project>
- NOAA Shoreline Survey Guide：<https://repository.library.noaa.gov/view/noaa/33282/noaa_33282_DS1.pdf>
- SeaClear 水下图像数据论文：<https://doi.org/10.1038/s41597-024-03759-2>
