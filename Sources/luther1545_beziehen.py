"""Stellt die historische Luther-1545-XML anhand des Übergabekatalogs wieder her."""

import argparse
import hashlib
import io
import json
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archiv", type=Path, help="Bereits heruntergeladenes Original-ZIP")
    args = parser.parse_args()
    sources = Path(__file__).resolve().parent
    catalog = sources.parent / "alt/bibeltexte/katalog-uebergabe.json"
    editions = json.loads(catalog.read_text(encoding="utf-8-sig"))["ausgaben"]
    target = sources / "lutherbibel-1545-letzte-hand-zefania.xml"
    edition = next(row for row in editions if Path(row["datei"]).name == target.name)
    expected = edition["sha256"]
    if target.exists():
        if hashlib.sha256(target.read_bytes()).hexdigest() != expected:
            sys.exit(f"Vorhandene Datei weicht von der Prüfsumme ab: {target}")
        print(f"Bereits vorhanden und geprüft: {target.name}")
        return

    if args.archiv:
        archive = args.archiv
    else:
        download = subprocess.run(
            ["curl", "--fail", "--location", "--silent", "--show-error", edition["download"]],
            stdout=subprocess.PIPE, check=True,
        )
        archive = io.BytesIO(download.stdout)
    with zipfile.ZipFile(archive) as bundle:
        for item in bundle.infolist():
            if item.file_size != edition["bytes"] or not item.filename.lower().endswith(".xml"):
                continue
            data = bundle.read(item)
            if hashlib.sha256(data).hexdigest() == expected:
                break
        else:
            sys.exit("Das Archiv enthält keine mit der dokumentierten Fassung identische XML-Datei.")
    with tempfile.NamedTemporaryFile(dir=sources, delete=False) as pending:
        temp_path = Path(pending.name)
    try:
        temp_path.write_bytes(data)
        temp_path.replace(target)
    finally:
        temp_path.unlink(missing_ok=True)
    print(f"Wiederhergestellt und geprüft: {target.name}")


if __name__ == "__main__":
    main()
