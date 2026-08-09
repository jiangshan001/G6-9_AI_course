# Lesson 5 Notebook 使用说明

文件：`lesson05_image_processing.ipynb`

这是本节课唯一的课堂 Notebook，不另设 student / teacher_solution / demo 版本。老师和学生使用同一个文件，通过预测、运行、观察和改参数共同完成实验。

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
| Exercise 2–5 | Coins / buttons 的 threshold、count、bbox、area | Slides 47–49 |
| Exercise 6 | Leaves 的 boundary、area、orientation | Slides 50–51 |
| Exercise 7 | Long thin objects 的 skeleton | Slides 52–53 |
| Exercise 8 | Simple beach litter | Slides 54–55 |
| Final Challenge | Hard marine debris 与 Lesson 6 伏笔 | Slides 56–58 |

Notebook 里的代码尽量拆成小 Cell。复杂结果不要求学生手写算法，重点是理解每一步把图像变成了什么。
