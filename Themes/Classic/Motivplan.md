# Motivplan für die Bibel-App

Für neue und überarbeitete Figurenzeichnungen die passende Lebensphase und die familiären Bezüge vor dem Bildauftrag nachschlagen. Bei Rut und Noomi führen die Dossiers direkt zu den vorhandenen Bildreferenzen. [Charakterbibliothek](../../Sources/Charakterbibliothek/Charakterbibliothek.html) · [Hinweise für die Bildredaktion](../../Sources/Charakterbibliothek/README.md)

## Welche Bilder auf „Heute“ erscheinen

Der Classic-Bestand umfasst **187 nummerierte Illustrationen**. Mit den Motiven 165–187 kamen 23 neue Aquarelle hinzu. Sie begleiten unter anderem Advent, Karwoche und Ostern, zwei weitere Szenen aus der Rut-Reihe und die Erschaffung der Menschen als Gottes Ebenbild. Alle 187 Motive sind als PNG-Original, als optimiertes WebP für die App und als quadratische Bücherkachel vorhanden. In der durchsuchbaren Galerie lassen sich die Dateien einzeln öffnen. [Bildverzeichnis](motive/Bildverzeichnis.html) · [PNG-Originale](motive/originale/) · [App-Bilder](motive/app/) · [Bücherkacheln](motive/kacheln/) · [Produktionsprompts](motive/Produktionsprompts.json)

Die App wählt zuerst die Lesung. Für einen Einzelvers sucht sie die freigegebene Illustration, für eine längere Lesung die Szene mit der größten Überschneidung im Versbereich. Danach folgen ein Bild für den umgebenden Abschnitt, ein redaktionell geprüftes Motiv zu derselben Szene oder Bildsprache und das feste Buchbild. Für die Luther-Lesungen sind **195 Querbezüge** eingetragen. So zeigt Jesaja 25,8 dieselbe vorsichtige Berührung beim Abwischen einer Träne wie Offenbarung 21,4. Feste Werk- und Standardbilder decken weitere Quellen ab. [Stellen und Abschnitte](motive/stellen.json) · [Altes Testament](motive/lesungsmotive-at.json) · [Weisheitsbücher](motive/lesungsmotive-weisheit.json) · [Neues Testament](motive/lesungsmotive-nt.json)

| Auswahl in der ausgelieferten Fassung | Ausgewertete Lesungen bzw. Kalendertage | Verschiedene angezeigte Illustrationen |
| --- | ---: | ---: |
| Gesamter Katalog der Luther-Lesungen | 453 Lesungen | **139** |
| Erste Tageslesung 2027 · westlicher Kirchenkalender | 365 Tage | **125** |
| Erste Tageslesung 2027 · orthodoxer Kalender (julianisch) | 365 Tage | **124** |
| Erste Tageslesung 2027 · ohne kirchliche Festtage | 365 Tage | **127** |

Für diese Zahlen wurde jede Lesung mit ihrem vollständigen Versbereich durch die Bildauswahl der App geschickt. Für die drei Jahreswerte lieferte der Offline-Kalender an jedem örtlichen Datum die erste Tageslesung. Mehrfache Verwendungen derselben Bilddatei zählen pro Tabellenzeile einmal. Ein Beispiel ist der 2. Dezember 2026 im westlichen Kalender. Zu Jesaja 11,1–2 zeigt „Heute“ den grünen Trieb am alten Baumstumpf, Motiv 177. [Lesungskatalog](../../src/data/todayReadingCatalog.json) · [Tageskalender](../../src/data/todayCalendar.ts) · [Bildauswahl](../../src/data/classicArtwork.ts) · [Motiv 177 im Original](motive/originale/motif-177.png)

Für weitere Aufträge zählt auch die sichtbare Abwechslung zwischen zwei Tageslesungen. Rut und Boas auf der Tenne, der frische Trieb an der Rinde und das Wachs einer Honigwabe erzählen durch unterschiedliche Ausschnitte, Materialien und Lichtquellen. Die folgenden Gestaltungsregeln halten diese Vielfalt auch bei größeren Serien fest.

## Vier Standardbilder für die Lücken

Alle vier Bibelausgaben verwenden dieselbe Buchzuordnung. Eine genaue Versillustration folgt der Zählung und dem geprüften Inhalt ihrer Ausgabe. Die vier Standardbilder stehen für weitere Quellen ohne Werkbild oder später hinzukommende Bücher ohne Buchmotiv bereit. Beim Zurückkehren und beim Blättern durch einen langen Text behält die Stelle ihr Bild. Die vier Illustrationen sind als einzelne, textfreie Hochformate von 887 × 1774 Pixeln verfügbar. [Bildkatalog und Herkunft](../../bildkatalog.json)

Die [Buchbildliste](motive/buchmotive.json) umfasst alle 84 Buchkennungen der App. Für 1. Mose ist „Das erste Licht“ hinterlegt. Baruch verwendet „Jerusalem legt das Trauergewand ab“. Das Bild zu Baruch 6,7–8 in der Clementina bleibt der dortigen Stelle zugeordnet und dient auch als Buchmotiv für den griechischen Brief des Jeremia. Ester und Daniel teilen ihr Buchbild mit ihren griechischen Fassungen. Die Zusammenstellung der Schriften und Zusätze ist im [Bücherverzeichnis](../../Sources/Buecherverzeichnis.md) erläutert.

Ein bereits vorhandenes Motiv kann eine zweite Schrift begleiten, wenn sich die Verbindung am Text zeigen lässt. So stehen Papyrus und Schreibrohr für 3. Makkabäer 4,20, der Wettlauf für 4. Makkabäer 17,11–16 und die Waage als Sinnbild für das gerechte Urteil in Susanna. Diese Zuordnungen gelten für das Buch als Ganzes.

| Bild | Was es in die Serie bringt | Erzeugung |
| --- | --- | --- |
| [Wiese](standardbilder/wiese.jpg) | Gräser aus der Nähe. Halme und Zwischenräume tragen das Bild. | [Prompt](prompts/standard-wiese.txt) |
| [Wald](standardbilder/wald.jpg) | Blick nach oben ins Blätterdach. Stammachsen und Himmel wechseln sich ab. | [Prompt](prompts/standard-wald.txt) |
| [Gewebe](standardbilder/gewebe.jpg) | Nahsicht auf gefaltete Stoffbahnen. Die Formen entstehen aus Faser, Gewicht und Schatten. | [Prompt](prompts/standard-gewebe.txt) |
| [Wasser](standardbilder/wasser.jpg) | Senkrechter Blick auf Wasser und Kiesel. Durchsicht und Brechung geben dem Bild Tiefe. | [Prompt](prompts/standard-wasser.txt) |

Die vier Standardbilder zeigen Natur und handgewebtes Material ohne zeitgebundene Architektur. Das frühere Stadtbild ist mit seiner neuzeitlichen Häuserzeile und dem Regenschirm als [verworfener Entwurf archiviert](Archiv/Stadt-im-Regen/Herkunft.json). Ein literarisches Bild wie die zwei Ölbäume in Sacharja 4 erhält dagegen ein geprüftes Stellenmotiv. Die bisherigen Einzelmotive zu Psalm 23,1, 1. Korinther 13,13, Philipper 4,13, Johannes 14,6 und Psalm 119,105 sind bei der Planung berücksichtigt. Für Psalm 119,105 bleibt die redaktionelle Klärung des Wortlauts maßgeblich. [Bildablage](../../Bildablage.txt) · [Textquellen](../../Sources/README.md)

## Wie auch das hundertste Aquarell eigenständig bleibt

Das Verbindende sind Pigment, Papier, Lasur und lesbare Formen. Olivenbäume, mehrere Häuser mit Säulen am rechten Rand, ein geschwungener Weg durch Hügel, ferne blaue Berge und eine sichtbare Nachmittagssonne waren in der ersten Serie zu häufig. Solche Elemente kommen in den Auftrag, wenn die Stelle sie trägt. Für viele Motive genügt ein Tisch, eine Straße, ein Garten, eine Stofffalte oder die Oberfläche eines Gewässers.

| Vor jedem Auftrag festlegen | Varianten mit sichtbar unterschiedlichem Ergebnis |
| --- | --- |
| Umgebung und Horizont | Offene Ebene, Waldinneres, Hof, Stadtgasse, Haus, Werkstatt, Boot, Wasseroberfläche oder reine Nahsicht. Ein Innenraum lässt sich über Boden und Lichtöffnung erkennen. Bei einer Stadtszene können ein Marktkorb, dichtes Gedränge, abfließendes Wasser oder eine abgetretene Schwelle wichtiger sein als die Silhouette der Häuser. |
| Bildaufbau | Motiv links, rechts oder über die Vertikale verteilen. Mit Draufsicht, Gegenüber auf Augenhöhe, tiefer Sicht unter einem Werkzeug, hoher Sicht aus einem Fenster, Spiegelung oder engem Ausschnitt wechseln. Einen Horizont nur einplanen, wo er die Aussage trägt. |
| Licht | Quelle, Richtung und Kontrast getrennt angeben. Bedeckter Morgen, kühler Regenschimmer, Mondreflex, Herdfeuer, Werkstattfenster und Licht unter Laub haben je eine eigene Handschrift. Eine sichtbare Sonne bekommt einen begründeten Ort im Bild. |
| Personal und Blick | Einzelperson, Familie, Gruppe, Stadtmenge oder ein ganz menschenleeres Motiv wählen. Gesichter und Hände wechseln mit Profil, Rücken, maßvollem Abstand und Blick aus der Sicht einer handelnden Person. Alter, Körper und Rollen aus dem konkreten Geschehen entwickeln. |
| Farbe und Oberfläche | Zwei tragende Farbfamilien und eine Akzentfarbe wählen. Beispiele sind kühles Zinngrau mit Rostrot, Indigo mit Silber, Kreide mit Kornocker oder Blattgrün mit hellem Wasserblau. Unterschiedliche Körnung, nasse Lasur und trockene Pinselspur vermitteln Leinen, Metall, Moos, Stein und Holz. |

**Vor der Erzeugung.** Zuerst den Abschnitt samt Ausgabe lesen. Eine Handlung oder ein Bildwort benennen, das diese Stelle unverwechselbar macht. Dann Ort, Bildausschnitt, Schwerpunkt und Lichtquelle in den Prompt schreiben. Als Stilreferenz reicht ein Beispiel für Pinselstrich und Papier. Für Stoff, Wasser oder Blattwerk stehen passende Standardbilder als Malreferenz zur Verfügung. [Classic-Masterprompt](Classic_Masterprompt.txt)

**Bei einer Serie.** Die nächsten zwölf Aufträge nebeneinanderlegen und die letzten zwölf freigegebenen Motive dazunehmen. In einer gemischten Folge möglichst sechs verschiedene Umgebungen und vier Blickrichtungen verwenden. Wenn sich zwei benachbarte Bilder auf die gleiche Kurzbeschreibung reduzieren lassen („Person links vor sonniger Bergkette“), vor der Erzeugung eines davon neu komponieren. Erzählt eine echte Folge mehrfach am selben Ort, darf der Ort wiederkehren. Handlung, Blick und Bildgröße wechseln innerhalb der Folge.

**Nach der Erzeugung.** Die Bilder zuerst als kleine Kontaktübersicht betrachten, danach im echten Hochformat mit Herz, Lesezeichen, Teilen, Quellenzeile und langer Textseite prüfen. In der Miniatur fallen wiederholte Baumkronen, Fernberge, Sonnenpunkte und Architektur an derselben Stelle schneller auf. Zu den Katalog-Tags Ort, Bildgröße, Blickrichtung, Lage des Hauptmotivs, Lichtsituation und auffällige Nebenmotive eintragen. Das macht Wiederholungen auch bei tausend Bildern auffindbar. Eine Überarbeitung desselben Motivs erhält eine neue Revision. Ein eigenständiges Alternativmotiv für denselben Text erhält eine eigene Bild-ID. [Katalogregeln](../../Bildablage.txt)

### Ort und Zeit im Classic Theme

Jeder Auftrag bekommt den **Erzählort, den zeitlichen Rahmen und zwei sichtbare Anhaltspunkte**. Das können die Wand eines Hauses und das Gefäß auf seiner Schwelle sein. Eine Gasse in Jerusalem, ein Speicher in Ägypten und eine Werkstatt in Korinth erhalten jeweils ortsübliche Materialien. Für das erste Licht, ein Gebet oder eine Vision genügt oft das Bildwort selbst. Bei einer offenen Datierung lässt sich zum Beispiel eine nasse Wurzel zeichnen, ohne eine bestimmte Stadt zu rekonstruieren.

- **Bauten und Straßen.** Bei der Regen-Szene aus 1. Johannes genügen ein nasser Mantelsaum und die Schwelle einer antiken Gasse. Vorlagen für Stadtmauer, Dachform, Wege und Kleidung nach Region und Epoche auswählen. Neuzeitliche Mietshäuser, Schaufenster, Gaslaternen, Asphalt, Schirme mit Metallgestell und elektrische Lichtquellen gehören ins Ausschlussfeld des Prompts.
- **Geräte und Licht.** Die sichtbare Flamme braucht einen plausiblen Träger. Für Samuel in der südlichen Levante kann eine offene Tonschale mit Docht als Materialreferenz dienen. Für das neutestamentliche Haus in Matthäus 5 kommt eine kleine, gedeckte Öllampe mit Schnauze infrage. Bauform und Datierung lassen sich an Sammlungsobjekten vergleichen. [Öllampe aus Megiddo, Objekt 61](https://isac.uchicago.edu/sites/default/files/uploads/shared/docs/museum_highlights_1989.pdf#page=20) · [Herodianische Tonlampe, Teece Museum](https://teecemuseum.nz/collection-item/1245667/)
- **Texte und Gebräuche.** Bei einer Rolle die unbeschriftete Außenseite oder den Verschluss zeigen. Kleidung, Gefäße, Musikinstrumente und Geld nach dem Erzählzusammenhang auswählen. Heutige Zeremonialkleidung und mittelalterliche Kirchenräume führen beim frühen Judentum und Christentum in die falsche Zeit. Bei Festen und Gebet Details mit kundigen Leserinnen und Lesern prüfen.
- **Spätere Quellen.** Für Augustinus gibt sein spätrömisches Nordafrika um 400 n. Chr. den Rahmen. Die Jahreszahl 1914 bezeichnet die deutsche Übersetzung. Das bestellte Wasserbild funktioniert als poetische Nahsicht. [Zur Entstehung der Bekenntnisse in Hippo](https://assets.cambridge.org/97811070/09592/excerpt/9781107009592_excerpt.pdf#page=1)

Bei der Sichtprüfung zuerst den gesamten Bildrand auf zeitfremde Gegenstände prüfen, danach den Beschnitt als Bücherkachel und hinter dem Vers. Aus Psalm-, Daniel- und Esterfassungen eine eigene Zuordnung pro Ausgabe machen. Der Katalog hält Quelle, Prompt, Bildrevision und verwendete Referenzen fest. [Ausgaben und Zählweisen](../../Sources/Buecherverzeichnis.md)

## Historischer Bestand der ersten Motivserie

Die erste Produktionsserie umfasste **164 Illustrationen** (Motive 001–164). 153 davon erschließen alle 66 Bücher der Lutherbibel 1912. Zehn weitere zeigen Stellen aus der Menge-Bibel, der Septuaginta und der Vulgata. Eine Illustration begleitet das Augustinus-Zitat. Die fünf schon zuvor illustrierten Stellen sind im Bestand berücksichtigt.

Im [Bildverzeichnis](motive/Bildverzeichnis.html) lassen sich die erste Serie und ihre Ergänzungen nach Buch, Stelle oder Motiv durchsuchen. Jeder Eintrag öffnet das PNG-Original oder seine optimierte App-Fassung. Für die Bücherliste sind die Motive zusätzlich als kleine, quadratische Ausschnitte gespeichert. Für weitere Serien nach Buchabschnitten gibt es eine [Ausbaukarte](Ausbaukarte.md).

Eine **Erzählung** zeigt eine Handlung der Stelle, ein **Textbild** greift einen im Wortlaut vorhandenen Gegenstand oder Vergleich auf. **Bildsprache** kennzeichnet eine freie bildliche Übertragung. Die Kompositionsdetails sind künstlerische Vorschläge. Der angegebene Versbereich ist der Prüfbereich für die Redaktion. Bei der Freigabe nur diejenigen Einzelverse oder Abschnitte mit dem Motiv verknüpfen, die es tatsächlich trägt. Kontakte, historische Requisiten und örtliche Gegebenheiten können dabei genauer gefasst werden.

Die folgenden Koordinaten richten sich nach dem [lokalen Luther-1912-Text](../../src/data/luther1912.json). Überschriften sind in dieser Digitalisierung teilweise in den ersten Vers eingezogen. Bei Psalm 42 steht der Hirsch deshalb in der App in Vers 1, bei Psalm 84 das Schwalbennest in Vers 3. Ein gedrucktes Versverzeichnis kann bei denselben Worten andere Zahlen zeigen.

### Startserie · 38 Aufträge

Startserie für Erzählungen, Gebet, Trost, Gleichnisse und Feste. Die Motive liefern bewusst unterschiedliche Prüfbeispiele für die Heute-Ansicht.

| Fundstelle | Bildart | Motivauftrag |
| --- | --- | --- |
| 1. Mose 1,1–5 | Bildsprache | **Das erste Licht.** Eine schmale helle Zone bricht von der linken Bildkante ins tiefe Indigo der Wasserfläche. Zwei große Farbflächen tragen das Bild. |
| 2. Mose 2,3–6 | Erzählung | **Der Korb im Schilf.** Durch niedrige Halme auf die feuchte Flechtwand und die zum Korb gestreckte Hand blicken. Das Wasser spiegelt kühles Grün. |
| Rut 2,2–7 | Erzählung | **Rut beim Ährenlesen.** Die Kamera liegt auf Stoppelhöhe. Rut beugt sich in der Bildmitte, die Erntekolonne löst sich im hellen Staub auf. |
| Psalm 1,1–3 | Textbild | **Wurzeln am Bach.** Ufer im Anschnitt, einzelne nasse Wurzelfasern greifen in die Strömung. Das Blätterdach wirft gebrochene Flecken. |
| Jesaja 40,28–31 | Textbild | **Schwingen tragen.** Den Adler schräg unter seinem ausgebreiteten Flügel sehen. Lange Federn teilen ein großes Feld aus stahlblauer Luft. |
| Matthäus 5,14–16 | Textbild | **Licht für das Haus.** Eine kleine Tonlampe auf dem Leuchter erhellt an einer rauen Innenwand den Schatten mehrerer Menschen. |
| Markus 4,35–41 | Erzählung | **Der Sturm legt sich.** Blick von den nassen Bodenplanken längs der Bootswand, zwischen den Menschen ein Streifen plötzlich glatten Wassers. |
| Lukas 10,33–35 | Erzählung | **Der Samariter versorgt Wunden.** Sauberes Tuch und sorgsame Hände im Vordergrund, beider Gesichter auf Augenhöhe im Schatten. |
| Johannes 13,3–5 | Erzählung | **Die Fußwaschung.** Von oben auf Schüssel, umgegürtetes Tuch, Fuß und Hände blicken. Ein einziger Silberreflex sitzt im Wasser. |
| Apostelgeschichte 16,13–15 | Erzählung | **Lydia am Fluss.** Seitlicher Blick durch die Gesprächsrunde am Ufer. Purpur erscheint sparsam in Lydias Stoff, das Wasser bleibt blassgrün. |
| 3. Mose 19,9–10 | Textbild | **Der Rand des Feldes.** Von oben zieht die gebogene Erntelinie durchs Bild, ungeschnittene Halme reichen bis an den äußeren Rand. |
| 1. Samuel 3,3–10 | Erzählung | **Samuel hört den Ruf.** Auf Höhe seiner Schlafstätte liegt der Junge im Halbdunkel. In der Raumtiefe leuchtet die kleine Lampe. |
| Sprüche 15,1 | Bildsprache | **Die sanfte Antwort.** Zwei Menschen am selben Tisch, eine geballte Hand öffnet sich. Warme Holzfarben, zurückhaltendes Seitenlicht. |
| Prediger 3,1–8 | Textbild | **Zeit zum Nähen.** Einen Riss und die ersten verbindenden Stiche aus größter Nähe zeigen. Das Tuch fällt diagonal in helles Fensterlicht. |
| Jeremia 18,1–6 | Erzählung | **In der Töpferwerkstatt.** Die Wand eines missratenen Gefäßes sackt unter den Händen zusammen. Blick auf die Höhe der rotierenden Scheibe. |
| Matthäus 6,26 | Textbild | **Die Vögel unter dem Himmel.** Ein kleiner Schwarm im Seitenwind vor wolkigem Himmel. Die äußerste Flügelspitze schneidet links ins Bild. |
| Lukas 15,8–10 | Textbild | **Die wiedergefundene Silbermünze.** Ein Besenstrich legt den Münzrand am dunklen Lehmboden frei. Das Licht einer kleinen tönernen Öllampe fällt von links unten ein. |
| Johannes 2,6–9 | Erzählung | **Wasser beim Hochzeitsfest.** Am Rand eines großen Wasserkrugs fängt eine Kelle den ersten dunklen Rotton auf. Kühler Schatten im Hof. |
| 2. Korinther 4,7 | Textbild | **Der Schatz in irdenen Gefäßen.** Ein schlichtes Tongefäß liegt schwer in zwei Händen. Ein heller Saum im Inneren gibt dem dunklen Rand Tiefe. |
| Galater 6,2 | Bildsprache | **Einander tragen.** Zwei Personen nehmen gemeinsam einen schweren Korb vom Boden auf. Kompakter Bildausschnitt auf Hände, Seile und Füße. |
| Jakobus 3,3–5 | Textbild | **Das kleine Ruder.** Direkt über der Wasserlinie zieht das Steuerruder eine helle Spur. Der große Schiffsrumpf liegt nur angeschnitten im Blau. |
| Offenbarung 21,3–4 | Textbild | **Eine Träne abwischen.** Ein Tuch berührt vorsichtig eine Wange. Die Berührung und ein kleiner Lichtpunkt füllen ein stilles, warmgraues Bild. |
| Psalm 42,1–2 | Textbild | **Durst nach Wasser.** Der Hirsch hängt mit tiefem Kopf über einem schmalen Wasserlauf im dunklen Wald. Die Spiegelung trägt den unteren Teil. |
| 1. Mose 9,12–16 | Erzählung | **Der Bogen in der Wolke.** Ein nur teilweise sichtbarer Regenbogen steht in schwerem Regen über flachem Wasser. Farbgewicht hoch im Bild. |
| 2. Mose 16,13–18 | Erzählung | **Manna sammeln.** Blick dicht über den Boden auf feine Körnchen und mehrere sammelnde Finger. Nebliges Morgenlicht lässt den Tau glänzen. |
| Lukas 24,28–32 | Erzählung | **Das gebrochene Brot in Emmaus.** Den Augenblick am Tisch über die Schulter eines Jüngers zeigen. Krume und Blickwechsel bilden den Mittelpunkt. |
| Römer 12,15 | Bildsprache | **Mitweinen.** Zwei Menschen sitzen auf einer niedrigen Bank eng beieinander. Beide Gesichter im Seitenprofil, weiches Licht aus der Tür. |
| Markus 12,41–44 | Erzählung | **Die zwei kleinen Münzen.** Von der Seite eine geöffnete Hand kurz vor der Gabe zeigen. Die Menge bleibt in wenigen ruhigen Grauformen. |
| Johannes 20,14–17 | Erzählung | **Maria hört ihren Namen.** Zwischen nahen Gartenblättern wendet sich ihr Gesicht der Stimme zu. Kühle Frühe, der Hintergrund bleibt unscharf. |
| Psalm 139,13–16 | Bildsprache | **Geborgen wie ein Gewebe.** Eine Nahaufnahme ineinandergreifender Kett- und Schussfäden wächst aus dem Dunkel in warmes, seitliches Licht. |
| Matthäus 3,13–17 | Erzählung | **Die Taufe am Jordan.** Direkt von der Wasserlinie sind Jesu nasse Schultern, Johannes' Hand und hoch darüber die Gestalt einer herabkommenden Taube zu sehen. |
| Lukas 22,19–20 | Erzählung | **Brot und Kelch beim letzten Mahl.** Schräg über die schmale Tischplatte blicken. Eine Hand bricht Brot, das Gefäß darunter zeichnet einen kühlen Schatten. |
| Johannes 19,25–27 | Erzählung | **Gemeinschaft unter dem Kreuz.** Die Sicht bleibt auf der Augenhöhe der Mutter Jesu und des Jüngers. Das Kreuz liegt angeschnitten am linken Bildrand. |
| Markus 16,1–6 | Erzählung | **Am offenen Grab.** Vom Eingang nach innen blicken, die Salbgefäße nah im Bild, das helle Gewand im kühlen Felsraum. |
| Lukas 2,8–14 | Erzählung | **Die Nacht der Hirten.** Ein aufblickendes Gesicht und die Herde im Dunkel; ein breites, kühles Lichtband bricht durch die Nacht. |
| Jesaja 9,1–2 | Textbild | **Licht über dem Schattenland.** Eine Gruppe tritt aus tiefblauem Dunkel in eine breite, helle Fläche; ein flacher Weg tritt unter ihren Füßen hervor. |
| Lukas 15,20–24 | Erzählung | **Die Rückkehr des Sohnes.** Aus der Nähe das Gewicht des erschöpften Menschen in der Umarmung des Vaters zeigen. Das Tor bleibt im Anschnitt. |
| Psalm 46,1–3 | Textbild | **Zuflucht mitten im Aufruhr.** Tiefer Blick aus einer geschützten Felsspalte auf aufgewühltes Wasser draußen. Die schützende Kante bleibt groß und nah. |

### Den Bestand verbreitern · 68 Aufträge

Diese Serie erweitert die Auswahl um Handwerk, Recht, Weisheit, Klage, jüdisches Leben, verschiedene Formen der Gemeinschaft und neutestamentliche Briefe.

| Fundstelle | Bildart | Motivauftrag |
| --- | --- | --- |
| 1. Mose 11,3–8 | Erzählung | **Ziegel für Babel.** Aus der Tiefe eines engen Gerüstgangs nach oben schauen. Zurückgelassene Ziegel und halbfertige Lagen erzählen vom Abbruch. |
| 1. Mose 15,5 | Erzählung | **Abram zählt Sterne.** Ein Stück Zeltplane im unteren Anschnitt öffnet sich auf ein unregelmäßiges Sternfeld. Viel dunkle, klare Luft. |
| 1. Mose 21,17–19 | Erzählung | **Hagar sieht den Brunnen.** Aus ihrer Blickhöhe folgt der Blick einer Hand mit leerem Schlauch bis zum niedrigen Wasserrand. |
| 1. Mose 28,10–13 | Erzählung | **Jakobs Traum.** Ein Schlafender am Stein füllt den unteren Seitenrand. Die Leiter zieht als schmale, steile Diagonale in das Nachtblau. |
| 1. Mose 41,47–49 | Erzählung | **Josef lagert Korn ein.** Ein Getreidestrom fällt aus einem Korb in den Speicher. Ockergelbe Staubkörner stehen im seitlichen Streiflicht. |
| 2. Mose 3,2–5 | Erzählung | **Am brennenden Busch.** Eine abgelegte Sandale nah am Betrachter, dahinter Zweige mit Flammen und unversehrter Rinde. Das Feuer beleuchtet den Boden. |
| 2. Mose 15,20–21 | Erzählung | **Mirjams Handpauke.** Das hochgehobene Fell und die Bewegung der zweiten Hand bestimmen die Nahsicht; am Rand antworten weitere Spielerinnen. |
| 4. Mose 6,24–26 | Bildsprache | **Segen als Zuspruch.** Nahes Gegenüber auf Augenhöhe. Die Hände einer zweiten Person sind am Bildrand geöffnet, das Gesicht empfängt weiches Licht. |
| 4. Mose 17,7–9 | Erzählung | **Aarons blühender Stab.** Knospe, Blüte und Mandel an einem schlanken Zweig als botanische Nahstudie. Ruhiger grauer Grund. |
| 5. Mose 6,6–9 | Erzählung | **Worte im Alltag weitergeben.** Am Türpfosten sitzt ein Kind und hört einem Erwachsenen zu. Den Blickwechsel durch den kühlen Eingang rahmen. |
| Josua 4,4–8 | Erzählung | **Steine aus dem Jordan.** Hände stemmen nasse, schwere Steine an die Schulter. Unterschiedliche Oberflächen erzählen vom Flussbett. |
| Richter 6,36–40 | Erzählung | **Gideons Vlies.** Makroansicht einer Wollsträhne, aus der Wasser in eine Schale tropft. Das umgebende Erdreich bleibt in trockenem Ocker. |
| 1. Samuel 16,14–23 | Erzählung | **David spielt für Saul.** Zwischen gespannten Saiten hindurch sieht man eine zuvor verkrampfte Hand ruhig auf der Armlehne liegen. |
| 2. Samuel 9,10–13 | Erzählung | **Ein Platz an Davids Tafel.** Blick längs einer gedeckten Tafel zu Mefi-Boseth unter den Tischgästen. Die Falten der Gewänder rhythmisieren das Bild. |
| 1. Könige 17,12–16 | Erzählung | **Mehl und Öl in Sarepta.** Der Boden des fast leeren Mehltopfs und der schmale Glanz am Ölkrug im Fensterlicht. Hände bereiten den Teig. |
| 1. Könige 19,11–13 | Erzählung | **Elia am Eingang der Höhle.** Vom dunklen Felsinneren auf den gefalteten Mantelrand vor seinem Gesicht sehen. Draußen ruht der Staub. |
| 2. Könige 4,1–7 | Erzählung | **Die Krüge der Witwe.** Unterschiedlich große Gefäße staffeln sich über einen Fußboden. Ein dünner Ölstrahl verbindet zwei ihrer Öffnungen. |
| 1. Chronik 15,16 | Erzählung | **Musik für den Festzug.** Drei sich überschneidende Ausschnitte von Harfe, Saitenspiel und Zimbeln als zusammenhängender Blick in die Musikergruppe. |
| 2. Chronik 5,12–14 | Erzählung | **Der Klang im Tempelraum.** Helle Leinengewänder im unteren Bild, Lichtreflexe auf Metallinstrumenten und eine sich verdichtende Wolke lösen die oberen Konturen auf. |
| Esra 3,10–13 | Erzählung | **Freude und Weinen beim Grundstein.** Zwei Gesichter aus unterschiedlichen Generationen im engen Ausschnitt, der rohe Stein zwischen ihnen. |
| Nehemia 3,10–13 | Erzählung | **Die Stadtmauer wird ausgebessert.** Seitliche Nahsicht entlang verschieden hoher Mauerstücke, eine Kette von Händen reicht Steine weiter. |
| Ester 4,13–17 | Erzählung | **Esters Entschluss.** Ester empfängt die Nachricht im Innenraum. Die offene Tür im Hintergrund bleibt dunkel, ihr Gesicht ist ruhig zugewandt. |
| Hiob 38,8–11 | Textbild | **Dem Meer eine Grenze setzen.** Eine brechende Welle füllt von links die steile Bildfläche. Die dunkle Küstenkante hält dem Weiß stand. |
| Hiob 38,31–33 | Textbild | **Sternbilder.** Eine klare, tiefblaue Nacht gibt dichtem und losem Sternenlicht unterschiedliches Gewicht. Kein Landschaftshorizont. |
| Psalm 19,1–4 | Textbild | **Der Himmel erzählt.** Wolkenschichten in Zinnober, Grau und Blassblau füllen das ganze Hochformat. Ihr Wechsel führt den Blick nach oben. |
| Psalm 84,3 | Textbild | **Das Nest der Schwalbe.** Toniger Mauerwinkel dicht über einem Nest, winzige Schnäbel ragen gerade über den Rand. Licht fällt seitlich hinein. |
| Psalm 104,25–26 | Textbild | **Weite des Meeres.** Tiefenschichten in Türkis und Indigo, Tiere im Wasser und nur der flache Kiel eines vorbeiziehenden Schiffes darüber. |
| Sprüche 6,6–8 | Textbild | **Bei den Ameisen.** Aus Insektenhöhe sieht man eine Arbeiterinnenspur über ein umgeknicktes Blatt ziehen, jede trägt ein anderes Korn. |
| Sprüche 25,11 | Textbild | **Goldene Äpfel auf silbernen Schalen.** Die Rundung der Früchte und die Lichtkante des Schalenrands von schräg oben zeigen. Warmes und kühles Metall spiegeln einander. |
| Hoheslied 2,11–13 | Textbild | **Der Feigenbaum im Frühling.** Regennasse junge Feigen und Blattknospen im Gegenlicht. Ein einziger Ast schneidet diagonal in den Himmel. |
| Jesaja 2,4 | Textbild | **Eine Pflugschar entsteht.** Auf einem Amboss schlägt der Schmied eine Klinge um. Naher Ausschnitt auf Werkzeug, glühendes Eisen und Zunder. |
| Jeremia 32,9–14 | Erzählung | **Jeremias Kaufbrief wird verwahrt.** Mit Schnur gebundene, gerollte Urkunden gleiten in ein Tongefäß. Nur die Außenseite der Rollen zeigen. |
| Klagelieder 3,22–24 | Bildsprache | **Ein neuer Morgen in der Trauer.** Erstes kühles Licht berührt die zerbrochene Schwelle eines verlassenen Hauses. Eine Hand richtet ein Gefäß auf. |
| Hesekiel 47,6–9 | Textbild | **Der Fluss schenkt Leben.** Wechselblick zwischen Unterwasserhalmen, kleinen Fischen und überhängenden Wurzeln an der Wasseroberfläche. |
| Daniel 6,19–23 | Erzählung | **Daniel wird aus der Grube gerufen.** Aus dem Dunkel schräg nach oben auf die schmale Öffnung schauen. Eine ruhende Löwenpfote vorn im Schatten. |
| Hosea 11,3–4 | Textbild | **Gehen lernen.** Kleine Hände um zwei erwachsene Finger und unsichere erste Schritte. Tiefer Blick, diffuses Licht über schlichtem Lehmboden. |
| Joel 2,23–24 | Textbild | **Früh- und Spätregen.** Regentropfen dunkeln den Acker ungleichmäßig nach. Eine Getreidegarbe ganz vorn macht die Ernte sichtbar. |
| Amos 5,24 | Textbild | **Recht wie Wasser.** Aus der Nähe drängt ein ungehemmter Strom durch eine enge felsige Rinne. Kühles Licht bricht in der Gischt. |
| Jona 4,6–8 | Erzählung | **Jonas schwindender Schatten.** Unter einem breiten Blatt zeigt die Blattunterseite die Spur des Wurms. Harter Schatten fällt über Jonas Schulter. |
| Micha 4,4 | Textbild | **Unter dem eigenen Feigenbaum.** Blick von oben durch breite Blätter auf einen Menschen, der im gefleckten Schatten ungestört sitzt. |
| Habakuk 2,1 | Erzählung | **Die Nachtwache.** Eine einzelne Figur an der rauen Brustwehr, Blick hinaus in den Nebel. Die vertikale Mauerfläche bestimmt das Bild. |
| Sacharja 4,2–3 | Textbild | **Leuchter und zwei Ölbäume.** Eine nahe Ansicht gruppiert Flammen, Schalen und Zweige eng zusammen. Hier gehören die beiden Ölbäume ausdrücklich zum Text. |
| Matthäus 7,24–27 | Textbild | **Das Haus auf Fels.** Von unten an der Fundamentkante zeigt sich, wie Regenwasser am massiven Stein vorbeischießt. |
| Matthäus 13,31–32 | Textbild | **Das Senfkorn.** Eine einzige winzige Saat auf einer rauen Fingerkuppe, feines Seitenlicht. Eine freie Farbfläche macht den Größenunterschied fühlbar. |
| Matthäus 25,1–9 | Textbild | **Die Lampen der Wartenden.** Hände halten verschieden hoch brennende Dochte und ein Ölfläschchen. Die Szene lebt allein vom Licht der Flammen. |
| Markus 2,3–5 | Erzählung | **Das geöffnete Dach.** Blick der im Haus Wartenden nach oben. Durch staubige Luft wird ein Bett an Seilen herabgelassen. |
| Markus 6,38–44 | Erzählung | **Das geteilte Essen.** Zwischen Sitzenden auf grünem Gras folgt der Blick dem Brot von einer Hand zur nächsten. Der Korb steht angeschnitten links. |
| Lukas 1,39–45 | Erzählung | **Maria und Elisabeth begrüßen sich.** Profile zweier Frauen im Türrahmen eines Wohnhauses. Eine Hand hält die andere am Unterarm. |
| Lukas 2,6–7 | Erzählung | **In Windeln gewickelt.** Nah am Kopf der Krippe bilden gefalteter Stoff, Holzmaserung und Marias Hände einen stillen Raum für das Kind. |
| Lukas 5,4–7 | Erzählung | **Das schwere Netz.** Direkt am Bootsrand spannt sich nasses Tau. Im Wasser unter der Oberfläche blitzen silbrige Fischflanken auf. |
| Lukas 19,2–6 | Erzählung | **Zachäus im Baum.** Blick aus der Gasse durch die Blätter des Maulbeerfeigenbaums auf sein Gesicht. Das Gedränge darunter bleibt schemenhaft. |
| Johannes 4,7–14 | Erzählung | **Das Gespräch am Brunnen.** Über die Schulter der samaritanischen Frau zur gegenüberliegenden Brunnenkante blicken. Ihr Krug bleibt im Anschnitt. |
| Johannes 6,9–13 | Erzählung | **Gerstenbrote des Jungen.** Aus seiner Augenhöhe wandert der Blick von den Händen mit Brot und Fisch hinauf zu den Erwachsenen. |
| Johannes 15,4–5 | Textbild | **Weinstock und Rebe.** An der Verwachsungsstelle beginnt eine breite Weinranke; durchscheinendes Blattgrün füllt den Hintergrund. |
| Apostelgeschichte 2,1–4 | Erzählung | **Pfingsten im Haus.** Der Blick geht zwischen nach oben gewendeten Gesichtern hindurch auf einzelne flammenartige Lichtformen. |
| Apostelgeschichte 9,36–39 | Erzählung | **Die Kleider der Tabita.** In der Stube von Joppe heben Frauen ein genähtes Gewand hoch. Abgegriffene Säume und die Hände der Trauernden stehen scharf. |
| Römer 11,17–18 | Textbild | **Das eingepfropfte Reis.** Die Nahtstelle eines wilden Ölzweigs am Stamm als botanische Detailstudie, das Licht kommt flach von rechts. |
| 1. Korinther 12,18–22 | Bildsprache | **Viele Glieder.** Beim Aufrichten eines Gefäßes tragen Fuß, Schulter, Finger und Blick gemeinsam die Bewegung. Eine einzige menschliche Handlung. |
| 2. Korinther 3,2–3 | Bildsprache | **Der Brief auf dem Herzen.** Die unbeschriftete Außenseite eines gefalteten Papyrusbriefs ruht in einer offenen Hand. Der Blick liegt auf dem Gesicht des Empfängers. |
| Galater 5,22–23 | Bildsprache | **Frucht des Geistes.** Angeschnittene Frucht mit vielen Samen als stilles Detail. Helles Fruchtfleisch und die dunklen Kerne geben den Rhythmus. |
| Epheser 2,19–22 | Textbild | **Der Eckstein.** Aus niedriger Perspektive greifen zwei Mauerzüge am tragenden Stein ineinander. Die Fugentiefe wird im Seitenlicht lesbar. |
| Philipper 2,3–4 | Bildsprache | **Auf den anderen achten.** Vor einem engen Durchgang tritt eine Person zurück und lässt jemanden mit schwerer Last durch. Blick aus dem Durchgang. |
| Kolosser 3,12–14 | Bildsprache | **Sich mit Güte bekleiden.** Jemand legt einem frierenden Menschen einen Mantel um die Schultern. Nur Profil, Hände und gewebter Stoff im Ausschnitt. |
| 1. Thessalonicher 5,16–18 | Bildsprache | **Dank im Alltag.** Eine Familie hält vor einer einfachen Mahlzeit einen Augenblick inne. Tageslicht fällt durch die Wandöffnung auf die ruhenden Hände. |
| Hebräer 6,19 | Textbild | **Der Anker hält.** Ein Anker sitzt tief im trüben Grund, das Seil spannt sich schräg in eine helle Wasserzone. Blick unter die Oberfläche. |
| 1. Petrus 2,4–5 | Textbild | **Lebendige Steine.** Verschiedene unbearbeitete Steinformen werden zu einer tragenden Wand zusammengefügt. Eine Hand prüft den Sitz der letzten Lage. |
| 1. Johannes 3,17–18 | Bildsprache | **Liebe in der Tat.** An der Schwelle eines antiken Hauses teilt jemand im Regen seinen Wollmantel mit einem Durchnässten. Auf Augenhöhe bleiben Gesichter, Stoff und nasser Stein im Ausschnitt. |
| Offenbarung 22,1–2 | Textbild | **Wasser des Lebens.** Ein durchscheinender Fluss durchquert die Stadtmitte, von Blättern gerahmt. Wasserreflexe statt prachtvoller Palastfronten. |

### Thematische und literarische Lücken schließen · 47 Aufträge

Diese Aufträge erschließen auch die kleinen Propheten und kurzen Briefe. Weitere Varianten innerhalb stark gelesener Bücher ergänzen neue Perspektiven.

| Fundstelle | Bildart | Motivauftrag |
| --- | --- | --- |
| Obadja 1,3–4 | Textbild | **Das Nest in der Felskluft.** Blick senkrecht an einer schroffen Wand hinauf bis zu dem kleinen, hoch gelegenen Nest. Der Fels beherrscht den Bildraum. |
| Nahum 1,7 | Bildsprache | **Schutz am Tag der Not.** Im Eingang eines Felsunterstands kauert ein Reisender im Trockenen. Der Regen draußen zieht als schräger Schleier vorbei. |
| Zefanja 3,14–17 | Bildsprache | **Freude in Zion.** Drei Gesichter in einem dichten Stadtgedränge heben sich aus ruhig geriebenem Ocker. Ihre Blickrichtungen antworten einander. |
| Haggai 1,6 | Textbild | **Der löchrige Beutel.** Ein kleines Stück abgewogenes Silber fällt durch den beschädigten Saum eines Beutels. Enger Ausschnitt auf Faden, Silber und bewegten Stoff. |
| Maleachi 3,2–3 | Textbild | **Silber läutern.** Von der Seite auf einen kleinen Schmelztiegel und die Hand am Werkzeug sehen. Kühle Metallhaut gegen den glühenden Rand. |
| 2. Thessalonicher 3,7–9 | Bildsprache | **Arbeit bei Nacht.** Im abgeschatteten Raum beugt sich jemand über angefangene Arbeit. Die Lampe erhellt nur die Hände und das Werkzeug. |
| 1. Timotheus 6,17–19 | Bildsprache | **Reichtum teilen.** Ein gefülltes Vorratsmaß wandert über eine schlichte Ausgabe in viele mitgebrachte Schalen. Den Blick auf Höhe der Schalen halten. |
| 2. Timotheus 1,5 | Bildsprache | **Glaube über drei Generationen.** Lois, Eunike und Timotheus als erzählerisches Gruppenbild, drei Lebensalter verbunden durch ein ruhiges Gespräch. |
| Titus 3,13–14 | Bildsprache | **Für die Reise ausstatten.** In einer offenen Tür packt jemand ein Bündel mit Proviant für einen der Reisenden. Freundlicher Blick aus dem Halbdunkel. |
| Philemon 1,15–17 | Bildsprache | **Aufnahme als Bruder.** An der Schwelle begegnen sich zwei gleich große Figuren auf Augenhöhe. Der Gastgeber macht neben sich Platz. |
| 2. Petrus 1,19 | Textbild | **Das Licht am dunklen Ort.** Eine kleine Flamme findet ihren Widerschein an einer feuchten Innenwand. Der Schatten des Lampengriffs ist scharf. |
| 2. Johannes 1,12 | Textbild | **Lieber von Angesicht zu Angesicht.** Ein unbeschriebenes Papyrusblatt und ein kleiner Tintenbehälter aus Ton am seitlichen Tischrand, dahinter die erwartungsvoll offene Tür. |
| 3. Johannes 1,5–8 | Bildsprache | **Gäste aufnehmen.** Ein Gastgeber nimmt den staubigen Reisebeutel entgegen. Zwei Hände treffen sich am selben Tragriemen. |
| Judas 1,12–13 | Textbild | **Wolken ohne Wasser.** Dünne Wolkenfetzen eilen über rissigen, matten Boden; der Wind hebt nur Staub. Viel flache Leere zwischen beiden Ebenen. |
| 1. Mose 22,13 | Erzählung | **Der Widder im Gestrüpp.** Zwischen den Dornen löst sich der Bogen eines Horns aus dem Dickicht. Das Schafauge bleibt ruhig und klar. |
| 1. Mose 37,3–4 | Erzählung | **Der besondere Rock.** Das Kleidungsstück entfaltet sich am ausgestreckten Arm, dahinter beobachten die Brüder die Übergabe aus dem Schatten. |
| 2. Mose 13,21–22 | Erzählung | **Die Wolkensäule führt.** Am flachen Wüstenrand zieht der Zug in einer langen Spur an der Bildkante entlang. Eine hohe Wolkenform bestimmt die Vertikale. |
| 3. Mose 25,4–5 | Textbild | **Das Land ruht.** Zwischen alten Ackerfurchen blühen Wildpflanzen. Eine leere Furche führt aus der Nahsicht in eine weite, ebene Fläche. |
| 5. Mose 24,19 | Erzählung | **Die vergessene Garbe.** Von hinten auf die abziehenden Erntenden schauen; eine einzelne volle Garbe bleibt auffällig nah am linken Rand. |
| Richter 4,4–5 | Erzählung | **Debora unter der Palme.** Aus dem Kreis der Ratsuchenden sieht man ihre zugewandte Haltung. Nur einzelne Palmblatt-Schatten zeichnen den Boden. |
| 2. Könige 5,10–14 | Erzählung | **Naaman im Jordan.** Aus beinahe ebener Wasserperspektive löst sich eine Hand aus der braunen Flussoberfläche. Die Szene lebt vom Wasser auf der Haut. |
| Nehemia 8,1–3 | Erzählung | **Zuhören am Wassertor.** Die Darstellung begegnet der versammelten Menge von vorn. Junge und alte Gesichter wenden sich einer Stimme außerhalb des Bildes zu. |
| Hiob 39,26–29 | Textbild | **Der Raubvogel horstet hoch.** Mit Blick vom Horstrand fällt die Felsfläche fast senkrecht ab. Das scharfe Auge ist oben seitlich angeschnitten. |
| Psalm 8,3–4 | Textbild | **Mond und Sterne.** Vom dunklen Innenhof fällt der Blick hinauf auf den Mond und wenige Sterne. Zwei Dachkanten bilden einen schmalen Himmelsausschnitt. |
| Psalm 121,5–6 | Textbild | **Schatten an der rechten Hand.** In trockenem Mittagslicht erreicht ein kühler Schatten die Hand eines Reisenden. Füße und heller Staub bilden den Gegenpol. |
| Psalm 130,5–6 | Textbild | **Warten auf den Morgen.** Stadtwache im Profil; zwischen zwei Dächern ist erst ein winziger Streifen hellen Himmels zu erkennen. |
| Psalm 147,16–18 | Textbild | **Schnee wie Wolle.** Von oben auf frischen Schnee sehen, an dessen Rand bereits schmale Rinnsale hervorbrechen. Kaltes Weiß und dunkles Wasser. |
| Sprüche 11,1 | Textbild | **Die richtige Waage.** Seitliche Ansicht einer Balkenwaage mit zwei Schalen auf gleicher Höhe. Die Steinoberfläche der Gewichte bleibt matt. |
| Prediger 4,9–10 | Bildsprache | **Wieder auf die Füße kommen.** Tiefer Blick aus der Position des Gestürzten auf den ausgestreckten Unterarm des Helfenden. Regen sammelt sich in einer flachen Mulde des steinigen Wegs. |
| Hoheslied 8,6–7 | Textbild | **Wasser und Liebe.** Eine angeschwollene Strömung füllt fast die ganze Fläche, ein kleiner warmer Glutschein ist im rauen Vordergrund geschützt. |
| Jesaja 35,1–2 | Textbild | **Die Wüste blüht.** Einzelne leuchtende Blüten sitzen dicht am trockenen Sand, aus ihrer Höhe bleibt der Horizont fast unsichtbar. |
| Jeremia 17,7–8 | Textbild | **Der Baum in der Hitze.** Von der Uferböschung aus sieht man, wie Wurzeln eine schmale dauerhafte Wasserader erreichen. Warmes Erdreich über kühlem Grau. |
| Hesekiel 37,1–10 | Textbild | **Die Vision im Tal.** Weite Sicht über verstreute helle Knochenformen. Die Bewegung kommt als Wind über den Boden, in hellen Spuren im Staub. |
| Matthäus 13,45–46 | Textbild | **Die kostbare Perle.** Eine Hand hält die einzelne Perle zwischen Finger und Daumen gegen gedämpftes Licht. Der Marktstand liegt außerhalb des Bildes. |
| Markus 10,13–16 | Erzählung | **Jesus lässt die Kinder zu sich.** Blick auf Augenhöhe eines Kindes durch die Beine der Erwachsenen zu den geöffneten Armen in der Bildmitte. |
| Lukas 8,43–48 | Erzählung | **Eine Hand am Gewandsaum.** Auf Kniehöhe blickt man durch die bewegte Menge zur Hand der Frau. Bleiche Stadtsteine, farbige Stofffalten. |
| Johannes 11,32–36 | Erzählung | **Jesus weint mit den Trauernden.** Zwei einander zugewandte Profile in engem Ausschnitt. Die Palette ist kühl und sparsam, Tränen bleiben klein. |
| Johannes 21,9–13 | Erzählung | **Frühstück am Ufer.** Brot und Fisch über Kohlen in Nahsicht, dahinter tauchen nasse Füße auf. Das Glühen der Asche trägt das warme Licht. |
| Apostelgeschichte 18,1–3 | Erzählung | **Handwerk in Korinth.** Kräftige Kettfäden und ein dicht gewebtes Stück Stoff führen diagonal zu den arbeitenden Händen des Paulus und seines Gastgebers. Die lokale Lutherbibel nennt ihr Handwerk Teppichmachen. Gedämpftes Werkstattlicht. |
| Apostelgeschichte 27,39–44 | Erzählung | **An Land kommen.** Aus dem Wasser auf Arme sehen, die sich an Bretter und Wrackteile klammern. Hinter der schrägen Brandung öffnet sich die Bucht. |
| Römer 13,12 | Bildsprache | **Die Nacht ist vorgerückt.** Erstes graues Tageslicht liegt an der Kante einer offenen Lichtluke im antiken Wohnhaus. Der Blick fällt aus dem dunklen Innenraum nach draußen. |
| 1. Korinther 9,24–25 | Textbild | **Der Lauf in der Bahn.** Aus Bodenhöhe wirbelt der letzte Schritt eines Läufers Staub auf. Fußspuren im gestampften Boden führen den Blick entlang der geraden Laufbahn. |
| Epheser 4,14–15 | Textbild | **Hin und her geworfen.** Einen schwankenden Mast gegen zwei quer verlaufende Wellenzüge zeichnen. Kaltes, diffuses Licht macht den Wellengang fühlbar. |
| Philipper 4,6–7 | Bildsprache | **Anliegen im Gebet.** Auf einem engen Treppenabsatz öffnet ein Mensch beide Hände. Eine regennasse Steinstufe wirft das letzte Tageslicht von unten zurück. Das Gesicht bleibt ruhig. |
| Hebräer 12,1–2 | Textbild | **Die Last vor dem Lauf.** Ein Läufer legt einen schweren Überwurf ab. Der fallende Stoff füllt die eine Bildhälfte, die freie Bahn die andere. |
| Jakobus 1,23–25 | Textbild | **Blick in den Spiegel.** Ein Gesicht erscheint als weiche Reflexion auf einer polierten Metallscheibe; der Rand spiegelt das Fenster scharf. |
| Offenbarung 21,19–21 | Textbild | **Fundamente aus Edelsteinen.** Einen niedrigen Abschnitt der Stadtmauer als Folge unterschiedlich schimmernder Steinlagen zeigen, mit kühlem Licht von rechts. |

### Weitere Ausgaben und Quellen · parallel zum Ausbau

Diese Aufträge öffnen den Blick auf die deuterokanonischen und weiteren Schriften im Bücherregal. Die genannte Ausgabe bestimmt jedes Mal die Zählung. Das Augustinus-Zitat erhält eine Werkangabe. [Deutsche Menge-Bibel](../../src/data/editions/menge.json) · [Griechische Septuaginta](../../src/data/editions/septuaginta.json) · [Lateinische Clementina](../../src/data/editions/vulgata.json) · [Bekenntnisse, Übersetzung von Alfred Hofmann (1914)](../../Sources/augustinus-bekenntnisse-hofmann-1914-de.epub)

| Fundstelle | Bildart | Motivauftrag |
| --- | --- | --- |
| Tobit 5,16–17 · Menge | Erzählung | **Der Sohn bricht auf.** Aus der Haustür sieht man auf zwei fortgehende Reisende und den Hund an ihrer Seite. Anna bleibt nah im Schatten des Eingangs. |
| Judit 8,5–6 · Menge | Erzählung | **Judits Hütte auf dem Dach.** Im Wind bewegt sich Sacktuch an der einfachen Dachhütte. Judit sitzt in ihrem schlichten Witwengewand vor der Öffnung. |
| Weisheit 7,25–26 · Menge | Textbild | **Spiegel des Lichts.** Eine makellos polierte Metallscheibe fängt einen einzigen hellen Lichtstreifen auf und wirft ihn auf stumpfen Grund zurück. |
| Jesus Sirach 38,27 · Menge | Erzählung | **Der Siegelschneider.** Knapp über der Werkbank schneidet eine feine Spitze ein Blattornament in einen Siegelring. Der gebogene Finger hält das winzige Werkstück. |
| Baruch 5,1–2 · Menge | Textbild | **Jerusalem legt das Trauergewand ab.** Die Stadt als Personifikation im Wechsel zweier Stoffe; ein schweres Gewand sinkt, ein zweites wird um die Schultern gelegt. |
| 1. Makkabäer 4,48–50 · Menge | Erzählung | **Licht im wiederhergestellten Heiligtum.** Die erste Flamme eines frisch angezündeten Leuchters zeichnet einen kleinen Bogen Licht auf den Tisch dahinter. |
| 2. Makkabäer 2,23–26 · Menge | Bildsprache | **Die Mühe des Zusammenfassens.** Viele verschnürte Rollen und ein einziges neu gewickeltes Bündel liegen von oben gesehen auf der Arbeitsfläche. |
| Gebet des Manasse 1,9–12 · Menge | Textbild | **Das Knie des Herzens beugen.** Eine kniende Person füllt mit ihrer gebeugten Gestalt das Bild. Seitlich trifft ein schmaler Lichtreflex auf die eiserne Fessel. |
| Psalm 151,2 · Brenton, Altgriechisch | Textbild | **Davids Instrument.** Unter Spannung geführte Saiten und die Finger, die eine Saite stimmen, in engem, seitlichem Ausschnitt. Die Koordinate folgt dem griechischen Apptext. |
| Baruch 6,7–9 · Clementina, Latein | Textbild | **Vergoldet und stumm.** Eine vergoldete Statue in Seitenansicht, der bearbeitete Mund liegt im Streiflicht. Dieser Text ist in der Clementina in Baruch 6 eingebettet. |
| Augustinus, Bekenntnisse I,1 · Hofmann (1914) | Bildsprache | **Zur Ruhe kommen.** Eine unruhige, kreuzende Wellenspur geht in einer windgeschützten dunklen Wasserfläche in Ruhe über. Enge Draufsicht, milchiger Reflex am äußersten Rand. |
