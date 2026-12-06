"""Generate offline UTF-16 dossier links into the three unaltered historical editions.

The named-person concordance is indexed in the Luther app's (English-parallel)
numbering. Compare it to the actual numbered verse through SIL's Paratext
versification tables. A name and a personal reference must agree. Independent
text-specific overrides handle namesakes and readings that diverge by edition.
"""

import argparse
from collections import defaultdict
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import re
import unicodedata
import urllib.request
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / "Sources/Charakterbibliothek"
DATA = ROOT / "src/data"
SIL_REV = "52360e007d7b92b613189bf7ea0e3cba161467e5"
SIL_HASH = {
    "eng": "003981c7f43c69b73b60d40a3f35f72e7ee017a686a6fb206f19a1b721157541",
    "vul": "f3312f4f0ffcbf48a43a20f88212a64b070b100b2764d912481c5e481a015c51",
    "lxx": "f7c7bd6e0e5a536b6ec924bfb5f19596bc21af5bee268f97dd51d0845328cc1f",
}
USFM = dict(
    sng="sol",
    ezk="eze",
    jol="joe",
    nam="nah",
    mrk="mar",
    jhn="joh",
    php="phi",
    jas="jam",
    **{"1jn": "1jo", "2jn": "2jo", "3jn": "3jo"},
)
WORD = re.compile(r"[^\W\d_]+(?:[\u0300-\u036f]+[^\W\d_]*)*(?:[-’'][^\W\d_]+)*")
VERSE = re.compile(r"^(\d+[a-z]?)(?:[-–](\d+[a-z]?))?[ \t]+")
REF = re.compile(r"(.+) (\d+),(\d+[a-z]?)(?:[–-](\d+[a-z]?))?$")
RANGE = re.compile(r"([A-Z\d]{3}) (\d+):(\d+[a-z]?)(?:-(\d+))?")
GREEK = dict(
    zip(
        "αβγδεζηθικλμνξοπρστυφχψω",
        (
            "a",
            "b",
            "g",
            "d",
            "e",
            "z",
            "e",
            "th",
            "i",
            "k",
            "l",
            "m",
            "n",
            "x",
            "o",
            "p",
            "r",
            "s",
            "t",
            "y",
            "ph",
            "ch",
            "ps",
            "o",
        ),
    )
)

# Confirmed equivalents; grammatical variants are matched only against a person
# attested at the passage. The same paradigm may therefore serve several homonyms.
EQUIVALENTS = """
Adam Adamus Αδαμ
Eva Heva Eva Hevam Εύα Ευαν
Abel Αβελ
Kain Cain Καιν
Abraham Abram Αβρααμ Αβραμ
Isaak Isaac Isaacum Ισαακ
Jakob Jacob Ιακωβ
Israel Israël Ισραηλ
Esau Esav Ησαυ
Sara Sarra Σαρρα Σαρα Σαρραν Σαραν
Hagar Agar Αγαρ
Rahel Rachel Ραχηλ
Rebekka Rebecca Rebekka Ρεβεκκα Ρεβεκκαν
Lea Lia Λεια Λειαν
Josef Joseph Ιωσηφ
Juda Judas Ιουδα Ιουδας
Simeon Symeon Συμεων
Levi Lewi Λευι Λευις
Josua Josue Iosue Ἰησοῦς Ιησουν Ιησου
Mose Moses Moyses Moysi Moysen Μωυσῆς Μωσῆς Μωυσῆ Μωυσῆν Μωϋσῇ Μωυσέως Μωσῆν
Aaron Aharon Ααρων
Mirjam Mariam Μαριαμ
Noah Noe Νωε
Henoch Enoch Ενωχ
Enos Enosh Ενως
Set Seth Σηθ
Sem Σημ
Ham Cham Χαμ
Japhet Jafet Japheth Ιαφεθ
Methusalah Mathusala Μαθουσαλα
Lamech Lemech Λαμεχ
Hesron Esrom Εσρωμ
Boas Boaz Booz Βοος
Rut Ruth Ρουθ
Noomi Noemi Νωεμιν Νωεμι
Obed Obed Ωβηδ
Isai Jesse Ιεσσαι
David Δαυιδ
Saul Σαουλ
Samuel Σαμουηλ
Salomo Salomon Salomone Salomoni Salomonem Salomonis Σαλωμων Σαλωμωντος Σολομων
Absalom Abessalom Αβεσσαλωμ
Elia Elias Eliam Eliæ Ηλιας Ηλιου Ηλια Ηλιαν
Elisa Eliseus Elisée Elisæus Elisæi Elisæum Elisæo Ελισαιε Ελισαιος
Ester Esther Εσθηρ
Daniel Δανιηλ
Hesekiel Ezechiel Ιεζεκιηλ
Jesaja Isaias Isaiam Isaiæ Ησαιας Ησαιου Ησαιαν
Jeremia Jeremias Jeremiam Jeremiæ Ιερεμιας Ιερεμιου Ιερεμια Ιερεμιαν
Hiskia Ezechias Εζεκιας Εζεκιου
Nebukadnezar Nabuchodonosor Ναβουχοδονοσορ
Esra Esdras Εσδρας Εσδρα
Nehemia Nehemias Νεεμιας Νεεμιου
Mardochai Mordechai Mardochæus Mardocheus Μαρδοχαιος Μαρδοχαιου Μαρδοχαιον
Baruch Βαρουχ
Jona Jonas Jonam Ιωνας Ιωνᾷ
Hiob Job Ιωβ
Tobit Tobith Τωβιτ Τωβειθ Τωβιθ
Tobias Tobiam Tobiæ Τωβιας Τωβιαν Τωβιου
Raphael Rafael Ραφαηλ
Asmodäus Asmodæus Ασμοδαιος
Judit Judith Ιουδιθ
Holofernes Holofernis Holofernem Holoferne Holoferni Ολοφερνης Ολοφερνου Ολοφερνη Ολοφερνην
Susanna Σουσαννα Σουσανναν Σουσαννης Σωσαννα Σωσανναν Σωσαννης
Jesus Jesu Jesum
Christus Christi Christo Christum Christe
Maria Mariam Mariæ
Magdalena Magdalene Magdalenen
Jakobus Jacobus Jacobi Jacobum Jacobo
Johannes Joannes Joannis Joannem Joanni Johanni
Joseph Josephum Josepho
Simon Simonem Simonis Simoni
Petrus Petrum Petri Petro
Paulus Paul Paulus Paulum Pauli Paulo Saule Saulum Saulus
Matthäus Matthæus Matthæum Matthæi Matthæo
Matthias Matthiam Matthiæ
Thomas Thomam Thomæ
Philippus Philippum Philippo Philippi
Bartholomäus Bartholomæus Bartholomæum
Andreas Andream Andreæ
Judas Judam Judæ
Iscariot Iskariot Iskarioth Iscariotes Iscariotæ Iscariotem
Zebedäus Zebedæus Zebedæi Zebedæo
Alphäus Alphæus Alphæi
Kleopas Cleophas Cleopæ
Klopas Cleophæ
Herodes Herodis Herodi Herodem
Herodias Herodiadis Herodiade
Pilatus Pilatum Pilato Pilati
Martha Martham Marthæ
Lazarus Lazarum Lazaro Lazari Lazare
Stephanus Stephanum Stephano Stephani
Barnabas Barnabam Barnabæ
Silas Silam Silæ
Timotheus Timotheum Timotheo Timothei
Titus Titum Tito Titi
Apollos Apollo Apollinem Apollinis
Ahab Achab Αχααβ
Rehabeam Roboam Ροβοαμ
Sadok Zadok Sadoc Σαδωκ
Jojada Joiada Ιωδαε
Abner Abennēr Αβεννηρ
Jehu Ιου
Gideon Gedeon Γεδεων
Samson Simson Σαμψων
Sihon Seon Σηων
Kehath Kehat Caath Κααθ
Kaleb Chaleb Χαλεβ
Jephta Jiftach Jephte Ιεφθαε
Hiram Chiram Χιραμ
Korah Coré Κορε
Simon Σιμων Σιμωνα Σιμωνος Σιμωνι
Sichem Συχεμ
Manasse Manasses Manassen Μανασση Μανασσης
Ahas Achaz Αχαζ
Jonatan Jonathan Jonathas Jonathæ Jonatham Ιωναθαν
Judas Ιουδας Ιουδαν Ιουδα
Eleasar Eleazar Ελεαζαρ Ελεαζαρος Ελεαζαρου
Bileam Balaam Βαλααμ
Josaphat Joschafat Ιωσαφατ
Jerobeam Jeroboam Ιεροβοαμ
Obadja Abdias Abdiæ Οβδιου
Nahum Ναουμ
Habakuk Habacuc Αμβακουμ
Gajus Gaius Gajo Gajum Gaji
Antiochus Antiochos Antiochi Antiocho Antiochum Αντιοχος Αντιοχου Αντιοχω Αντιοχον
Demetrius Demetrios Δημητριος Δημητριου Δημητριον
Raguel Ραγουηλ
Sara Σαρρᾳ
Ptolemäus Ptolemæus Ptolemaios Πτολεμαιος Πτολεμαιου Πτολεμαιον
Nikanor Nicanor Nicanorem Nicanoris Nicanori Νικανωρ Νικανορα Νικανορι Νικανορος
Nerija Nerias Neriæ Νηριου
Maaseja Maasias Maasiæ Μαασαιου
Hilkia Helcias Helciæ Χελκιου
Zedekia Sedecias Sedeciæ Σεδεκιου
Asadja Sedei Ασαδιου
Josef Ιωσηφ

Pharao Pharaos Pharao Pharaonem Pharaonis Pharaoni Pharaone Φαραω
Eli Heli Ηλι
Jephthah Jiftach Jephte Ιεφθαε
Elisa Ελισαιε Ἑλισαιὲ
Menelaus Menelaum Menelai Menelao Μενέλαος Μενέλαον Μενελάου Μενελάῳ
Heliodorus Heliodorum Heliodori Heliodoro Ἡλιόδωρος Ἡλιόδωρον Ἡλιοδώρου

"""
# These distinctive names refer to the same person even in an unnumbered
# narrative continuation. Book-scoped exceptions concern individual story texts.
# Ordinary homonyms, eponyms and names of whole peoples require verse evidence.
CONTINUOUS = {
    "tipnr-H4872": "Mose Moses Moyses Moysi Moysen Μωυσῆς Μωσῆς Μωυσῆ Μωυσῆν Μωϋσῇ Μωυσέως",
    "tipnr-H0085": "Abraham Abram Αβρααμ Αβραμ",
    "tipnr-H3327": "Isaak Isaac Ισαακ",
    "tipnr-H1732": "David Δαυιδ",
}
BOOK_NAMES = {
    "jdt": {
        "zus-judit": "Judit Judith Ιουδιθ",
        "zus-holofernes": "Holofernes",
        "zus-achior": "Achior Achjor Αχιωρ",
        "zus-bagoas": "Bagoas Vagao Βαγωας Βαγωαν",
        "zus-nabuchodonosor-im-juditbuch": "Nabuchodonosor Nebukadnezar Nebukadnezzar Ναβουχοδονοσορ",
        "zus-arphaxad-von-ekbatana": "Arphaxad Αρφαξαδ",
        "zus-ozias-von-betylua": "Ozias Oziam Oziæ Οζιας Οζιαν Οζιου",
    },
    "esg": {
        "tipnr-H0325": "Αρταξέρξης Αρταξέρξου Αρταξέρξην",
        "tipnr-H4782H": "Μαρδοχαῖος Μαρδοχαίου Μαρδοχαίῳ Μαρδοχαῖον",
        "tipnr-H0635": "Εσθηρ",
        "tipnr-H2001": "Αμαν",
        "tipnr-H0904": "Γαβαθα",
        "tipnr-H8657": "Θαρρα",
    },
    "sus": {
        "zus-susanna": "Susanna",
        "tipnr-H1840G": "Daniel",
        "zus-hilkia-susannas-vater": "Χελκείου",
        "zus-joakim-susannas-mann": "Ἰωακείμ",
    },
    "adddan": {"zus-susanna": "Susanna", "tipnr-H1840G": "Daniel"},
    "bel": {"tipnr-H1840G": "Daniel", "tipnr-H2265": "Αμβακουμ"},
    "tob": {
        "zus-tobit": "Tobit Tobith",
        "zus-edna": "Edna Εδνα Εδναν",
        "zus-asmodaus": "Asmodäus",
        "zus-sara-tochter-raguels": "Sara",
        "zus-achikar": "Achikar Achjachar Ἀχιάχαρος",
        "zus-tobiel": "Tobiel Τωβιὴλ",
        "zus-ananiel": "Ananiel Ανανιὴλ",
        "zus-aduel": "Aduel Αδουὴλ",
        "zus-asiel-aus-tobits-geschlecht": "Asiel Ασιήλ",
    },
}
BOOK_NAMES["3ma"] = {
    "zus-ptolemaus-iv-philopator": "Φιλοπάτωρ Φιλοπάτορος Πτολεμαιος Πτολεμαιου",
    "zus-arsinoe-iii": "Αρσινόην Αρσινόη",
    "zus-dositheos-sohn-des-drimylos": "Δοσίθεος Δοσιθεος",
    "zus-drimylos": "Δριμύλου",
    "zus-antiochus-iii": "Αντιοχος",
}
for book in ("1ma", "2ma"):
    BOOK_NAMES[book] = {
        "zus-lysias": "Lysias Lysiam Lysiæ Λυσίας Λυσίαν Λυσίου",
        "zus-gorgias": "Gorgias Gorgiam Gorgiæ Γοργίας Γοργίαν Γοργίου",
        "zus-alkimus": "Alkimus Alcimus Alcimum Alcimi Alcimo Αλκιμος Αλκιμον Αλκιμου",
        "zus-bakchides": "Bakchides Bacchides Bacchidem Βακχίδης Βακχίδην Βακχίδου",
        "zus-tryphon": "Tryphon Tryphonem Tryphonis Τρύφων Τρύφωνα Τρύφωνος",
    }
BOOK_NAMES.update(
    {
        "1sa": {"tipnr-H5941": "Eli Heli Ηλι"},
        "jdg": {"tipnr-H3316H": "Jephthah"},
        "1ki": {"tipnr-H8010": "Salomo"},
        "2ki": {"tipnr-H0477": "Elisa"},
    }
)
BOOK_NAMES["2ma"].update(
    {
        "zus-menelaus-hohepriester": "Menelaus",
        "zus-heliodorus": "Heliodorus",
    }
)
# The Clementina calls both father and son Tobias. These decisions refer to
# the *actual* named words, in their printed order within each Latin verse.
LATIN_TOBIAS = {
    # All other named occurrences in chapters 1–3 are the father; in 6 and 8 the son.
    "4.1": "fs",
    "5.1": "s",
    "5.5": "s",
    "5.7": "s",
    "5.9": "s",
    "5.10": "s",
    "5.12": "f",
    "5.14": "f",
    "5.16": "f",
    "5.19": "f",
    "5.21": "f",
    "5.22": "s",
    "5.26": "f",
    "7.2": "s",
    "7.4": "f",
    "7.5": "f",
    "7.10": "s",
    "7.15": "s",
    "9.1": "s",
    "9.7": "sf",
    "9.8": "s",
    "10.1": "sf",
    "10.6": "f",
    "10.8": "f",
    "10.9": "s",
    "10.10": "s",
    "11.2": "s",
    "11.4": "ss",
    "11.7": "s",
    "11.13": "s",
    "11.15": "s",
    "11.17": "fs",
    "11.20": "ff",
    "12.1": "f",
    "12.2": "s",
    "13.1": "f",
    "14.1": "ff",
    "14.5": "s",
    "14.14": "s",
}
MAGDALENE = "tipnr-G3137I"
MARY_OF_JAMES = "tipnr-G3137K"
MARY_PAIRS = {
    ("mat", 27, "56"),
    ("mat", 27, "61"),
    ("mat", 28, "1"),
    ("mar", 15, "40"),
    ("mar", 15, "47"),
    ("mar", 16, "1"),
    ("luk", 24, "10"),
}


# Exact readings in this edition containing two homonymous figures, editorial
# additions, or a name absent in the concordance's parallel text.
def special_reading(edition, b, c, v, word, line, index):
    k = key(word)
    ref = (b, c, v)
    after = line[index + len(word) :]
    before = line[:index]
    if b == "tob":
        if edition == "vulgata" and k in {"tobias", "tobiam", "tobiae", "tobia"}:
            n = len(re.findall(r"\bTobi(?:as|am|æ|a)\b", before))
            if c in {1, 2, 3, 6, 8}:
                return "zus-tobit" if c <= 3 else "zus-tobias"
            decisions = LATIN_TOBIAS.get(f"{c}.{v}", "")
            if n < len(decisions):
                return "zus-tobit" if decisions[n] == "f" else "zus-tobias"
            raise ValueError(f"Tobias without a text-specific decision: {ref}")
        if edition != "vulgata" and k in {
            "tobias",
            "tobian",
            "tobia",
            "tobiai",
            "tobioy",
            "tobi",
        }:
            if c == 1 and v == "1" and edition == "menge":
                return "zus-tobit"  # Menge's gloss to the father's name.
            return "zus-tobias"
        if k in {
            "gabael",
            "gabaels",
            "gabelum",
            "gabelus",
            "gabelo",
            "raguel",
            "raguels",
            "raguelis",
            "raguelem",
            "ragoyel",
            "rafael",
            "rafaels",
        }:
            stem = (
                "gabael"
                if k.startswith("gab")
                else "raguel"
                if k.startswith("rag")
                else "raphael"
            )
            if c == 1 and v == "1":
                return f"zus-{stem}-aus-tobits-ahnenreihe"
            return {
                "raguel": "zus-raguel-saras-vater",
                "gabael": "zus-gabael-aus-rages",
                "raphael": "zus-raphael",
            }[stem]
        if k in {"anna", "annas", "annan", "annam", "annae"}:
            # Clementina calls Raguel's wife Anna as well (Gk/German Edna).
            return (
                "zus-edna"
                if edition == "vulgata" and c in {7, 8}
                else "zus-anna-frau-tobits"
            )
    if b == "dan" and c in {13, 14} and edition == "vulgata":
        if k.startswith("susann"):
            return "zus-susanna"
        if k in {"helciae", "helcia", "helcias"}:
            return "zus-hilkia-susannas-vater"
        if k == "ioacim":
            return "zus-joakim-susannas-mann"
        if k == "daniel":
            return "tipnr-H1840G"
    if b in {"sus", "adddan"} and k in {"chelceioy", "hilcias", "helcias"}:
        return "zus-hilkia-susannas-vater"
    if b == "gen":
        if (c, v) == (49, "7") and k in {"iacob", "israel", "iacobs"}:
            return False
        if (c, v) in {
            (34, "7"),
            (48, "20"),
            (49, "16"),
            (49, "24"),
            (49, "28"),
        } and k in {"israel", "israels"}:
            return False
        if (c, v) == (49, "28") and edition == "septuaginta" and k == "iacob":
            return "tipnr-H3478"  # This edition explicitly calls them Jacob's sons.
    if b == "1es" and c == 5 and v == "5" and k == "ioyda":
        return False  # ἐκ φυλῆς Ἰούδα refers to the tribe.
    if b == "lam" and c == 1 and v == "1" and edition == "vulgata" and k == "ieremias":
        return "tipnr-H3414L"  # Named in the Clementina prologue.
    if (
        b == "1ma"
        and (
            c == 2
            and v == "4"
            or 3 <= c <= 8
            or c == 9
            and v.isdigit()
            and int(v) <= 22
        )
        or b == "2ma"
        and c >= 5
    ):
        if k in {"iudas", "ioydas", "ioydan"}:
            # German "Judas" can also be the genitive of the land Judah.
            if not re.search(
                r"(?:[Ll]and(?:es?|e)?|[Kk]önig(?:s|e)?|St[äa]mme?|Städte|Hause?|Männer|Einwohner)\s+$",
                before,
            ):
                return "zus-judas-makkabaus"
    if b == "1ma" and k in {
        "ionathan",
        "ionathas",
        "ionathae",
        "ionatan",
        "ionatham",
        "ionathans",
    }:
        if (c, v) == (4, "30"):
            return "tipnr-H3083H"
        if (c, v) == (13, "11"):
            return "zus-jonathan-sohn-absaloms"
        if c >= 2:
            return "zus-jonathan-apphus"
    if b in {"1ma", "2ma"} and k in {
        key(w)
        for w in "Nikanor Nikanors Nicanor Nicanorem Nicanoris Nicanori Nicanore Νικανωρ Νικανορα Νικανορι Νικανορος".split()
    }:
        return (
            "zus-nikanor-statthalter-von-zypern"
            if b == "2ma" and (c, v) == (12, "2")
            else "zus-nikanor-sohn-des-patroklus"
        )
    if (
        b == "act"
        and k in {"paulus", "paulum", "pauli", "paulo"}
        and ref not in {("act", 13, "7"), ("act", 13, "9")}
    ):
        return "tipnr-G3972G"
    if b == "eze" and c in {38, 39} and k in {"gog", "gogs"}:
        # Distinguish the envisioned leader from the Reubenite in Chronicles.
        # Where the name is part of the coined valley name, it is geographical.
        if before.rstrip().endswith(("Multitudinis", "multitudinis")) and c == 39:
            return False
        return "red-gog-der-weissagung"
    if b == "sol" and c == 1 and k.startswith("farao"):
        return False
    if b == "gen" and k in {"haran", "charran"}:
        if re.search(r"(?:\b(?:in|nach|bis|usque|εἰς|ἕως))\s+$", before):
            return False
    if ref == ("gen", 11, "31"):
        if k in {"haran", "harans", "aran", "arran", "charran"}:
            return "tipnr-H2039G" if k in {"harans", "aran", "arran"} else False
        if k in {"thare", "tharra"}:
            return "tipnr-H8646G"
    if ref == ("jos", 17, "1"):
        if k in {"gilead", "gileads", "galaad"}:
            return (
                "tipnr-H1568H"
                if re.search(r"(?:Vater|patri|πατρὶ)\s+$", before)
                else False
            )
        if k in {"ioseph", "iosephs", "iosef", "iosefs"}:
            return "tipnr-H3130G"
        if k in {"manasse", "manasses"}:
            return (
                "tipnr-H4519G"
                if re.search(r"(?:Sohne|primogenito|πρωτοτόκῳ)\s+$", before)
                else False
            )
    if ref == ("luk", 3, "29") and k in {"iesu", "iosua"}:
        return "tipnr-G2424K"
    if b in {"mat", "mar", "luk", "joh"} and k in {"iesus", "iesu", "iesum"}:
        # In these two texts Barabbas is always called Barabbas. The named
        # ancestor of Lk 3:29 is explicitly handled above. A book citation in
        # a Menge annotation does not name Jesus of Nazareth.
        if (
            after.lstrip().startswith("Sirach")
            or k == "iesus"
            and after.lstrip().startswith("Barabbas")
        ):
            return False
        return "tipnr-G2424G"
    if ref == ("act", 13, "7"):
        if k in {"sergius", "sergio", "paulus", "paulo"}:
            return "tipnr-G4588"
        if k in {"saulus", "saulo"}:
            return "tipnr-G3972G"
        if k in {"barnabas", "barnaba"}:
            return "tipnr-G0921G"
    if ref == ("act", 10, "32") and k in {"simon", "simonem", "simonis"}:
        return (
            "tipnr-G4613N"
            if "Gerber" in before or after.startswith(" coriarii")
            else "tipnr-G4074G"
        )
    if ref == ("gen", 12, "5") and k in {"haran", "charran"}:
        return (
            "tipnr-H2039G"
            if edition == "menge" and before.endswith("Bruders (")
            else False
        )
    if b in {"1ma", "2ma"} and k in {
        "maccabaus",
        "machabaeus",
        "machabaeo",
        "machabaei",
        "maccabaeos",
        "maccabaios",
        "maccabaiou",
        "maccabaion",
    }:
        return "zus-judas-makkabaus"
    if ref == ("1ma", 3, "1") and k in {"iudas", "ioydas"}:
        return "zus-judas-makkabaus"
    if ref == ("bar", 1, "1"):
        for pid, forms in {
            "tipnr-H1263J": "Baruch Βαρουχ",
            "tipnr-H5374": "Nerijas Neriæ Νηρίου",
            "tipnr-H4271": "Maasejas Maasiæ Μαασαίου",
            "zus-zedekia-aus-baruchs-ahnenreihe": "Zedekias Sedeciæ Σεδεκίου",
            "zus-asadja-aus-baruchs-ahnenreihe": "Asadjas Sedei Ἀσαδίου",
            "zus-hilkia-aus-baruchs-ahnenreihe": "Hilkias Helciæ Χελκίου",
        }.items():
            if k in {key(form) for form in forms.split()}:
                return pid
    if ref == ("joh", 19, "25") and k == "maria":
        return (
            MAGDALENE
            if after.lstrip().startswith(("von Magdala", "Magdalene"))
            else "red-maria-des-klopas"
        )
    if ref in MARY_PAIRS and k == "maria":
        return (
            MAGDALENE
            if re.search(r"^.{0,8}(?:von Magdala|Magdalene)", after)
            else MARY_OF_JAMES
        )
    if ref == ("mat", 10, "3") and edition == "vulgata":
        return {
            "iacobus": "tipnr-G2385G"
            if after.startswith(" Zebedæi")
            else "tipnr-G2385H",
            "zebedaei": "tipnr-G2199G",
            "ioannes": "tipnr-G2491H",
            "thaddaeus": "tipnr-G2455G",
        }.get(k)
    return None


# Historical name forms that are also common non-name words (Nun, er, …), and
# appellatives at the beginning of editorial dossier labels, are not lexical IDs.
SKIP = set(
    """
    der die das den dem des ein eine eines einen einem einer sein seine meine ihrem ihr ich wir sie du er ihn nun
    und mit von zum zur in im am an bei auf aus als vor nach hoch oben alle herr frau mann tochter sohn bruder
    schwester mutter vater kind kinder enkel ahn enkelin sohne söhne sorge himmel meer haupt krieg erster zweiter
    dritter alter junger erste zweite dritte vierte fünfte sechste siebte könig königin prophet prophetin priester
    levit leviten bote diener dienerin knecht magd männer herrscher beamter zeuge richter ältester älteste arzt
    anwalt gegner bauer fischer wächter soldat schwiegermutter mitarbeiter helfer gott name rat ja da ur on no lo so
    named ami mir euch freund junge grosser toter zwei drei sieben andere anonym schreiber vogt blinder besucher
    pharao herrn juden syrer königliche gelähmter grosse sämann alias namentlich unbekannt ganzer manna rama dodo stadt
    könige athlet lehrer leser dichter autor hauptmann uns es hat noch hen auf zur tempeldienerfamilie familie
    tempeldienergruppe levitengruppe gruppenoberhaupt familienoberhaupt gruppe tempeldiener söhne
""".split()
)


def read(path):
    return json.loads(path.read_text())


@lru_cache(maxsize=40000)
def key(word):
    s = word.casefold().replace("æ", "ae").replace("œ", "oe")
    s = "".join(
        c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)
    )
    return (
        "".join(GREEK.get(c, c) for c in s)
        .replace("j", "i")
        .replace("ph", "f")
        .replace("k", "c")
    )


def expansions():
    result = defaultdict(set)
    for row in EQUIVALENTS.splitlines():
        terms = {key(t) for t in row.split()}
        for name in terms:
            result[name].update(terms)
    return result


def spelling_keys(name, equivalents):
    base = key(name)
    return {base} | equivalents.get(base, set())


def mapping(source, directory):
    path = directory / (source + ".vrs.txt")
    if not path.exists():
        url = f"https://raw.githubusercontent.com/sillsdev/libpalaso/{SIL_REV}/SIL.Scripture/Resources/{source}.vrs.txt"
        path.parent.mkdir(parents=True, exist_ok=True)
        raw = urllib.request.urlopen(url, timeout=30).read()
    else:
        raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != SIL_HASH[source]:
        raise ValueError(f"Unexpected {source} versification checksum")
    if not path.exists():
        path.write_bytes(raw)
    table = defaultdict(set)

    # SIL records exact single-verse and ordered range correspondences; skip
    # non-bijective ranges rather than inventing a verse-level correspondence.
    def parse_ref(side):
        match = RANGE.fullmatch(side.strip())
        if not match:
            return []
        b, c, start, end = match.groups()
        book = USFM.get(b.lower(), b.lower())
        verses = (
            range(int(start), int(end) + 1) if end and start.isdecimal() else [start]
        )
        return [(book, int(c), str(v)) for v in verses]

    for line in raw.decode("utf-8-sig").splitlines():
        line = line.partition("#")[0].strip()
        if "=" not in line:
            continue
        a, b = [parse_ref(s) for s in line.split("=")]
        for ref in a:
            table[ref]  # A non-bijective range has no safe positional default.
        if len(a) == len(b):
            for left, right in zip(a, b):
                table[left].add(right)
    return table


def convert(table, ref):
    return table.get(ref, (ref,))


def index_candidates(people, register, book_ids, english):
    exact, extra, names = defaultdict(set), defaultdict(set), {}
    equivalents = expansions()
    simple = {f["name"] for f in people if WORD.fullmatch(f["name"])}
    stops = {key(s) for s in SKIP}
    for person in people:
        pid = person["id"]
        raw = register.get(pid, {})
        pharaoh = pid in {f"tipnr-H6547{suffix}" for suffix in "GHIJKLMNR"}
        if raw.get("unnamed") and not pharaoh:
            continue
        if pid.startswith("sz-") and person["name"] not in {
            "Gabriel",
            "Behemot",
            "Leviatan",
            "Moloch",
            "Kemosch",
            "Milkom",
            "Tammus",
            "Nisroch",
        }:
            continue
        forms = set()
        for label in [person["name"], *person["aliases"], raw.get("sourceName", "")]:
            if WORD.fullmatch(label):
                forms.add(label)
                continue
            first = label.partition(",")[0].split()
            if first and (len(first) == 1 or first[0] in simple):
                forms.add(first[0])
        if not forms:
            continue
        keys = set()
        for form in forms:
            if len(form) >= 2 and key(form) not in stops:
                keys.update(spelling_keys(form, equivalents))
        if pharaoh:
            keys.update(spelling_keys("Pharao", equivalents))
        names[pid] = keys
        indirect = set(raw.get("variantOrIndirectRefs", ())) | set(
            raw.get("receptionRefs", ())
        )
        for s in person["refs"]:
            if s in indirect:
                continue
            match = REF.fullmatch(s)
            if not match:
                continue
            label, chap, verse, end = match.groups()
            book = book_ids.get(label)
            if not book:
                continue
            # A range supplies narrative context, not a named occurrence. Only
            # use a single location; continuous names have their own rules.
            if end:
                continue
            ref = (book, int(chap), verse)
            if person["type"] not in {
                "Person",
                "Genealogisch genannte Person",
                "Erzählfigur",
                "Vision",
                "Engel",
                "Kultgestalt",
            } and pid.startswith("zus-"):
                continue
            if (
                book in CORE
                and (book != "psa" or int(chap) <= 150)
                and verse.isdecimal()
            ):
                for common_ref in convert(english, ref):
                    exact[common_ref].add(pid)
            else:
                extra[ref].add(pid)
    return names, exact, extra, equivalents


def context_book_ref(edition, b, c, v):
    if edition == "vulgata":
        if b == "dan" and c in (13, 14):
            return ("sus" if c == 13 else "bel", 1, v)
        if b == "bar" and c == 6:
            return ("lje", 1, v)
    return b, c, v


def utf16_units(text):
    return len(text.encode("utf-16-le")) // 2


def make_forms(edition, names):
    lexicon = defaultdict(set)
    for pid, keys in names.items():
        for k in keys:
            lexicon[k].add(pid)
            if edition == "menge":
                lexicon[k + "s"].add(pid)
            if edition == "vulgata":
                # Ordinary Latin cases of biblical names in -us and -a.
                if k.endswith("us") and len(k) >= 5:
                    for case in ("i", "o", "um", "e"):
                        lexicon[k[:-2] + case].add(pid)
                if k.endswith("a") and len(k) >= 4:
                    for case in ("ae", "am"):
                        lexicon[k[:-1] + case].add(pid)
    return lexicon


CORE = set(read(DATA / "bookNames.json"))


def grouped_aliases(people):
    entries = defaultdict(lambda: defaultdict(set))
    for person in people:
        if not re.fullmatch(r"zus-esd-5-\d+-g\d+", person["id"]):
            continue
        for cited in person["refs"]:
            if match := re.fullmatch(r"1\. Esdras 5,(\d+)", cited):
                for alias in person["aliases"]:
                    if re.search(r"[\u0370-\u03ff\u1f00-\u1fff]", alias):
                        entries[match[1]][key(alias)].add(person["id"])
    return entries


def load_reviewed(file, ids):
    table = defaultdict(dict)
    for line in file.read_text().splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        edition, ref, word, targets = line.split("\t")
        b, c, v = ref.split(".")
        entry = table[(edition, b, int(c), v)]
        assert word not in entry and edition in {"menge", "vulgata", "septuaginta"}, (
            line
        )
        entry[word] = targets.split(",")
        assert all(pid in ids or pid == "-" for pid in entry[word]), line
    return table


GROUP_PREFIX = re.compile(
    r"(?:[Οο]ἱ\s+)?(?:[Υυ]ἱο[ὶί]\s+(?:(?:ἐκ|ἐξ)\s+)?|[Οο]ἱ\s+(?:ἐκ|ἐξ)\s+)"
)


def apply_reviewed(body, section, base_spans, decisions, groups, used):
    edition, book, chapter = section
    replacements = []
    markers = list(re.finditer(r"^(\d+[a-z]?)(?:[-–]\d+[a-z]?)?[ \t]+", body, re.M))
    for index, marker in enumerate(markers):
        v = marker[1]
        ref = (*section, v)
        group_names = (
            groups.get(v)
            if edition == "septuaginta" and (book, chapter) == ("1es", 5)
            else {}
        )
        if not group_names and ref not in decisions:
            continue
        verse_end = (
            markers[index + 1].start() if index + 1 < len(markers) else len(body)
        )
        verse = body[marker.end() : verse_end]
        if edition == "menge":
            # Between two numbers the print edition can insert an editorial
            # outline. The portion starting there is not part of this verse.
            heading = re.search(r"^(?:\d+\.|[A-Za-z]\)|[IVX]+\.)[ \t]", verse, re.M)
            if heading:
                verse = verse[: heading.start()]

        local = []
        for written, targets in decisions.get(ref, {}).items():
            pattern = re.compile(r"(?<![\w-])" + re.escape(written) + r"(?![\w-])")
            matches = list(pattern.finditer(verse))
            if len(matches) != len(targets):
                raise ValueError(
                    f"{ref} {written!r}: expected {len(targets)}, found {len(matches)}"
                )
            local.extend((m.start(), m.end(), pid) for m, pid in zip(matches, targets))
            used.add((*ref, written))
        if group_names:
            # Greek lists explicitly designate groups ("sons of X", "those from
            # X"). Make the complete designation the target of the family link.
            for prefix in GROUP_PREFIX.finditer(verse):
                name = WORD.match(verse, prefix.end())
                if not name:
                    continue
                ids = group_names.get(key(name[0]), set())
                if len(ids) != 1:
                    continue
                end = name.end()
                second = re.match(r"(?:,? καὶ | )([^\W\d_]+)", verse[end:])
                if second and group_names.get(key(second[1])) == ids:
                    end += second.end()
                if not any(prefix.start() < b and end > a for a, b, _ in local):
                    local.append((prefix.start(), end, next(iter(ids))))
        offset = utf16_units(body[: marker.end()])
        replacements.extend(
            (offset + utf16_units(verse[:a]), offset + utf16_units(verse[:b]), pid)
            for a, b, pid in local
        )
    if not replacements:
        return base_spans
    kept = [
        (a, b, pid)
        for a, b, pid in base_spans
        if not any(a < end and b > start for start, end, _ in replacements)
    ]
    return sorted(kept + [(a, b, pid) for a, b, pid in replacements if pid != "-"])


def combine_full_names(body, spans):
    """Use one tap target for a name such as Sergius Paulus or Maria von Magdala."""
    raw = body.encode("utf-16-le")
    combined = []
    for start, end, pid in spans:
        if combined:
            previous_start, previous_end, previous_id = combined[-1]
            gap = raw[2 * previous_end : 2 * start].decode("utf-16-le")
            if previous_id == pid and gap in {" ", "\xa0"}:
                combined[-1] = (previous_start, end, pid)
                continue
        combined.append((start, end, pid))
    for i, (start, end, pid) in enumerate(combined):
        if pid != MAGDALENE:
            continue
        # The geographic epithet belongs to this particular Mary.
        following = raw[2 * end : 2 * (end + 22)].decode("utf-16-le", errors="ignore")
        suffix = re.match(
            r" (?:von Magdala|aus Magdala|Magdalene|Magdalena)\b", following
        )
        if suffix and (
            i + 1 == len(combined) or end + len(suffix[0]) <= combined[i + 1][0]
        ):
            combined[i] = (start, end + utf16_units(suffix[0]), pid)
    return combined


def generate(outdir, source_dir):
    metadata = read(DATA / "editions/index.json")
    people = read(DOC / "Charakterbibliothek.json")["figuren"]
    register = {p["id"]: p for p in read(DOC / "Personenregister.json")}
    titles = {b["name"]: b["id"] for e in metadata.values() for b in e}
    titles.update({"Psalm": "psa", "Psalm 151": "psa"})
    english = mapping("eng", source_dir)
    names, exact, extra, equivalents = index_candidates(
        people, register, titles, english
    )
    all_ids = {f["id"] for f in people}
    decisions = load_reviewed(DOC / "Namensformen-Leseausgaben.tsv", all_ids)
    for path in sorted(DOC.glob("Namensformen-Leseausgaben-*.tsv")):
        for ref, row in load_reviewed(path, all_ids).items():
            for word, targets in row.items():
                if word in decisions[ref] and decisions[ref][word] != targets:
                    raise ValueError(
                        f"{path.name}: conflicting edition reading {ref} {word!r}"
                    )
                decisions[ref][word] = targets
    groups = grouped_aliases(people)
    used = set()
    outputs = {}
    for edition, source in [
        ("menge", None),
        ("vulgata", "vul"),
        ("septuaginta", "lxx"),
    ]:
        local = mapping(source, source_dir) if source else {}
        lexicon = make_forms(edition, names)
        contents = read(DATA / f"editions/{edition}.json")
        out = {}
        for record in metadata[edition]:
            book = record["id"]
            long_names = defaultdict(set)
            for pid, forms in {**CONTINUOUS, **BOOK_NAMES.get(book, {})}.items():
                assert pid in all_ids, pid
                for name in forms.split():
                    for k in (
                        {key(name)}
                        if pid in CONTINUOUS
                        else spelling_keys(name, equivalents)
                    ):
                        long_names[k].add(pid)
                        if edition == "menge":
                            long_names[k + "s"].add(pid)
            for i, (section, body) in enumerate(
                zip(record["sections"], contents[book])
            ):
                number = re.fullmatch(r"Kapitel (\d+)", section)
                c = int(number[1]) if number else 0
                spans = scan(
                    body, edition, book, c, local, exact, extra, lexicon, long_names
                )
                spans = apply_reviewed(
                    body, (edition, book, c), spans, decisions, groups, used
                )
                if spans:
                    out[f"{book}.{i}"] = combine_full_names(body, spans)
        # Check offsets against the JS renderer's UTF-16 slices, including
        # whole words carrying a combining character or documentary name hyphen.
        for section_key, spans in out.items():
            book, section = section_key.rsplit(".", 1)
            raw = contents[book][int(section)].encode("utf-16-le")
            previous = 0
            for start, end, pid in spans:
                assert previous <= start < end <= len(raw) // 2 and pid in all_ids
                word = raw[2 * start : 2 * end].decode("utf-16-le")
                assert (
                    WORD.search(word) and word == word.strip() and "\n" not in word
                ), (section_key, word)
                previous = end
        outputs[edition] = (
            json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n"
        )
        print(
            edition,
            sum(map(len, out.values())),
            "Verknüpfungen,",
            len(out),
            "Abschnitte,",
            len({p for spans in out.values() for _, _, p in spans}),
            "Dossiers",
        )
    missing = {
        (*ref, written) for ref, row in decisions.items() for written in row
    } - used
    if missing:
        raise ValueError(f"Unmatched edition-specific readings: {sorted(missing)}")
    outdir.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=outdir) as directory:
        for edition, text in outputs.items():
            (Path(directory) / (edition + ".json")).write_text(text)
        for edition in outputs:
            name = edition + ".json"
            (Path(directory) / name).replace(outdir / name)


def scan(body, edition, b, c, local, exact, extra, lexicon, long_names):
    spans = []
    pos = 0
    current = set()
    v = None
    blank_before = False
    for line in body.splitlines(keepends=True):
        m = VERSE.match(line)
        if m:
            current = set()
            v = m[1]
            # Exclude verse-range labels from positional inference.
            if not m[2]:
                local_ref = context_book_ref(edition, b, c, v)
                ref = (b, c, v)
                if edition == "vulgata" and b == "dan":
                    ref = ("dag", c, v)
                if edition == "vulgata" and b == "est" and c > 10:
                    ref = ("esg", c, v)
                for target in convert(local, ref):
                    current.update(exact.get(target, ()))
                # Tobit, Judith and Sirach have different textual recensions.
                # Only the actual reference edition supplies precise namesakes.
                if edition == "menge" or b not in {
                    "tob",
                    "jdt",
                    "sir",
                    "bar",
                    "wis",
                    "1ma",
                    "2ma",
                }:
                    current.update(extra.get(local_ref, ()))
                elif edition == "septuaginta" and (
                    b in {"1ma", "2ma"} or not v.isdecimal()
                ):
                    current.update(extra.get(local_ref, ()))
        elif re.match(r"^(?:\d+\.|[A-Za-z]\)|[IVX]+\.)", line) or (
            edition == "menge"
            and line.strip()
            and blank_before
            and not re.search(r"[,.;:!?‚’‹›»«–]$", line.strip())
        ):
            # In Menge, verse prose shares the file with headings and introductions.
            current = set()
            v = None
        blank_before = not line.strip()
        if v is None:
            pos += utf16_units(line)
            continue
        words = list(WORD.finditer(line))
        for w in words:
            word = w[0]
            if not word[0].isupper():
                continue
            k = key(word)
            if not k:
                continue
            candidates = lexicon.get(k, set()) & current
            trusted = long_names.get(k, set())
            if not candidates:
                candidates = trusted
            special = special_reading(edition, b, c, v, word, line, w.start())
            if special is False:
                continue
            if special is None and len(candidates) != 1:
                continue
            pid = special or next(iter(candidates))
            if edition == "menge" and (
                re.search(r"\d[.]\s*$", line[: w.start()])
                or re.match(r"\s*\d+[,.:]\d+", line[w.end() :])
            ):
                continue
            start = pos + utf16_units(line[: w.start()])
            spans.append((start, start + utf16_units(word), pid))
        pos += utf16_units(line)
    return spans


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--source-dir",
        type=Path,
        default=Path.home() / ".cache/bibel-app/versification",
    )
    parser.add_argument("--out", type=Path, default=DATA / "figureMentions")
    args = parser.parse_args()
    generate(args.out, args.source_dir)
