# Lesson 5 Slides Teacher Notes

本课建议总时长约 176–180 分钟。Slide 不是连续讲授稿，而是和 `05_Notebook/lesson05_image_processing_teacher.ipynb` 交替使用；学生设备打开对应的 `lesson05_image_processing_student.ipynb`。每个 Notebook Cell 运行前先问预测，运行后先让学生描述观察，再由教师补充术语。

## 总节奏

- Part A：Slides 01–22，约 40–45 分钟，Notebook Pixel / RGB / Channels / HSV / Grayscale / Histogram。
- Part B：Slides 23–37，约 45–50 分钟，Notebook Threshold / Binary / Noise / Boundary / Components / Labels / Count。
- Part C：Slides 38–46，约 30–35 分钟，Notebook Bounding Box / Area / Centroid / Orientation / Skeleton。
- Part D：Slides 47–58，约 50–55 分钟，新图片练习、海洋垃圾 Final Challenge 和 Lesson 6 伏笔。

## Slide 01｜机器之眼

- 建议时间：2 分钟。
- 教学目标：建立本课主问题和 3 小时实验预期。
- 讲解重点：今天不是背图像处理 API，而是观察电脑如何一步步把图片变成可比较的数字。
- 互动方式：请学生默读副标题，再说一句“电脑看图可能和人眼哪里不同”。
- 学生可能回答：电脑没有眼睛；电脑看到像素；电脑需要数字。
- 常见误区：把“计算机视觉”理解成电脑真的有一双和人一样的眼睛。
- Notebook 对应：无；先展示 Student / Teacher Notebook 目录。
- 运行前问：今天的第一个答案会是“豌豆”还是“数字”？
- 运行后观察：暂不运行，保留问题。
- 总结与过渡：从一张普通 Peas 图片开始，进入 Slide 02。

## Slide 02｜今天的任务：让电脑学会“看”

- 建议时间：2 分钟。
- 教学目标：让学生看到 Image 到 Count 的路线。
- 讲解重点：本课有四个 Part，Slide 和 Notebook 会来回切换。
- 互动方式：让学生用手指比出“图片、数字、物体、计数”的顺序。
- 学生可能回答：先把图片拆成小格子；再找不同区域。
- 常见误区：以为今天要训练一个很大的 AI 模型。
- Notebook 对应：Notebook 总览；无代码。
- 运行前问：哪一步最像“真正的 AI”？
- 运行后观察：先不评价，后面用实际结果回答。
- 总结与过渡：先看课堂循环，再进入 Slide 03。

## Slide 03｜三小时的节奏

- 建议时间：2 分钟。
- 教学目标：建立 LOOK → ASK → PREDICT → RUN → OBSERVE → EXPLAIN 习惯。
- 讲解重点：学生不是被动看代码；每个参数都先预测。
- 互动方式：全班用一句话接龙：“我先观察……再猜……”。
- 学生可能回答：先看图，再改数字。
- 常见误区：把“预测”当成必须猜对的考试题。
- Notebook 对应：所有 Experiment 的统一工作方式。
- 运行前问：如果猜错了，我们下一步怎么办？
- 运行后观察：告诉学生错误预测会成为可讨论的证据。
- 总结与过渡：现在打开图片，进入 Slide 04。

## Slide 04｜人眼看到什么？电脑先看到什么？

- 建议时间：4 分钟。
- 教学目标：区分人类标签和像素数字。
- 讲解重点：人眼可以利用经验说“豌豆”；电脑第一步不是给出名词。
- 互动方式：学生只说看得见的东西，再说电脑可能先拿到什么。
- 学生可能回答：RGB、数字、位置。
- 常见误区：认为一读入图片就自动得到 object 名称。
- Notebook 对应：Experiment 1，读取 `croppedpeasondesk.jpg`。
- 运行前问：`shape` 的最后一个 3 是什么？
- 运行后观察：看 `(512,512,3)`、dtype 和数值范围。
- 总结与过渡：这些数字来自 pixel，进入 Slide 05。

## Slide 05｜从照片到数字数组

- 建议时间：3 分钟。
- 教学目标：理解 Image、Array、Computer 可比较三层关系。
- 讲解重点：数组不是图片的“复制品”，而是电脑用来存储和计算的表示。
- 互动方式：请学生把三个框按从人眼到电脑的方向读一遍。
- 学生可能回答：图片先变成数组，数组才可以计算。
- 常见误区：以为数组里的数字已经等于物体类别。
- Notebook 对应：Experiment 1，第一段读取和显示。
- 运行前问：电脑能从一串数字直接知道“这是豌豆”吗？
- 运行后观察：强调当前只有数字，没有标签。
- 总结与过渡：下一个概念是数组里的一个格子，进入 Slide 06。

## Slide 06｜Pixel

- 建议时间：2 分钟。
- 教学目标：理解 pixel 是 Picture Element。
- 讲解重点：pixel 有位置和数字；很多 pixel 才形成图片。
- 互动方式：让学生在教室屏幕上指出一个区域并说“这是一个像素”是否准确。
- 学生可能回答：单个像素很小；放大才看得出格子。
- 常见误区：把 pixel 当成一个小物体或一个完整目标。
- Notebook 对应：Experiment 1，`image[y,x]`。
- 运行前问：RGB 图的一个 pixel 是一个数字还是三个数字？
- 运行后观察：打印出类似 `[137 142 138]` 的三元组。
- 总结与过渡：用放大图把像素格真正看见，进入 Slide 07。

## Slide 07｜Pixel Grid

- 建议时间：4 分钟。
- 教学目标：形成“图片由小格组成”的视觉经验。
- 讲解重点：放大不是生成新信息，而是让原来很小的格子变得可见。
- 互动方式：请学生找出中心标记的一个 pixel，并说它的行列。
- 学生可能回答：每格颜色略有不同；每格都有自己的 RGB。
- 常见误区：认为网格线是原图里真实存在的边界。
- Notebook 对应：Pixel grid Cell。
- 运行前问：白色网格线是原始数据，还是为了教学添加的？
- 运行后观察：看 `nearest` 放大后的清晰方格。
- 总结与过渡：接下来用 shape 描述很多格子的整体大小。

## Slide 08｜Shape

- 建议时间：3 分钟。
- 教学目标：能解释 height、width、channels。
- 讲解重点：RGB 常见 shape 是 `(height,width,3)`。
- 互动方式：两人一组互相解释 `(512,512,3)`。
- 学生可能回答：512 行、512 列、3 种颜色数字。
- 常见误区：把 channel 3 解释成图片有三层物体。
- Notebook 对应：Experiment 1 的 `shape` 输出。
- 运行前问：如果转成灰度，最后的 3 可能发生什么？
- 运行后观察：后面 Grayscale 会得到二维 shape。
- 总结与过渡：三个 channel 就是 RGB，进入 Slide 09。

## Slide 09｜RGB

- 建议时间：3 分钟。
- 教学目标：知道 RGB 是三条颜色信息。
- 讲解重点：一个彩色像素是 `(R,G,B)`。
- 互动方式：学生用手势表示红、绿、蓝三条通道。
- 学生可能回答：三个数字共同决定颜色。
- 常见误区：认为每个像素只能是纯红、纯绿、纯蓝。
- Notebook 对应：Experiment 2，RGB patches。
- 运行前问：三个数字都很大时会接近什么颜色？
- 运行后观察：色块显示混合颜色。
- 总结与过渡：下一页看典型数值，进入 Slide 10。

## Slide 10｜RGB values

- 建议时间：3 分钟。
- 教学目标：理解 0–255 是常见通道范围。
- 讲解重点：数字越大表示相应颜色越强；黑白是三个通道一起变化的例子。
- 互动方式：请学生任选一行解释“哪个 channel 最大”。
- 学生可能回答：`(255,0,0)` 只有红色最强。
- 常见误区：把 255 当成“颜色编号”而不是强度范围。
- Notebook 对应：Experiment 2 的示例色块。
- 运行前问：`(255,255,255)` 为什么不是三种颜色条纹？
- 运行后观察：三个通道叠加成为白色。
- 总结与过渡：把猜颜色变成小游戏，进入 Slide 11。

## Slide 11｜RGB Detective

- 建议时间：6 分钟。
- 教学目标：通过改变 RGB 数字建立直觉。
- 讲解重点：先预测，再显示；预测不要求正确。
- 互动方式：每人选择一个 RGB 组合，写下颜色后运行 Notebook。
- 学生可能回答：橙色、蓝绿色、紫色、灰色。
- 常见误区：认为 RGB 数字必须加起来等于 255。
- Notebook 对应：Experiment 2，RGB Detective Cell。
- 运行前问：如果只把 G 从 120 改成 220，颜色可能往哪个方向变？
- 运行后观察：只改一项的视觉变化。
- 总结与过渡：颜色可以拆开看，进入 Slide 12。

## Slide 12｜RGB Channels

- 建议时间：2 分钟。
- 教学目标：理解一张图片可拆成三张 channel 图。
- 讲解重点：亮暗表示这个 channel 的数值高低。
- 互动方式：请学生用一句话描述 G channel，而不是说“它是绿色照片”。
- 学生可能回答：它显示每个位置有多少绿色。
- 常见误区：把 channel 灰度图当成一张重新拍摄的黑白照片。
- Notebook 对应：Experiment 2，RGB Channels。
- 运行前问：同一位置在 R、G、B 里会一样亮吗？
- 运行后观察：比较三张 channel 的局部亮暗。
- 总结与过渡：下一页专门追问“为什么不同”，进入 Slide 13。

## Slide 13｜Channel 不是颜色滤镜而已

- 建议时间：4 分钟。
- 教学目标：把 channel 理解为可用于分割的数值线索。
- 讲解重点：一个 channel 可能让目标和背景差异更大。
- 互动方式：学生投票哪个 channel 更适合找绿色豌豆，并说明理由。
- 学生可能回答：G channel 里豌豆更亮或背景更暗。
- 常见误区：以为选了 G 就能自动识别所有绿色物体。
- Notebook 对应：Experiment 2，RGB Channels。
- 运行前问：如果目标和背景都在 G 里很亮，还能不能只靠 G？
- 运行后观察：指出 channel 线索有帮助但不保证成功。
- 总结与过渡：RGB 不是唯一表示颜色的方法，进入 Slide 14。

## Slide 14｜Colour Space

- 建议时间：3 分钟。
- 教学目标：知道 RGB、HSV 都是颜色表示方法。
- 讲解重点：换 colour space 是换观察角度，不是换掉物体。
- 互动方式：让学生举例“什么问题更适合看颜色浓度”。
- 学生可能回答：找鲜艳塑料、找灰暗背景。
- 常见误区：认为 HSV 是另一种图片格式而不是表示方式。
- Notebook 对应：Experiment 3，Colour Space。
- 运行前问：如果只关心颜色浓不浓，RGB 的三个数字是否最直观？
- 运行后观察：HSV 三个 channel 的含义。
- 总结与过渡：分别看 Hue、Saturation、Value，进入 Slide 15。

## Slide 15｜HSV

- 建议时间：4 分钟。
- 教学目标：用日常语言理解 Hue、Saturation、Value。
- 讲解重点：不推导公式，只观察三个量的变化。
- 互动方式：比较灰灰海水和鲜艳塑料盖的 saturation 预测。
- 学生可能回答：鲜艳盖子的 saturation 更高。
- 常见误区：把 Value 直接等同于“物体大小”。
- Notebook 对应：Experiment 3，HSV image 与 HSV demo。
- 运行前问：同一种颜色变暗，哪个量最可能变化？
- 运行后观察：Value 变化不等于 Hue 变化。
- 总结与过渡：数字还可以用 colour map 显示，进入 Slide 16。

## Slide 16｜Palette / Colour Map

- 建议时间：3 分钟。
- 教学目标：理解数字到屏幕颜色之间还有显示映射。
- 讲解重点：colour map 像查色表；它不会回写原始数字。
- 互动方式：学生用“原始数据”和“显示外观”造两个句子。
- 学生可能回答：数据不变，只是看起来不同。
- 常见误区：以为彩色显示就代表数据变成了彩色 RGB。
- Notebook 对应：Experiment 3，Palette / Colour Map。
- 运行前问：把 gray 换成 hot 后，像素数组的最大值会不会变？
- 运行后观察：同一数值条用不同色带显示。
- 总结与过渡：下一页把三种 colour map 放一起，进入 Slide 17。

## Slide 17｜同一组数字不同外观

- 建议时间：4 分钟。
- 教学目标：巩固“显示不等于数据”的区别。
- 讲解重点：同一个 0–255 梯度可显示成灰、紫绿、红黄。
- 互动方式：学生指出三张图中相同位置的数字对应关系。
- 学生可能回答：颜色不同，但横向顺序相同。
- 常见误区：看到“热”色就断言数值一定更大。
- Notebook 对应：Experiment 3。
- 运行前问：你能在三张图里找到同样的 0 和 255 吗？
- 运行后观察：颜色变化只在画面显示层。
- 总结与过渡：很多分析先把 RGB 简化成灰度，进入 Slide 18。

## Slide 18｜Grayscale

- 建议时间：2 分钟。
- 教学目标：理解 grayscale 每像素主要保留一个亮度值。
- 讲解重点：不需要每次都保留完整 RGB。
- 互动方式：学生说出 0、255 和中间值的视觉含义。
- 学生可能回答：0 黑，255 白，中间是灰。
- 常见误区：认为变灰后图片已经丢失了所有空间信息。
- Notebook 对应：Experiment 4，RGB vs Grayscale。
- 运行前问：灰度图还会不会知道每个 pixel 在哪里？
- 运行后观察：空间 shape 前两维仍在。
- 总结与过渡：看 RGB 与灰度 shape 的变化，进入 Slide 19。

## Slide 19｜RGB vs Grayscale shape

- 建议时间：3 分钟。
- 教学目标：能解释三维数组变二维数组。
- 讲解重点：颜色 channel 被压成亮度线索，位置还在。
- 互动方式：让学生完成 `(height,width,3)` 到 `(height,width)` 的口头填空。
- 学生可能回答：最后的 channel 维度消失了。
- 常见误区：把二维 shape 当成图片变成二维空间，忽略原本本来就是二维位置。
- Notebook 对应：Experiment 4。
- 运行前问：灰度图的每个像素有几个主要数值？
- 运行后观察：输出两个 shape 和亮度范围。
- 总结与过渡：下一步只统计这些亮度数字，进入 Slide 20。

## Slide 20｜Histogram

- 建议时间：5 分钟。
- 教学目标：理解图像 histogram 是像素亮度分布。
- 讲解重点：横轴亮度范围，纵轴像素数量；位置暂时被忽略。
- 互动方式：学生预测暗桌面多时 histogram 左侧变化。
- 学生可能回答：左侧柱子会更高。
- 常见误区：把 histogram 当成另一张空间位置图。
- Notebook 对应：Experiment 4，Grayscale Histogram。
- 运行前问：histogram 能告诉我们某个亮像素在图中的具体位置吗？
- 运行后观察：它只告诉“出现多少”，不告诉“在哪里”。
- 总结与过渡：回到 Lesson 4 的数据分布习惯，进入 Slide 21。

## Slide 21｜Histogram 与 Lesson 4

- 建议时间：4 分钟。
- 教学目标：把本课与已有的数据分析经验连接起来。
- 讲解重点：先观察分布，再选择规则。
- 互动方式：请学生说出 Lesson 4 中“先看数据”的一个例子。
- 学生可能回答：直方图、异常值、平均数和中位数。
- 常见误区：认为 histogram 自动告诉我们正确 threshold。
- Notebook 对应：Experiment 4。
- 运行前问：两个峰一定意味着两个物体类别吗？
- 运行后观察：分布是线索，不是自动结论。
- 总结与过渡：Part A 结束，进入 Slide 22 checkpoint。

## Slide 22｜Part A checkpoint

- 建议时间：2 分钟。
- 教学目标：复述 Image Basics 的四层表示。
- 讲解重点：Pixel、RGB/HSV、Grayscale、Histogram 都是在改变观察方式。
- 互动方式：四人小组每人解释一个词，互相补充。
- 学生可能回答：先看数字，再看颜色，再看亮度分布。
- 常见误区：把所有名词都当作独立算法背诵。
- Notebook 对应：Part A 全部 Cell。
- 运行前问：要从“数字”走向“物体”，下一步需要什么规则？
- 运行后观察：不运行，收集学生的 threshold 预测。
- 总结与过渡：进入 Part B 的 Threshold，Slide 23。

## Slide 23｜Threshold 是什么

- 建议时间：3 分钟。
- 教学目标：理解 threshold 是分界数字。
- 讲解重点：`pixel value >= T` 可暂时当作 object。
- 互动方式：学生用身体站在线两侧表示低于/高于阈值。
- 学生可能回答：阈值左边 background，右边 object。
- 常见误区：以为 threshold 是“物体类别名称”。
- Notebook 对应：Experiment 5，灰度 threshold。
- 运行前问：T 太低会怎样？T 太高会怎样？
- 运行后观察：只看二值白色区域的多寡。
- 总结与过渡：看一条 rule 怎样变成流程，Slide 24。

## Slide 24｜Threshold pipeline

- 建议时间：3 分钟。
- 教学目标：理解 threshold 把每个 pixel 变成一次比较。
- 讲解重点：规则简单、快速、透明，但依赖环境。
- 互动方式：学生口头完成“复杂图片 → T → 比较 → ___”。
- 学生可能回答：object / background。
- 常见误区：以为一次 threshold 就是完整视觉系统。
- Notebook 对应：Experiment 5。
- 运行前问：这一步处理的是整张图，还是每个像素？
- 运行后观察：每个位置独立变成 True/False。
- 总结与过渡：阈值改变会改变白色区域，Slide 25。

## Slide 25｜改变 Threshold

- 建议时间：3 分钟。
- 教学目标：建立阈值大小和白色区域关系。
- 讲解重点：对 `gray > threshold`，阈值变大通常白色区域变少。
- 互动方式：先投票，再运行六个阈值。
- 学生可能回答：T 越高，满足条件的像素越少。
- 常见误区：混淆 `>` 和 `<` 的方向。
- Notebook 对应：Experiment 5 六值比较。
- 运行前问：T=50 与 T=180 哪个更容易选进背景？
- 运行后观察：比较边缘、暗处和亮处的变化。
- 总结与过渡：输出只有两种状态，Slide 26。

## Slide 26｜Binary Image

- 建议时间：2 分钟。
- 教学目标：理解 0/1、False/True、黑/白三种说法是同一类结果。
- 讲解重点：binary 是当前规则下的“暂时判断”。
- 互动方式：学生把一张二值图描述成一句话。
- 学生可能回答：这里可能是目标，那里可能是背景。
- 常见误区：把白色等同于已经验证的真实物体。
- Notebook 对应：Experiment 5。
- 运行前问：Binary image 是答案还是猜测？
- 运行后观察：强调需要后续清理和检查。
- 总结与过渡：进入阈值练习循环，Slide 27。

## Slide 27｜Threshold Challenge

- 建议时间：5 分钟。
- 教学目标：让学生使用 LOOK/PREDICT/RUN/OBSERVE 循环。
- 讲解重点：把“我觉得 T=___”写下来，避免运行后倒推理由。
- 互动方式：个人预测，运行后两人比较，允许再次改参数。
- 学生可能回答：不同图片适合不同 threshold。
- 常见误区：追求唯一正确数字，忽略为什么这个数字在当前图片有效。
- Notebook 对应：Experiment 5；后面 Exercise 2 会换图。
- 运行前问：你为什么选这个 T？
- 运行后观察：白色区域是否更像目标，是否多了背景。
- 总结与过渡：小白点引出 noise，Slide 28。

## Slide 28｜Noise

- 建议时间：3 分钟。
- 教学目标：知道 binary 中的小区域不一定是真目标。
- 讲解重点：纹理、反光、压缩和传感器都可能产生小点。
- 互动方式：学生圈出一张 binary 图里“最可疑”的小点。
- 学生可能回答：太小、孤立、不像主要目标。
- 常见误区：看到白色就全部保留。
- Notebook 对应：Experiment 6，raw mask。
- 运行前问：小白点需要什么额外证据才可信？
- 运行后观察：raw mask 的碎片。
- 总结与过渡：先做简单 area 清理，Slide 29。

## Slide 29｜简单清理

- 建议时间：3 分钟。
- 教学目标：理解 remove-small-regions 的视觉作用。
- 讲解重点：area filter 是帮助观察的启发式规则，不是真理。
- 互动方式：让学生预测过滤值变大后的副作用。
- 学生可能回答：noise 少了，但小目标可能也没了。
- 常见误区：把清理误认为“程序自动知道哪些是真物体”。
- Notebook 对应：Experiment 6，raw vs clean mask。
- 运行前问：如果真正目标很小，area filter 会怎样？
- 运行后观察：对比清理前后的区域数量和形状。
- 总结与过渡：从内部区域转向边界，Slide 30。

## Slide 30｜Boundary

- 建议时间：3 分钟。
- 教学目标：理解 boundary 是物体外边缘。
- 讲解重点：有时分析边就够了，不必盯住全部内部像素。
- 互动方式：学生在白板上给 binary 区域描边。
- 学生可能回答：边界帮助我们看形状和分开情况。
- 常见误区：把 boundary 当成连接组件的编号。
- Notebook 对应：Experiment 7，boundary overlay。
- 运行前问：binary mask 已经有白色区域，边界从哪里来？
- 运行后观察：红色边界叠加在原图上的效果。
- 总结与过渡：边界里的白色区域需要组合编号，Slide 31。

## Slide 31｜Connected Components 小游戏

- 建议时间：4 分钟。
- 教学目标：用格子游戏理解“连在一起”。
- 讲解重点：先不讲数学 connectivity，先数相互分开的白色区域。
- 互动方式：两人一组为格子区域编号。
- 学生可能回答：左边一块、右边一块，所以两个。
- 常见误区：只按颜色种类数，忽略空间连接。
- Notebook 对应：Experiment 8，toy grid。
- 运行前问：两个区域只碰角时如何判断？
- 运行后观察：`label` 输出的编号矩阵。
- 总结与过渡：把游戏迁移到 Peas，Slide 32。

## Slide 32｜Connected Components

- 建议时间：3 分钟。
- 教学目标：把像素组合成区域的概念落到图像上。
- 讲解重点：component 不是类别，只是相互连接的像素集合。
- 互动方式：学生说出“component 不知道什么”。
- 学生可能回答：不知道它是豌豆还是垃圾。
- 常见误区：把 component 直接当成 AI 识别结果。
- Notebook 对应：Experiment 8，Peas label。
- 运行前问：两个粘住的豌豆可能被算成几个？
- 运行后观察：label image 的不同颜色区域。
- 总结与过渡：编号后就可以数，Slide 33–34。

## Slide 33｜Label Image

- 建议时间：3 分钟。
- 教学目标：理解 0 是背景，1、2、3 是区域编号。
- 讲解重点：colour map 只是帮助我们看不同 label。
- 互动方式：请学生指出一个编号区域并追踪其边界。
- 学生可能回答：每个编号对应一个连通区域。
- 常见误区：认为显示出来的紫色、绿色是原图真实颜色。
- Notebook 对应：Experiment 8，`label2rgb`。
- 运行前问：label image 里颜色改变了原始 mask 吗？
- 运行后观察：背景 0 和多个 object label。
- 总结与过渡：编号数量给出 counting 线索，Slide 34。

## Slide 34｜从 Components 到 Counting

- 建议时间：3 分钟。
- 教学目标：理解 component count 与 object count 的近似关系。
- 讲解重点：必须讨论粘连和噪声，不能只报一个漂亮数字。
- 互动方式：先人工数，再看程序数量，找差异原因。
- 学生可能回答：粘在一起的物体少算，noise 会多算。
- 常见误区：认为 Python 输出就是现实世界真相。
- Notebook 对应：Experiment 9，Peas region count。
- 运行前问：如果 count 不一样，先查图片还是先怪 Python？
- 运行后观察：原始区域数与过滤后区域数。
- 总结与过渡：把整个 Peas pipeline 放在一起，Slide 35。

## Slide 35｜Peas 完整 Pipeline

- 建议时间：4 分钟。
- 教学目标：复述 Original → Colour cue → Threshold → Binary → Label → Count。
- 讲解重点：每一步只解决一个更小的问题。
- 互动方式：学生用手指按顺序读流程，教师故意打乱一次让学生纠正。
- 学生可能回答：先找像素线索，再切分，再编号。
- 常见误区：把“颜色 cue”误解成最终类别识别。
- Notebook 对应：Peas pipeline Cell。
- 运行前问：哪个步骤最容易受 threshold 影响？
- 运行后观察：五个小图如何逐步变简单。
- 总结与过渡：看规则怎样给 Peas 画框，Slide 36。

## Slide 36｜Peas：规则怎样找到物体

- 建议时间：4 分钟。
- 教学目标：理解 normalized green 是每个像素的线索。
- 讲解重点：`0.37` 来自案例，不是永远正确的魔法数字。
- 互动方式：学生找出一处规则可能失败的区域。
- 学生可能回答：反光、桌面纹理、粘在一起的豌豆。
- 常见误区：看到能数就认为方法对所有图片都适用。
- Notebook 对应：Peas 主案例和 `pea_threshold`。
- 运行前问：如果光线变暗，0.37 还能不改吗？
- 运行后观察：mask、label 和 count。
- 总结与过渡：从“找到”进入“测量”，Slide 37。

## Slide 37｜Part B checkpoint

- 建议时间：2 分钟。
- 教学目标：完成 Image to Objects 的阶段性复述。
- 讲解重点：Threshold、Binary、Clean、Components、Count 是一个可检查的链条。
- 互动方式：小组每人说一个环节的作用。
- 学生可能回答：阈值分开，binary 简化，components 编号，count 数量。
- 常见误区：跳过 binary 和 label 直接谈 count。
- Notebook 对应：Experiment 5–9 总结。
- 运行前问：有了 count 后，还想知道什么？
- 运行后观察：不额外运行，听学生提出 area、位置和方向。
- 总结与过渡：进入 Part C，Slide 38。

## Slide 38｜Bounding Box

- 建议时间：4 分钟。
- 教学目标：理解 bbox 是框住 object 的矩形。
- 讲解重点：传统 bbox 来自已找到的 region 几何范围。
- 互动方式：学生判断框是否只包住一个 object。
- 学生可能回答：框住位置、宽度和高度。
- 常见误区：以为 bbox 自己能识别类别。
- Notebook 对应：Experiment 10，Peas boxes。
- 运行前问：如果两个豌豆粘连，一个 bbox 还是两个？
- 运行后观察：红框与粘连区域的关系。
- 总结与过渡：框住以后，可以比较面积，Slide 39。

## Slide 39｜Area

- 建议时间：4 分钟。
- 教学目标：理解 area 是像素面积。
- 讲解重点：area 可用于排序、检查和过滤；不等于厘米。
- 互动方式：学生预测 histogram 的大峰代表什么。
- 学生可能回答：大多数豌豆的面积比较接近。
- 常见误区：把最大 area 自动当成最重要的 object。
- Notebook 对应：Experiment 11，area histogram。
- 运行前问：异常大的区域可能说明什么？
- 运行后观察：最大/最小区域和 area 分布。
- 总结与过渡：物体大小之外还要知道中心，Slide 40。

## Slide 40｜Centroid

- 建议时间：3 分钟。
- 教学目标：理解 centroid 是大致中心点。
- 讲解重点：它是一个位置摘要，不是物体的边界。
- 互动方式：学生在一个不规则形状上猜中心，再比较程序点。
- 学生可能回答：中心不一定在人眼觉得的几何正中。
- 常见误区：把 centroid 当成像素值或 area。
- Notebook 对应：Experiment 12，centroid dots。
- 运行前问：如果物体一侧更胖，中心会不会偏过去？
- 运行后观察：黄色点的位置。
- 总结与过渡：把 area、centroid 等收进信息卡，Slide 41。

## Slide 41｜Object information card

- 建议时间：3 分钟。
- 教学目标：把 `regionprops` 解释成“小信息卡”。
- 讲解重点：一次只读 area、centroid、bbox、orientation。
- 互动方式：小组挑一项说明它能回答什么问题。
- 学生可能回答：bbox 看位置，area 看大小，centroid 看中心。
- 常见误区：把 `regionprops` 当成神秘黑盒，不敢读输出。
- Notebook 对应：Experiment 11–13 的 `region` 输出。
- 运行前问：如果卡片里 area 很小，你会怎么处理？
- 运行后观察：前五个 region 的字典信息。
- 总结与过渡：用 area filter 做一个判断，Slide 42。

## Slide 42｜Area Filter

- 建议时间：3 分钟。
- 教学目标：看到参数过滤的收益和代价。
- 讲解重点：过滤太小会去 noise，也可能去掉真正小目标。
- 互动方式：让学生提出一个“保守”和一个“激进”的过滤策略。
- 学生可能回答：保守阈值小一点，激进阈值大一点。
- 常见误区：把 filter 当成全自动质量保证。
- Notebook 对应：Experiment 11；修改过滤思路。
- 运行前问：你愿意漏掉小目标，还是保留更多 noise？
- 运行后观察：区域数量与误差风险的变化。
- 总结与过渡：从大小转向形状方向，Slide 43。

## Slide 43｜Orientation

- 建议时间：4 分钟。
- 教学目标：理解 orientation 是主要长轴方向。
- 讲解重点：orientation 描述形状，不识别 object 类别。
- 互动方式：学生把手臂摆成 horizontal、vertical、diagonal。
- 学生可能回答：叶子或长条垃圾可以用方向区分。
- 常见误区：把 orientation 当成旋转后的颜色变化。
- Notebook 对应：Experiment 13。
- 运行前问：同一个物体旋转后 area 会变吗？orientation 呢？
- 运行后观察：方向线跟着形状转动。
- 总结与过渡：换到更明显的长条物体，Slide 44。

## Slide 44｜Orientation Detective

- 建议时间：5 分钟。
- 教学目标：在新图中实际分类 horizontal/vertical/diagonal。
- 讲解重点：重叠会改变 component 结果，方向线只是近似。
- 互动方式：学生先人工标注三个方向，再运行 Notebook Exercise 7。
- 学生可能回答：某个长条水平、某个竖直、某个斜着。
- 常见误区：看到一条线就认为所有区域都是独立 object。
- Notebook 对应：Exercise 7，Long thin objects。
- 运行前问：重叠的红色和绿色物体会得到几个 component？
- 运行后观察：orientation 与连接关系同时出现。
- 总结与过渡：把粗形状压成路线，Slide 45。

## Slide 45｜Skeleton

- 建议时间：4 分钟。
- 教学目标：理解 skeleton 保留路线、丢失厚度。
- 讲解重点：这是形状结构摘要，不是原图的完整替代品。
- 互动方式：请学生说 skeleton 对树枝可能有用，对测量厚度是否足够。
- 学生可能回答：适合路线和方向，不适合厚度。
- 常见误区：把 skeleton 误解成边界。
- Notebook 对应：Experiment 14，Binary shape vs Skeleton。
- 运行前问：Skeleton 会保留颜色吗？厚度吗？
- 运行后观察：粗形状和骨架线的差异。
- 总结与过渡：总结所有 measurement，Slide 46。

## Slide 46｜Part C checkpoint

- 建议时间：2 分钟。
- 教学目标：把 bbox、area、centroid、orientation、skeleton 组织成测量工具箱。
- 讲解重点：每个字段回答不同问题，不必一次使用全部字段。
- 互动方式：教师说问题，学生举出合适的字段。
- 学生可能回答：在哪里=bbox，大小=area，中心=centroid。
- 常见误区：认为 measurement 会自动解决误识别。
- Notebook 对应：Experiment 10–14。
- 运行前问：接下来为什么必须换图片？
- 运行后观察：不运行，听学生提出泛化问题。
- 总结与过渡：进入 Practice Lab，Slide 47。

## Slide 47｜Practice Lab

- 建议时间：3 分钟。
- 教学目标：让学生把 pipeline 从 Peas 迁移到新图片。
- 讲解重点：换图片就是检验规则是否只是“记住了一张图”。
- 互动方式：四组分别认领 Coins、Leaves、Long thin、Beach litter。
- 学生可能回答：同一 threshold 不一定通用。
- 常见误区：只复制 Peas 的数字，不看新图分布。
- Notebook 对应：Exercise 2–8。
- 运行前问：你们小组最先要观察什么？
- 运行后观察：记录成功和失败，不追求一次完美。
- 总结与过渡：先做最干净的 Coins，Slide 48。

## Slide 48｜Coins / Buttons

- 建议时间：7 分钟。
- 教学目标：完成新图的 threshold、label、count、bbox、area 链路。
- 讲解重点：先人工数 9 个，再用 blue channel 和 threshold。
- 互动方式：小组写 `My manual count`，每次只改一个 threshold。
- 学生可能回答：边框可能被当成一个区域；填洞可以帮助圆片合并。
- 常见误区：把白色环形高光误当成独立圆片。
- Notebook 对应：Exercise 2–5。
- 运行前问：蓝色 channel 小于多少可能选到彩色圆片？
- 运行后观察：目标数是否 9；如果是 10，找出边框或阴影。
- 总结与过渡：圆片适合 count，叶子适合 shape，Slide 49。

## Slide 49｜Leaves

- 建议时间：6 分钟。
- 教学目标：使用 boundary、area、orientation，并意识到干扰区域。
- 讲解重点：图里有 5 片主要叶子，但还有边框和树枝。
- 互动方式：学生先圈目标，再说哪些区域应过滤。
- 学生可能回答：底部树枝不是叶子，边框也不是叶子。
- 常见误区：把“颜色选中”直接等同于“目标选中”。
- Notebook 对应：Exercise 6。
- 运行前问：需要用 area、位置，还是只用颜色？
- 运行后观察：5 个主要 leaf regions 与方向线。
- 总结与过渡：换到细长物体和 skeleton，Slide 50。

## Slide 50｜Long thin objects

- 建议时间：5 分钟。
- 教学目标：练习 orientation 和 skeleton，讨论重叠。
- 讲解重点：一个重叠区域可能被 component 合成一个。
- 互动方式：学生预测 mask 和 skeleton 的数量。
- 学生可能回答：骨架变细，但路线还在。
- 常见误区：以为 skeleton 一定是一条直线。
- Notebook 对应：Exercise 7。
- 运行前问：修改 threshold 后，哪根物体最容易消失？
- 运行后观察：binary 和 skeleton 的保留/丢失信息。
- 总结与过渡：进入项目主题的简单场景，Slide 51。

## Slide 51｜Simple beach litter

- 建议时间：5 分钟。
- 教学目标：把传统 pipeline 第一次连接到海洋垃圾项目。
- 讲解重点：背景简单时，channel threshold 还有机会得到 3 个区域。
- 互动方式：学生先在图上指出 bottle、can、lid，再运行。
- 学生可能回答：G channel 可以把物体和沙滩分开。
- 常见误区：以为这说明所有海洋垃圾都可以用同样规则找。
- Notebook 对应：Exercise 8。
- 运行前问：`G < 0.72` 会不会把沙滩也选中？
- 运行后观察：3 个 component 和 bbox。
- 总结与过渡：把背景复杂化，进入 Slide 52。

## Slide 52｜Hard marine debris

- 建议时间：5 分钟。
- 教学目标：让学生体验“失败也是结果”。
- 讲解重点：场景包含波纹、反光、阴影、接近背景的物体和重叠。
- 互动方式：先让学生给出一个 threshold，再运行，不立即纠正。
- 学生可能回答：白色波纹、阴影和垃圾混在一起。
- 常见误区：把失败归结为“我不会写代码”。
- Notebook 对应：Final Challenge 第一段。
- 运行前问：你预测会误报什么、漏掉什么？
- 运行后观察：mask 和 boxes 的误报/漏报。
- 总结与过渡：逐条分析失败原因，Slide 53。

## Slide 53｜为什么它开始失败

- 建议时间：4 分钟。
- 教学目标：从结果反推环境条件。
- 讲解重点：一个固定 threshold 不能同时适合所有位置。
- 互动方式：学生把失败归到颜色、光线、阴影、重叠、模糊之一。
- 学生可能回答：水面纹理也满足规则；垃圾和背景数字接近。
- 常见误区：以为换一个 threshold 就能解决所有问题。
- Notebook 对应：Final Challenge。
- 运行前问：失败是算法完全没用，还是规则太简单？
- 运行后观察：哪些地方仍然有用，哪些地方失效。
- 总结与过渡：比较规则和学习模型，Slide 54。

## Slide 54｜传统图像处理 vs AI Vision Model

- 建议时间：4 分钟。
- 教学目标：为 Lesson 6 建立概念桥。
- 讲解重点：传统方法由我们写规则；AI 模型从很多例子中学习模式。
- 互动方式：让学生各说一个传统方法优点和 AI 可能优点。
- 学生可能回答：传统透明、快；AI 可能更能适应变化。
- 常见误区：认为 AI 不需要数据、不需要检查。
- Notebook 对应：Final Challenge 总结。
- 运行前问：AI 模型会不会永远正确？
- 运行后观察：回到今天的 failure analysis，AI 也需要验证。
- 总结与过渡：完成最后挑战回答，Slide 55。

## Slide 55｜Final Challenge：用证据解释

- 建议时间：6 分钟。
- 教学目标：练习“图像证据 + 范围 + 下一步”的结论方式。
- 讲解重点：不能只报组件数量，要说找到什么、漏了什么、为什么。
- 互动方式：学生写五问答案，找同伴互读一条结论。
- 学生可能回答：我找到亮的盖子，但漏了低对比度瓶子。
- 常见误区：把“框得多”当成“检测得好”。
- Notebook 对应：Final Challenge Explain Markdown。
- 运行前问：你的结论能否指向图片中的具体证据？
- 运行后观察：检查是否写到颜色、阴影、重叠等原因。
- 总结与过渡：提炼今天的 11 个关键词，Slide 56。

## Slide 56｜今天学会了什么

- 建议时间：3 分钟。
- 教学目标：让学生完成口头复述。
- 讲解重点：从 pixels 到 count 的链路和测量工具箱。
- 互动方式：小组每人负责两三个关键词。
- 学生可能回答：图片先数字化，再二值化，再连通、测量、计数。
- 常见误区：只记住某个 threshold 数字，不记住流程。
- Notebook 对应：Notebook completion checklist。
- 运行前问：哪个概念最容易和另一个混淆？
- 运行后观察：听出 pixel、channel、component、bbox 的区别。
- 总结与过渡：用 Exit Ticket 检查迁移，Slide 57。

## Slide 57｜Exit Ticket

- 建议时间：4 分钟。
- 教学目标：检查学生能否不用 API 名称解释概念。
- 讲解重点：回答重在因果和观察，不重在术语拼写。
- 互动方式：个人完成，再随机邀请 2–3 人读最后一句。
- 学生可能回答：我改变 threshold，所以白色区域变少。
- 常见误区：把所有空格填成“AI”或“模型”。
- Notebook 对应：Exit Ticket Markdown。
- 运行前问：你能用“因为……所以……”写一句证据句吗？
- 运行后观察：检查是否提到 threshold、binary、component、失败原因。
- 总结与过渡：最后把今天的规则连接到下一节模型。

## Slide 58｜下一节：让 AI 认出垃圾

- 建议时间：3 分钟。
- 教学目标：自然引出 Pre-trained Models 与 Scene Optimization。
- 讲解重点：今天是手动写规则；下一节是从例子学习更复杂的模式。
- 互动方式：请学生把今天最难的海洋场景问题带入下一节。
- 学生可能回答：颜色不稳定、背景复杂、物体重叠。
- 常见误区：把下一节理解成“不需要理解图片，直接按按钮”。
- Notebook 对应：Final Challenge / Lesson 6 bridge。
- 运行前问：如果不想手动试几十个 threshold，电脑还能怎样学？
- 运行后观察：学生能说出“从很多图片中学习”的关键词。
- 总结与过渡：保存 Notebook，课后执行 `Restart Kernel → Run All`，确认所有路径和图表正常。
