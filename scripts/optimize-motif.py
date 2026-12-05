"""Erzeugt beide App-Bildgrößen aus einem archivierten Original (Pillow mit WebP)."""

import argparse
import json
import re
from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1] / "Themes" / "Classic" / "motive"
# Diese Kacheln der ersten Serie wurden mit ImageOps.fit zentriert. Bei 887 × 1774
# Pixeln beginnt dessen Quadrat bei y = 443,5. Der Modus erhält die archivierten
# WebP-Prüfsummen. Ein später gewählter Kachelfokus hat immer Vorrang.
SUBPIXEL_CENTERED = {
    "motif-001", "motif-002", "motif-006", "motif-012", "motif-014", "motif-019",
    "motif-023", "motif-026", "motif-029", "motif-030", "motif-032", "motif-034",
    "motif-036", "motif-038", "motif-039", "motif-041", "motif-042", "motif-043", "motif-044",
}


def export(original: Path):
    if not re.fullmatch(r"motif-\d{3}\.png", original.name):
        raise ValueError(f"Unerwarteter Dateiname: {original.name}")
    with Image.open(original) as image:
        image = ImageOps.exif_transpose(image).convert("RGB")
        focus_points = json.loads((ROOT / "Kachelfokus.json").read_text())
        focus_x, focus_y = focus_points.get(original.stem, (0.5, 0.5))
        for folder, dimensions, quality in (
            ("app", (1120, 1920), 83),
            ("kacheln", (384, 384), 78),
        ):
            target = ROOT / folder / (original.stem + ".webp")
            target.parent.mkdir(parents=True, exist_ok=True)
            if folder == "kacheln" and original.stem in SUBPIXEL_CENTERED and original.stem not in focus_points:
                output = ImageOps.fit(image, dimensions, method=Image.Resampling.LANCZOS)
            elif folder == "kacheln":
                side = min(image.size)
                left = max(0, min(image.width - side, round(focus_x * image.width - side / 2)))
                top = max(0, min(image.height - side, round(focus_y * image.height - side / 2)))
                output = image.crop((left, top, left + side, top + side)).resize(dimensions, Image.Resampling.LANCZOS)
            else:
                output = image.copy()
                output.thumbnail(dimensions, resample=Image.Resampling.LANCZOS)
            temp = target.with_suffix(".tmp")
            output.save(temp, format="WEBP", quality=quality, method=5)
            temp.replace(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", nargs="+", type=Path)
    for path in parser.parse_args().original:
        export(path)
