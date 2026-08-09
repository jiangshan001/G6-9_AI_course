"""Create the single classroom Notebook for Lesson 5."""

from pathlib import Path
import json


LESSON_ROOT = Path(__file__).resolve().parents[1]
NOTEBOOK_PATH = LESSON_ROOT / "05_Notebook" / "lesson05_image_processing.ipynb"


cells = []


def md(text: str) -> None:
    cells.append({"id": f"cell-{len(cells):03d}", "cell_type": "markdown", "metadata": {}, "source": text.strip() + "\n"})


def code(text: str) -> None:
    cells.append(
        {
            "id": f"cell-{len(cells):03d}",
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": text.strip() + "\n",
        }
    )


md(
    """# Lesson 5：机器之眼：图像处理与计算机视觉基础

> 人眼看到的是一张照片，电脑看到的究竟是什么？

本 Notebook 只有一个课堂版本。请和老师一起按顺序运行，不要急着一次跑到最后。

## 今天的路线

`Image → Pixels → Colour → Simplify → Separate objects → Find objects → Measure → Count`

## 课堂节奏

每个实验都尽量遵循：

`LOOK → ASK → PREDICT → RUN → OBSERVE → EXPLAIN → TRY AGAIN`

建议在第一次运行前先写下你的猜测。猜错不是问题，猜测本身就是科学实验的开始。
"""
)

md(
    """## Question

如果电脑没有真正的眼睛，它怎样“看到”一张图片？

## Predict

在运行第一个 Cell 前，用一句话写下你的猜测：电脑会先看到“豌豆”，还是先看到一串数字？
"""
)

code(
    """from pathlib import Path
import warnings

import matplotlib.pyplot as plt
import numpy as np
from matplotlib import font_manager
from matplotlib.patches import Rectangle
from PIL import Image
from skimage import color, measure, morphology, segmentation

# 新版本 scikit-image 会提醒 API 即将改名；课堂重点是观察图像，因此暂时隐藏这类提示。
warnings.filterwarnings("ignore", message="Parameter .* is deprecated")

plt.rcParams["figure.dpi"] = 110
plt.rcParams["axes.titlesize"] = 13
plt.rcParams["font.size"] = 11

# 使用项目内的中文字体，让 Notebook 图表标题在课堂电脑上也能显示。
font_candidates = [
    root / "02_公共素材库" / "字体" / "NotoSansSC-VF.ttf"
    for root in [Path.cwd(), *Path.cwd().parents]
]
font_path = next((p for p in font_candidates if p.exists()), None)
if font_path is not None:
    font_manager.fontManager.addfont(str(font_path))
    plt.rcParams["font.family"] = font_manager.FontProperties(fname=str(font_path)).get_name()
    plt.rcParams["axes.unicode_minus"] = False

# Notebook 可以从 Notebook 文件夹、课程根目录或项目根目录启动。
# 下面只寻找相对路径，不依赖任何同学电脑上的 C:/Users/... 路径。
possible_asset_roots = [
    Path("..") / "02_素材",
    Path("02_素材"),
    Path("05_课程") / "05_图像处理与计算机视觉" / "02_素材",
]
ASSET_DIR = next((p for p in possible_asset_roots if p.exists()), None)
if ASSET_DIR is None:
    raise FileNotFoundError("没有找到 Lesson 5 的 02_素材 文件夹，请从项目文件夹内启动 Notebook。")


def asset(*parts):
    return ASSET_DIR.joinpath(*parts)


def read_rgb(*parts):
    return np.asarray(Image.open(asset(*parts)).convert("RGB"))


def clean_mask(mask, min_size=80, hole_size=100):
    # 把很小的白点去掉，并填上很小的黑洞。
    result = morphology.remove_small_objects(mask.astype(bool), min_size=min_size)
    result = morphology.remove_small_holes(result, area_threshold=hole_size)
    return result


def show_image(image, title, cmap=None, vmin=None, vmax=None):
    plt.figure(figsize=(6.5, 4.5))
    plt.imshow(image, cmap=cmap, vmin=vmin, vmax=vmax)
    plt.title(title)
    plt.axis("off")
    plt.tight_layout()
    plt.show()


def draw_boxes(ax, image, regions, color_name="red", linewidth=1.5):
    ax.imshow(image)
    ax.axis("off")
    for region in regions:
        min_row, min_col, max_row, max_col = region.bbox
        box = Rectangle(
            (min_col, min_row),
            max_col - min_col,
            max_row - min_row,
            fill=False,
            edgecolor=color_name,
            linewidth=linewidth,
        )
        ax.add_patch(box)


def draw_centroids(ax, image, regions, color_name="yellow"):
    ax.imshow(image)
    ax.axis("off")
    for region in regions:
        y, x = region.centroid
        ax.scatter([x], [y], s=14, c=color_name, edgecolors="black", linewidths=0.4)


def draw_orientation(ax, image, regions, color_name="red", length=25):
    ax.imshow(image)
    ax.axis("off")
    for region in regions:
        y, x = region.centroid
        angle = region.orientation
        dx = np.cos(angle) * length
        dy = -np.sin(angle) * length
        ax.plot([x - dx, x + dx], [y - dy, y + dy], color=color_name, linewidth=1.8)


print("Asset folder:", ASSET_DIR)
"""
)

md(
    """## Part A — Image Basics

我们先让电脑“打开”一张 Peas on Desk 图片。现在先不要想怎样数豌豆，只观察图片和数据之间的关系。
"""
)

md(
    """## Question

你在图片里看见了哪些东西？电脑会直接得到“pea”这个单词吗？

## Predict

你猜这张图片的 `shape` 会是什么样？如果它是彩色图片，最后一个数字可能代表什么？
"""
)

code(
    """pea_image = read_rgb("Peas案例", "croppedpeasondesk.jpg")

print("shape =", pea_image.shape)
print("dtype =", pea_image.dtype)
print("最小数字 =", pea_image.min(), "最大数字 =", pea_image.max())

show_image(pea_image, "Original image：一张普通的彩色图片")
"""
)

md(
    """## Explain

- `height`：图片有多少行。
- `width`：图片有多少列。
- `channels`：每个位置有几组颜色数字；RGB 图片通常是 3。

电脑现在还没有说“这是豌豆”。它只是把图片变成了一个数字数组。
"""
)

md(
    """## Question — Pixel

`Pixel` 是 `Picture Element` 的缩写，可以理解为图片里的一个小格子。

## Predict

如果我们取第 `y=220` 行、第 `x=220` 列的像素，它会得到一个数字，还是三个数字？
"""
)

code(
    """height, width, channels = pea_image.shape
pixel_y, pixel_x = 220, 220
one_pixel = pea_image[pixel_y, pixel_x]

print("height =", height)
print("width =", width)
print("channels =", channels)
print(f"image[{pixel_y}, {pixel_x}] =", one_pixel)
print("这三个数字可以理解为 R、G、B。")
"""
)

code(
    """pixel_grid = Image.open(asset("示意图", "pixel_grid.png"))
plt.figure(figsize=(8, 5))
plt.imshow(pixel_grid)
plt.axis("off")
plt.title("Zoom：把一张图片看成一个个小格子")
plt.show()
"""
)

md(
    """## Explain

图片在屏幕上看起来连续，是因为像素格子非常小。放大后，电脑处理的不是“一个豌豆”，而是很多个位置上的数字。
"""
)

md(
    """## RGB

彩色像素通常用三个通道表示：

- `R` = Red，红色
- `G` = Green，绿色
- `B` = Blue，蓝色

每个通道常见范围是 `0–255`。数字越大，代表这一种颜色的光越强。
"""
)

code(
    """rgb_examples = [
    (255, 0, 0),
    (0, 255, 0),
    (0, 0, 255),
    (255, 255, 255),
    (0, 0, 0),
    (255, 180, 40),
]

fig, axes = plt.subplots(2, 3, figsize=(9, 5))
for ax, rgb in zip(axes.flat, rgb_examples):
    patch = np.zeros((80, 80, 3), dtype=np.uint8)
    patch[:, :] = rgb
    ax.imshow(patch)
    ax.set_title(str(rgb))
    ax.axis("off")
plt.suptitle("一个 RGB 三元组，显示成一个颜色", y=1.02)
plt.tight_layout()
plt.show()
"""
)

md(
    """## Exercise 1 — RGB Detective

### Question

下面的 RGB 数字大概是什么颜色？先猜，再运行。

### Predict

把 `my_rgb_values` 中的数字改成你想挑战的组合。运行后比较：你的预测和实际颜色一样吗？
"""
)

code(
    """my_rgb_values = [
    (255, 120, 40),
    (40, 160, 210),
    (180, 60, 180),
    (230, 230, 230),
]

fig, axes = plt.subplots(1, len(my_rgb_values), figsize=(10, 2.6))
for ax, rgb in zip(axes, my_rgb_values):
    patch = np.zeros((90, 90, 3), dtype=np.uint8)
    patch[:, :] = rgb
    ax.imshow(patch)
    ax.set_title(str(rgb), fontsize=10)
    ax.axis("off")
plt.suptitle("RGB Detective：先猜，再看")
plt.tight_layout()
plt.show()
"""
)

md(
    """## RGB Channels

## Question

如果把一张彩色图片拆成 R、G、B 三张灰度图，它们会长得一样吗？

## Predict

哪一个 channel 里，绿色豌豆可能会更亮？为什么？
"""
)

code(
    """red_channel = pea_image[:, :, 0]
green_channel = pea_image[:, :, 1]
blue_channel = pea_image[:, :, 2]

fig, axes = plt.subplots(1, 4, figsize=(13, 3.7))
axes[0].imshow(pea_image)
axes[0].set_title("Original")
for ax, channel, name, colour in zip(
    axes[1:],
    [red_channel, green_channel, blue_channel],
    ["R channel", "G channel", "B channel"],
    ["Reds", "Greens", "Blues"],
):
    ax.imshow(channel, cmap=colour, vmin=0, vmax=255)
    ax.set_title(name)
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Observe

每个 channel 都在回答一个不同的问题：

- 这个位置有多少红色？
- 这个位置有多少绿色？
- 这个位置有多少蓝色？

这就是“颜色信息可以帮助分开物体”的开始。
"""
)

md(
    """## Colour Space 与 HSV

RGB 是一种表示颜色的方法，但不是唯一的方法。

HSV 可以用三个很直观的词理解：

- `Hue`：是什么颜色；
- `Saturation`：颜色有多浓；
- `Value`：有多亮。

## Predict

灰灰的海水和鲜艳的塑料盖子，哪一个的 Saturation 通常更高？
"""
)

code(
    """hsv_image = color.rgb2hsv(pea_image / 255.0)
hue = hsv_image[:, :, 0]
saturation = hsv_image[:, :, 1]
value = hsv_image[:, :, 2]

fig, axes = plt.subplots(1, 3, figsize=(11, 3.6))
for ax, channel, title, cmap_name in zip(
    axes,
    [hue, saturation, value],
    ["Hue：颜色", "Saturation：浓不浓", "Value：亮不亮"],
    ["hsv", "gray", "gray"],
):
    ax.imshow(channel, cmap=cmap_name, vmin=0, vmax=1)
    ax.set_title(title)
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

code(
    """hsv_demo = Image.open(asset("示意图", "hsv_demo.png"))
plt.figure(figsize=(9, 3.2))
plt.imshow(hsv_demo)
plt.axis("off")
plt.title("HSV 的三个观察角度")
plt.show()
"""
)

md(
    """## Palette / Colour Map

## Question

如果一组灰度数字不变，只换一种 colour map，图片里的数字会不会改变？

## Predict

`gray`、`viridis`、`hot` 看起来颜色不同。你认为它们是在改变数据，还是在改变显示方式？
"""
)

code(
    """scalar_values = np.linspace(0, 1, 256)[None, :]
fig, axes = plt.subplots(1, 3, figsize=(11, 2.8))
for ax, cmap_name in zip(axes, ["gray", "viridis", "hot"]):
    ax.imshow(scalar_values, aspect="auto", cmap=cmap_name)
    ax.set_title(cmap_name)
    ax.set_yticks([])
    ax.set_xticks([0, 128, 255], ["0", "128", "255"])
plt.suptitle("Colour map 只改变显示颜色，不改变原始数字")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Grayscale

很多分析任务不需要完整 RGB。灰度图只保留一个主要亮度值：

- `0` 接近黑色；
- `255` 接近白色；
- 中间数字是不同深浅的灰。

## Predict

RGB 图片的 `shape` 是 `(height, width, 3)`。转成灰度后，你猜 `shape` 会变成什么？
"""
)

code(
    """gray_image = color.rgb2gray(pea_image)
print("RGB shape:", pea_image.shape)
print("Grayscale shape:", gray_image.shape)
print("Grayscale range:", round(float(gray_image.min()), 3), "to", round(float(gray_image.max()), 3))

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
axes[0].imshow(pea_image)
axes[0].set_title("Original RGB")
axes[1].imshow(gray_image, cmap="gray", vmin=0, vmax=1)
axes[1].set_title("Grayscale")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Histogram

Lesson 4 中我们学过 histogram。图像 histogram 也在问同一类问题：

> 有多少个像素落在不同的亮度范围？

## Predict

如果图片里有很多黑色桌面像素，histogram 的左边会不会比较高？
"""
)

code(
    """hist_counts, bin_edges = np.histogram(gray_image, bins=30, range=(0, 1))
bar_width = bin_edges[1] - bin_edges[0]

plt.figure(figsize=(8, 4))
plt.bar(bin_edges[:-1], hist_counts, width=bar_width, align="edge", color="#006D77", edgecolor="white")
plt.xlabel("亮度：0 = 黑，1 = 白")
plt.ylabel("像素数量")
plt.title("Grayscale histogram")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Explain

直方图不是“另一张照片”。它把空间位置暂时放到一边，只统计亮度出现了多少次。

这和 Lesson 4 的连接是：先观察数据分布，再决定一个合理的规则。

### Part A checkpoint

到这里，电脑已经可以把图片从 RGB 变成 channel、HSV、grayscale 和 histogram。接下来我们要从“每个像素的数字”走向“一个个物体”。
"""
)

md(
    """## Part B — From Image to Objects

现在要完成第一个真正的 computer vision pipeline：

`Original → Grayscale / Channel → Threshold → Binary → Clean → Connected Components → Count`
"""
)

md(
    """## Question — Threshold

Threshold 就像一条分界线：

- 亮度或某个颜色数字高于它，判为 object；
- 低于它，判为 background。

## Predict

如果 threshold 太低，会不会有很多背景也被选进来？如果 threshold 太高，会不会漏掉真正的物体？
"""
)

code(
    """gray_8bit = np.asarray(np.round(gray_image * 255), dtype=np.uint8)
gray_threshold = 100
gray_binary = gray_8bit > gray_threshold

fig, axes = plt.subplots(1, 3, figsize=(12, 3.6))
axes[0].imshow(pea_image)
axes[0].set_title("Original")
axes[1].imshow(gray_8bit, cmap="gray", vmin=0, vmax=255)
axes[1].set_title("Grayscale")
axes[2].imshow(gray_binary, cmap="gray")
axes[2].set_title(f"Binary: gray > {gray_threshold}")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Threshold Challenge — 先猜再改

请观察下面 50、80、100、120、150、180 的结果。

### Try it yourself

哪一个数字让“物体”和“背景”最容易区分？这一次我们只练习看变化，不要求马上找到完美答案。
"""
)

code(
    """threshold_values = [50, 80, 100, 120, 150, 180]
fig, axes = plt.subplots(2, 3, figsize=(11, 6.5))
for ax, threshold in zip(axes.flat, threshold_values):
    ax.imshow(gray_8bit > threshold, cmap="gray")
    ax.set_title(f"gray > {threshold}")
    ax.axis("off")
plt.suptitle("Threshold 改变后，白色区域会怎样变化？")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Binary Image

Binary image 只有两种状态：

- `0 / False / black`：暂时认为是 background；
- `1 / True / white`：暂时认为是 object。

注意：Binary 不是“真相”，而是我们根据一个规则做出的第一次猜测。
"""
)

md(
    """## Question — 用哪个数字做规则？

Peas on Desk 的绿色豌豆，在绿色 channel 或 normalized green 中更容易被分开。

## Predict

如果把 `G` 除以 `R+G+B`，这样得到的数字还能帮助我们找到绿色吗？
"""
)

code(
    """pea_float = pea_image.astype(float) / 255.0
rgb_sum = pea_float.sum(axis=2) + 0.001
normalized_green = pea_float[:, :, 1] / rgb_sum

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
axes[0].imshow(normalized_green, cmap="Greens", vmin=0, vmax=1)
axes[0].set_title("Normalized green")
axes[1].hist(normalized_green.ravel(), bins=40, color="#2A9D8F", edgecolor="white")
axes[1].set_title("Normalized green histogram")
axes[1].set_xlabel("green / (red + green + blue)")
axes[1].set_ylabel("pixels")
for ax in axes:
    if ax is axes[0]:
        ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Run — Peas 的第一次分割

下面的 `0.37` 来自 Practical2 的实验逻辑。它不是永远正确的魔法数字；换图片、换光线后，通常要重新观察和调整。

## Observe

先看 raw mask，再看清理后的 mask。白色小点是不是都是真正的豌豆？
"""
)

code(
    """pea_threshold = 0.37
pea_raw_mask = normalized_green > pea_threshold
pea_clean_mask = clean_mask(pea_raw_mask, min_size=80, hole_size=120)

fig, axes = plt.subplots(1, 3, figsize=(12, 3.8))
axes[0].imshow(pea_image)
axes[0].set_title("Original")
axes[1].imshow(pea_raw_mask, cmap="gray")
axes[1].set_title("Raw binary mask")
axes[2].imshow(pea_clean_mask, cmap="gray")
axes[2].set_title("After removing tiny noise")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Noise 与简单清理

Threshold 之后的小白点、小黑洞和碎片常常叫作 noise。我们今天只用一个直观规则：

> 太小、很不像目标的区域先暂时忽略。

这不是把图片“变得更真实”，而是把分析任务变得更容易看清楚。
"""
)

md(
    """## Boundary Detection

有时我们不需要知道物体内部的每一个像素，只想知道“边在哪里”。

## Predict

如果已经有 binary mask，boundary 会不会比原图更容易画出来？
"""
)

code(
    """pea_boundary = segmentation.find_boundaries(pea_clean_mask, mode="outer")
boundary_overlay = pea_image.copy()
boundary_overlay[pea_boundary] = [255, 40, 30]

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
axes[0].imshow(pea_clean_mask, cmap="gray")
axes[0].set_title("Binary mask")
axes[1].imshow(boundary_overlay)
axes[1].set_title("Boundary overlay")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Connected Components 小游戏

想象一个白色格子图：如果白色格子彼此连接，我们可以先把它们看作同一个 object。

## Predict

下面的两个白色区域不相连。你猜 Python 会给它们几个编号？
"""
)

code(
    """toy_mask = np.array(
    [
        [0, 1, 1, 0, 0, 0, 1, 0],
        [0, 1, 1, 0, 0, 1, 1, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
        [1, 1, 0, 0, 1, 1, 1, 0],
        [1, 1, 0, 0, 1, 0, 1, 0],
    ],
    dtype=bool,
)
toy_labels = measure.label(toy_mask, connectivity=1)
print(toy_labels)
print("白色连通区域数量：", toy_labels.max())

fig, axes = plt.subplots(1, 2, figsize=(8, 3))
axes[0].imshow(toy_mask, cmap="gray", interpolation="nearest")
axes[0].set_title("Binary grid")
axes[1].imshow(color.label2rgb(toy_labels, bg_label=0))
axes[1].set_title("Each colour = one component")
for ax in axes:
    ax.set_xticks([])
    ax.set_yticks([])
plt.tight_layout()
plt.show()
"""
)

md(
    """## Label Image

现在把同样的想法用在 Peas mask 上：

- `0` 是 background；
- `1` 是 object 1；
- `2` 是 object 2；
- 继续编号。

## Question

颜色变多以后，原始数字有没有被改成彩色？还是 colour map 只是在帮助我们看懂 label？
"""
)

code(
    """pea_labels = measure.label(pea_clean_mask, connectivity=1)
print("label image shape =", pea_labels.shape)
print("connected components =", pea_labels.max())

plt.figure(figsize=(6.5, 5))
plt.imshow(color.label2rgb(pea_labels, bg_label=0))
plt.title("Label image：每个颜色代表一个连通区域")
plt.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Counting

如果每一个 component 都真的对应一个豌豆，那么：

`connected components 数量 ≈ 豌豆数量`

在真实工作中，这个约等号非常重要：粘在一起的物体可能被算成一个，噪声也可能被误算成物体。
"""
)

code(
    """pea_regions_all = measure.regionprops(pea_labels)
pea_regions = [region for region in pea_regions_all if region.area >= 80]

print("Python 找到的原始区域：", len(pea_regions_all))
print("保留的较大区域：", len(pea_regions))
print("前 5 个区域的 area：", [int(region.area) for region in pea_regions[:5]])
"""
)

md(
    """## Peas 完整 Pipeline

请用自己的话复述：我们怎样从一张彩色照片走到一个数字 count？

### LOOK → ASK → PREDICT → PROCESS → OBSERVE → MEASURE → EXPLAIN
"""
)

code(
    """fig, axes = plt.subplots(1, 5, figsize=(16, 3.5))
axes[0].imshow(pea_image)
axes[0].set_title("1 Original")
axes[1].imshow(normalized_green, cmap="Greens", vmin=0, vmax=1)
axes[1].set_title("2 Colour cue")
axes[2].imshow(pea_clean_mask, cmap="gray")
axes[2].set_title("3 Binary")
axes[3].imshow(color.label2rgb(pea_labels, bg_label=0))
axes[3].set_title("4 Label")
draw_boxes(axes[4], pea_image, pea_regions, color_name="red", linewidth=0.7)
axes[4].set_title("5 Find objects")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Part C — Measuring Objects

Connected Components 之后，Python 可以为每个物体做一张“小信息卡”：

`area · bbox · centroid · orientation`
"""
)

md(
    """## Bounding Box

Bounding box 是一个刚好把物体框住的矩形。

## Predict

如果一个区域的 `bbox = (min_row, min_col, max_row, max_col)`，你认为画框时需要交换 row 和 column 吗？
"""
)

code(
    """fig, ax = plt.subplots(figsize=(8, 5))
draw_boxes(ax, pea_image, pea_regions, color_name="red", linewidth=0.7)
ax.set_title("Bounding boxes：给每个物体画一个最小矩形")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Area

`area` 可以先理解为：这个物体占了多少个白色像素。

## Question

面积太小的区域可能是 noise。面积特别大的区域可能是粘在一起的几个物体。你会怎样利用 area 做检查？
"""
)

code(
    """pea_areas = np.array([region.area for region in pea_regions])
largest_region = pea_regions[int(np.argmax(pea_areas))]
smallest_region = pea_regions[int(np.argmin(pea_areas))]

plt.figure(figsize=(8, 4))
plt.hist(pea_areas, bins=18, color="#2A9D8F", edgecolor="white")
plt.xlabel("area：物体占用的像素数量")
plt.ylabel("区域数量")
plt.title("Pea areas：大多数区域大概有多大？")
plt.tight_layout()
plt.show()

print("最大区域 area：", int(largest_region.area))
print("最小区域 area：", int(smallest_region.area))
"""
)

md(
    """## Centroid

Centroid 是物体的大致中心位置。我们不需要先学积分公式，只把它当作：

> 如果把物体剪成一块薄纸，它大概在哪里能保持平衡？
"""
)

code(
    """fig, ax = plt.subplots(figsize=(8, 5))
draw_centroids(ax, pea_image, pea_regions, color_name="yellow")
ax.set_title("Centroid：每个区域的中心点")
plt.tight_layout()
plt.show()

for region in pea_regions[:5]:
    print("label", region.label, "centroid", tuple(round(float(v), 1) for v in region.centroid))
"""
)

md(
    """## Object information card

`regionprops()` 返回的每一个 region 都像一张小信息卡。今天先看四个字段：

| 字段 | 儿童友好解释 |
|---|---|
| `area` | 这个物体有多大 |
| `bbox` | 一个怎样的矩形能框住它 |
| `centroid` | 它的大致中心在哪里 |
| `orientation` | 它主要朝哪个方向 |
"""
)

code(
    """for region in sorted(pea_regions, key=lambda item: item.area, reverse=True)[:5]:
    print(
        {
            "label": int(region.label),
            "area": int(region.area),
            "centroid": tuple(round(float(v), 1) for v in region.centroid),
            "bbox": tuple(int(v) for v in region.bbox),
            "orientation_rad": round(float(region.orientation), 2),
        }
    )
"""
)

md(
    """## Orientation

Orientation 不是在说“这个物体是什么”，而是在说它的长轴大致指向哪里：

- horizontal：接近水平；
- vertical：接近竖直；
- diagonal：接近斜着。

## Predict

同一个长条形物体旋转之后，area 会改变吗？orientation 会改变吗？
"""
)

code(
    """selected_regions = sorted(pea_regions, key=lambda item: item.area, reverse=True)[:12]
fig, ax = plt.subplots(figsize=(8, 5))
draw_orientation(ax, pea_image, selected_regions, color_name="red", length=18)
ax.set_title("Peas 的 orientation：示意性方向线")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Skeleton

Skeleton 可以理解为：把一个较粗的形状压缩成一条“骨架线”。

它通常保留：

- 大致路线；
- 长度和方向的线索；
- 形状的连接结构。

它会丢失：

- 物体的厚度；
- 大部分原始颜色；
- 边界的完整面积。
"""
)

code(
    """long_image = read_rgb("练习图片", "long_thin_objects.png")
long_gray = color.rgb2gray(long_image)
long_mask = clean_mask(long_gray < 0.75, min_size=500, hole_size=200)
long_skeleton = morphology.skeletonize(long_mask)

fig, axes = plt.subplots(1, 3, figsize=(12, 3.8))
axes[0].imshow(long_image)
axes[0].set_title("Original")
axes[1].imshow(long_mask, cmap="gray")
axes[1].set_title("Binary shape")
axes[2].imshow(long_skeleton, cmap="gray")
axes[2].set_title("Skeleton")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Measurement Summary

| 我们得到的东西 | 它帮助电脑回答什么问题？ |
|---|---|
| Boundary | 边在哪里？ |
| Connected component | 有几个彼此分开的区域？ |
| Bounding box | 物体大概占哪块矩形？ |
| Area | 哪些物体大，哪些小？ |
| Centroid | 每个物体中心在哪里？ |
| Orientation | 物体大致朝哪里？ |
| Skeleton | 形状的骨架路线是什么？ |
"""
)

md(
    """## Part D — Practice Lab

接下来不要只对 Peas 做演示。我们换图片，看看同一套想法什么时候有效，什么时候需要调整。
"""
)

md(
    """## Exercise 2 — Threshold Challenge：Coins / Buttons

### Question

这张图有几个圆形物体？先人工数，再让程序数。

### Predict

蓝色 channel 小于多少时，可能可以把彩色圆片和浅色背景分开？
"""
)

code(
    """coins_image = read_rgb("练习图片", "coins_buttons.png")[35:485, 35:865]
coins_blue = coins_image[:, :, 2] / 255.0
coin_threshold = 0.75  # 可以改成 0.60、0.70、0.80 再观察
coins_raw_mask = coins_blue < coin_threshold
coins_mask = clean_mask(coins_raw_mask, min_size=500, hole_size=2500)

fig, axes = plt.subplots(1, 3, figsize=(12, 3.8))
axes[0].imshow(coins_image)
axes[0].set_title("Original")
axes[1].imshow(coins_blue, cmap="Blues", vmin=0, vmax=1)
axes[1].set_title("Blue channel")
axes[2].imshow(coins_mask, cmap="gray")
axes[2].set_title(f"Binary: blue < {coin_threshold}")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Exercise 3 — Count the Objects

### Try it yourself

1. 先在纸上写 `My manual count = ____`。
2. 运行下面的 label 和 count。
3. 如果不一致，检查：背景有没有被选中？一个圆片有没有被拆成两块？
"""
)

code(
    """coins_labels = measure.label(coins_mask, connectivity=1)
coin_regions = measure.regionprops(coins_labels)
manual_count = 9  # 请先改成你人工数出的数字
python_count = len(coin_regions)
print("My manual count =", manual_count)
print("Python count =", python_count)
print("两者一致吗？", manual_count == python_count)

plt.figure(figsize=(7, 4.5))
plt.imshow(color.label2rgb(coins_labels, bg_label=0))
plt.title("Coins 的 label image")
plt.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Exercise 4 — Bounding Box

### Question

每个圆片的框是否都只框住一个物体？有没有框到阴影或边框？
"""
)

code(
    """fig, ax = plt.subplots(figsize=(8, 5))
draw_boxes(ax, coins_image, coin_regions, color_name="red", linewidth=1.5)
ax.set_title("Coins 的 bounding boxes")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Exercise 5 — Big or Small?

### Question

按照 `area` 排序，哪一个圆片最大？哪一个最小？

注意：area 是像素面积，不一定等于现实世界的厘米或克。
"""
)

code(
    """coin_areas = sorted([int(region.area) for region in coin_regions])
print("从小到大的 area：", coin_areas)
print("最小 area：", coin_areas[0])
print("最大 area：", coin_areas[-1])
"""
)

md(
    """## Exercise 6 — Orientation Detective：Leaves

这张图里有 5 片主要叶子，另外还有边框和一条树枝。

### Predict

如果一片叶子旋转，area 还会差不多一样吗？orientation 线会不会跟着旋转？
"""
)

code(
    """leaves_image = read_rgb("练习图片", "leaves.png")
leaves_hsv = color.rgb2hsv(leaves_image / 255.0)
leaves_raw_mask = leaves_hsv[:, :, 1] > 0.15
leaves_mask = clean_mask(leaves_raw_mask, min_size=3000, hole_size=2000)
leaves_labels = measure.label(leaves_mask, connectivity=1)
leaves_all_regions = measure.regionprops(leaves_labels)

# 去掉图像边框和底部树枝，只保留主画面里的 5 片叶子。
leaf_regions = [
    region
    for region in leaves_all_regions
    if region.bbox[0] < 450 and region.bbox[1] > 40 and region.bbox[3] < 860
]
print("主画面里的叶子数量：", len(leaf_regions))

fig, axes = plt.subplots(1, 2, figsize=(11, 4.2))
axes[0].imshow(leaves_mask, cmap="gray")
axes[0].set_title("Leaves binary mask")
draw_orientation(axes[1], leaves_image, leaf_regions, color_name="red", length=35)
axes[1].set_title("Orientation lines")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Exercise 7 — Skeleton Challenge

### Question

观察 `long_thin_objects` 的 skeleton：它保留了什么？丢失了什么？

### Try it yourself

把 `long_mask` 的阈值从 `0.75` 改成 `0.60` 或 `0.85`，看看 skeleton 如何变化。
"""
)

code(
    """long_threshold = 0.75
long_mask_try = clean_mask(long_gray < long_threshold, min_size=500, hole_size=200)
long_skeleton_try = morphology.skeletonize(long_mask_try)

fig, axes = plt.subplots(1, 2, figsize=(9, 4))
axes[0].imshow(long_mask_try, cmap="gray")
axes[0].set_title(f"Binary: gray < {long_threshold}")
axes[1].imshow(long_skeleton_try, cmap="gray")
axes[1].set_title("Skeleton")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Exercise 8 — Simple Beach Litter

这一张图第一次把课堂练习接回项目主题。背景比较简单，三个物体的绿色 channel 和沙滩背景有明显差异。

### Predict

你觉得可以用 `G < 0.72` 把三个物体分开吗？
"""
)

code(
    """simple_litter = read_rgb("海洋垃圾", "simple_beach_litter.png")
simple_green = simple_litter[:, :, 1] / 255.0
simple_threshold = 0.72
simple_mask = clean_mask(simple_green < simple_threshold, min_size=500, hole_size=1500)
simple_labels = measure.label(simple_mask, connectivity=1)
simple_regions = measure.regionprops(simple_labels)
print("简单海滩图的 component 数量：", len(simple_regions))

fig, axes = plt.subplots(1, 3, figsize=(12, 3.8))
axes[0].imshow(simple_litter)
axes[0].set_title("Simple beach litter")
axes[1].imshow(simple_green, cmap="Greens", vmin=0, vmax=1)
axes[1].set_title("Green channel")
draw_boxes(axes[2], simple_litter, simple_regions, color_name="red", linewidth=2)
axes[2].set_title("Bounding boxes")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Final Challenge — Can traditional image processing find marine debris?

现在换成更复杂的水面场景。这里有颜色接近的物体、波纹、反光、阴影、噪声和重叠。

### Try it yourself

调整 `hard_threshold`，完成：

`Grayscale → Threshold → Connected Components → Bounding Box`
"""
)

code(
    """hard_litter = read_rgb("海洋垃圾", "marine_debris_hard.png")
hard_gray = color.rgb2gray(hard_litter)
hard_threshold = 0.55
hard_mask = clean_mask(hard_gray < hard_threshold, min_size=250, hole_size=500)
hard_labels = measure.label(hard_mask, connectivity=1)
hard_regions = measure.regionprops(hard_labels)
print("hard_threshold =", hard_threshold)
print("检测到的区域数量：", len(hard_regions))

fig, axes = plt.subplots(1, 4, figsize=(15, 3.8))
axes[0].imshow(hard_litter)
axes[0].set_title("Hard scene")
axes[1].imshow(hard_gray, cmap="gray", vmin=0, vmax=1)
axes[1].set_title("Grayscale")
axes[2].imshow(hard_mask, cmap="gray")
axes[2].set_title(f"Binary: gray < {hard_threshold}")
draw_boxes(axes[3], hard_litter, hard_regions, color_name="red", linewidth=1.2)
axes[3].set_title("What the rule found")
for ax in axes:
    ax.axis("off")
plt.tight_layout()
plt.show()
"""
)

md(
    """## Final Challenge — Explain

请用纸笔或 Markdown 回答：

1. 找到了什么？
2. 漏掉了什么？
3. 哪些地方识别错了？
4. 为什么 threshold 方法开始失败？
5. 如果让 AI 学习很多海洋垃圾图片，会不会更好？为什么？

不要把“程序给出的数字”直接当成真相。先观察图，再说数字能支持什么结论。
"""
)

md(
    """## Lesson 6 的伏笔

传统图像处理通常依赖我们手动写规则：

`Rule / Threshold → Binary → Objects`

AI vision model 则尝试从很多带例子的图片中学习：

`Examples → Learned patterns → Prediction`

下一节我们会继续问：如果垃圾的颜色、角度、大小和背景都在变化，能不能让预训练模型帮助我们？
"""
)

md(
    """## Exit Ticket

请不用 API 名称，完成下面十句话：

1. 图片由 ______ 组成。
2. RGB 的三个字母是 ______。
3. Grayscale 每个像素主要保留 ______ 个数值。
4. Threshold 是一条 ______。
5. Binary image 只有 ______ 种状态。
6. Connected Components 把相互连接的像素组合成 ______。
7. Count objects 时要小心 ______ 和 ______。
8. Bounding box 是一个 ______。
9. Orientation 表示物体大致的 ______。
10. 真实海洋环境比 Peas on Desk 更难，因为 ______。

最后写一句：今天哪个实验让你第一次感觉“电脑真的在看图”？
"""
)

md(
    """## Notebook 完成检查

- [ ] 我运行过 Pixel / RGB / Channel / Grayscale / Histogram。
- [ ] 我改过至少一次 threshold。
- [ ] 我看过 binary、boundary、label、bounding box。
- [ ] 我让 Python 数过至少一组新图片中的物体。
- [ ] 我比较过 area、centroid、orientation 或 skeleton。
- [ ] 我能解释一个传统规则为什么在复杂海洋场景中失败。

保存 Notebook 后，和老师一起执行：`Restart Kernel → Run All`。
"""
)


notebook = {
    "cells": cells,
    "metadata": {
        "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
        "language_info": {"name": "python", "version": "3.12"},
    },
    "nbformat": 4,
    "nbformat_minor": 5,
}

NOTEBOOK_PATH.parent.mkdir(parents=True, exist_ok=True)
NOTEBOOK_PATH.write_text(json.dumps(notebook, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"Created {len(cells)} cells at {NOTEBOOK_PATH}")
