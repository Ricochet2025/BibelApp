"""Verknüpft die kuratierten Szenen mit den Dossiers und den Offline-Bildquellen."""
import json
import os
from pathlib import Path


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def scene_catalog(here):
    project = here.parent.parent
    classic = project / "Themes/Classic/motive"
    scenes = {}

    def add(key, title, reference, file, thumbnail):
        if key in scenes:
            raise ValueError(f"Doppeltes Szenenbild: {key}")
        scenes[key] = dict(title=title, reference=reference,
                           file=os.path.relpath(file, here), thumbnail=os.path.relpath(thumbnail, here))

    for item in read(classic / "Produktionsprompts.json"):
        key = f"motif-{item['id']:03d}"
        add(key, item["title"], item["reference"], classic / "app" / f"{key}.webp",
            classic / "kacheln" / f"{key}.webp")
    archive = read(project / "bildkatalog.json")
    passages = {p["id"]: p for p in archive["passages"]}
    for item in archive["images"]:
        if item["theme_id"] != "classic" or item["status"] != "ready":
            continue
        passage = passages[item["passage_ids"][0]]
        text = next(t for t in passage["texts"] if t["translation_id"] == "luther1912")
        file = project / item["file"]
        add(item["id"], item["title"], text["reference_label"], file, file)
    new = here / "Szenenbilder"
    for key, item in read(new / "Verzeichnis.json").items():
        add(key, item["title"], item["reference"], new / item["file"], new / "Vorschaubilder" / item["file"])
    return scenes


def portrait_records(here, people):
    profiles = {p["id"]: p for p in people}
    art = scene_catalog(here)
    records = []
    used_ids = set()
    for entry in read(here / "Portraetseiten.json"):
        fid = entry["id"]
        if fid in used_ids:
            raise ValueError(f"Doppelte Porträtseite: {fid}")
        used_ids.add(fid)
        profile = profiles[fid]
        profile["portraitPage"] = f"Portraetseiten/{fid}.html"
        info = profile["portrait"]
        original = Path(info["path"])
        portrait = dict(phase=info["phase"], ref=info["ref"], file=original.as_posix(),
                        thumbnail=(original.parent / "Vorschaubilder" / original.with_suffix(".jpg").name).as_posix())
        scenes = [{**art[s["key"]], **s} for s in entry["scenes"]]
        if not scenes or len(set(s["key"] for s in scenes)) != len(scenes):
            raise ValueError(f"Fehlendes oder doppeltes Szenenbild: {fid}")
        for image in [portrait, *scenes]:
            for path in (image["file"], image["thumbnail"]):
                if not (here / path).is_file():
                    raise FileNotFoundError(here / path)
        name = entry.get("name", profile["name"])
        aliases = list(dict.fromkeys([*profile["aliases"], *entry.get("aliases", [])]))
        if name != profile["name"] and profile["name"] not in aliases:
            aliases.append(profile["name"])
        aliases = [alias for alias in aliases if alias.casefold() != name.casefold()]
        phases = [{k: phase[k] for k in ("label", "ref", "text", "textLinks") if k in phase} for phase in profile["phases"]]
        records.append(dict(id=fid, name=name, aliases=aliases, description=profile["description"],
                            designNote=entry.get("designNote", profile.get("designNote", "")),
                            descriptionLinks=profile.get("descriptionLinks", []),
                            phases=phases, portrait=portrait, scenes=scenes))
    return records


def build_app_data(here, records):
    dest = here.parent.parent / "src/data"
    content = []
    images = {"portraitFiles": {}, "sceneFiles": {}}
    for record in records:
        portrait = record["portrait"]
        original = Path(portrait["file"])
        jpeg = original.with_suffix(".jpg")
        mobile_image = jpeg if (here / jpeg).is_file() else original
        images["portraitFiles"][record["id"]] = (mobile_image, portrait["thumbnail"])
        scenes = []
        for scene in record["scenes"]:
            scenes.append({k: scene[k] for k in ("key", "title", "reference", "description")})
            if not scene["key"].startswith("motif-"):
                images["sceneFiles"][scene["key"]] = (scene["file"], scene["thumbnail"])
        content.append({**{k: record[k] for k in ("id", "name", "aliases")},
                        "scenes": scenes, "portrait": {k: portrait[k] for k in ("phase", "ref")}})
    write_json(dest / "figurePortraitContent.json", content)

    # Metro benötigt statische require-Aufrufe, um die Dateien ins Offline-Bundle zu packen.
    lines = ['// Erstellt mit Sources/Charakterbibliothek/bibliothek_bauen.py.',
             'import type { ImageSourcePropType } from "react-native";', '',
             'type Images = { source: ImageSourcePropType; thumbnail: ImageSourcePropType };', '']
    for group, items in images.items():
        lines.append(f'export const {group}: Record<string, Images | undefined> = {{')
        for key, paths in items.items():
            source, thumbnail = (json.dumps(os.path.relpath(here / p, dest)) for p in paths)
            lines.append(f'  "{key}": {{ source: require({source}), thumbnail: require({thumbnail}) }},')
        lines.extend(['};', ''])
    (dest / "figurePortraitFiles.ts").write_text("\n".join(lines), encoding="utf-8")
