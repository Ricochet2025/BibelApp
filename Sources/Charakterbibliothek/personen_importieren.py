"""Reproduce the canonical named-person index. Run with --help for local source overrides."""

import argparse
from collections import Counter, defaultdict
from difflib import SequenceMatcher
from hashlib import sha256
from pathlib import Path
from tempfile import gettempdir
import json
import re
import unicodedata
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[1]
TIPNR = "https://raw.githubusercontent.com/STEPBible/STEPBible-Data/be4191f0082aeedddb0eff0c02c966292b2bd641/Proper%20Nouns/TIPNR%20-%20Translators%20Individualised%20Proper%20Names%20with%20all%20References%20-%20STEPBible.org%20CC%20BY.txt"
STRONGS = (
    "https://www.toledot.info/download/bibel/SF_2022-02-27_GER_LUTH1912_Strongs_xml.php"
)
HASHES = [
    "d595b9163d32a400bb0ef96b27a6de58335a63da840b82531fe9f5e1d16a318c",
    "65f8c8f3c2163888e28acf5ac24a0da86a8d9937a46339516a13806d6ee46b10",
]
BOOKS = json.loads((PROJECT / "src/data/bookNames.json").read_text())
LUTHER = json.loads((PROJECT / "src/data/luther1912.json").read_text())
BOOK = {k: k for k in BOOKS}
BOOK.update(
    {
        "mrk": "mar",
        "jhn": "joh",
        "php": "phi",
        "ezk": "eze",
        "jas": "jam",
        "jol": "joe",
        "nam": "nah",
        "sng": "sol",
        "1jn": "1jo",
        "2jn": "2jo",
        "3jn": "3jo",
    }
)
ORDER = {book: i for i, book in enumerate(BOOKS)}
BOOK_PATTERN = r"[1-3]?[A-Z][a-z]+"
VERSE = re.compile(r"(" + BOOK_PATTERN + r")\.(\d+)\.(\d+)(?:[a-z])?(?:,(\d+))?")
WORD = re.compile(r"[^\W\d_]+(?:[-’'][^\W\d_]+)*", re.UNICODE)
SKIP = {"– Group", "– LXX addition"}
NORMAL = {"– Named", "– Greek", "– Spelled", "– Aramaic", "– Name combined"}
ROLES = {
    "Levite": "Levit",
    "Warrior": "Krieger",
    "King": "König",
    "Priest": "Priester",
    "Prophet": "Prophet",
    "Prophetess": "Prophetin",
    "Queen": "Königin",
    "High Priest": "Hohepriester",
    "Judge": "Richter",
    "Governor": "Statthalter",
    "Prince": "Fürst",
    "Emperor": "Kaiser",
    "Apostle": "Apostel",
    "Scribe": "Schreiber",
    "Musician": "Musiker",
    "Ruler": "Herrscher",
    "Princess": "Prinzessin",
    "Officer": "Amtsträger",
    "Singer": "Sänger",
    "Ethnarch": "Ethnarch",
}
TEXT_ROLES = {
    "Abijah@1Sa.8.2-1Ch": ("Richter in Beerscheba", "1. Samuel 8,2"),
    "Abimelech@Jdg.8.31-2Sa": ("König von Sichem", "Richter 9,6"),
    "Ahasuerus@Ezr.4.6-Dan": ("König", "Ester 1,1–2"),
    "Augustus@Luk.2.1-Act": ("Kaiser", "Lukas 2,1"),
    "Barak@Jdg.4.6-Heb": ("Heerführer", "Richter 4,14"),
    "Barnabas@Act.4.36-Col": ("Levit", "Apostelgeschichte 4,36"),
    "Belshazzar@Dan.5.1-": ("König von Babylon", "Daniel 5,1"),
    "Claudius@Act.11.28-": ("Kaiser", "Apostelgeschichte 11,28"),
    "Cyrus@2Ch.36.22-Dan": ("König von Persien", "2. Chronik 36,22"),
    "Daniel@Ezk.14.14-Mrk": ("Prophet", "Matthäus 24,15"),
    "Darius@Ezr.4.5-Zec": ("König von Persien", "Esra 4,5"),
    "Darius@Neh.12.22": ("Persischer König", "Nehemia 12,22"),
    "Deborah@Gen.35.8": ("Amme Rebekkas", "1. Mose 35,8"),
    "Deborah@Jdg.4.4-": ("Richterin und Prophetin", "Richter 4,4"),
    "Hanani@1Ki.16.1-2Ch": ("Seher", "2. Chronik 16,7"),
    "Iddo@2Ch.9.29-": ("Seher", "2. Chronik 9,29"),
    "Iddo@Ezr.8.17": ("Vorsteher in Kasphia", "Esra 8,17"),
    "Joel@1Sa.8.2-1Ch": ("Richter in Beerscheba", "1. Samuel 8,2"),
    "Joshua@Exo.17.9-Heb": ("Nachfolger des Mose", "Josua 1,1–2"),
    "Mark@Act.12.12-1Pe": ("Reisebegleiter des Barnabas", "Apostelgeschichte 15,39"),
    "Matthias@Act.1.23-": ("Apostel", "Apostelgeschichte 1,26"),
    "Moses@Exo.2.10-Rev": ("Prophet", "5. Mose 34,10"),
    "Nebuchadnezzar@2Ki.24.1-Dan": ("König von Babylon", "2. Könige 24,1"),
    "Sennacherib@2Ki.18.13-Isa": ("König von Assyrien", "2. Könige 18,13"),
    "Tiberius@Mat.22.17-Jhn": ("Kaiser", "Lukas 3,1"),
}

ERA = {
    "Patriarchs": "Zeit der Erzeltern",
    "Egypt and Wilderness": "Ägypten und Wüstenwanderung",
    "United Monarchy": "Zeit des vereinten Königreichs",
    "Divided Monarchy": "Zeit der geteilten Königreiche",
    "New Testament": "Neues Testament",
    "Exile and Return": "Exil und Rückkehr",
    "before the Flood": "Urgeschichte",
    "before Israel's Monarchy": "Zeit vor dem Königtum",
}
STOP = set(
    "der die das den dem des ein eine eines einen einem alle zu sie ihm ihnen er ist auch und von sein seinen so da zum für in an dieser welche einander Herr Sohn Mann König Tochter Vater Mutter Prophet Gottes".lower().split()
)
STOP |= {
    "kinder",
    "kindern",
    "weib",
    "weibes",
    "leute",
    "bruder",
    "brüder",
    "land",
    "stamm",
    "pharaos",
    "fürsten",
    "wort",
    "männer",
    "völker",
    "tag",
    "ihre",
    "söhne",
    "königs",
    "frau",
    "mutter",
    "engel",
}
PREFERRED = {
    "Abraham": "Abraham",
    "Isaac": "Isaak",
    "Jacob": "Jakob",
    "Noah": "Noah",
    "David": "David",
    "Solomon": "Salomo",
    "Moses": "Mose",
    "Ruth": "Rut",
    "Naomi": "Noomi",
    "Boaz": "Boas",
    "Hagar": "Hagar",
    "Esther": "Ester",
    "Tamar": "Tamar",
    "Joseph": "Josef",
    "Israel": "Israel",
    "Peter": "Petrus",
    "Jesus": "Jesus",
    "Paul": "Paulus",
    "Mary": "Maria",
    "Mary_Magdalene": "Maria Magdalena",
    "Sergius_Paulus": "Sergius Paulus",
    "Queen_of_Sheba": "Königin von Saba",
    "Sarah": "Sara",
    "Saul": "Saul",
    "Esau": "Esau",
    "Rebekah": "Rebekka",
    "Rachel": "Rahel",
    "Leah": "Lea",
    "John": "Johannes",
    "Matthew": "Matthäus",
    "Mark": "Markus",
    "Luke": "Lukas",
    "Isaiah": "Jesaja",
    "Jeremiah": "Jeremia",
    "Ezekiel": "Ezechiel",
    "Elijah": "Elia",
    "Elisha": "Elisa",
    "Micah": "Micha",
    "Elisabeth": "Elisabeth",
    "Elizabeth": "Elisabeth",
    "Jonah": "Jona",
    "James": "Jakobus",
    "Joshua": "Josua",
    "Judas": "Judas",
    "Thomas": "Thomas",
    "Timothy": "Timotheus",
    "Andrew": "Andreas",
    "Philip": "Philippus",
    "Pharaoh": "Pharao",
    "Martha": "Marta",
    "Johanna": "Johanna",
    "Gabriel": "Gabriel",
    "Samuel": "Samuel",
    "Absalom": "Absalom",
    "Bathsheba": "Batseba",
    "Zechariah": "Sacharja",
    "Zachariah": "Sacharja",
    "Zephaniah": "Zefanja",
    "Daniel": "Daniel",
    "Reuben": "Ruben",
    "Benjamin": "Benjamin",
    "Benjaminite": "Benjaminiter",
    "Nabal": "Nabal",
    "Tabitha": "Tabita",
    "Lazarus": "Lazarus",
    "Agrippa": "Agrippa",
    "Herod": "Herodes",
    "Miriam": "Mirjam",
    "Hannah": "Hanna",
    "Deborah": "Debora",
    "Silas": "Silas",
    "Barnabas": "Barnabas",
    "Gideon": "Gideon",
    "Samson": "Simson",
    "Samsonite": "Simson",
    "Ahasuerus": "Ahasveros",
    "Nebuchadnezzar": "Nebukadnezar",
    "Phoebe": "Phöbe",
    "Abel": "Abel",
    "Adam": "Adam",
    "Eve": "Eva",
    "Cain": "Kain",
    "Seth": "Set",
    "Jonas": "Jona",
    "Asher": "Asser",
    "Enoch": "Henoch",
    "Jesse": "Isai",
    "Amos": "Amos",
    "Levi": "Levi",
    "Enosh": "Enosch",
    "Malachi": "Maleachi",
    "Ephraim": "Ephraim",
    "Manasseh": "Manasse",
    "Judah": "Juda",
    "Ephesus": "Ephesus",
    "Orpah": "Orpa",
    "Dinah": "Dina",
}
PROTECTED = {"Mary_Magdalene", "Queen_of_Sheba", "Sergius_Paulus"}
# The source explicitly describes these as groups, book titles or solely a Greek textual addition.
NON_PERSON = {
    "Dinaite@Ezr.4.9": "Gruppen-/Amtsbezeichnung; der Text nennt mehrere Personen.",
    "Jashar@Jos.10.13-2Sa": "Buchtitel; eine eigenständige Person wird nicht genannt.",
    "Asen@Neh.7.24": "ausschließlich als Zusatz der griechischen Überlieferung verzeichnet",
}
CORRECTIONS = json.loads((HERE / "Namensformen.json").read_text())


# Titles shared by unrelated office-holders are not merged. Never invent names for unnamed relatives.
def named(key):
    word = key.split("@")[0]
    return key not in NON_PERSON and (
        word[:1].isupper()
        and "_" not in word
        and not word.startswith("Unnamed#")
        or word in PROTECTED
        or key in CORRECTIONS
    )


def load_source(path, url, expected):
    if not path.is_file():
        with urllib.request.urlopen(url, timeout=60) as response:
            path.write_bytes(response.read())
    if sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f"Abweichende Quelldatei: {path}")
    return path


def ref_order(key):
    return ORDER[key[0]], key[1], key[2]


def printref(ref):
    b, c, v = ref
    return f"{BOOKS[b][0]} {c},{v}"


def ref_rows(raw):
    for token in raw.split(";"):
        token = token.strip()
        if not token or token.startswith("LXX."):
            continue
        parsed = VERSE.fullmatch(token)
        if not parsed:
            raise ValueError(f"Unbekannte Stellenform: {token}")
        b, c, v, v2 = parsed.groups()
        for verse in [v, v2] if v2 else [v]:
            yield BOOK[b.lower()], int(c), int(verse)


def step_records(path, exclusions):
    chunks = re.split(r"^\$========== ", path.read_text().replace("\r", ""), flags=re.M)
    for chunk in chunks:
        lines = chunk.splitlines()
        if len(lines) < 2:
            continue
        category = lines[0].strip()
        if category not in ("PERSON(s)", "PLACE+PERSON"):
            continue
        row = [s.strip() for s in lines[1].split("\t")]
        if len(row) < 9:
            continue
        key, uid = row[0].split("=")
        if category == "PLACE+PERSON":
            exclusions.append(
                {
                    "sourceKey": key,
                    "reason": "Ort im gesonderten Mischregister. Die Quelle unterscheidet hier genealogische und geografische Verwendungen nicht sicher.",
                }
            )
            continue
        if row[8] == "Group" and key not in (
            "Appaim@1Ch.2.30-",
            "Shulammites@Sng.6.13",
        ):
            exclusions.append(
                {
                    "sourceKey": key,
                    "reason": "Ethnonym, Gruppe oder kollektive Bezeichnung im TIPNR-Register.",
                }
            )
            continue
        if row[8] == "Group":
            row[8] = "Male" if key.startswith("Appaim@") else "Female"
        if row[8] not in ("Male", "Female"):
            continue
        if not named(key):
            reason = NON_PERSON.get(
                key,
                "Modellierte Generation ohne individualisierte Textnennung."
                if key.startswith("Unnamed#")
                else "Kollektivbezeichnung."
                if key.startswith("Jerusalem_wives@")
                else "Keine eindeutige Individualperson unter dieser Bezeichnung am Quellenbeleg.",
            )
            exclusions.append({"sourceKey": key, "reason": reason})
            continue
        forms = []
        for line in lines[2:]:
            if not line.startswith("–") or line.startswith("– Total"):
                break
            fields = [x.strip() for x in line.split("\t")]
            if len(fields) < 5:
                raise ValueError(line)
            label, word, strong, translation, reflist = fields[:5]
            tag = re.search(r"«([HG])(\d+)", strong)
            form = word.split("@")[0].split("|")[0]
            refs = list(ref_rows(reflist))
            forms.append((label, form, (tag[1], int(tag[2])) if tag else None, refs))
        yield key, uid, row, forms


def text_tokens(text):
    return [
        w for w in WORD.findall(text) if w[0].isupper() and w.casefold() not in STOP
    ]


def normalize(word):
    s = unicodedata.normalize("NFKD", word.lower()).encode("ascii", "ignore").decode()
    for before, after in [
        ("sch", "sh"),
        ("ph", "f"),
        ("th", "t"),
        ("j", "i"),
        ("y", "i"),
        ("sh", "s"),
        ("tz", "z"),
        ("ch", "h"),
    ]:
        s = s.replace(before, after)
    return "".join(ch for ch in s if ch.isalpha())


def similarity(a, b):
    return SequenceMatcher(None, normalize(a), normalize(b), autojunk=False).ratio()


def concordance(path):
    byverse = defaultdict(Counter)
    globalnames = defaultdict(Counter)
    with (
        zipfile.ZipFile(path) as archive,
        archive.open(archive.namelist()[0]) as stream,
    ):
        root = ET.parse(stream).getroot()
    for i, book in enumerate(root.findall("BIBLEBOOK")):
        code = list(BOOKS)[int(book.get("bnumber")) - 1]
        testament = "H" if i < 39 else "G"
        for chapter in book.findall("CHAPTER"):
            c = int(chapter.get("cnumber"))
            for v in chapter.findall("VERS"):
                ref = code, c, int(v.get("vnumber"))
                for g in v.iter("gr"):
                    words = text_tokens("".join(g.itertext()))
                    for num in re.findall(r"\d+", g.get("str", "")):
                        tag = testament, int(num)
                        byverse[ref, tag].update(words)
                        globalnames[tag].update(words)
    return byverse, globalnames


def appref(ref):
    b, c, v = ref
    if v == 0 and b == "psa":
        v = 1
    if 1 <= c <= len(LUTHER[b]) and 1 <= v <= len(LUTHER[b][c - 1]):
        return b, c, v
    return None


def best_name(form, tags, refs, at, allnames):
    tags = {tag for tag in tags if tag}
    local = Counter()
    for tag in tags:
        for ref in refs:
            local.update(at.get((ref, tag), {}))
    globalvotes = Counter()
    for tag in tags:
        globalvotes.update(allnames.get(tag, {}))
    inplace = Counter()
    for raw in refs:
        ref = appref(raw)
        if not ref:
            continue
        b, c, v = ref
        inplace.update(set(text_tokens(LUTHER[b][c - 1][v - 1])))
    names = set(local) | set(globalvotes)
    if not names:
        names = {k for k in inplace if len(k) >= 3 and similarity(k, form) >= 0.80}
    if not names:
        if form in inplace:
            return form, "Luther 1912 · Text"
        return form.replace("_", " "), "STEP-Namensform"

    def score(w):
        s = similarity(w, form)
        if any(other != w and w.lower() == other.lower() + "s" for other in names):
            s -= 0.5
        from math import log1p

        return (
            s
            + min(0.31, log1p(local[w]) * 0.10)
            + min(0.13, log1p(inplace[w]) * 0.09)
            + min(0.08, log1p(globalvotes[w]) * 0.035)
        )

    w = max(sorted(names), key=score)
    if w in local or w in globalvotes and w in inplace:
        return w, "Luther 1912 · Strong"
    if w in globalvotes and similarity(w, form) >= 0.65:
        return w, "Luther 1912 · Strong"
    if w in inplace and similarity(w, form) >= 0.8:
        return w, "Luther 1912 · Text"
    return form.replace("_", " "), "STEP-Namensform"


def relations(row, lookup):
    made = {}
    parents = row[2].split("+")
    values = [("vater", parents[0])]
    if len(parents) > 1:
        values.append(("mutter", parents[1]))
    values.extend(zip(["geschwister", "partner", "kind"], row[3:6]))
    for kind, valuestr in values:
        for raw in valuestr.split(","):
            target = re.sub(r"\([^)]*\)", "", raw).strip()
            if target not in lookup:
                continue
            k = kind
            if "(a)" in raw or "(d)" in raw or "(d?)" in raw:
                k = "vorfahr" if kind in ("vater", "mutter") else "nachkomme"
            if "(f)" in raw:
                continue
            entry = {"kind": k, "target": lookup[target]}
            if "?" in raw:
                entry["uncertain"] = True
            made[(k, entry["target"])] = entry
    return list(made.values())


def select_personal_refs(uid, refs):
    # These source entries also index the eponymous people, tribe or state.
    # Preserve the complete concordance in sourceRefs; narrow the public proof-text examples.
    eponyms = {
        "H3478",
        "H3063G",
        "H1144G",
        "H0669G",
        "H4519G",
        "H3878",
        "H7205",
        "H1410G",
        "H5321G",
        "H2074",
        "H0836",
        "H8095G",
        "H3485G",
        "H1835H",
        "H3130G",
        "H3120G",
        "H6938",
    }
    if uid not in eponyms:
        return refs, False
    if uid == "H3478":
        return [
            r
            for r in refs
            if (
                r[0] == "gen"
                and r[1] >= 25
                and (
                    re.search(r"\bJakob", LUTHER[r[0]][r[1] - 1][r[2] - 1])
                    or r[1] in (45, 46, 47, 48, 49)
                )
            )
            or r in {("mat", 1, 2), ("luk", 3, 34), ("heb", 11, 21), ("heb", 11, 9)}
        ], True
    return [
        r
        for r in refs
        if r[0] == "gen"
        or r
        in {
            ("1ch", 2, 1),
            ("1ch", 2, 2),
            ("1ch", 1, 5),
            ("1ch", 1, 29),
            ("mat", 1, 2),
            ("luk", 3, 33),
            ("heb", 11, 21),
            ("heb", 11, 22),
        }
    ], True


def attach_family_citations(people):
    # A shared verse alone does not establish a relationship. Require the local words for
    # the specific relation and both names, in the same unambiguous German phrase.
    allrefs = {x["id"]: set(x["sourceRefs"]) for x in people}
    index = {x["id"]: x for x in people}
    names = {}
    for x in people:
        choices = {x["name"], *x["aliases"]}
        if x.get("unnamed"):
            choices = set()
        clean = [re.escape(n) for n in choices if len(n) >= 2 and len(n.split()) <= 2]
        names[x["id"]] = (
            "(?:" + "|".join(sorted(clean, key=len, reverse=True)) + ")"
            if clean
            else ""
        )
    for x in people:
        for rel in x["relations"]:
            if rel.get("ref") or rel.get("uncertain"):
                continue
            target = index[rel["target"]]
            src, other = names[x["id"]], names[target["id"]]
            if not src or not other:
                continue
            if rel["kind"] in ("kind", "vater", "mutter"):
                parent, child = (src, other) if rel["kind"] == "kind" else (other, src)
                patterns = [
                    parent + r"\b(?: aber)? zeugte " + child + r"\b",
                    child
                    + r"\b,? (?:dem |der |den |des |ein |die )?(?:Sohn|Tochter) (?:des |der )?"
                    + parent
                    + r"(?:['’]?s)?\b",
                ]
            elif rel["kind"] == "geschwister":
                patterns = [
                    src
                    + r"\b,? (?:der |die |dem |den )?(?:Bruder|Schwester) (?:des |der )?"
                    + other
                    + r"(?:['’]?s)?\b"
                ]
            elif rel["kind"] == "partner":
                patterns = [
                    src
                    + r"\b,? (?:das |die |der |des )?(?:Weib|Mann|Frau) (?:des |der )?"
                    + other
                    + r"(?:['’]?s)?\b"
                ]
            else:
                continue
            shared = allrefs[x["id"]] & allrefs[target["id"]]
            if not shared:
                continue
            pattern = re.compile(r"\b(?:" + "|".join(patterns) + ")", re.I)
            for raw in sorted(shared, key=lambda s: ref_order(split_app_key(s))):
                ref = appref(split_app_key(raw))
                if not ref:
                    continue
                b, c, v = ref
                if pattern.search(LUTHER[b][c - 1][v - 1]):
                    rel["ref"] = printref(ref)
                    break


def split_app_key(raw):
    book, c, v = raw.split(".")
    return book, int(c), int(v)


def contextualize_relations(items):
    index = {x["id"].removeprefix("tipnr-"): x for x in items}

    def edge(a, b):
        return next(
            (r for r in index[a]["relations"] if r["target"] == "tipnr-" + b), None
        )

    def pair(a, b, r, ak=None, bk=None, uncertain=False, note=None):
        for left, right, kind in [(a, b, ak), (b, a, bk)]:
            rel = edge(left, right)
            if not rel:
                if not kind:
                    continue
                rel = {"kind": kind, "target": "tipnr-" + right}
                index[left]["relations"].append(rel)
            if r:
                rel["ref"] = r
            if uncertain:
                rel["uncertain"] = True
            if note:
                rel["note"] = note

    pair("H5281", "H7327", "Rut 1,22", "schwiegertochter", "schwiegermutter")
    pair("H5281", "H6204", "Rut 1,4–8", "schwiegertochter", "schwiegermutter")
    pair("H7327", "H4248", "Rut 4,10")
    pair("H7327", "H1162G", "Rut 4,13")
    pair("H7327", "H5744G", "Rut 4,13–17")
    pair("H1162G", "H5744G", "Rut 4,13–17")
    for child in ["H4248", "H3630"]:
        pair("H5281", child, "Rut 1,2")
        pair("H0458", child, "Rut 1,2")
    pair("H5281", "H0458", "Rut 1,2–3")
    for child in ["H4872", "H0175", "H4813G"]:
        for parent in ["H6019G", "H3115"]:
            pair(parent, child, "4. Mose 26,59")
    pair("H6547O", "H4872", "2. Mose 2,10", "adoptivsohn", "adoptivmutter")
    pair("G2424G", "G3137G", "Matthäus 1,18–25")
    pair("G2501G", "G3137G", "Matthäus 1,24")
    pair(
        "G3137G",
        "G2242G",
        None,
        uncertain=True,
        note="Lukas 3,23 nennt Josef und Eli. Dass Eli Marias Vater sei, ist eine genealogische Deutung.",
    )
    for brother in ["G2385I", "G2500G", "G4613H", "G2455I"]:
        pair(
            "G2424G",
            brother,
            "Matthäus 13,55",
            note="Die Stelle nennt die Brüder Jesu. Die nähere Verwandtschaft wird unterschiedlich ausgelegt.",
        )
        for parent in ["G2501G", "G3137G"]:
            pair(
                parent,
                brother,
                None,
                uncertain=True,
                note="Genealogische Rekonstruktion aus der Nennung der Brüder Jesu; die nähere Verwandtschaft ist traditionsabhängig.",
            )
    pair(
        "G3137L",
        "G0921G",
        None,
        uncertain=True,
        note="Kolosser 4,10 nennt eine Verwandtschaft zwischen Markus und Barnabas. Die Verbindung zu Maria ist rekonstruiert.",
    )
    pair("G3137L", "G3138", "Apostelgeschichte 12,12")
    pair("G4074G", "G0406", "Matthäus 4,18")
    pair("G4074G", "G4074I", "Matthäus 8,14", "schwiegermutter", "schwiegersohn")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--tipnr", type=Path, default=Path(gettempdir()) / "bibel-tipnr-quelle.txt"
    )
    parser.add_argument(
        "--strongs", type=Path, default=Path(gettempdir()) / "bibel-deutsch-strongs.zip"
    )
    parser.add_argument(
        "--exclusions", type=Path, default=HERE / "Abgrenzung-TIPNR.json"
    )
    parser.add_argument("--output", type=Path, default=HERE / "Personenregister.json")
    args = parser.parse_args()
    tip = load_source(args.tipnr, TIPNR, HASHES[0])
    con = load_source(args.strongs, STRONGS, HASHES[1])
    exclusions = []
    records = list(step_records(tip, exclusions))
    lookup = {k: "tipnr-" + uid for k, uid, _, _ in records}
    if len(set(lookup.values())) != len(lookup):
        raise ValueError("Nicht eindeutige Individual-IDs.")
    at, aggregate = concordance(con)
    out = []
    corrections = CORRECTIONS
    for key, uid, row, forms in records:
        source = key.split("@")[0]
        variants = defaultdict(lambda: [set(), set()])
        regular = set()
        alt = set()
        mentioned = set()
        for label, word, tag, refs in forms:
            if label == "– Group" and source in ("Appaim", "Shulammites"):
                regular.update(refs)
                continue
            if label == "– Group" and source in ("Aramitess", "Canaanite_woman"):
                mentioned.update(refs)
                continue
            if label in SKIP:
                continue
            if label in NORMAL:
                variants[word][0].add(tag)
                variants[word][1].update(refs)
                regular.update(refs)
            elif label == "– Mentioned":
                mentioned.update(refs)
            else:
                alt.update(refs)
        allrefs = regular | alt | mentioned
        variants.setdefault(source, [set(), set()])
        names = {
            w: best_name(w, tags, rr, at, aggregate)
            for w, (tags, rr) in variants.items()
        }
        candidate, method = names[source]
        # Genitives dominate some one-line lists (e.g. „Sohn Abdeels“).
        # Only selected original name endings allow this reduction; preserve Greek name endings.
        if (
            candidate.endswith("s")
            and not source.lower().endswith(("s", "sh", "z", "x", "ch", "as"))
            and not candidate.lower().endswith(("us", "esus", "äus", "ias", "odes"))
            and method != "STEP-Namensform"
        ):
            candidate = candidate[:-1]
            method = "Luther 1912 · Nominativ"
        if candidate in ("Jesu", "Christi") and source == "Jesus":
            candidate = "Jesus"
        overrides = corrections.get(key, corrections.get(source, {}))
        name = overrides.get("name", PREFERRED.get(source, candidate))
        if overrides or source in PREFERRED:
            method = "Redaktionelle deutsche Namensform"
        aliases = {v[0] for v in names.values() if v[1] != "STEP-Namensform"}
        if overrides.get("discardCandidate"):
            aliases.discard(candidate)
        aliases.update(overrides.get("aliases", []))
        aliases.discard(name)
        aliases.discard(name + "s")
        if overrides.get("unnamed") or source in PROTECTED:
            aliases = set(overrides.get("aliases", []))
        aliases -= {
            "Rat",
            "Freundlichkeit",
            "Gott",
            "Rehe",
            "Juden",
            "Getümmels",
            "Erzschenke",
            "Weisen",
            "Bnehargem",
        }
        if source == "Jesus":
            aliases = {"Jesus Christus", "Christus", "Immanuel"}
        if "onlyAliases" in overrides:
            aliases = set(overrides["onlyAliases"])
        if source in ("Ben-abinadab", "Ben-Geber", "Ben-deker", "Ben-hesed", "Ben-hur"):
            aliases = set()
        aliases = {s for s in aliases if s not in ("Christi", "Jesu") and s != "Sohn"}
        localized = sorted(
            {local for r in allrefs if (local := appref(r))}, key=ref_order
        )
        localized, selected = select_personal_refs(uid, localized)
        actual = {r for r in allrefs if r[2] > 0 and not appref(r)}
        canonical = [f"{b}.{c}.{v}" for b, c, v in sorted(allrefs, key=ref_order)]
        item = {
            "id": lookup[key],
            "name": name,
            "aliases": sorted(aliases),
            "refs": [printref(r) for r in localized],
            "sourceKey": key,
            "sourceName": source.replace("_", " "),
            "nameSource": method,
            "sex": "weiblich" if row[8] == "Female" else "männlich",
            "relations": relations(row, lookup),
            "sourceRefs": canonical,
        }
        if uid == "G2424G":
            primary = [r for r in localized if ORDER[r[0]] >= 39]
            item["receptionRefs"] = [printref(r) for r in localized if ORDER[r[0]] < 39]
            item["refs"] = [printref(r) for r in primary]
            item["referenceSelectionNote"] = (
                "Neutestamentliche Belegstellen. Jesaja wird über die neutestamentliche Deutung des Immanuelnamens zugeordnet."
            )
        if selected:
            item["referenceSelectionNote"] = (
                "Auswahl von persönlichen Belegstellen. Die vollständige Quellenkonkordanz umfasst auch Volk, Stamm oder Gebiet gleichen Namens."
            )
        role = next(
            (v for k, v in ROLES.items() if re.match(re.escape(k) + r"\b", row[1])),
            None,
        )
        if key in TEXT_ROLES:
            role, item["roleRef"] = TEXT_ROLES[key]
        if role:
            item["role"] = role
            item["roleSource"] = (
                "Bibelstelle" if key in TEXT_ROLES else "Einordnung in TIPNR"
            )
        era = next((v for k, v in ERA.items() if k in row[1]), None)
        if era:
            item["era"] = era
        if overrides.get("unnamed"):
            item["unnamed"] = True
            item["designation"] = "Rollen- oder Verwandtschaftsbezeichnung"
        if overrides.get("basisEdition"):
            item["basisEdition"] = overrides["basisEdition"]
        if overrides.get("description"):
            item["description"] = overrides["description"]
        if overrides.get("note"):
            item["identityNote"] = overrides["note"]
        if key.startswith("Jesus@"):
            for r in item["relations"]:
                if r["target"] == "tipnr-G2501G":
                    r.update(
                        {"note": "Sozialer Vater nach Lukas 3,23.", "ref": "Lukas 3,23"}
                    )
        if key.startswith("Joseph@Mat.1.16-"):
            for r in item["relations"]:
                if r["target"] == "tipnr-G2424G":
                    r.update(
                        {
                            "note": "Soziale Vaterschaft nach Lukas 3,23.",
                            "ref": "Lukas 3,23",
                        }
                    )
        if key.startswith("Queen_of_Sheba@"):
            item["designation"] = "Rollenname"
        if actual:
            item["refsOutsideApp"] = [
                f"{b}.{c}.{v}" for b, c, v in sorted(actual, key=ref_order)
            ]
        secondary = sorted(
            {r for ref in (alt | mentioned) - regular if (r := appref(ref))},
            key=ref_order,
        )
        if secondary:
            item["variantOrIndirectRefs"] = [printref(r) for r in secondary]
        if "(?)" in key or " or town " in row[1] or "Word sometimes" in row[1]:
            item["identityNote"] = "Identität oder Lesart in der Quelle unsicher."
        out.append(item)
    contextualize_relations(out)
    attach_family_citations(out)
    args.exclusions.write_text(
        json.dumps(exclusions, ensure_ascii=False, indent=2) + "\n"
    )
    args.output.write_text(
        json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n"
    )
    print(
        len(out),
        "Datensätze;",
        Counter(x["nameSource"] for x in out),
        ";",
        sum(len(x["refs"]) for x in out),
        "Stellen; ",
        sum(len(x["relations"]) for x in out),
        "Beziehungen.",
    )


if __name__ == "__main__":
    main()
