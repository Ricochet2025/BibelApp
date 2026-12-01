"""Generate offline reading editions from the checked-in USFX and the pinned Menge source."""
import argparse
import html
import json
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/data/editions"
MENGE_COMMIT = "28648a1bd8779238539509f62ece8b672b6d429f"
BASE = json.loads((ROOT / "src/data/bookNames.json").read_text())
ALIASES = dict(SNG="sol", EZK="eze", JOL="joe", NAM="nah", MRK="mar", JHN="joh",
               PHP="phi", JAS="jam", **{"1JN": "1jo", "2JN": "2jo", "3JN": "3jo"})
EXTRA = {"tob": "Tobit", "jdt": "Judit", "wis": "Weisheit", "sir": "Jesus Sirach",
         "bar": "Baruch", "1ma": "1. Makkabäer", "2ma": "2. Makkabäer",
         "esg": "Ester (griechische Fassung)", "dag": "Daniel (griechische Fassung)",
         "lje": "Brief des Jeremia", "sus": "Susanna", "bel": "Bel und der Drache",
         "1es": "1. Esdras", "man": "Gebet des Manasse", "3ma": "3. Makkabäer",
         "4ma": "4. Makkabäer", "addest": "Zusätze zu Ester", "adddan": "Zusätze zu Daniel"}

def write(name, value):
    (OUT / (name + ".json")).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":"))+"\n")

def usfx(path):
    texts, books = {}, []
    for element in ET.parse(path).findall("book"):
        raw = element.attrib["id"]
        code = ALIASES.get(raw, raw.lower())
        name = BASE[code][0] if code in BASE else EXTRA[code]
        parts, lines = [], []
        label = None
        verses = 0
        for child in element.iter():
            if child.tag == "c":
                if label is not None and lines:
                    parts.append([label, "\n\n".join(lines)])
                label, lines = "Kapitel " + child.attrib["id"], []
            elif child.tag == "v":
                assert label and (child.tail or "").strip(), (code, child.attrib)
                lines.append(child.attrib["id"] + "  " + child.tail.strip())
                verses += 1
            elif child.tag == "d" and label and (child.text or "").strip():
                lines.append(child.text.strip())
        if label and lines:
            parts.append([label, "\n\n".join(lines)])
        assert verses == len(element.findall(".//v")) and parts and code not in texts
        texts[code] = [text for _, text in parts]
        books.append(dict(id=code, name=name, sections=[s for s, _ in parts]))
    return texts, books

def reading_text(body):
    # The source mixes plain text with HTML. Preserve footnote content and paragraph breaks.
    body = re.sub(r"</?(?:blockquote|ul|li)\b[^>]*>", "\n", body, flags=re.I)
    body = re.sub(r"</?(?:em|span|a)\b[^>]*>", "", body, flags=re.I)
    return re.sub(r"\n[ \t]*(?:\n[ \t]*)+", "\n\n", html.unescape(body)).strip()

def menge(source):
    current = subprocess.check_output(["git","-C",source,"rev-parse","HEAD"],text=True).strip()
    if current != MENGE_COMMIT:
        raise ValueError(f"Expected Menge-Bibel commit {MENGE_COMMIT}")
    codes = list(BASE)
    groups = {"Altes Testament": codes[:39], "Neues Testament": codes[39:],
              "Apokryphen": ["jdt","wis","tob","sir","bar","lje","1ma","2ma","addest","adddan","man"]}
    texts, books = {}, []
    for group, ids in groups.items():
        paths = sorted((source / "Bibel.txt" / group).glob("*.txt"))
        assert len(paths) == len(ids), group
        for number, (path, code) in enumerate(zip(paths, ids), start=1):
            assert int(path.name.split(" - ")[0]) == number
            # The plain-text edition preserves headings, historical verse labels and variant readings.
            # Keep introductory and unnumbered sections, including the first parts of the additions.
            content = path.read_text().strip()
            if not content and code == "lje":
                # The publisher lists the book, but its source file is empty.
                continue
            matches = list(re.finditer(r"^Kapitel \d+[ \t]*$", content, re.M))
            parts = []
            prefix = content[:matches[0].start()].strip() if matches else content
            if prefix:
                parts.append(("Anfang" if matches else "Text", prefix))
            for i, match in enumerate(matches):
                end = matches[i+1].start() if i+1 < len(matches) else len(content)
                body = content[match.end():end].strip()
                if body:
                    parts.append((match.group().strip(), body))
            # Every source line, excluding the chapter heading itself, must survive the conversion.
            expected = [s for s in content.splitlines() if s.strip() and not re.fullmatch(r"Kapitel \d+\s*",s)]
            actual = [s for _, body in parts for s in body.splitlines() if s.strip()]
            assert actual == expected and parts, path
            name = BASE[code][0] if code in BASE else EXTRA[code]
            books.append(dict(id=code, name=name, sections=[s for s,_ in parts]))
            texts[code] = [reading_text(body) for _, body in parts]
    return texts, books

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("menge_checkout", type=Path)
    args = parser.parse_args()
    OUT.mkdir(exist_ok=True)
    metadata = {}
    for key, path in [("vulgata", "vulgata-clementina-latein-usfx.xml"),
                      ("septuaginta", "septuaginta-brenton-griechisch-usfx.xml")]:
        texts, metadata[key] = usfx(ROOT / "Sources" / path)
        write(key,texts)
    texts, metadata["menge"] = menge(args.menge_checkout)
    write("menge",texts)
    write("index",metadata)
    for edition, books in metadata.items():
        print(edition, len(books), "Bücher")
if __name__ == "__main__":
    main()
