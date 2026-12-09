"""Gera derivados para a composição de abertura. Requer Pillow."""
from pathlib import Path
from PIL import Image

public = Path(__file__).resolve().parents[1] / "public"
files = {
    "capa/jornal.webp": ("capa/jornal-mini.webp", 560),
    "editorial/singular.webp": ("capa/singular-mini.webp", 540),
    "editorial/cosmos-01.webp": ("capa/cosmos-mini.webp", 360),
    "capa/quadra-2.webp": ("capa/quadra-mini.webp", 780),
    "brand/simbolo.webp": ("brand/simbolo-mini.webp", 180),
}
for source, (target, size) in files.items():
    with Image.open(public / source) as image:
        image.thumbnail((size, size), Image.Resampling.LANCZOS)
        image.save(public / target, quality=84, method=5)
