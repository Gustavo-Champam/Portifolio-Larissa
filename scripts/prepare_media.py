"""Regenerate selected media from the extracted portfolio; see --help."""
import argparse
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile

import imageio_ffmpeg
from PIL import Image, ImageOps
import rawpy


HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent
EXTRA_URLS = {
    "catalogo.pdf": "https://drive.google.com/file/d/1CBxJQLbzlDNjBtFW7Vl7MTfvczazdtyV/view",
    "telao-expo-print.mov": "Vídeo original do telão fornecido por Larissa Tirabassi.",
}


def load_image(path):
    if path.suffix.lower() == ".cr2":
        with rawpy.imread(str(path)) as raw:
            preview = raw.extract_thumb()
            if preview.format == rawpy.ThumbFormat.JPEG:
                return ImageOps.exif_transpose(Image.open(io.BytesIO(preview.data))).convert("RGB")
            return Image.fromarray(preview.data).convert("RGB")
    with Image.open(path) as image:
        return ImageOps.exif_transpose(image).convert("RGB")


def render_page(path, page):
    with tempfile.TemporaryDirectory() as tmp:
        prefix = str(Path(tmp) / "page")
        subprocess.run(["pdftoppm", "-f", str(page), "-l", str(page), "-singlefile",
                        "-scale-to", "1600", "-png", str(path), prefix], check=True)
        return load_image(Path(prefix + ".png"))


def prepare_still(image, dest, stem, alt, source):
    image.thumbnail((1680, 1680), Image.Resampling.LANCZOS)
    # Drop camera EXIF, GPS, comments and any sidecar information.
    image.info.clear()
    image.save(dest / (stem + ".webp"), quality=86, method=4)
    width, height = image.size
    image.thumbnail((720, 720), Image.Resampling.LANCZOS)
    image.save(dest / (stem + "-sm.webp"), quality=82, method=4)
    url = "/media/" + dest.name + "/" + stem
    return dict(src=url + ".webp", thumb=url + "-sm.webp", width=width, height=height,
                alt=alt, source=source, thumbWidth=image.width, thumbHeight=image.height)


def prepare_clip(path, dest, number, title, alt, seconds, source):
    ffmpeg = os.environ.get("FFMPEG_BINARY") or imageio_ffmpeg.get_ffmpeg_exe()
    stem = f"{number:02d}"
    if dest.name == "paineis-de-led":
        stem = "telao"
    movie = dest / (stem + ".mp4")
    # The panel source is BT.2020 HLG. Convert to SDR before encoding.
    filters = []
    if dest.name == "paineis-de-led":
        filters.append("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,"
                       "tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv")
    filters.append("scale=w='min(iw,1280)':h='min(ih,960)':force_original_aspect_ratio=decrease:force_divisible_by=2")
    command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(path),
               "-map", "0:v:0", "-map", "0:a:0?", "-vf", ",".join(filters),
               "-threads", "4", "-c:v", "libx264", "-crf", "23", "-preset", "veryfast",
               "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-map_metadata", "-1",
               "-movflags", "+faststart", str(movie)]
    # The three field clips are already compact H.264/AAC. Keep their original
    # picture and sound while moving the MP4 index ahead of the media payload.
    if dest.name == "cagado-da-serra":
        command = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(path),
                   "-map", "0:v:0", "-map", "0:a:0?", "-c", "copy", "-map_metadata", "-1",
                   "-movflags", "+faststart", str(movie)]
    subprocess.run(command, check=True)
    frame = subprocess.check_output([ffmpeg, "-hide_banner", "-loglevel", "error", "-ss", str(seconds),
                                     "-i", str(movie), "-frames:v", "1", "-f", "image2pipe",
                                     "-vcodec", "png", "pipe:1"])
    with Image.open(io.BytesIO(frame)) as image:
        poster = prepare_still(image.convert("RGB"), dest, stem, alt, source)
    clip = dict(src=f"/media/{dest.name}/{movie.name}", poster=poster["src"],
                width=poster["width"], height=poster["height"], title=title, source=source)
    return poster, clip


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("recent", type=Path, help="Diretório Portfólio extraído e normalizado")
    parser.add_argument("extra", type=Path, help="Pasta local com catalogo.pdf e telao-expo-print.mov")
    args = parser.parse_args()
    manifest = json.loads((HERE / "media-selection.json").read_text(encoding="utf-8"))
    paths = [p for p in args.recent.rglob("*") if p.is_file()]

    def resolve(key):
        if key.startswith("extra:"):
            name = key.removeprefix("extra:")
            return args.extra / name, EXTRA_URLS[name]
        wanted = [p for p in paths if p.relative_to(args.recent).as_posix() == key or p.name == key]
        if len(wanted) != 1:
            raise ValueError(f"Arquivo ausente ou ambíguo: {key}")
        return wanted[0], wanted[0].relative_to(args.recent).as_posix()

    catalog = {}
    for slug, definition in manifest.items():
        dest = PROJECT / "public" / "media" / slug
        dest.mkdir(parents=True, exist_ok=True)
        images, videos = [], []
        for key, alt in definition.get("stills", []):
            path, source = resolve(key)
            images.append(prepare_still(load_image(path), dest, f"{len(images)+1:02d}", alt, source))
        for key, page, alt in definition.get("pages", []):
            path, source = resolve(key)
            images.append(prepare_still(render_page(path, page), dest, f"{len(images)+1:02d}",
                                        alt, f"{source} · p. {page}"))
        for key, title, alt, seconds in definition.get("clips", []):
            path, source = resolve(key)
            poster, clip = prepare_clip(path, dest, len(videos) + 1, title, alt, seconds, source)
            images.append(poster)
            videos.append(clip)
        meta = {k: v for k, v in definition.items() if k not in {"clips", "stills", "pages"}}
        catalog[slug] = dict(**meta, cover=images[0], images=images, videos=videos)
    content = PROJECT / "src" / "content" / "media.json"
    content.parent.mkdir(parents=True, exist_ok=True)
    if content.exists():
        # Keep the live editorial selection, including work added from Drive.
        # Refresh asset dimensions and posters only for files this run prepared.
        existing = json.loads(content.read_text(encoding="utf-8"))
        for slug, generated in catalog.items():
            if slug not in existing:
                existing[slug] = generated
                continue
            project = existing[slug]
            for field in ("images", "videos"):
                refreshed = {item["src"]: item for item in generated[field]}
                project[field] = [
                    {**item, **refreshed.pop(item["src"], {})}
                    for item in project.get(field, [])
                ] + list(refreshed.values())
            cover = next((item for item in project["images"] if item["src"] == project["cover"]["src"]), None)
            if cover:
                project["cover"] = {**project["cover"], **cover}
        catalog = existing
    tmp = content.with_suffix(".tmp")
    tmp.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(content)


if __name__ == "__main__":
    main()
