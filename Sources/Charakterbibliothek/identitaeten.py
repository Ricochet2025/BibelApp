"""Textgebundene Identitäten und Lesarten für die Charakterbibliothek."""

from collections import defaultdict


def bereinigen(people):
    """Bearbeitet den Bibliotheksstand vor der Namensindizierung und Porträtzuordnung."""
    # Der Generator kopiert die Grundregisterzeilen flach. Insbesondere die
    # Verwandtschaftsdictionaries dürfen nicht in den Eingabebestand zurückwirken.
    for person in people.values():
        person["relations"] = [dict(rel) for rel in person["relations"]]
        person["links"] = list(person["links"])

    def get(code):
        return people[code if code.startswith("red-") else "tipnr-" + code]

    def neu(code, name, refs, aliases, note):
        if code in people:
            raise ValueError(f"Doppelte redaktionelle Personen-ID {code}")
        people[code] = {
            "id": code,
            "name": name,
            "originalName": name,
            "type": "Person",
            "origin": ["Personenregister", "Identitätsprüfung"],
            "phases": [],
            "links": [],
            "refs": [ref for ref, _ in refs],
            "sourceRefs": [osis for _, osis in refs],
            "relations": [],
            "aliases": aliases,
            "identityNote": note,
        }

    def trennen(code, refs):
        person = get(code)
        refs_de = {ref for ref, _ in refs}
        refs_osis = {osis for _, osis in refs}
        person["refs"] = [ref for ref in person["refs"] if ref not in refs_de]
        person["sourceRefs"] = [
            ref for ref in person["sourceRefs"] if ref not in refs_osis
        ]
        if "concordanceRefs" in person:
            person["concordanceRefs"] = [
                ref for ref in person["concordanceRefs"] if ref not in refs_de
            ]

    def loesen(code_a, code_b):
        a, b = get(code_a), get(code_b)
        for start, end in ((a, b), (b, a)):
            start["relations"] = [
                rel for rel in start["relations"] if rel["target"] != end["id"]
            ]

    def paar(code_a, typ_b, code_b, typ_a, ref, note=""):
        a, b = get(code_a), get(code_b)
        loesen(code_a, code_b)
        for start, end, typ in ((a, b, typ_b), (b, a, typ_a)):
            rel = {"kind": typ, "target": end["id"], "ref": ref}
            if note:
                rel["note"] = note
            start["relations"].append(rel)

    def praezisieren(code, name, aliases, note):
        person = get(code)
        person["name"] = person["originalName"] = name
        person["aliases"] = aliases
        person["identityNote"] = note

    # In Esra 10,18 steht Jesuas Vater ausdrücklich im Text. Die neunte
    # Priesterabteilung in 1. Chronik 24,11 gehört weiterhin zu einer eigenen Figur.
    # Das „Haus Jesua“ in den zwei Rückkehrlisten wird unterschiedlich
    # gedeutet (Cambridge Bible for Schools and Colleges zu Esra 2,36).
    trennen("H3442G", [("Esra 2,36", "ezr.2.36"), ("Nehemia 7,39", "neh.7.39"),
                       ("Esra 10,18", "ezr.10.18")])
    loesen("H3442G", "H3136G")
    for field, value in (("refs", "Esra 10,18"), ("sourceRefs", "ezr.10.18")):
        if value not in get("H3091J")[field]:
            get("H3091J")[field].append(value)
    # Der in Nehemia 3,29 erwähnte Semaja nennt nur den Namen seines Vaters.
    for child, parent in (("H8098R", "H7935L"), ("H7935L", "H8098R")):
        for relation in get(child)["relations"]:
            if relation["target"] == get(parent)["id"]:
                relation["uncertain"] = True

    get("H1463G")["identityNote"] = (
        "Die Chronik nennt Gog unter den Nachkommen Rubens. "
        "Der Fürst aus dem Land Magog in Hesekiel 38–39 hat ein eigenes Dossier."
    )
    get("H7410G")["identityNote"] = (
        "Rut 4,19 nennt Ram als Vater Amminadabs. In Lukas 3,33 stehen bei Luther Ram "
        "und in der Vulgata Aram. An derselben Stelle nennt die Menge-Bibel zwei "
        "Vorfahren, Admin und Arni. Ihre Zuordnung zu Ram bleibt offen."
    )

    # Drei verschiedene griechische Namen und zwei nur gleich benannte Väter.
    emmaus = [("Lukas 24,18", "luk.24.18")]
    kreuz = [("Johannes 19,25", "joh.19.25")]
    levis_vater = [("Markus 2,14", "mar.2.14")]
    trennen("G0256", emmaus + kreuz + levis_vater)
    praezisieren(
        "G0256",
        "Alphäus, Vater des Apostels Jakobus",
        ["Alphäus"],
        "Die Apostellisten nennen ihn als Vater des Jakobus. Markus 2,14 erwähnt bei Levis Berufung einen namensgleichen Vater. Ihre Gleichsetzung bleibt offen.",
    )
    neu(
        "red-kleopas-emmaus",
        "Kleopas aus der Emmauserzählung",
        emmaus,
        ["Kleopas", "Kleophas"],
        "Lukas nennt diesen der beiden Reisenden Kleopas (griechisch Kleopas). Die Lutherfassung der App schreibt Kleophas.",
    )
    neu(
        "red-klopas-johannes",
        "Klopas aus der Kreuzigungserzählung",
        kreuz,
        ["Klopas", "Kleophas"],
        "Johannes nennt Maria in Beziehung zu Klopas (griechisch Klōpas). Lukas 24,18 verwendet beim Emmausjünger eine andere Namensform.",
    )
    neu(
        "red-alphaeus-vater-levis",
        "Alphäus, Vater des Levi",
        levis_vater,
        ["Alphäus"],
        "Markus nennt ihn bei Levis Berufung. Ob er auch der Vater des Apostels Jakobus ist, bleibt offen.",
    )
    for code in ("G2384G", "G2501G", "G3137K", "G2500H", "G3156"):
        loesen("G0256", code)
    paar("G2385H", "vater", "G0256", "kind", "Matthäus 10,3")

    # Levi und Matthäus besetzen in den synoptischen Berufungserzählungen
    # dieselbe Rolle. Ein Doppelname oder eine Gleichsetzung steht in keinem Vers.
    levi = levis_vater + [("Lukas 5,27", "luk.5.27"), ("Lukas 5,29", "luk.5.29")]
    trennen("G3156", levi)
    praezisieren(
        "G3156",
        "Matthäus",
        [],
        "Matthäus 9,9 nennt den Mann am Zoll Matthäus. In den Parallelerzählungen heißt er Levi. Die traditionelle Gleichsetzung wird in eigenen Dossiers erläutert.",
    )
    neu(
        "red-levi-zollner",
        "Levi am Zoll",
        levi,
        ["Levi"],
        "Markus und Lukas nennen den Berufenen Levi. Matthäus gibt in der parallelen Szene den Namen Matthäus an.",
    )
    for code in ("G3137K", "G2500H", "G2385H"):
        loesen("G3156", code)
    paar("red-levi-zollner", "vater", "red-alphaeus-vater-levis", "kind", "Markus 2,14")

    # Joh 19,25 benennt Maria nach Klopas. Mk 15,40 unterscheidet Frauen
    # nach ihren Kindern. Beides kann zusammengehören, wird aber nicht erklärt.
    neu(
        "red-maria-des-klopas",
        "Maria des Klopas",
        kreuz,
        ["Maria", "Maria des Kleophas"],
        "Die Lutherfassung zu Johannes 19,25 bezeichnet sie als Frau des Klopas. Die Gleichsetzung mit der Mutter des Jakobus und Joses ist eine Auslegung.",
    )
    trennen("G3137K", kreuz)
    praezisieren(
        "G3137K",
        "Maria, Mutter des Jakobus und Joses",
        ["Maria"],
        "Markus 15,40 nennt ihre Söhne. Markus 15,47 bezeichnet sie als Mutter des Joses. In Matthäus 27,56 führt die Menge-Ausgabe beide Söhne auf. Die Lutherfassung der App ist an dieser Stelle kürzer. Eine Gleichsetzung mit Maria des Klopas bleibt offen.",
    )
    paar(
        "red-maria-des-klopas",
        "partner",
        "red-klopas-johannes",
        "partner",
        "Johannes 19,25",
        "Die Lutherfassung der App nennt sie seine Frau. Das Griechische bezeichnet sie als Maria des Klopas.",
    )
    # Mt 27,56 ist in der lokalen Lutherfassung kürzer. Die lokale Menge-Ausgabe
    # nennt an dieser Stelle Maria und beide Söhne, ebenso Mk 15,40 bei Luther.
    matthaeus = [("Matthäus 27,56", "mat.27.56")]
    joses_mutter = [("Markus 15,47", "mar.15.47")]
    jakobus_klein = [
        ("Markus 15,40", "mar.15.40"),
        ("Markus 16,1", "mar.16.1"),
        ("Lukas 24,10", "luk.24.10"),
    ]
    trennen("G3137G", joses_mutter)
    for code, stelle, vor_de, vor_osis in (
        ("G3137K", joses_mutter, "Markus 16,1", "mar.16.1"),
        ("G3137G", kreuz, "Apostelgeschichte 1,14", "act.1.14"),
    ):
        for feld, ref, vor in (
            ("refs", stelle[0][0], vor_de),
            ("sourceRefs", stelle[0][1], vor_osis),
        ):
            folge = list(get(code)[feld])
            if ref not in folge:
                folge.insert(folge.index(vor), ref)
                get(code)[feld] = folge
    trennen("G2385H", matthaeus + jakobus_klein)
    praezisieren(
        "G2385H",
        "Jakobus, Sohn des Alphäus",
        ["Jakobus"],
        "Die Apostellisten geben seinen Vater an. Eine Gleichsetzung mit dem in Markus 15,40 genannten Jakobus dem Kleinen bleibt offen.",
    )
    neu(
        "red-jakobus-der-kleine",
        "Jakobus der Kleine",
        matthaeus + jakobus_klein,
        ["Jakobus"],
        "Markus 15,40 nennt ihn Jakobus den Kleinen und einen Sohn Marias. Markus 16,1 und Lukas 24,10 erwähnen eine Maria als Mutter des Jakobus.",
    )
    loesen("G2385H", "G3137K")
    loesen("G2385H", "G2500H")
    paar("red-jakobus-der-kleine", "mutter", "G3137K", "kind", "Markus 15,40")
    paar("G2500H", "mutter", "G3137K", "kind", "Markus 15,40")
    paar(
        "red-jakobus-der-kleine", "geschwister", "G2500H", "geschwister", "Markus 15,40"
    )

    # Matthäus und Lukas geben für Josef ausdrücklich verschiedene Genealogien.
    # Eli als Vater Marias und Salomes würde eine zusätzliche Deutung voraussetzen.
    paar(
        "G2501G",
        "Vater im Stammbaum nach Matthäus",
        "G2384G",
        "Sohn im Stammbaum nach Matthäus",
        "Matthäus 1,16",
        "Nach Matthäus zeugt Jakob den Josef.",
    )
    paar(
        "G2501G",
        "Vater im Stammbaum nach Lukas",
        "G2242G",
        "Sohn im Stammbaum nach Lukas",
        "Lukas 3,23",
        "Die Lutherfassung gibt Josef hier als Sohn Elis wieder.",
    )
    get("G2242G")["identityNote"] = (
        "Lukas 3,23 nennt Eli in Josefs Stammbaum. Eine Auslegung als Marias Vater geht über den Wortlaut hinaus."
    )
    loesen("G2242G", "G3137G")
    loesen("G2242G", "G4539")
    paar(
        "G2424G",
        "Sozialer Vater",
        "G2501G",
        "Sohn im Haushalt",
        "Lukas 3,23",
        "Lukas kennzeichnet die für Jesus angenommene Sohnschaft. In Lukas 2,48 spricht Maria von Josef als seinem Vater.",
    )
    for bruder in ("G2385I", "G2500G", "G4613H", "G2455I"):
        paar(
            "G2424G",
            "als Bruder bezeichnet",
            bruder,
            "als Bruder bezeichnet",
            "Markus 6,3",
            "Der Vers nennt ihn einen Bruder Jesu. Der genauere Verwandtschaftsgrad wird unterschiedlich ausgelegt.",
        )

    # Beide Briefe nennen im Präskript einen Namen, aber keine Abstammung
    # von Maria oder Josef. Gal 1,19 nennt den Herrenbruder dagegen ausdrücklich.
    jakobusbrief = [("Jakobus 1,1", "jam.1.1")]
    judasbrief = [("Judas 1,1", "jud.1.1")]
    trennen("G2385I", jakobusbrief + judasbrief)
    trennen("G2455I", judasbrief)
    get("G2385I")["identityNote"] = (
        "Galater 1,19 bezeichnet Jakobus als Bruder des Herrn. Die Gleichsetzung mit dem Absender des Jakobusbriefs oder dem in Judas 1,1 genannten Bruder ist eine traditionsgeschichtliche Zuordnung."
    )
    get("G2455I")["identityNote"] = (
        "Markus 6,3 nennt Judas als Bruder Jesu. Der gleichnamige Absender des Judasbriefs bezeichnet sich als Bruder des Jakobus. Ob er diese Evangeliengestalt ist, bleibt offen."
    )
    neu(
        "red-jakobus-briefkopf",
        "Jakobus im Briefkopf des Jakobusbriefs",
        jakobusbrief,
        ["Jakobus"],
        "Die Absenderstimme nennt sich Jakobus und Diener Gottes und Jesu Christi. Im Briefkopf fehlen Vatername und Bezeichnung als Bruder Jesu.",
    )
    neu(
        "red-judas-briefkopf",
        "Judas im Briefkopf des Judasbriefs",
        judasbrief,
        ["Judas"],
        "Der Absender nennt sich Diener Jesu Christi und Bruder des Jakobus. Seine Zuordnung zu den Familienangehörigen Jesu gehört zur Auslegung.",
    )
    neu(
        "red-jakobus-im-judasbrief",
        "Jakobus, Bruder des Absenders im Judasbrief",
        judasbrief,
        ["Jakobus"],
        "Der Judasbrief nennt Jakobus, um den Absender als seinen Bruder vorzustellen. Ein Vatername oder Hinweise auf ein bestimmtes Amt fehlen.",
    )
    paar(
        "red-judas-briefkopf",
        "geschwister",
        "red-jakobus-im-judasbrief",
        "geschwister",
        "Judas 1,1",
    )

    # Die makedonische Reisegruppe und der Römerbrief nennen unterschiedliche
    # griechische Namensformen. Die mögliche Kurzform ist keine Identitätsangabe.
    rom = [("Römer 16,21", "rom.16.21")]
    trennen("G4986", rom)
    paar(
        "G4986",
        "vater",
        "G6077",
        "kind",
        "Apostelgeschichte 20,4",
        "Die Menge-Ausgabe nennt Sopater einen Sohn des Pyrrhus. Die Lutherfassung der App gibt hier nur Sopaters Herkunft aus Beröa an.",
    )
    praezisieren(
        "G4986",
        "Sopater aus Beröa",
        ["Sopater"],
        "Apostelgeschichte 20,4 nennt Sopater aus Beröa. Ob der ähnlich benannte Sosipater im Römerbrief derselbe Mann ist, bleibt offen.",
    )
    neu(
        "red-sosipater-rom",
        "Sosipater im Römerbrief",
        rom,
        ["Sosipater"],
        "Sosipater lässt die Gemeinde in Rom mit anderen grüßen. Der Name ist vom Sopater der Apostelgeschichte und vom Sosipater im zweiten Makkabäerbuch zu unterscheiden.",
    )

    # Die beiden Töchter Sauls sind im selben Vers als verschiedene Frauen belegt.
    # Die in anderen Textzeugen abweichende Lesart ist keine Aliasbeziehung.
    get("H4764")["aliases"] = [s for s in get("H4764")["aliases"] if s != "Michal"]
    get("H4764")["identityNote"] = (
        "1. Samuel 14,49 unterscheidet Merab und Michal. Die Lutherfassung der App nennt in 2. Samuel 21,8 Merab als Mutter der fünf Söhne Adriels."
    )

    # Richter 16,4 beschreibt Simsons Liebe. Die Heirat wird zuvor von der
    # Frau aus Timna erzählt. Delilas eigene Gefühle werden nicht angegeben.
    loesen("H8123", "H1807")
    for start, typ, end in (
        ("H8123", "liebt", "H1807"),
        ("H1807", "wird geliebt von", "H8123"),
    ):
        get(start)["links"].append(
            {"kind": typ, "target": get(end)["id"], "ref": "Richter 16,4"}
        )

    # Nur logisch umkehrbare Typen angleichen. Zwei Menschen können auf
    # mehreren verschiedenen Wegen verwandt sein, insbesondere in Genealogien.
    ruecktypen = {
        "vater": {"kind"},
        "mutter": {"kind"},
        "kind": {"vater", "mutter"},
        "geschwister": {"geschwister"},
        "partner": {"partner"},
        "vorfahr": {"nachkomme"},
        "nachkomme": {"vorfahr"},
        "adoptivmutter": {"adoptivsohn"},
        "adoptivsohn": {"adoptivmutter"},
        "schwiegertochter": {"schwiegermutter"},
        "schwiegersohn": {"schwiegermutter"},
        "schwiegermutter": {"schwiegertochter", "schwiegersohn"},
    }
    unsichere_rueckrichtung = defaultdict(set)
    for a, person in people.items():
        for rel in person["relations"]:
            if rel.get("uncertain"):
                unsichere_rueckrichtung[rel["target"], a].update(
                    ruecktypen.get(rel["kind"], ())
                )
    for a, person in people.items():
        for rel in person["relations"]:
            if rel["kind"] in unsichere_rueckrichtung.get((a, rel["target"]), ()):
                rel["uncertain"] = True
