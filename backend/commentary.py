"""Select internal reading notes and expose only bibliographic metadata."""
import json
import re
from pathlib import Path

from pydantic import BaseModel

from .profiles import PERSPECTIVES
from .scripture import REFERENCE, folded


class SourceCredit(BaseModel):
    id: str
    authors: list[str]
    title: str
    year: int
    publication: str
    location: str
    doi: str
    sourceUrl: str
    license: str
    licenseUrl: str
    attribution: str
    adaptation: str = "Redaktionelle Zusammenfassung auf Deutsch"


class VerseRange(BaseModel):
    buch: str
    kapitel: int
    von: int
    bis: int

    def contains(self, verse):
        return (verse.bookId == self.buch and verse.chapter == self.kapitel
                and self.von <= verse.verse <= self.bis)


class Study(BaseModel):
    credit: SourceCredit
    perspective: str
    note: str
    passages: list[VerseRange]
    traditions: list[str]

    def model_context(self):
        return {"id": self.credit.id, "authors": self.credit.authors,
                "perspective": self.perspective, "note": self.note}


def load_studies():
    path = Path(__file__).resolve().parents[1] / "Sources/Theologische-Auslegung/Quellenregister.json"
    studies = []
    for row in json.loads(path.read_text(encoding="utf-8"))["quellen"]:
        credit = SourceCredit(id=row["id"], authors=row["autoren"], title=row["titel"],
                              year=row["jahr"], publication=row["publikation"], location=row["fundstelle"],
                              doi=row["doi"], sourceUrl=row["werkseite"], license=row["lizenz"],
                              licenseUrl=row["lizenz_url"], attribution=row["urheberangabe"])
        studies.append(Study(credit=credit, perspective=row["einordnung"],
                             note=row["redaktionelle_kurzfassung_de"], passages=row["versbereiche"],
                             traditions=row["traditionsbezug"]))
    if len({s.credit.id for s in studies}) != len(studies):
        raise ValueError("Doppelte Studienkennung im Quellenregister")
    return studies


STUDIES = load_studies()

# Anchors for everyday questions without an explicit reference. Several
# passages may lead to different readings of the same question.
TOPICS = {
    r"\b(zungenrede\w*|glossolalie|in zungen|geisttaufe|geistempfang)\b":
        ("ACT 8:17", "ACT 8:18", "ACT 2:4"),
    r"\b(pfingsten|pfingsttag)\b": ("ACT 2:4", "ACT 2:8"),
    r"\b(garten eden|garten gottes|schoepfung|schoepfungserzaehlung\w*)\b": ("GEN 2:15", "GEN 1:27"),
    r"\b(gottesebenbildlichkeit|ebenbild gottes)\b": ("GEN 1:27", "GEN 1:28"),
    r"\b(abendmahl\w*|eucharistie\w*)\b": ("MAT 26:26", "1CO 11:26", "JOH 6:56", "1CO 5:7"),
    r"\b(kinderkommunion|saeuglingskommunion)\b": ("JOH 6:53", "JOH 6:56"),
    r"\b(emmaus|brotbrechen)\b": ("LUK 24:30", "LUK 24:31", "1CO 5:7"),
}
WATER_BAPTISM = re.compile(r"\b(taufe|kindertaufe|glaubenstaufe|taufverstaendnis)\b")
FOLLOW_UP = re.compile(r"\b(dazu|damit|diese[rn]? (stelle|vers)|das (praktisch|heute|fuer mich))\b")


def topic_references(question):
    text = folded(question)
    refs = [ref for pattern, anchors in TOPICS.items() if re.search(pattern, text) for ref in anchors]
    if WATER_BAPTISM.search(text):
        refs.extend(("MAT 28:19", "ACT 2:38"))
    return refs


def study_query(question, previous):
    """Keep the passage for an explicit follow-up, giving a new subject priority."""
    text = folded(question)
    if previous and FOLLOW_UP.search(text) and not REFERENCE.search(text) and not topic_references(question):
        return previous
    return question


def select_studies(question, witnesses, topic_refs, perspectives, current_question):
    text = folded(question)
    if not REFERENCE.search(text):
        # A word-search hit alone is too weak to associate a study with a question.
        witnesses = [v for v in witnesses if f"{v.bookId.upper()} {v.chapter}:{v.verse}" in topic_refs]
    ranked = []
    for study in STUDIES:
        # Nüssel reports on a dialogue about baptism, without exegeting a
        # particular verse. Its thematic match must come from this question.
        if study.credit.id == "nuessel-2021" and WATER_BAPTISM.search(text):
            ranked.append((-1, study))
            continue
        for rank, verse in enumerate(witnesses):
            if any(passage.contains(verse) for passage in study.passages):
                ranked.append((rank, study))
                break
    # A perspective ranks only studies already matched on subject or passage.
    # A tradition named in a question is a subject, not a profile attribute.
    requested = set(perspectives)
    current_text = folded(current_question)
    for key, label in PERSPECTIVES.items():
        if re.search(r"\b" + re.escape(folded(label)), current_text):
            requested.add(key)
    ranked.sort(key=lambda hit: (requested.isdisjoint(hit[1].traditions), hit[0]))
    return [study for _, study in ranked[:3]]
