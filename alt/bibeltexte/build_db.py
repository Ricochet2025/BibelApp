#!/usr/bin/env python3
"""Konvertiert die Lutherbibel 1912 (VPL-Textformat) in eine SQLite-Datenbank
mit Volltextsuche (FTS5), die als Flutter-Asset gebuendelt wird."""
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).parent
SOURCE = ROOT / "quellen" / "deu1912_vpl.txt"
if not SOURCE.is_file():
    SOURCE = ROOT.parent.parent / "Sources" / "deu1912_vpl.txt"
OUT = ROOT / "bibel.sqlite"

# (code, deutscher Name, Testament, Reihenfolge)
BOOKS = [
    ("GEN", "1. Mose", "AT"), ("EXO", "2. Mose", "AT"), ("LEV", "3. Mose", "AT"),
    ("NUM", "4. Mose", "AT"), ("DEU", "5. Mose", "AT"), ("JOS", "Josua", "AT"),
    ("JDG", "Richter", "AT"), ("RUT", "Rut", "AT"), ("1SA", "1. Samuel", "AT"),
    ("2SA", "2. Samuel", "AT"), ("1KI", "1. Koenige", "AT"), ("2KI", "2. Koenige", "AT"),
    ("1CH", "1. Chronik", "AT"), ("2CH", "2. Chronik", "AT"), ("EZR", "Esra", "AT"),
    ("NEH", "Nehemia", "AT"), ("EST", "Ester", "AT"), ("JOB", "Hiob", "AT"),
    ("PSA", "Psalmen", "AT"), ("PRO", "Sprueche", "AT"), ("ECC", "Prediger", "AT"),
    ("SOL", "Hoheslied", "AT"), ("ISA", "Jesaja", "AT"), ("JER", "Jeremia", "AT"),
    ("LAM", "Klagelieder", "AT"), ("EZE", "Hesekiel", "AT"), ("DAN", "Daniel", "AT"),
    ("HOS", "Hosea", "AT"), ("JOE", "Joel", "AT"), ("AMO", "Amos", "AT"),
    ("OBA", "Obadja", "AT"), ("JON", "Jona", "AT"), ("MIC", "Micha", "AT"),
    ("NAH", "Nahum", "AT"), ("HAB", "Habakuk", "AT"), ("ZEP", "Zefanja", "AT"),
    ("HAG", "Haggai", "AT"), ("ZEC", "Sacharja", "AT"), ("MAL", "Maleachi", "AT"),
    ("MAT", "Matthaeus", "NT"), ("MAR", "Markus", "NT"), ("LUK", "Lukas", "NT"),
    ("JOH", "Johannes", "NT"), ("ACT", "Apostelgeschichte", "NT"), ("ROM", "Roemer", "NT"),
    ("1CO", "1. Korinther", "NT"), ("2CO", "2. Korinther", "NT"), ("GAL", "Galater", "NT"),
    ("EPH", "Epheser", "NT"), ("PHI", "Philipper", "NT"), ("COL", "Kolosser", "NT"),
    ("1TH", "1. Thessalonicher", "NT"), ("2TH", "2. Thessalonicher", "NT"),
    ("1TI", "1. Timotheus", "NT"), ("2TI", "2. Timotheus", "NT"), ("TIT", "Titus", "NT"),
    ("PHM", "Philemon", "NT"), ("HEB", "Hebraeer", "NT"), ("JAM", "Jakobus", "NT"),
    ("1PE", "1. Petrus", "NT"), ("2PE", "2. Petrus", "NT"), ("1JO", "1. Johannes", "NT"),
    ("2JO", "2. Johannes", "NT"), ("3JO", "3. Johannes", "NT"), ("JUD", "Judas", "NT"),
    ("REV", "Offenbarung", "NT"),
]
BOOK_ORDER = {code: i for i, (code, _, _) in enumerate(BOOKS)}
BOOK_NAME = {code: name for code, name, _ in BOOKS}
BOOK_TESTAMENT = {code: t for code, _, t in BOOKS}

LINE_RE = re.compile(r"^([123A-Z]{3})\s+(\d+):(\d+)\s+(.*)$")


def parse_lines():
    with SOURCE.open(encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n")
            if not line.strip():
                continue
            m = LINE_RE.match(line)
            if not m:
                continue
            code, chapter, verse, text = m.groups()
            yield code, int(chapter), int(verse), text.strip()


def main():
    if OUT.exists():
        OUT.unlink()
    conn = sqlite3.connect(OUT)
    cur = conn.cursor()
    cur.execute(
        """CREATE TABLE books (
            code TEXT PRIMARY KEY, name TEXT NOT NULL,
            testament TEXT NOT NULL, book_order INTEGER NOT NULL
        )"""
    )
    cur.execute(
        """CREATE TABLE verses (
            id INTEGER PRIMARY KEY, book_code TEXT NOT NULL,
            chapter INTEGER NOT NULL, verse INTEGER NOT NULL,
            text TEXT NOT NULL, book_order INTEGER NOT NULL
        )"""
    )
    cur.execute(
        "CREATE VIRTUAL TABLE verses_fts USING fts5(text, content='verses', content_rowid='id')"
    )

    cur.executemany(
        "INSERT INTO books (code, name, testament, book_order) VALUES (?, ?, ?, ?)",
        [(code, name, BOOK_TESTAMENT[code], BOOK_ORDER[code]) for code, name, _ in BOOKS],
    )

    rows = []
    for code, chapter, verse, text in parse_lines():
        if code not in BOOK_ORDER:
            continue
        rows.append((code, chapter, verse, text, BOOK_ORDER[code]))

    cur.executemany(
        "INSERT INTO verses (book_code, chapter, verse, text, book_order) VALUES (?, ?, ?, ?, ?)",
        rows,
    )
    cur.execute("INSERT INTO verses_fts (rowid, text) SELECT id, text FROM verses")

    cur.execute("CREATE INDEX idx_verses_lookup ON verses (book_code, chapter, verse)")
    cur.execute("CREATE INDEX idx_verses_order ON verses (book_order, chapter, verse)")

    conn.commit()
    n_books = cur.execute("SELECT COUNT(*) FROM books").fetchone()[0]
    n_verses = cur.execute("SELECT COUNT(*) FROM verses").fetchone()[0]
    conn.close()
    print(f"OK: {n_books} Buecher, {n_verses} Verse -> {OUT}")


if __name__ == "__main__":
    main()
