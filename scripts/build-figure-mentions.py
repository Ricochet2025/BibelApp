"""Build the Luther 1912 name spans from the Character Library and its source concordances.

Usage: python3 scripts/build-figure-mentions.py [--audit FILE]
Source files are bundled. See Quellen-Personenregister.md for attribution of the register.
Only present, contiguous characters of the shipped verse are selectable. Indices use UTF-16.
"""

import argparse
from collections import defaultdict
import csv
from functools import lru_cache
import json
from pathlib import Path
import re
import sys
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
LIBRARY = ROOT / "Sources/Charakterbibliothek"
sys.path.insert(0, str(LIBRARY))
import personen_importieren as register  # noqa: E402

BOOK_CODES = {
    name: code
    for code, (label, aliases) in register.BOOKS.items()
    for name in [label, *aliases.split()]
}
REFERENCE = re.compile(r"(.+) (\d+),(\d+)(?:[–-](\d+))?")
TOKEN = re.compile(r"[^\W\d_]+(?:[-’'][^\W\d_]+)*", re.UNICODE)
SKIP = register.STOP | set("""
    kaiser kaisers kaisertums ah als alte alten anderer andere anfang auf aus bei bis brachte brot derer diakon diener
    du durch einer engeln erbe frei gern herrn herren hoher hosianna ihr ihres kein kleines
    knabe könige lippen machte neben o öl post sohn söhne söhnen sprach stadt traf um vom
    vor war weil weise welke wer zu zur zwei übrigen
""".split())
# Case forms in the 1912 translation: e.g. the accusatives in Acts 9 and the genitives
# in Matthew 1. Name variants and individual identities come from the final dossiers.
INFLECTIONS = {
    "Jesus": ["Jesu", "Jesum"],
    "Christus": ["Christi", "Christo", "Christum"],
    "Mose": ["Mosis", "Mosen"],
    "Maria": ["Marien", "Mariä", "Mariae"],
    "Petrus": ["Petri", "Petro", "Petrum"],
    "Paulus": ["Pauli", "Paulo", "Paulum"],
    "Timotheus": ["Timotheum", "Timotheo", "Timothei"],
    "Johannes": ["Johannis", "Johannem"],
    "Jakobus": ["Jakobi", "Jakobum", "Jakobo"],
    "Matthäus": ["Matthäi", "Matthäum"],
    "Lazarus": ["Lazari", "Lazarum"],
    "Salomo": ["Salomon", "Salomonis"],
    "Saulus": ["Saulum"],
    "Pharao": ["Pharaos", "Pharaonen"],
    "Noah": ["Noe"],
    "Elias": ["Eliam"],
    "Herodes": ["Herodis", "Herodem"],
}
# Source includes some modern descriptive aliases or titles. Independent tokens in a
# dossier label (e.g. "Vater des Petrus") are never harvested as names of that dossier.
NAMES_ONLY = {
    "sz-baal-am-karmel": ["Baal"],
    "sz-artemis-von-ephesus-als-verehrte-gottheit": ["Artemis", "Diana"],
    "sz-satan-der-widersacher": ["Satan", "Teufel"],
    "sz-gott-als-stimme-und-gegenwart": ["Gott", "Gottes"],
}
SPECIAL_REFS = {
    "sz-gabriel": ["Daniel 8,16", "Daniel 9,21", "Lukas 1,19", "Lukas 1,26"],
}


def reference_keys(ref):
    m = REFERENCE.fullmatch(ref)
    if not m or m[1] not in BOOK_CODES:
        return
    book = BOOK_CODES[m[1]]
    chapter, start = int(m[2]), int(m[3])
    end = int(m[4] or start)
    if 1 <= chapter <= len(register.LUTHER[book]):
        count = len(register.LUTHER[book][chapter - 1])
        for verse in range(max(start, 1), min(count, end) + 1):
            yield f"{book}.{chapter}.{verse}"


@lru_cache(maxsize=None)
def key(word):
    normalized = unicodedata.normalize("NFD", word.casefold()).replace("’", "'")
    if normalized.endswith("'s"):  # Luther prints both "Moses" and "Mose's".
        normalized = normalized[:-2] + "s"
    return "".join(letter for letter in normalized if not unicodedata.combining(letter))


def name_forms(name):
    if not TOKEN.fullmatch(name) or not name[:1].isupper() or name.casefold() in SKIP:
        return set()
    values = {name, *INFLECTIONS.get(name, ())}
    if not name.endswith(("s", "ß", "z", "x")):
        values.add(name + "s")
    return {key(s) for s in values}


def dossier_names(person):
    raw = NAMES_ONLY.get(person["id"], [person["name"], *person["aliases"]])
    # "Gad, der Seher" can be used as Gad. Never extract nouns from a full role.
    if person["id"].startswith("tipnr-"):
        raw = [*raw, person["name"].split(",")[0]]
    return {term for name in raw for term in name_forms(name)}


def contextual_block(ident, token, prefix):
    # In the relevant genealogies the ancestors and the people bearing their
    # names can occur in the very same verse, e.g. "Kinder Israel".
    if ident == "tipnr-H3478" and token.startswith("israel"):
        return bool(re.search(r"\b(?:haus|volk|kinder|kindern|stämme|land)\s+(?:von\s+)?$", prefix, re.I))
    return False


def load_reviews(people):
    reviews = defaultdict(dict)
    path = LIBRARY / "Namensstellen-Luther1912.tsv"
    with path.open() as stream:
        lines = (row for row in stream if row.strip() and not row.startswith("#"))
        for ref, name, sequence in csv.reader(lines, delimiter="\t"):
            book, chapter, verse = ref.split(".")
            line = register.LUTHER[book][int(chapter) - 1][int(verse) - 1]
            matches = list(re.finditer(r"(?<!\w)" + re.escape(name) + r"(?!\w)", line))
            ids = sequence.split(",")
            if len(matches) != len(ids):
                raise ValueError(f"{ref} {name}: {len(matches)} Vorkommen, {len(ids)} Entscheidungen.")
            for match, ident in zip(matches, ids):
                if ident != "-" and ident not in people:
                    raise ValueError(f"Unbekannte Dossier-ID {ident} in {ref}")
                if any(match.end() > a and match.start() < z for a, z in reviews[ref]):
                    raise ValueError(f"Überlappende Entscheidungen in {ref}: {name}")
                reviews[ref][match.span()] = ident
    return reviews


def build(people):
    reviews = load_reviews(people)
    candidates = defaultdict(lambda: defaultdict(set))
    for ident, person in people.items():
        terms = dossier_names(person)
        for printed in [*person["refs"], *SPECIAL_REFS.get(ident, [])]:
            for ref in reference_keys(printed):
                for term in terms:
                    candidates[ref][term].add(ident)
    result, ambiguities = {}, []
    for book, chapters in register.LUTHER.items():
        for chapter, verses in enumerate(chapters, 1):
            for verse, line in enumerate(verses, 1):
                ref = f"{book}.{chapter}.{verse}"
                if ref not in candidates and ref not in reviews:
                    continue
                terms = candidates.get(ref, {})
                decisions = dict(reviews.get(ref, {}))
                for token in TOKEN.finditer(line):
                    if not token[0][0].isupper() or any(
                        token.end() > start and token.start() < end for start, end in reviews.get(ref, ())
                    ):
                        continue
                    normalized = key(token[0])
                    possible = {p for p in terms.get(normalized, ())
                                if not contextual_block(p, normalized, line[:token.start()])}
                    if len(possible) == 1:
                        decisions[token.span()] = next(iter(possible))
                    elif possible:
                        ambiguities.append((ref, token[0], sorted(possible), line))
                spans = []
                for (start, end), ident in sorted(decisions.items()):
                    if ident == "-":
                        continue
                    if spans and spans[-1][2] == ident and line[spans[-1][1]:start] == " ":
                        spans[-1][1] = end
                    else:
                        spans.append([start, end, ident])
                if spans:
                    for span in spans:
                        for i in (0, 1):
                            span[i] = len(line[:span[i]].encode("utf-16-le")) // 2
                    result[ref] = spans
    return result, ambiguities


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "src/data/figureMentions/luther.json")
    parser.add_argument("--audit", type=Path)
    args = parser.parse_args()
    people = {p["id"]: p for p in json.loads((LIBRARY / "Charakterbibliothek.json").read_text())["figuren"]}
    result, ambiguous = build(people)
    args.output.parent.mkdir(exist_ok=True, parents=True)
    args.output.write_text("{\n" + ",\n".join(
        json.dumps(k) + ":" + json.dumps(v, ensure_ascii=False, separators=(",", ":"))
        for k, v in result.items()) + "\n}\n")
    if args.audit:
        args.audit.write_text("\n".join(json.dumps(row, ensure_ascii=False) for row in ambiguous) + "\n")
    ids = {span[2] for spans in result.values() for span in spans}
    print(f"{sum(map(len, result.values()))} Namenslinks in {len(result)} Versen zu {len(ids)} Dossiers.")
    print(f"{len(ambiguous)} mehrdeutige Namensvorkommen ohne automatischen Link.")


if __name__ == "__main__":
    main()
