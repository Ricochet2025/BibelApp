"""Look up editorial explanations of terms named in the chat question."""
import json
import re
import unicodedata

from .scripture import ROOT

ENTRIES = json.loads((ROOT / "Sources/Bibelglossar.json").read_text(encoding="utf-8"))


def search_text(text):
    # Keep ß distinct from ss so that a question about buses cannot match Buße.
    return " ".join(unicodedata.normalize("NFC", text).lower().split()).replace(
        "ä", "ae").replace("ö", "oe").replace("ü", "ue")


BY_NAME = {search_text(name): entry for entry in ENTRIES for name in (entry["begriff"], *entry["suchformen"])}
NAMES = re.compile(r"\b(?:" + "|".join(re.escape(name) for name in sorted(BY_NAME, key=len, reverse=True)) + r")\b")


def match_terms(question):
    text = search_text(question)
    # In a sentence such as "Ich glaube, es geht um Rut", this is a verb.
    text = re.sub(r"\bich glaube\b", " ", text)
    entries = []
    for match in NAMES.finditer(text):
        entry = BY_NAME[match.group()]
        if entry not in entries:
            entries.append(entry)
            if len(entries) == 3:
                break
    return entries


def model_glossary(entries, witnesses):
    numbers = {f"{w.bookId.upper()} {w.chapter}:{w.verse}": i for i, w in enumerate(witnesses, 1)}
    return [{"term": entry["begriff"], "explanation": entry["erklaerung"],
             "witness_numbers": [numbers[ref] for ref in entry["belege"] if ref in numbers]}
            for entry in entries]
