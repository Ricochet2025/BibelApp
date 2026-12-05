"""Bundle the checked-in Luther 1912 text as ordered chapters for Metro."""

import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "Sources" / "deu1912_vpl.txt"
OUTPUT = ROOT / "src" / "data" / "luther1912.json"
LINE = re.compile(r"([123A-Z]{3}) (\d+):(\d+) (.+)")


def build():
    books = {}
    with SOURCE.open(encoding="utf-8-sig") as source:
        for line_number, line in enumerate(source, 1):
            match = LINE.fullmatch(line.rstrip("\r\n"))
            if not match:
                raise ValueError(f"Ungültige Verszeile {line_number}")
            code, chapter, verse, text = match.groups()
            chapters = books.setdefault(code.lower(), [])
            if int(chapter) == len(chapters) + 1 and int(verse) == 1:
                chapters.append([])
            if int(chapter) != len(chapters) or int(verse) != len(chapters[-1]) + 1:
                raise ValueError(f"Unerwartete Verszählung in Zeile {line_number}")
            chapters[-1].append(text)

    chapter_count = sum(len(chapters) for chapters in books.values())
    verse_count = sum(len(verses) for chapters in books.values() for verses in chapters)
    if (len(books), chapter_count, verse_count) != (66, 1189, 31102):
        raise ValueError("Der Textbestand der Lutherbibel 1912 ist unvollständig")

    # One line per chapter keeps textual changes local in the generated file.
    entries = []
    for book_id, chapters in books.items():
        rows = [json.dumps(chapter, ensure_ascii=False, separators=(",", ":")) for chapter in chapters]
        entries.append(f'  "{book_id}": [\n    ' + ",\n    ".join(rows) + "\n  ]")
    OUTPUT.write_text("{\n" + ",\n".join(entries) + "\n}\n", encoding="utf-8")


if __name__ == "__main__":
    build()
