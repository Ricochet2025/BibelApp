# Charakterbibliothek der Bibel-App

[Porträtseiten durchsuchen](Portraetseiten/index.html) · [Charakterbibliothek öffnen](Charakterbibliothek.html) · [Daten als JSON](Charakterbibliothek.json)

Die Bibliothek ist die Arbeitsgrundlage für neue Illustrationen und für die Überarbeitung der Classic-Motive. Sie lässt sich als einzelne HTML-Datei auf dem Mac oder Handy offline im Browser lesen. Suche nach Namen, Schreibvarianten oder Bibelstellen. Mit den Filtern für Buch, Figurenart und mehrere Lebensphasen lassen sich beispielsweise die verschiedenen Personen namens Tamar unterscheiden. Jede Karte hat einen eigenen Link. Die verknüpften Classic-Bilder öffnen sich aus dem Projektordner. [Classic-Motivplan](../../Themes/Classic/Motivplan.md) · [Alle vorhandenen Illustrationen](../../Themes/Classic/motive/Bildverzeichnis.html)

## Porträtseiten und Bildszenen

In der App öffnet **Bibel → Figuren** das Verzeichnis aller 3.865 Dossiers. Für jede Figur gibt es eine eigene Seite, auch wenn zu ihr nur ein Eintrag im Stammbaum überliefert ist. Bekannte Verwandte lassen sich von dort direkt öffnen. Die Suche berücksichtigt Schreibvarianten, Szenen und Bibelstellen. Wer „Sara“ eingibt, findet unter anderem Abrahams Frau und die Tochter Raguëls. Kurzbeschreibung und Beleg helfen bei der Auswahl. Die interne Offline-Dokumentation enthält alle Dossiers in einer durchsuchbaren Datei und 100 bebilderte Porträtseiten als Einzeldateien. [Interne Charakterbibliothek](Charakterbibliothek.html) · [Bebilderte Porträts für die Bildredaktion](Portraetseiten/index.html)

Neun belegte Zusammenführungen verbinden Namensvarianten aus Paralleltexten. So führt die Suche nach Zaraias zum Dossier Sebadjas, des Sohnes Michaels. Dort bleiben beide Angaben zur Größe seiner Reisegruppe mit ihrer jeweiligen Quelle erhalten. Frühere Dossierlinks öffnen dieselbe Seite. [Prüfung der Namensgleichheiten](Quellen-Personenregister.md#neun-umgesetzte-zusammenführungen) · [Kennungen und Belege](Personengleichsetzungen.json)

Auf die ersten 20 Seiten folgen 80 Figuren aus der Bildplanung. 30 stammen aus Genesis bis Richter, 25 aus den späteren Büchern des Alten Testaments einschließlich Tobit und Judit, 25 aus den Evangelien und der Apostelgeschichte. Für jede Figur gibt es ein eigenes Gesicht und mindestens zwei illustrierte Szenen. Bei einem gemeinsamen Bild erzählt jede Seite, was die betreffende Person darin tut.

Die Szenenliste der 100 bebilderten Porträts enthält 290 Beschreibungen zu 157 verschiedenen Bildern. 58 stammen aus dem Classic-Bestand. Zu den zehn eigens für die erste Auswahl gezeichneten Szenen kommen 89 Illustrationen der zweiten Auswahl. Auf weiteren Dossierseiten sind bereits vorhandene Classic-Szenen über ihre Bildbezüge erreichbar. Die Aufträge halten die Porträtphase, Bibelstelle und Gesichtsreferenzen fest. [Szenenliste](Portraetseiten.json) · [Bildaufträge der ersten Auswahl](Szenenbilder/Bildauftraege.md) · [80 weitere Porträtaufträge](Referenzportraets/Bildauftraege-Erweiterung.json) · [Szenenaufträge](Szenenbilder/Bildauftraege-Erweiterung.json)

### Was das öffentliche Dossier erzählt

Das Dossier führt die Person mit Namen und Namensvarianten ein. Es beschreibt, was die Bibel über sie erzählt, und verlinkt bekannte Angehörige. Im Dossier von Rut erfährt man etwa, dass sie mit ihrer Schwiegermutter Noomi von Moab nach Betlehem zieht. Eine Bildunterschrift erklärt die gezeigte Begegnung und nennt die Stelle, an der man weiterlesen kann. Für Lebensstationen zählt die Überlieferung. So lassen sich bei Aaron sein erstes Auftreten an Moses Seite, seine Einsetzung als Priester und die Übergabe seines Amtes unterscheiden. Zu Abdiel nennt der Stammbaum seinen Vater Guni und seinen Sohn Ahi in 1. Chronik 5,15. Sein Alter bleibt offen.

Die Bildredaktion arbeitet mit weiterführenden Angaben zu Gesicht, Kleidung, Haltung und Wiedererkennbarkeit. Entwürfe, Zeichenanweisungen, interne Motivnummern und ihre Begründungen stehen in der Arbeitsbibliothek und in den Bildaufträgen. Der App-Export übernimmt ausgewählte Felder für die Lektüre. Auch Suchergebnisse, vergrößerte Szenen und Beschriftungen für die Sprachausgabe verwenden die öffentlichen Inhalte. [Öffentliche Dossierdaten](../../src/data/figureDossiers.json) · [Öffentliche Porträt- und Szenentexte](../../src/data/figurePortraitContent.json) · [Interne Bibliotheksdaten](Charakterbibliothek.json)

### Namenslinks im Bibeltext

Die vier Ausgaben enthalten zusammen 59.639 Namenslinks zu 3.475 verschiedenen Dossiers. Davon entfallen 17.441 auf die Lutherbibel 1912, 17.865 auf die Menge-Bibel, 13.554 auf die Vulgata Clementina und 10.779 auf die Septuaginta. Das Figurenverzeichnis erschließt zusätzlich die Dossiers zu namenlosen Rollen, Gleichnisfiguren und weiteren Einträgen.

Ein unterstrichener Name öffnet die Figur, die an dieser Stelle gemeint ist. In 1. Mose 12,5 der Lutherbibel führen „Abram“ zu Abraham und „Sarai“ zu Sara. Die Menge-Bibel nennt zusätzlich Lots Vater Haran in einer Klammer. Nur diese Nennung bezeichnet den Vater. Das zweite „Haran“ im selben Vers bezeichnet die Stadt. In Johannes 19,25 führen die beiden Nennungen von Maria zu Maria des Klopas und zu Maria Magdalena. [Dossier zu Abraham](Charakterbibliothek.html#tipnr-H0085) · [Dossier zu Maria des Klopas](Charakterbibliothek.html#red-maria-des-klopas)

Die App speichert die Anfangs- und Endposition jedes Links im Wortlaut der jeweiligen Ausgabe. Die Zuordnung berücksichtigt die Verszählung, die in dieser Ausgabe tatsächlich vorkommende Namensform und die Belege zur Identität der Person. Bleibt die Identität offen, erscheint die Stelle als gewöhnlicher Text. Die Kennzeichnung funktioniert offline auch in der Tageslesung, den Treffern der Textsuche, der Sammlung und den Bibelzitaten der Begleitung. [Register und Quellenstand](Quellen-Personenregister.md)

Beim Abgleich kamen vier Dossiers hinzu. In 1. Makkabäer 13,11 entsendet Simon einen weiteren Jonathan, den Sohn Absaloms. In Hesekiel 38–39 erscheint Gog als Fürst aus dem Land Magog. Der in 1. Chronik 5,4 genannte Rubenit hat ein eigenes Dossier. Für die Geschlechterfolge in Lukas 3,33 erhält die Lesart der Menge-Bibel zwei eigene Einträge. Sie nennt dort Admin und Arni, während Luther „Rams“ und die Clementina „Aram“ lesen. [Geprüfte Namensformen der Leseausgaben](Namensformen-Leseausgaben.tsv) · [Zuordnungen zum Luthertext](Namensstellen-Luther1912.tsv)

In den Makkabäerbüchern wechselt der Bezug wiederkehrender Königsnamen im Lauf der Erzählung. Der Tabellenbeleg hält deshalb jeweils Ausgabe, Vers, sichtbare Schreibweise und Figur fest. Bei zwei gleich geschriebenen Namen im selben Vers gilt die Reihenfolge im Lesetext. [Namenszuordnungen in den Makkabäerbüchern](Namensformen-Leseausgaben-Makkabaeer.tsv) · [Weitere Bücher und Textfassungen](Namensformen-Leseausgaben-Ergaenzung.tsv)

Zur Prüfung wird auch vom Dossier zurück in die vier Ausgaben geschaut. Unter den als Person oder genealogisch genannte Person geführten Einträgen bleiben drei über die Figurensuche zugänglich, deren Namen an ihren Belegstellen so nicht dastehen. Philipper 4,22 grüßt aus dem Haus des Kaisers. Der Name Nero ist historisch erschlossen. Itiel und Ukal gehören zu einer Lesart von Sprüche 30,1, die dort in den vier App-Texten keine beiden Adressaten namentlich nennt. [Anmerkungen zu den Registeridentitäten](Quellen-Personenregister.md)

### Gesichter vergleichen

Die drei Tafeln zeigen die 80 neuen Zeichnungen in einem gemeinsamen Maßstab. Auf der ersten stehen beispielsweise Schifra und Pua nebeneinander, auf der zweiten Jakob und Esau. Die Namen unter den Köpfen lassen sich beim Betrachten abdecken. [Frauen der biblischen Erzählungen](Referenzportraets/Vergleich-Frauen.jpg) · [Söhne, Brüder und Gefährten](Referenzportraets/Vergleich-Familien.jpg) · [Herrscher, Propheten und Weggefährten](Referenzportraets/Vergleich-Weitere.jpg)

Die Referenz zeigt jeweils eine Lebensphase. Für spätere Szenen können Haltung, Haar und Haut sichtbar altern. Bei Abrahams Bestattung sind die Brüder Isaak und Ismael 75 und 89 Jahre alt. Das ergibt sich aus Abrahams Alter bei ihren Geburten und bei seinem Tod (1. Mose 16,16 und 21,5 und 25,7–9). Die Porträtseiten zeigen beide auch in früheren Jahren.

## Gesichter für die Bildbibliothek

Die Bildplanung umfasst 795 ausgewählte Figuren. Sechanja und Jechonias, der Sohn Jehiels, bezeichnen dieselbe Figur und benötigen einen gemeinsamen Entwurf. In jedem dieser Dossiers steht der Grund für einen eigenen Entwurf. Der Filter „Mit Porträtentwurf“ führt zu den bereits gezeichneten Studien. [Bildplanung](Bildplanung.tsv) · [Bildaufträge für die sechs Entwürfe](Referenzportraets/Bildauftraege.md)

Die erste Vergleichstafel zeigt Rut, Ester, Rebekka, Lea, Rahel und Maria aus Nazareth. Sie bündelt sechs **Entwürfe zur Besprechung**. Jede Person erscheint in einer bestimmten Szene ihres Lebens. Der helle Grund, der einheitliche Ausschnitt und das Licht machen Gesichtskonturen unmittelbar vergleichbar. [Vergleichstafel öffnen](Referenzportraets/Vergleichstafel.png)

| Figur und Zeitpunkt | Woran das Gesicht im Entwurf erkennbar ist |
| --- | --- |
| Rut als verwitwete Schwiegertochter, Rut 1,14–17 | Längliche Kontur mit klarem Kinnwinkel. Kräftige, tief sitzende Brauen und eine lange, gerade Nasenlinie. |
| Ester vor ihrer ersten Audienz, Ester 2,12–17 | Herzförmige Kontur, an den Schläfen am breitesten. Schmale, gerade Brauen, kurze Nase mit gerundeter Spitze, fein zulaufendes Kinn. |
| Rebekka am Brunnen, 1. Mose 24,15–20 | Eher kompaktes Gesicht mit sanft gerundeten Kieferwinkeln. Die Brauen verlaufen in Ruhe annähernd waagerecht. |
| Lea bei der Vorstellung der Schwestern, 1. Mose 29,16–17 | Rundes Gesicht mit vollen, tief sitzenden Wangen, ruhiger Oberlidlinie und kurzem, rundem Kinn. |
| Rahel als Hirtin am Brunnen, 1. Mose 29,6–12 | Etwas längeres Gesichtsoval als bei Lea, weich gerundete Wangen und ein sanfter Übergang von der Stirn zur Nase. |
| Maria bei der Ankündigung in Nazareth, Lukas 1,26–38 | Schmale Stirn über einer weich ausladenden unteren Gesichtshälfte. Flacher Nasenrücken, dunkle, gerade Brauen, mittig leicht eingezogene Oberlippe und kleines, gerundetes Kinn. |

Für jedes weitere Porträt zuerst die erzählte Situation und die Lebensphase mit einer Stelle im Dossier verbinden. Ein oder zwei natürliche Merkmale für die Wiedererkennung auswählen. Die übrigen Proportionen und der Gesichtsausdruck dürfen ruhig bleiben. Bei Lea und Rahel klingt die Familienähnlichkeit am Nasenansatz an. Leas Gesicht ist runder, Rahels etwas länglicher.

Neue Entwürfe neben die ähnlichsten bisherigen Gesichter stellen. Mit neutralem Hintergrund, gleicher Lichtführung, gleicher Kopfgröße und schlichter Kleidung vergleichen. Für die Prüfung auf dem Handy die Namen abdecken und das Bild in der Größe einer Vorschaubildkachel betrachten. Lassen sich zwei Gesichter leicht verwechseln, beim nächsten Entwurf ein einzelnes Verhältnis behutsam verändern, etwa die Gesichtsbreite zur Länge. Auch bei voller Bildgröße soll die Person entspannt und natürlich wirken. Bei einer späteren Lebensphase derselben Person dient das gemeinsam ausgewählte Gesicht als Vorlage. Änderungen an Haaransatz, Haut und Haltung folgen dem erzählten Lebensabschnitt.

## Ein Porträt für eine Zeichnung verwenden

1. **Person und Szene bestimmen.** Titel, Kurzbeschreibung, Bibelstelle und Familienbeziehungen geben Auskunft, wer gemeint ist. Über die Verweise lässt sich das Dossier der anderen Person öffnen. Die Art der Beziehung ist aus der Perspektive der Karte angegeben. Ein „Vater“ in einer Registerbeziehung bezeichnet den Vater der geöffneten Person.
2. **Passende Zeichenfassung wählen.** Jede Fassung enthält einen Textbefund sowie Vorschläge für Aussehen, Auftreten und die Begründung dieser Entscheidungen. Bei manchen Personen belegt die Schrift ein bestimmtes Lebensjahr, bei anderen nur eine Reihenfolge. Eine spätere Begegnung, ein erzählter Rückblick oder eine Vision können ein eigenes Bild erfordern, auch wenn die Person in der Zwischenzeit kaum altert.
3. **Wiedererkennbarkeit festlegen.** Bei wiederkehrenden Personen zuerst die beschriebenen Gesichtsformen, Proportionen oder Gesten und bereits verlinkte Bilder heranziehen. Ein vertrauter Blick oder Brauenverlauf kann vom jüngeren zum älteren Gesicht mitwandern. Hände, Haaransatz, Beweglichkeit und Stoffführung dürfen sich mit dem erzählten Alter und der Situation ändern. Ein Bildbezug kann auch nur eine Hand oder einen Ausschnitt der Szene zeigen.
4. **Entwürfe weiterentwickeln.** Für eine nur im Stammbaum oder in einem Gruß belegte Person gibt es ein Registerporträt mit offenem Alter. Dessen Kombination aus Gesichtszügen, Gewandung und Haltung dient als wiederverwendbarer Entwurf. Die Farben, Gesichtszüge und Stoffe solcher Porträts sind künstlerische Festlegungen. Ein neu beschlossener Bildentwurf gehört bei der Figur und ihrer passenden Lebensphase in die redaktionellen Quelldaten.

**Rut und Noomi.** Beim Abschied in Moab begegnen sich beide auf Augenhöhe. Ruts Profil und der rote Reisestoff aus Motiv 169 verbinden dieses Bild mit ihrer Arbeit beim Ährenlesen. Auf dem Feld tragen Unterarme und Saum Staub. Später, beim neugeborenen Obed, hält Noomi das Kind. Dieselbe Stimme und dasselbe Gesicht verbinden ihre Klage bei der Rückkehr mit dieser neuen Beziehung. Die Bibliothek führt Rut, Noomi, Boas und Obed mit ihren jeweiligen Beziehungen. [Rut und Noomi](../../Themes/Classic/motive/app/motif-169.webp) · [Rut bei der Ernte](../../Themes/Classic/motive/app/motif-003.webp) · [Rut und Boas](../../Themes/Classic/motive/app/motif-185.webp) · [Noomi und Obed](../../Themes/Classic/motive/app/motif-186.webp)

**Jesus im Tempel und am Jordan.** Lukas 2,42 nennt zwölf Jahre beim Tempelbesuch. Lukas 3,23 nennt ungefähr dreißig Jahre zu Beginn des öffentlichen Wirkens. In beiden Zeichnungen können dieselbe Nasenlinie und derselbe aufmerksame Blick wiederkehren. Kiefer, Schulterbreite und das Verhältnis von Kopf zu Körper verändern sich. Beide Altersangaben tragen ihren eigenen Textbeleg. [Porträts des Neuen Testaments](Portraets-NT.json)

## Was die Angaben belegen

| Angabe | Bedeutung für den Bildauftrag |
| --- | --- |
| Bibelstelle und Textbefund | Hier steht, was eine Ausgabe über eine Person sagt. Bei manchen Namen erschöpft sich das in einem Verwandtschaftsgrad oder einem Gruß. Wenn ein lokal zugeordneter Luther-Vers verfügbar ist, zeigt die Kartenansicht zusätzlich dessen Wortlaut. Die weiteren Ausgaben können in Zählung und Namensform abweichen. |
| Identität und Familie | Eltern, Kinder, Geschwister, Ehen, Pflegeverhältnisse und weitere Beziehungen sind verknüpft, soweit die Quellen sie zuordnen. Eine Stelle direkt an einer Verbindung benennt ihren Beleg. Für weitere Verbindungen ist das genealogische Register die Quelle. Bei Lesarten, abweichenden Stammbäumen und unsicheren Gleichsetzungen die Hinweise der jeweiligen Karte mitlesen. |
| Aussehen und Auftreten | Die Beschreibung nennt ausdrücklich erzählte Merkmale oder entwickelt einen Vorschlag aus Alter, Handlung, Ort und sozialem Umfeld. Ein Familienzug ist eine künstlerische Möglichkeit. Herkunft, moralische Rolle oder Erkrankung begründen für sich keine bestimmte Gesichtsform. |
| Alter offen | Manche Figuren kommen nur in einem Vers oder einer Namensliste vor. Ihr Registerporträt lässt die Lebensstufe offen. Erkennbar benannte Kindheit, Jugend und Alterszeit sowie visuell wichtige Zustandswechsel werden an ihren Belegstellen beschrieben. |
| Figurenart | Menschen, namenlose Einzelpersonen, Familienverbände, Gruppen, Gleichnisrollen, Tiere, literarische Stimmen, Kultbilder und Visionsgestalten können Bildgegenstand sein. Ein in einer Vision gesehenes Wesen und eine Psalmstimme erhalten entsprechend ihrer Textform eine Darstellung. |

Für Kleidung und Alltagsgegenstände können zeitlich passende Funde die Zeichnung stützen. Das Relief zur Eroberung von Lachisch bietet einen assyrischen Blick auf judäische Kleidung in der Eisenzeit. Die Funde aus den Höhlen der judäischen Wüste bieten für erheblich spätere Epochen konkrete Beispiele von Textilien und persönlichen Gegenständen. Beides sind Vergleichsquellen. Ein Gesicht einer biblischen Person lässt sich daraus nicht rekonstruieren. [British Museum, Bildquelle zu Lachisch](https://www.britishmuseum.org/sites/default/files/2019-09/Arab_World_Resource_Web.pdf) · [Library of Congress, Textilien und andere Funde](https://www.loc.gov/exhibits/scrolls/art2.html) · [Israel Museum, persönliche Gegenstände aus der Briefhöhle](https://artsandculture.google.com/asset/women-s-effects/MgGdib4Aqo-MuA?hl=en)

## Umfang und Quellenauswahl

Der Umfang richtet sich nach den vier in der App enthaltenen Bibelausgaben. Die vollständige übernommene Auswahl von 3.017 Einzelidentitäten im STEPBible-Kernregister erschließt die 66 Bücher des Alten und Neuen Testaments der Lutherbibel 1912. Hinzu kommen Figuren aus den weiteren Büchern und Textfassungen der Menge-Bibel, der Vulgata Clementina und der Septuaginta nach Brenton. Unterschiedliche Schreibungen in einer Parallelfassung werden bei gesicherter Zuordnung unter derselben Figur geführt. Die Übersicht der Buchbelege zeigt, woher die Dossiers stammen. [Buchbelege der Charakterbibliothek](Buchbelege.md) · [Bücher je App-Ausgabe](../Buecherverzeichnis.md) · [Herkunft und Lizenz des Kernregisters](Quellen-Personenregister.md) · [Erschließung der weiteren Bücher](Ergaenzungsbuecher-Quellen.md)

Namenlose Figuren werden über ihre Rolle erschlossen, etwa über die jüngere Tochter Lots, den Gelähmten im Haus oder die Frau mit den zwei Münzen. Wo der Text eine Menge gemeinsam handeln lässt, kann ein Gruppendossier die Zeichnung tragen. Für jede einzelne Person in einer solchen Menge gibt es weder eine Identität noch eine seriöse Gesamtzahl. Auch die Grenzen zwischen einem Eigennamen, einem Herkunftsort und einer Sippe bleiben in einzelnen Listen auslegungsabhängig. Wiederholte Anspielungen, unbestimmte Personen und andere Bibelkanons sind durch diese Bibliothek nicht lückenlos erfasst.

## Pflege und Datenformat

Die interne HTML-Ansicht und `Charakterbibliothek.json` enthalten denselben Datenstand. Das JSON-Feld `figuren` enthält alle Dossiers. Für neue Bildaufträge die stabile `id` und die Belegstelle der Phase verwenden. `aliases` enthält Namensvarianten, `phases` die Zeichenfassungen mit `label`, `ref`, `text`, `look`, `presence` und `reason`. `family` verknüpft nach Kategorie und Richtung auch weitere erzählerische Beziehungen. `artwork` verweist auf Nummern des Classic-Motivplans, `registerDesign` kennzeichnet ein nach festen Regeln erzeugtes Registerporträt.

Ausgewählte Parallelstellen zu den griechischen Fassungen stehen in `parallelRefs`. Sie zeigen den Vergleichstext auch dann, wenn die Identität zweier Namen offen ist.

Für die Überarbeitung zuerst die passende Quelldatei bearbeiten, etwa die [AT-Porträts](Portraets-AT.json), [NT-Porträts](Portraets-NT.json), [Altersbelege](Alter-Belegstellen.json), die [weiteren Lebensphasen](Altersnachtrag.json), [Szenenfiguren](Szenenfiguren.txt) oder [Figuren der Ergänzungsbücher](Ergaenzungsbuecher.json). Bildbezüge lassen sich über die [Motivnummern](Bildbezuege.txt) ergänzen. Gleichnamige Menschen haben eigenständige IDs. Gesonderte redaktionelle Zuordnungen dokumentiert der [Abgleich der Identitäten](identitaeten.py).

Im Projektstamm baut der folgende Befehl die Bibliothek mit Python 3 offline neu auf. Herkunft, Lizenz und die separate Aktualisierung der zugrunde liegenden Registerdaten sind beim Personenregister dokumentiert. [Import und Quellenstand](Quellen-Personenregister.md)

```sh
python3 -B Sources/Charakterbibliothek/bibliothek_bauen.py
```

Für die App-Kurzbiografien, Lebensstationen und Erläuterungen ist die Datei `Lesetexte.json` maßgeblich. Jeder Text ist über die stabile Figuren-ID zugeordnet. Geänderte Beschreibungen für die Bildredaktion lassen sich unabhängig davon in den Arbeitsquellen pflegen. Der Befehl erzeugt die Lesefassung im App-Verzeichnis. Nach Änderungen an Dossiers oder Bildtexten prüft `node --test scripts/test-figure-dossiers.cjs` den erzeugten Bestand, die Beziehungen, die Bildverweise und die Trennung von internen Arbeitsdaten und öffentlichen Texten. [Quelle der öffentlichen Lesetexte](Lesetexte.json)

Nach Änderungen an Bibelwortlaut, Figurenkennungen oder Namenszuordnungen die Bibliothek zuerst wie oben aufbauen. Anschließend die vier Namensindizes erzeugen und die Zitatlinks in die Dossiers übernehmen. Für die Zählung der historischen Ausgaben lädt der zweite Befehl beim ersten Lauf drei versionsgebundene Referenztabellen. Die Generatoren prüfen deren SHA-256-Prüfsummen. [Verwendete SIL-Verszählungen](https://github.com/sillsdev/libpalaso/tree/52360e007d7b92b613189bf7ea0e3cba161467e5/SIL.Scripture/Resources)

```sh
python3 -B scripts/build-figure-mentions.py
python3 -B scripts/build-edition-figure-mentions.py
python3 -B Sources/Charakterbibliothek/bibliothek_bauen.py
node --test scripts/test-figure-mentions.cjs
```
