"""Ícones simples do PWA: livro claro sobre verde."""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1] / "public"
GREEN = "#1F6B4A"
CREAM = "#F6F1E6"
SPINE = "#E7D7B8"
INK = "#143D2C"


def icon(size: int, inset: float = 0.16) -> Image.Image:
    img = Image.new("RGB", (size, size), GREEN)
    draw = ImageDraw.Draw(img)
    m = int(size * inset)
    top = int(size * 0.24)
    bot = int(size * 0.78)
    mid = size // 2
    radius = max(4, size // 22)
    draw.rounded_rectangle([m, top, mid + size // 28, bot], radius=radius, fill=CREAM)
    draw.rounded_rectangle([mid - size // 28, top, size - m, bot], radius=radius, fill=CREAM)
    draw.rectangle([mid - size // 28, top, mid + size // 28, bot], fill=SPINE)
    width = max(2, size // 70)
    x1 = mid + int(size * 0.08)
    x2 = size - m - int(size * 0.06)
    for step in (0.38, 0.48, 0.58):
        y = int(size * step)
        draw.line([(x1, y), (x2, y)], fill=INK, width=width)
    return img


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    icon(180).save(ROOT / "icon-180.png")
    icon(192).save(ROOT / "icon-192.png")
    icon(512).save(ROOT / "icon-512.png")
    icon(512, inset=0.24).save(ROOT / "icon-maskable-512.png")
    icon(32, inset=0.12).save(ROOT / "favicon-32.png")


if __name__ == "__main__":
    main()
