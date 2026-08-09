"""Create printable, reproducible Windows setup walkthrough cards.

These are annotated interface cards rather than screenshots of one specific
student computer. They keep the visible commands stable across Windows builds.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).parent
OUT = ROOT / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)


def font(size: int, bold: bool = False):
    candidates = [
        Path("C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"),
        Path("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


CARDS = [
    ("01", "Download Miniconda", ["Open the official Windows installer page", "Choose Windows x86_64", "Select Just Me; keep the default options"]),
    ("02", "Open Anaconda Prompt", ["Start menu -> Anaconda Prompt", "Do not use a random Python terminal", "The prompt should accept: conda --version"]),
    ("03", "Create the course environment", ["cd /d <project-folder>\\04_environment", "conda env update --name turtle_ai_course --file environment.yml", "Wait until conda finishes"]),
    ("04", "Install pinned packages", ["conda activate turtle_ai_course", "python -m pip install -r requirements.txt", "If slow, use the Tsinghua mirror command"]),
    ("05", "Verify", ["python verify_environment.py", "Every row should start with OK", "Read the first FAIL row before retrying"]),
    ("06", "Start JupyterLab", ["conda activate turtle_ai_course", "jupyter lab", "Open lesson 03 or lesson 04 from the file browser"]),
]


def draw_card(number: str, title: str, lines: list[str]) -> None:
    image = Image.new("RGB", (1600, 900), "#f7fbfd")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 1600, 84), fill="#123d64")
    draw.text((54, 24), "AI Save the Sea Turtles | Windows setup", fill="white", font=font(34, True))
    draw.rounded_rectangle((54, 135, 275, 355), radius=28, fill="#24a6b5")
    draw.text((115, 174), number, fill="white", font=font(84, True))
    draw.text((330, 150), title, fill="#123d64", font=font(48, True))
    draw.text((330, 222), "Annotated walkthrough card", fill="#5e7282", font=font(30))
    draw.rounded_rectangle((330, 300, 1515, 735), radius=18, fill="#17232e")
    y = 350
    for index, line in enumerate(lines):
        color = "#9de6de" if line.startswith(("conda", "python", "jupyter", "cd")) else "#e8f6f8"
        draw.text((385, y), f"> {line}", fill=color, font=font(30))
        y += 82
    draw.text((54, 805), "Teacher note: replace this card with a local screenshot if the installer UI differs.", fill="#5e7282", font=font(24))
    image.save(OUT / f"windows_setup_{number}.png")


for card in CARDS:
    draw_card(*card)

print(f"Created {len(CARDS)} walkthrough cards in {OUT}")
