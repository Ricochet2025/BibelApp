"""Findet im offenen Luther-1912-Bestand Textsignale für die redaktionelle Nachlese."""
import argparse
import json
import re
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "src/data"
SIGNALS = {
    "anfang": "Möglicher Satzanschluss an den Vorvers",
    "ende": "Mögliche Fortsetzung im nächsten Vers",
    "rede": "Rede beginnt mit Pronomen oder ausgelassenem Sprecher",
}
# Großgeschriebene Konjunktionen nach einem Satzende liefern hier kein Signal.
JOIN = re.compile(r"^(?:und|oder|aber|denn|daß|dass|auf daß|damit|weil|obwohl|sondern|"
                  r"welcher|welche|welches|welchen|welchem|sowie|indem|dieweil|darum|"
                  r"sobald|solange|wenn|als|so)\b")
LABEL = re.compile(r"^\[\d+:\d+\]\s*")
SPEECH = re.compile(
    r"^(?:(?:und|da|aber|doch|darauf|darnach)\s+){0,3}"
    r"(?:(?:er|sie|derselbe|derselben|dieser|diese)\s+(?:aber\s+)?"
    r"(?:sprach(?:en)?|antwortete(?:n)?|fragte(?:n)?|sagte(?:n)?|rief(?:en)?)\b"
    r"|(?:sprach(?:en)?|antwortete(?:n)?)\s*(?=:|\b(?:zu|ihm|ihnen|ihr)\b))", re.I)


def start(text):
    return LABEL.sub("", text.strip()).lstrip('„“”"»«›‹‘’(')


def continues(left, right):
    if not left or not right:
        return False
    last = left.rstrip(' \t\r\n"“”’‘»«›‹)]')
    return bool(last and last[-1] not in ".!?…" and JOIN.match(start(right)))


def known_positions(catalogue):
    known = set()
    for decisions in catalogue.values():
        for key in decisions:
            book, chapter, bounds = key.split(".")
            verses = [int(value) for value in bounds.split("-")]
            for verse in range(verses[0], verses[-1] + 1):
                known.add((book, int(chapter), verse))
    return known


def reviews(bible, known, book_filter):
    for book, chapters in bible.items():
        if book_filter and book != book_filter:
            continue
        lines = [((book, ci, vi), text) for ci, chapter in enumerate(chapters, 1)
                 for vi, text in enumerate(chapter, 1)]
        for index, (ref, text) in enumerate(lines):
            if ref in known:
                continue
            before = lines[index - 1][1] if index > 0 else ""
            after = lines[index + 1][1] if index + 1 < len(lines) else ""
            signals = []
            if continues(before, text):
                signals.append("anfang")
            if continues(text, after):
                signals.append("ende")
            if SPEECH.match(start(text)):
                signals.append("rede")
            yield ref, signals, text


def main():
    bible = json.loads((DATA / "luther1912.json").read_text(encoding="utf-8"))
    catalogue = json.loads((DATA / "todayReadingCatalog.json").read_text(encoding="utf-8"))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--buch", choices=bible, help="Buchkürzel der installierten Ausgabe")
    parser.add_argument("--liste", action="store_true", help="Versstellen mit Originaltext ausgeben")
    parser.add_argument("--signal", choices=[*SIGNALS, "ohne"], help="Filter für die Liste")
    parser.add_argument("--limit", type=int, help="Höchstzahl angezeigter Listenzeilen")
    args = parser.parse_args()
    if args.limit is not None and args.limit < 0:
        parser.error("--limit muss mindestens null sein.")
    if (args.signal or args.limit is not None) and not args.liste:
        parser.error("--signal und --limit setzen --liste voraus.")

    total = flagged = displayed = 0
    counts = Counter()
    for (book, chapter, verse), signals, text in reviews(bible, known_positions(catalogue), args.buch):
        total += 1
        flagged += bool(signals)
        counts.update(signals)
        if args.liste and (not args.signal or args.signal in (signals or ["ohne"])):
            if args.limit is None or displayed < args.limit:
                print(f"{book} {chapter},{verse}\t{', '.join(signals) or 'ohne'}\t{text}")
                displayed += 1
    print(f"Offene Verse: {total}. Mit Signal: {flagged}. Ohne Signal: {total - flagged}.")
    for key, label in SIGNALS.items():
        print(f"{key}: {counts[key]} – {label}")


if __name__ == "__main__":
    main()
