# Lesson 5 Notebook 使用说明

正式文件：

- `lesson05_image_processing_student.ipynb`：课堂学生版本；教学示例完整，Challenge 留空。
- `lesson05_image_processing_teacher.ipynb`：教师版本；结构对应、包含完整参考答案，并在每个非空代码 Cell 中提供中文讲解注释。

旧单一 Notebook 已在 Student / Teacher 文件完整验证后移除。

Student 和 Teacher 的 Part、Markdown、Challenge 顺序和图片完全对应。Notebook 采用“完整 Part 教学 → 集中 Challenge”，不在每个小知识点后插入独立练习。

## 运行方式

1. 从 `05_Notebook/` 打开 Notebook。
2. 第一个 Cell 会自动寻找相对路径下的 `02_素材/`。
3. 课堂中按顺序运行，不要跳过前面的变量定义。
4. 课后执行 `Restart Kernel → Run All`，确认从第一 Cell 到最后 Cell 都成功。

## Experiment 对照

| Notebook 区域 | 主要内容 | 对应课堂 |
|---|---|---|
| Part A | Pixel、RGB、Channels、HSV、colour map、Grayscale、Histogram | Slides 1–22 |
| Part B | Threshold、Binary、Noise、Boundary、Connected Components、Label、Count | Slides 23–37 |
| Part C | Bounding Box、Area、Centroid、Orientation、Skeleton | Slides 38–46 |
| Part A Challenge | Simple beach litter 的 image inspection | Slides 47–49 |
| Part B Challenge | Coins / buttons 从 threshold 到 count | Slides 47–49 |
| Part C Challenge | Leaves 的 boundary、bbox、area、centroid、orientation、skeleton | Slides 50–53 |
| Final Challenge | Hard marine debris 与 Lesson 6 伏笔 | Slides 56–58 |

Notebook 里的代码尽量拆成小 Cell。复杂结果不要求学生手写算法，重点是理解每一步把图像变成了什么。
