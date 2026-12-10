"""Find locally verified witnesses in the selected offline Bible edition."""

import json
import re
import sqlite3
import unicodedata
from contextlib import closing
from pathlib import Path
from .editions import BOOK_NAMES, TITLES, Edition, edition_database

from pydantic import BaseModel

ROOT = Path(__file__).resolve().parents[1]
SCRIPTURE = ROOT / "alt/app/assets/bibel.sqlite"
BOOKS = json.loads((ROOT / "src/data/bookNames.json").read_text(encoding="utf-8"))
STOP_WORDS = set("""
aber alles auch aus bei bin bis bitte das dass dem den der des die dies diese
diesem diesen dieser doch durch ein eine einem einen einer er es etwas fuer geben
gibt habe haben hat hier ich ihm ihn ihnen ihr ihre im in ist kann kannst keine
koennte machen man mehr mein meine meinem meinen meiner mich mir mit muss nach
nicht noch nun oder sagt sagen sein seine sich sie sind so soll sollen spricht
steht ueber um und uns unser unter vom von vor war warum was welche welcher
welchen wenn wer werden wie wieder wir wo wozu zu zum zur bibel bedeutung bedeutet
erklaere erklaeren bibelstelle vers verse kapitel luther zeigt finden finde
""".split())

# Supplemental witnesses for questions expressed in contemporary vocabulary.
THEMES = {
    "angst": ("PSA 56:4", "ISA 41:10"),
    "sorg": ("1PE 5:7", "MAT 6:34"),
    "einsam": ("PSA 23:4", "ISA 41:10"),
    "troest": ("2CO 1:4", "PSA 23:4"),
    "trost": ("2CO 1:4", "PSA 23:4"),
    "vergeb": ("MAT 6:12", "EPH 4:32"),
    "verzeih": ("MAT 6:12", "EPH 4:32"),
    "naechstenlieb": ("LEV 19:18", "MAT 22:39"),
    "hoffnung": ("ROM 15:13", "1CO 13:13"),
    "liebe": ("1CO 13:13", "1JO 4:16"),
    "freud": ("PSA 126:3", "PHI 4:4"),
    "dank": ("PSA 107:1", "1TH 5:18"),
    "hirte": ("PSA 23:1", "JOH 10:11"),
}
# The catalogue and text source disagree on a word. Release pending review.
EDITORIAL_HOLD = ("PSA", 119, 105)


def folded(value):
    return unicodedata.normalize("NFC", value).casefold().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")


ALIASES = {}
for book_id, (name, aliases) in BOOKS.items():
    for alias in (book_id, name, *aliases.split()):
        ALIASES[re.sub(r"[.\s]", "", folded(alias))] = book_id.upper()


ALL_ALIASES = dict(ALIASES)
for code, name in BOOK_NAMES.items():
    for alias in (code, name):
        ALL_ALIASES.setdefault(re.sub(r"[.\s]", "", folded(alias)), code.upper())


def ref_pattern(key):
    # Numbered books support both '1Kor' and '1. Korinther'.
    return re.sub(r"^([1-5])", r"\1\\.?\\s*", re.escape(key))


def reference_pattern(aliases):
    return re.compile(
        r"(?<!\w)(" + "|".join(ref_pattern(k) for k in sorted(aliases, key=len, reverse=True))
        + r")\.?\s*(\d{1,3})(?:\s*[:,]\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?)?(?!\d)"
    )


REFERENCE = reference_pattern(ALIASES)
ALL_REFERENCES = reference_pattern(ALL_ALIASES)


def chat_reference(edition):
    return REFERENCE if edition == "luther" else ALL_REFERENCES


class Citation(BaseModel):
    bookId: str
    chapter: int
    verse: int
    text: str
    translation: str = "Lutherbibel 1912"
    edition: Edition = "luther"
    section: int | None = None


def find_witnesses(question, previous_question="", limit=10, *, topic_refs=(), edition="luther"):
    path = SCRIPTURE if edition == "luther" else edition_database(edition)
    with closing(sqlite3.connect(f"{path.as_uri()}?mode=ro&immutable=1", uri=True)) as db:
        return find_in(db, question, previous_question, limit, topic_refs, edition)


def find_in(db, question, previous_question, limit, topic_refs=(), edition="luther"):
    rows = {}
    explicit = False

    section_col = "NULL" if edition == "luther" else "v.section"

    def add(ref, text, section):
        if (edition != "luther" or ref != EDITORIAL_HOLD) and ref not in rows:
            rows[ref] = Citation(bookId=ref[0].lower(), chapter=ref[1], verse=ref[2], text=text,
                                 edition=edition, section=section, translation=TITLES[edition]["title"])

    def chapter_rows(book, chapter, verse=None, end=None):
        sql = f"SELECT book_code, chapter, verse, text, {section_col} FROM verses v WHERE book_code=? AND chapter=?"
        selection = [book, chapter]
        if verse is not None:
            sql += " AND verse BETWEEN ? AND ?"
            selection.extend((verse, end if end is not None else verse))
        for code, c, v, text, section in db.execute(sql + " ORDER BY verse LIMIT ?", (*selection, limit)):
            add((code, c, v), text, section)

    question_folded = folded(question)
    for book, chapter, verse, end in chat_reference(edition).findall(question_folded):
        explicit = True
        code = ALL_ALIASES[re.sub(r"[.\s]", "", book)]
        chapter_rows(code, int(chapter), int(verse) if verse else None, int(end) if end else None)

    if explicit:
        return list(rows.values())[:limit]

    def words_for(value):
        return list(dict.fromkeys(t for t in re.findall(r"[^\W\d_]{3,}", value.lower())
                                  if folded(t) not in STOP_WORDS))[:12]

    references = list(topic_refs)
    for term, refs in THEMES.items():
        if term in question_folded:
            references.extend(refs)
    for ref in references if edition == "luther" else ():
        code, loc = ref.split()
        c, v = map(int, loc.split(":"))
        chapter_rows(code, c, v)

    words = words_for(question)
    if not words and previous_question:
        return find_in(db, previous_question, "", limit, edition=edition)
    if previous_question:
        # A follow-up such as "Was heißt das praktisch?" can contain full-text
        # matches unrelated to the passage that started the conversation.
        for witness in find_in(db, previous_question, "", 3, edition=edition):
            add((witness.bookId.upper(), witness.chapter, witness.verse), witness.text, witness.section)
    if words:
        # FTS receives only tokenized letters, never free-form MATCH syntax.
        query = " OR ".join('"' + word + '"*' for word in words)
        ranked = db.execute(f"""
            SELECT v.book_code, v.chapter, v.verse, v.text, {section_col} FROM verses_fts f
            JOIN verses v ON v.id=f.rowid WHERE verses_fts MATCH ?
            ORDER BY bm25(verses_fts), v.id LIMIT ?
        """, (query, limit + 1))
        for code, c, v, text, section in ranked:
            add((code, c, v), text, section)

    return list(rows.values())[:limit]
