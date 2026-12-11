"""Erzeugt die lokalen iPhone-Ansichten aus den Originalen des Kinder-Themes."""
import hashlib
import json
import re
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
KINDER = ROOT / "Themes/Entwürfe/Kinder"
SERIE = KINDER / "Bildserie"
ZIEL = ROOT / "assets/kinder-entwurf"
ZIEL.mkdir(parents=True, exist_ok=True)
entries = []


def add(file, title, group, subtitle=""):
    key = hashlib.sha256(file.relative_to(KINDER).as_posix().encode()).hexdigest()[:16]
    target = ZIEL / f"{key}.jpg"
    with Image.open(file) as source:
        im = ImageOps.exif_transpose(source).convert("RGB")
        im.thumbnail((1000, 1440), Image.Resampling.LANCZOS)
        im.save(target, quality=82, optimize=True)
    values = ", ".join(json.dumps(s, ensure_ascii=False) for s in (title, group, subtitle))
    entries.append(f"  [{values}, require('../../assets/kinder-entwurf/{target.name}')],")


guide = (KINDER / "Stilleitfaden.md").read_text()
section = guide.split("## Woran man die Figuren erkennt", 1)[1].split("## Bildvorlagen", 1)[0]
rules = []
for line in section.splitlines():
    if line.startswith("| ") and not line.startswith("| Merkmal"):
        label, rule = line.strip("| ").split(" | ")
        rules.append(label + "\n" + rule)
add(SERIE / "Figuren/Stilvergleich – Männergesichter.jpg", "Stilvergleich der Männergesichter", "Figuren", "\n\n".join(rules))
for folder in sorted((KINDER / "Fünf Figuren").iterdir()):
    if folder.is_dir():
        for filename, kind in [("03-Profil.png", "Porträt"), ("01-Buch.png", "Buchbild"), ("02-Kapitel.png", "Kapitelbild")]:
            add(folder / filename, folder.name, "Figuren", kind)

scene_names = {s["key"]: s for figure in json.loads((ROOT / "src/data/figurePortraitContent.json").read_text()) for s in figure["scenes"]}
for path in sorted((SERIE / "Figuren/Szenen").glob("*.png")):
    s = scene_names[path.stem]
    add(path, s["title"], "Korrekturentwürfe", s["reference"])

for row in json.loads((SERIE / "Bildaufträge.json").read_text()):
    if row["gruppe"] == "Buch":
        add(SERIE / row["datei"], row["title"], "Bücher", row["ref"] + " · Buchkachel")
        add(SERIE / row["hochformat"], row["title"], "Bücher", row["ref"] + " · Hochformat")
    else:
        add(SERIE / row["datei"], row["title"], "Heute", row["ref"])

output = ROOT / "src/data/kinderVorschau.ts"
output.write_text("// Erstellt mit scripts/build-kinder-preview.py\n"
    "import type { ImageSourcePropType } from 'react-native';\n"
    "export type VorschauGruppe = 'Figuren' | 'Bücher' | 'Heute' | 'Korrekturentwürfe';\n"
    "export type VorschauBild = [titel: string, gruppe: VorschauGruppe, zusatz: string, bild: ImageSourcePropType];\n"
    "export const bilder: VorschauBild[] = [\n" + "\n".join(entries) + "\n];\n")
print(len(entries), "Galerieansichten")
