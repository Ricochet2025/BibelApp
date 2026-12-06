"""Find reviewed person dossiers and their separately citable Luther witnesses."""
import json
import re

from .scripture import ALIASES, ROOT, folded, ref_pattern

PEOPLE = json.loads((ROOT / "Sources/Charakterbibliothek/Personengleichsetzungen.json").read_text(encoding="utf-8"))

# These two books occur in the reviewed parallels, outside the local Luther corpus.
BOOK_CODES = {**ALIASES, "bar": "BAR", "baruch": "BAR", "1es": "1ES", "1esd": "1ES",
              "1esdras": "1ES", "1esdr": "1ES"}
BOOK_NAMES = "|".join(ref_pattern(alias) for alias in sorted(BOOK_CODES, key=len, reverse=True))
PASSAGE = re.compile(
    rf"(?<!\w)({BOOK_NAMES})\.?\s*(\d{{1,3}})(?:\s*[:,]\s*(\d{{1,3}})"
    r"(?:\s*[-–—]\s*(\d{1,3})(?:\s*[:,]\s*(\d{1,3}))?)?)?(?!\d)"
)
VERSE_LOCATION = re.compile(r"\b\d{1,3}\s*[:,]\s*\d{1,3}\b")
# Only unqualified continuations can reuse the previous question. A new named
# person, book, or unrelated subject in the current turn takes precedence.
FOLLOW_UP = re.compile(
    r"(?:und )?(?:(?:was|wie|warum|wer) (?:bedeutet|heisst|sagt|belegt|belegen|ist|war|passt|erkennt)"
    r" (?:das|dies|er|sie|man|der text|die bibel|diese stelle)(?: (?:dazu|damit|praktisch|heute|fuer mich))?"
    r"|(?:kannst du )?das (?:genauer )?erklaeren|was (?:noch|weisst du noch) (?:dazu|darueber))"
)

# Qualifiers for frequently confused namesakes. The verse can mention the singer
# even when the question explicitly identifies another person being compared.
OTHER_PERSON = {
    "tipnr-H4316G": r"\b(?:prophet(?:en)?|buch(?:es)?)\s+mi(?:cha|chaja)\b|\bmicha\s*,?\s*(?:der |als )?prophet\b",
    "tipnr-H0623G": r"\b(?:forstverwalter|forstmeister|waldhueter|joahs? vater|vater joahs?)\b",
}
PERSON_TOPIC = re.compile(
    r"\b(?:biblisch\w*|bibel\w*|dossier\w*|namensform\w*|namensvariant\w*|stammbaum|"
    r"saenger\w*|rueckkehrliste\w*|hohepriester\w*|sippe|abstammung|grossvater|sohn|vater|"
    r"dieselbe|derselbe|denselben|identisch|gleichsetz\w*)\b"
)
LOOKUP = re.compile(r"(?:(?:wer (?:ist|war)|was (?:wissen wir|ist bekannt) (?:von|ueber)|"
                    r"erzaehle(?: mir)? (?:von|ueber)) )?NAME")


def passages(text):
    """Return canonical book, first and last verse. A chapter by itself has no verse."""
    for match in PASSAGE.finditer(folded(text)):
        book, chapter, verse, end, end_verse = match.groups()
        code = BOOK_CODES[re.sub(r"[.\s]", "", book)]
        start = (int(chapter), int(verse or 0))
        last = (int(end), int(end_verse)) if end_verse else (start[0], int(end or verse or 0))
        yield code, start, last


def match_people(question, previous=""):
    text = folded(question).strip(" .?!")
    if previous and FOLLOW_UP.fullmatch(text):
        text = folded(previous).strip(" .?!")
    asked_refs = list(passages(text))
    if not asked_refs and VERSE_LOCATION.search(text):
        return []
    wording = PASSAGE.sub(" ", text)
    words = set(re.findall(r"[^\W_]+", wording))
    mentioned = {}
    for person in PEOPLE:
        names = {folded(name) for name in person["aliases"]}
        found = words.intersection(names | {name + "s" for name in names})
        if found:
            mentioned[person["primary"]] = found

    matches = []
    for person in PEOPLE:
        pid = person["primary"]
        found = mentioned.get(pid)
        if mentioned and not found:
            continue
        if pid in OTHER_PERSON and re.search(OTHER_PERSON[pid], wording):
            continue
        if asked_refs:
            hits = [label for label in person["refs"] for book, location, _ in passages(label)
                    if any(book == code and start <= location <= end for code, start, end in asked_refs)]
            if not hits:
                continue
            selection = "Die angefragte Stelle kommt im Dossier vor: " + ", ".join(hits) + "."
        elif found:
            name_query = wording
            for name in found:
                name_query = re.sub(rf"\b{re.escape(name)}\b", "NAME", name_query)
            if not PERSON_TOPIC.search(wording) and not LOOKUP.fullmatch(name_query):
                continue
            selection = "Möglicher Namensträger. Die Namensform allein entscheidet die Zuordnung nicht."
        else:
            continue
        matches.append({**person, "selection": selection})
    return matches


def person_witnesses(people):
    refs = (f"{book} {chapter}:{verse}" for person in people for label in person["refs"]
            for book, (chapter, verse), _ in passages(label) if book in ALIASES.values())
    return list(dict.fromkeys(refs))


def model_people(people):
    return [{key: person[key] for key in ("name", "aliases", "refs", "note", "sources", "selection")} for person in people]
