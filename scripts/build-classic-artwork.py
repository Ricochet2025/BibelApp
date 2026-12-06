"""Build Metro's static imports from the Classic production catalog and the actual WebPs."""
import argparse
import json
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MOTIFS = ROOT / "Themes/Classic/motive"
OUTPUT = ROOT / "src/data/classicImageFiles.ts"
CATALOG_OUTPUT = ROOT / "src/data/classicDisplayCatalog.json"


def webp_size(path):
    # Both simple WebP variants and extended WebP have fixed size fields in their headers.
    with path.open("rb") as file:
        header = file.read(30)
    if header[:4] != b"RIFF" or header[8:12] != b"WEBP":
        raise ValueError(f"{path} ist keine WebP-Datei")
    flavor = header[12:16]
    if flavor == b"VP8 ":
        return tuple(int.from_bytes(header[i:i + 2], "little") & 0x3fff for i in (26, 28))
    if flavor == b"VP8L" and header[20] == 0x2f:
        bits = int.from_bytes(header[21:25], "little")
        return (bits & 0x3fff) + 1, (bits >> 14 & 0x3fff) + 1
    if flavor == b"VP8X":
        return tuple(1 + int.from_bytes(header[i:i + 3], "little") for i in (24, 27))
    raise ValueError(f"Unbekannter WebP-Header: {path}")


def image_literal(path):
    width, height = webp_size(path)
    if min(width, height) <= 0:
        raise ValueError(f"Ungültige Bildgröße: {path}")
    relative = path.relative_to(ROOT).as_posix()
    return f'{{ source: require("../../{relative}"), width: {width}, height: {height} }}'


def render(require_all):
    entries = json.loads((MOTIFS / "stellen.json").read_text())
    ids = {e["id"] for e in entries}
    sources = {p.stem: p for p in (MOTIFS / "app").glob("*.webp")}
    tiles = {p.stem: p for p in (MOTIFS / "kacheln").glob("*.webp")}
    if len(ids) != len(entries) or (sources.keys() | tiles.keys()) - ids:
        raise ValueError("Bild-IDs sind nicht eindeutig oder fehlen im Stellenkatalog")
    if require_all and (ids != sources.keys() or ids != tiles.keys()):
        raise ValueError(f"{len(sources)}/{len(ids)} App-Bilder, {len(tiles)}/{len(ids)} Kacheln vorhanden")

    lines = [
        "// Erstellt mit python3 scripts/build-classic-artwork.py",
        'import type { ImageSourcePropType } from "react-native";',
        "",
        "export type ImageFile = { source: ImageSourcePropType; width: number; height: number };",
        "type MotifFile = ImageFile & { thumbnail?: ImageFile };",
        "export const classicImageFiles: Record<string, MotifFile | undefined> = {",
    ]
    for item in entries:
        image_id = item["id"]
        if image_id not in sources:
            continue
        full = image_literal(sources[image_id])
        if image_id in tiles:
            tile = image_literal(tiles[image_id])
            full = full[:-2] + ", thumbnail: " + tile + " }"
        lines.append('  "' + image_id + '": ' + full + ",")
    return "\n".join([*lines, "};", ""])


def display_catalog():
    catalog = json.loads((ROOT / "bildkatalog.json").read_text())

    def display_fields(image):
        focus = image["display_hints"]["focus"]
        return {**{k: image[k] for k in ("id", "title", "width", "height")},
                "focus": {axis: focus[axis] for axis in ("x", "y")}}

    originals = []
    for image in catalog["images"]:
        if image["theme_id"] != "classic" or image["status"] != "ready":
            continue
        passage = next((p for p in catalog["passages"] if p["id"] in image["passage_ids"]), None)
        if passage is None:
            continue
        overlay = next((t["text"] for t in passage["texts"] if t["translation_id"] == "luther1912"), None)
        if overlay:
            originals.append({**display_fields(image), "bookId": passage["book_id"],
                              "chapter": passage["start"]["chapter"], "verse": passage["start"]["verse"],
                              "overlay": overlay})
    standards = [display_fields(image) for image in catalog["standard_images"]]
    return json.dumps({"originals": originals, "standards": standards}, ensure_ascii=False, indent=2) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the committed Metro imports")
    parser.add_argument("--require-all", action="store_true", help="Require a picture and tile for every motif")
    cli = parser.parse_args()
    for output, content in ((OUTPUT, render(cli.require_all)), (CATALOG_OUTPUT, display_catalog())):
        if output.exists() and output.read_text() == content:
            continue
        if cli.check:
            raise SystemExit(f"{output.name} ist veraltet. Bitte build-classic-artwork.py ausführen.")
        with tempfile.NamedTemporaryFile("w", dir=output.parent, delete=False) as temporary:
            temporary.write(content)
        staged = Path(temporary.name)
        staged.chmod(0o644)
        staged.replace(output)
