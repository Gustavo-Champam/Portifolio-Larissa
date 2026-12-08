"""Recria as imagens das publicações. Requer Pillow, pdftoppm e os originais."""
import argparse
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageOps


def webp(source, target, *, limit=1480, bounds=None):
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
        if bounds:
            image = image.crop(bounds)
        image.thumbnail((limit, limit), Image.Resampling.LANCZOS)
        image.save(target, "WEBP", quality=87, method=6)


def render(source, stem, size):
    subprocess.run(["pdftoppm", "-jpeg", "-jpegopt", "quality=92", "-scale-to",
                    str(size), str(source), str(stem)], check=True)
    return sorted(stem.parent.glob(stem.name + "-*.jpg"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--originais", required=True, type=Path,
                        help="Pasta com cosmos.pdf, livreto.pdf e singular.webp.")
    parser.add_argument("--destino", type=Path,
                        default=Path(__file__).resolve().parents[1] / "public/editorial")
    args = parser.parse_args()
    args.destino.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as temp:
        cache = Path(temp)
        cosmos = render(args.originais / "cosmos.pdf", cache / "cosmos", 2048)
        # Imposição gráfica do PDF original: a primeira folha reúne contracapa e capa.
        halves = [(1, 1), (2, 0), (3, 1), (4, 0), (4, 1), (3, 0), (2, 1), (1, 0)]
        for page, (spread, side) in enumerate(halves, 1):
            source = cosmos[spread - 1]
            with Image.open(source) as image:
                width, height = image.size
            left, right = (0, width // 2) if side == 0 else (width // 2, width)
            webp(source, args.destino / f"cosmos-{page:02}.webp",
                 bounds=(left, 0, right, height))
        for page, source in enumerate(render(args.originais / "livreto.pdf",
                                            cache / "porto", 1440), 1):
            webp(source, args.destino / f"porto-{page:02}.webp")
    webp(args.originais / "singular.webp", args.destino / "singular.webp")
    shutil.copyfile(args.originais / "cosmos.pdf", args.destino / "cosmos.pdf")


if __name__ == "__main__":
    main()
