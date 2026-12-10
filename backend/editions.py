"""Read-only, per-edition chat search from the same texts distributed with the reader."""
import json
import re
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path
from threading import Lock
from typing import Literal

DATA = Path(__file__).resolve().parents[1] / "src/data"
Edition = Literal["luther", "elberfelder1905", "schlachter1951", "menge", "vulgata", "septuaginta"]
TITLES = json.loads((DATA / "editionCatalog.json").read_text())
INDEX = json.loads((DATA / "editions/index.json").read_text())
BOOK_NAMES = {book["id"]: book["name"] for edition in INDEX.values() for book in edition}
VERSE = re.compile(r"^([0-9]+)[ \t]+([^\n]+)", re.MULTILINE)
_cache = None
_lock = Lock()


def verse_rows(edition):
    sections = json.loads((DATA / "editions" / f"{edition}.json").read_text())
    for book in INDEX[edition]:
        for section, label in enumerate(book["sections"]):
            chapter = re.fullmatch(r"Kapitel (\d+)", label)
            if not chapter:
                continue
            for match in VERSE.finditer(sections[book["id"]][section]):
                text = match[2].strip()
                if not text or text == "[Kein Verswortlaut in dieser Ausgabe.]":
                    continue
                yield book["id"].upper(), int(chapter[1]), int(match[1]), section, text


def edition_database(edition):
    global _cache
    if edition not in INDEX:
        raise ValueError("Unbekannte Leserausgabe")
    with _lock:
        if _cache is None:
            _cache = tempfile.TemporaryDirectory(prefix="bibel-chat-")
        path = Path(_cache.name) / f"{edition}.sqlite"
        if not path.exists():
            temporary = path.with_suffix(".building")
            try:
                with closing(sqlite3.connect(temporary)) as db, db:
                    db.execute("CREATE TABLE verses (id INTEGER PRIMARY KEY, book_code TEXT, chapter INTEGER, verse INTEGER, section INTEGER, text TEXT)")
                    db.executemany("INSERT INTO verses(book_code,chapter,verse,section,text) VALUES (?,?,?,?,?)", verse_rows(edition))
                    db.execute("CREATE INDEX coords ON verses(book_code,chapter,verse)")
                    db.execute("CREATE VIRTUAL TABLE verses_fts USING fts5(text, content='verses', content_rowid='id')")
                    db.execute("INSERT INTO verses_fts(verses_fts) VALUES ('rebuild')")
                temporary.replace(path)
            finally:
                temporary.unlink(missing_ok=True)
        return path
