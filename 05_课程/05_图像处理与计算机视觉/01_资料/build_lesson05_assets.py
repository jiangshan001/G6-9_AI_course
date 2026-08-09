"""Build local, reproducible teaching images for Lesson 5.

The generated pictures are intentionally simple: students should be able to
see why a rule works, change one parameter, and observe the result.
"""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib import font_manager
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


LESSON_ROOT = Path(__file__).resolve().parents[1]
ASSET_ROOT = LESSON_ROOT / "02_素材"
DIAGRAM_DIR = ASSET_ROOT / "示意图"
PRACTICE_DIR = ASSET_ROOT / "练习图片"
MARINE_DIR = ASSET_ROOT / "海洋垃圾"
PEAS_DIR = ASSET_ROOT / "Peas案例"

FONT_PATH = LESSON_ROOT.parents[1] / "02_公共素材库" / "字体" / "NotoSansSC-VF.ttf"
if FONT_PATH.exists():
    font_manager.fontManager.addfont(str(FONT_PATH))
    matplotlib.rcParams["font.family"] = font_manager.FontProperties(fname=str(FONT_PATH)).get_name()
    matplotlib.rcParams["axes.unicode_minus"] = False

try:
    CAPTION_FONT = ImageFont.truetype(str(FONT_PATH), 18)
except OSError:
    CAPTION_FONT = ImageFont.load_default()


def save_figure(fig, path: Path, dpi: int = 160) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(path, dpi=dpi, bbox_inches="tight", facecolor="white")
    plt.close(fig)


def make_pixel_grid() -> None:
    rgb = np.array(
        [
            [[22, 115, 90], [40, 140, 105], [80, 170, 130], [120, 190, 150], [160, 210, 170]],
            [[30, 95, 80], [52, 125, 95], [88, 155, 115], [135, 185, 145], [180, 215, 175]],
            [[18, 72, 64], [45, 105, 83], [90, 135, 100], [145, 170, 120], [205, 205, 165]],
            [[12, 48, 52], [38, 78, 67], [82, 110, 82], [140, 145, 100], [210, 190, 150]],
            [[8, 28, 38], [30, 55, 55], [70, 80, 70], [125, 105, 82], [205, 170, 135]],
        ],
        dtype=np.uint8,
    )
    fig, ax = plt.subplots(figsize=(8.0, 5.2))
    ax.imshow(rgb, interpolation="nearest")
    ax.set_xticks(np.arange(-0.5, 5, 1), minor=True)
    ax.set_yticks(np.arange(-0.5, 5, 1), minor=True)
    ax.grid(which="minor", color="white", linewidth=2.0)
    ax.tick_params(which="minor", bottom=False, left=False)
    ax.set_xticks(range(5), ["x=0", "x=1", "x=2", "x=3", "x=4"])
    ax.set_yticks(range(5), ["y=0", "y=1", "y=2", "y=3", "y=4"])
    ax.set_xlabel("column / x")
    ax.set_ylabel("row / y")
    ax.set_title("放大后的像素格：每一格都有一个 RGB 数字组合")
    ax.text(2, 2, "一个 pixel", ha="center", va="center", color="white", fontsize=11, weight="bold")
    save_figure(fig, DIAGRAM_DIR / "pixel_grid.png")


def make_rgb_patches() -> None:
    patches = [
        ((255, 0, 0), "(255, 0, 0)\n红"),
        ((0, 255, 0), "(0, 255, 0)\n绿"),
        ((0, 0, 255), "(0, 0, 255)\n蓝"),
        ((255, 255, 255), "(255, 255, 255)\n白"),
        ((0, 0, 0), "(0, 0, 0)\n黑"),
        ((255, 180, 40), "(255, 180, 40)\n橙"),
    ]
    fig, axes = plt.subplots(2, 3, figsize=(9, 5.5))
    for ax, (rgb, label) in zip(axes.flat, patches):
        ax.add_patch(Rectangle((0, 0), 1, 1, color=np.array(rgb) / 255.0))
        ax.set_xlim(0, 1)
        ax.set_ylim(0, 1)
        ax.axis("off")
        text_color = "black" if sum(rgb) > 500 else "white"
        ax.text(0.5, 0.5, label, ha="center", va="center", color=text_color, fontsize=16, weight="bold")
    fig.suptitle("RGB：三个数字一起决定一个彩色像素", fontsize=16)
    save_figure(fig, DIAGRAM_DIR / "rgb_patches.png")


def make_colormap_demo() -> None:
    values = np.linspace(0, 1, 256)[None, :]
    fig, axes = plt.subplots(3, 1, figsize=(9, 4.2))
    for ax, cmap in zip(axes, ["gray", "viridis", "hot"]):
        ax.imshow(values, aspect="auto", cmap=cmap)
        ax.set_yticks([])
        ax.set_ylabel(cmap, rotation=0, labelpad=32, va="center")
        ax.set_xticks([0, 64, 128, 192, 255], ["0", "64", "128", "192", "255"])
    fig.suptitle("同一组 0–255 数字，可以用不同 colour map 显示", fontsize=15)
    save_figure(fig, DIAGRAM_DIR / "colourmap_demo.png")


def make_hsv_demo() -> None:
    fig, axes = plt.subplots(1, 3, figsize=(10, 3.5))
    fig.subplots_adjust(top=0.68, bottom=0.24, left=0.06, right=0.98, wspace=0.28)
    specs = [
        ("Hue\n是什么颜色", np.linspace(0, 1, 256)[None, :], "hsv"),
        ("Saturation\n颜色有多浓", np.linspace(0, 1, 256)[None, :], "Greys"),
        ("Value\n有多亮", np.linspace(0, 1, 256)[None, :], "gray"),
    ]
    for ax, (title, data, cmap) in zip(axes, specs):
        ax.imshow(data, aspect="auto", cmap=cmap)
        ax.set_title(title, fontsize=11, pad=8)
        ax.set_yticks([])
        ax.set_xticks([0, 128, 255], ["低", "中", "高"])
    fig.suptitle("HSV 的三个观察角度", fontsize=16, y=0.98)
    save_figure(fig, DIAGRAM_DIR / "hsv_demo.png")


def make_pea_channel_demo() -> None:
    pea_path = PEAS_DIR / "croppedpeasondesk.jpg"
    if not pea_path.exists():
        return
    image = np.asarray(Image.open(pea_path).convert("RGB"))
    fig, axes = plt.subplots(1, 4, figsize=(12, 3.4))
    axes[0].imshow(image)
    axes[0].set_title("Original")
    for ax, channel, name in zip(axes[1:], range(3), ["R channel", "G channel", "B channel"]):
        ax.imshow(image[:, :, channel], cmap="gray", vmin=0, vmax=255)
        ax.set_title(name)
    for ax in axes:
        ax.axis("off")
    fig.suptitle("同一张 Peas 图片的 RGB Channels", fontsize=15)
    save_figure(fig, DIAGRAM_DIR / "peas_channels.png")


def make_pea_zoom() -> None:
    pea_path = PEAS_DIR / "croppedpeasondesk.jpg"
    if not pea_path.exists():
        return
    image = Image.open(pea_path).convert("RGB")
    crop = image.crop((155, 155, 315, 315)).resize((640, 640), Image.Resampling.NEAREST)
    crop.save(PEAS_DIR / "pea_zoom.png")


def add_rotated_shape(base: Image.Image, xy, size, color, angle, outline=(40, 65, 70, 255), radius=16):
    width, height = size
    layer = Image.new("RGBA", (width + 40, height + 40), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.rounded_rectangle((20, 20, width + 20, height + 20), radius=radius, fill=color, outline=outline, width=3)
    rotated = layer.rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)
    base.alpha_composite(rotated, (int(xy[0] - rotated.width / 2), int(xy[1] - rotated.height / 2)))


def make_coins_buttons() -> None:
    canvas = Image.new("RGBA", (900, 560), (238, 241, 239, 255))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((22, 22, 878, 538), outline=(30, 70, 80, 255), width=3)
    coins = [
        (140, 140, 55, (230, 158, 46, 255)),
        (280, 145, 48, (78, 153, 180, 255)),
        (420, 128, 61, (205, 78, 76, 255)),
        (575, 160, 52, (77, 168, 118, 255)),
        (740, 125, 45, (230, 190, 66, 255)),
        (190, 360, 50, (77, 168, 118, 255)),
        (350, 355, 57, (205, 78, 76, 255)),
        (515, 380, 44, (78, 153, 180, 255)),
        (700, 360, 58, (230, 158, 46, 255)),
    ]
    for x, y, r, color in coins:
        draw.ellipse((x - r + 6, y - r + 8, x + r + 6, y + r + 8), fill=(0, 0, 0, 35))
        draw.ellipse((x - r, y - r, x + r, y + r), fill=color, outline=(40, 70, 75, 255), width=3)
        draw.ellipse((x - r * 0.55, y - r * 0.55, x + r * 0.55, y + r * 0.55), outline=(255, 255, 255, 90), width=4)
    draw.text((32, 492), "练习 A：干净背景，先人工数，再用 Connected Components 数", font=CAPTION_FONT, fill=(15, 45, 58, 255))
    canvas.convert("RGB").save(PRACTICE_DIR / "coins_buttons.png", quality=95)


def add_leaf(base: Image.Image, center, scale, color, angle) -> None:
    w, h = int(170 * scale), int(95 * scale)
    layer = Image.new("RGBA", (w + 80, h + 80), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    cx, cy = (w + 80) // 2, (h + 80) // 2
    points = [(cx - w // 2, cy), (cx, cy - h // 2), (cx + w // 2, cy), (cx, cy + h // 2)]
    draw.polygon(points, fill=color, outline=(29, 90, 67, 255))
    draw.line((cx - w // 2 + 8, cy, cx + w // 2 - 8, cy), fill=(235, 235, 200, 220), width=3)
    rotated = layer.rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)
    base.alpha_composite(rotated, (int(center[0] - rotated.width / 2), int(center[1] - rotated.height / 2)))


def make_leaves() -> None:
    canvas = Image.new("RGBA", (900, 560), (225, 235, 225, 255))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((24, 24, 876, 536), outline=(50, 90, 68, 255), width=3)
    draw.line((80, 470, 820, 470), fill=(145, 110, 75, 255), width=12)
    add_leaf(canvas, (200, 180), 1.0, (66, 145, 83, 255), 16)
    add_leaf(canvas, (450, 160), 1.1, (95, 165, 92, 255), -34)
    add_leaf(canvas, (710, 180), 0.9, (176, 132, 61, 255), 72)
    add_leaf(canvas, (330, 360), 0.85, (61, 125, 92, 255), 94)
    add_leaf(canvas, (650, 365), 1.15, (123, 165, 68, 255), -70)
    draw.text((32, 492), "练习 B：观察 boundary、area 和 orientation", font=CAPTION_FONT, fill=(15, 45, 58, 255))
    canvas.convert("RGB").save(PRACTICE_DIR / "leaves.png", quality=95)


def make_long_thin_objects() -> None:
    canvas = Image.new("RGBA", (900, 560), (242, 239, 231, 255))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((24, 24, 876, 536), outline=(95, 80, 62, 255), width=3)
    add_rotated_shape(canvas, (210, 150), (410, 25), (214, 77, 69, 255), 8, radius=12)
    add_rotated_shape(canvas, (560, 150), (360, 22), (65, 137, 177, 255), -34, radius=10)
    add_rotated_shape(canvas, (300, 330), (430, 28), (72, 158, 102, 255), -72, radius=12)
    add_rotated_shape(canvas, (690, 340), (330, 24), (226, 167, 51, 255), 57, radius=10)
    draw.arc((130, 420, 760, 520), 0, 180, fill=(78, 71, 130, 255), width=12)
    draw.text((32, 492), "练习 C：Skeleton 保留什么？Orientation 指向哪里？", font=CAPTION_FONT, fill=(15, 45, 58, 255))
    canvas.convert("RGB").save(PRACTICE_DIR / "long_thin_objects.png", quality=95)


def draw_bottle(draw: ImageDraw.ImageDraw, x, y, scale=1.0, fill=(92, 171, 182, 255)) -> None:
    w, h = int(95 * scale), int(230 * scale)
    draw.rounded_rectangle((x, y, x + w, y + h), radius=int(22 * scale), fill=fill, outline=(38, 75, 84, 255), width=max(2, int(3 * scale)))
    draw.rectangle((x + w * 0.31, y - h * 0.13, x + w * 0.69, y + h * 0.05), fill=fill, outline=(38, 75, 84, 255), width=3)
    draw.rectangle((x + w * 0.34, y - h * 0.18, x + w * 0.66, y - h * 0.11), fill=(38, 75, 84, 255))
    draw.rectangle((x + w * 0.20, y + h * 0.36, x + w * 0.80, y + h * 0.58), fill=(235, 242, 223, 180))


def make_simple_beach_litter() -> None:
    canvas = Image.new("RGBA", (900, 560), (225, 196, 140, 255))
    draw = ImageDraw.Draw(canvas)
    rng = np.random.default_rng(4)
    for _ in range(180):
        x, y = int(rng.integers(25, 875)), int(rng.integers(25, 535))
        r = int(rng.integers(1, 4))
        draw.ellipse((x - r, y - r, x + r, y + r), fill=(190, 150, 103, 120))
    draw_bottle(draw, 150, 165, 1.0, (93, 174, 185, 255))
    draw.rounded_rectangle((420, 195, 540, 390), radius=30, fill=(165, 170, 176, 255), outline=(55, 64, 72, 255), width=4)
    draw.rectangle((440, 215, 520, 235), fill=(222, 230, 233, 255))
    draw.ellipse((675, 250, 790, 365), fill=(207, 75, 65, 255), outline=(99, 51, 48, 255), width=4)
    draw.ellipse((700, 275, 765, 340), fill=(225, 196, 140, 255), outline=(99, 51, 48, 255), width=3)
    draw.text((32, 492), "练习 D：简单海滩背景，第一次连接到海洋垃圾项目", font=CAPTION_FONT, fill=(46, 40, 26, 255))
    canvas.convert("RGB").save(MARINE_DIR / "simple_beach_litter.png", quality=95)


def make_hard_marine_debris() -> None:
    rng = np.random.default_rng(12)
    h, w = 560, 900
    y = np.linspace(0, 1, h)[:, None]
    base = np.zeros((h, w, 3), dtype=float)
    base[:, :, 0] = 36 + 24 * y
    base[:, :, 1] = 96 + 38 * y
    base[:, :, 2] = 115 + 38 * y
    noise = rng.normal(0, 10, (h, w, 1))
    base += noise
    base = np.clip(base, 0, 255).astype(np.uint8)
    canvas = Image.fromarray(base, mode="RGB").convert("RGBA")
    draw = ImageDraw.Draw(canvas, "RGBA")
    for i in range(26):
        yy = 40 + i * 19
        points = [(0, yy), (140, yy + int(rng.integers(-8, 9))), (300, yy + int(rng.integers(-8, 9))), (500, yy + int(rng.integers(-8, 9))), (720, yy + int(rng.integers(-8, 9))), (900, yy + int(rng.integers(-8, 9)))]
        draw.line(points, fill=(160, 205, 206, 65), width=2)
    # A low-contrast bottle, a dark bag and a partly hidden lid.
    layer = Image.new("RGBA", (220, 360), (0, 0, 0, 0))
    ldraw = ImageDraw.Draw(layer, "RGBA")
    ldraw.rounded_rectangle((50, 70, 160, 310), radius=34, fill=(71, 120, 127, 165), outline=(190, 215, 205, 150), width=4)
    ldraw.rectangle((82, 32, 128, 82), fill=(65, 111, 119, 175), outline=(190, 215, 205, 130), width=3)
    ldraw.rectangle((73, 158, 137, 215), fill=(128, 168, 163, 95))
    canvas.alpha_composite(layer.rotate(-16, expand=True), (115, 95))
    bag = Image.new("RGBA", (350, 250), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(bag, "RGBA")
    bdraw.polygon([(25, 65), (110, 22), (285, 48), (325, 165), (240, 215), (60, 190)], fill=(47, 91, 94, 180), outline=(178, 193, 181, 130))
    bdraw.line((105, 34, 160, 145, 260, 65), fill=(180, 205, 192, 115), width=4)
    canvas.alpha_composite(bag.rotate(18, expand=True), (480, 275))
    draw.ellipse((725, 210, 835, 320), fill=(105, 122, 112, 170), outline=(205, 215, 193, 120), width=4)
    draw.ellipse((748, 233, 812, 297), fill=(50, 105, 113, 160), outline=(205, 215, 193, 100), width=3)
    # Dark shadows and reflections make simple thresholding ambiguous.
    draw.ellipse((88, 430, 480, 500), fill=(11, 50, 61, 90))
    draw.rectangle((32, 492, 868, 536), fill=(20, 60, 73, 80))
    draw.text((48, 505), "Final Challenge：颜色、阴影、反光和重叠让规则开始失效", font=CAPTION_FONT, fill=(235, 245, 235, 255))
    canvas.convert("RGB").save(MARINE_DIR / "marine_debris_hard.png", quality=95)


def main() -> None:
    for directory in [DIAGRAM_DIR, PRACTICE_DIR, MARINE_DIR, PEAS_DIR]:
        directory.mkdir(parents=True, exist_ok=True)
    make_pixel_grid()
    make_rgb_patches()
    make_colormap_demo()
    make_hsv_demo()
    make_pea_channel_demo()
    make_pea_zoom()
    make_coins_buttons()
    make_leaves()
    make_long_thin_objects()
    make_simple_beach_litter()
    make_hard_marine_debris()
    print("Lesson 5 assets created under", ASSET_ROOT)


if __name__ == "__main__":
    main()
