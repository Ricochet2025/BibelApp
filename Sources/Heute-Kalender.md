# Leseplan für „Heute“

Die App bestimmt die Bibelstelle aus dem örtlichen Datum und der gewählten Kalenderordnung. Wer „Heute“ morgens und abends öffnet, liest dieselbe Stelle. Text, Begründung und Zuordnung zu den Festen sind im App-Paket enthalten. Der Kalender greift weder auf einen Server noch auf die Bilderauswahl zu.

## Kalender wählen

Beim Einrichten und später unter **Profil → Kalender für den Tagesvers** stehen drei Möglichkeiten zur Wahl.

| Wahl | Was sich auf „Heute“ ändert |
| --- | --- |
| Westlicher Kirchenkalender | Advent und Weihnachten, Epiphanias, Passions- und Osterzeit, Himmelfahrt, Pfingsten, Erntedank nach dem in Deutschland verbreiteten Termin sowie Jahreswechsel erhalten eigene Lesungen. |
| Orthodoxer Kalender (julianisch) | Die Weihnachtsfastenzeit, die Geburt Christi und Theophanie folgen dem alten julianischen Kalender. Große Fastenzeit, Karwoche, Pascha, Himmelfahrt und Pfingsten folgen dem orthodoxen Ostertermin. |
| Ohne kirchliche Festtage | Der fortlaufende Plan und seine biblischen Erzählreihen bestimmen die Bibelstelle an jedem Tag des Jahres. |

Voreingestellt ist der westliche Kalender. Die Auswahl der Glaubenstraditionen verändert diese Einstellung nicht. Wer den freiwilligen Profilabgleich aktiviert hat, synchronisiert auch die Kalenderwahl. Auf Geräten mit einem älteren Profil ergänzt die App den Standardwert. Eine ältere App kann ihre bekannten Profilfelder weiterhin ändern, ohne die gespeicherte Kalenderwahl zu überschreiben.

## Der fortlaufende Plan

Die Lesungen stehen mit stabiler Kennung, Buch, Kapitel, Versbereich und Begründung im [Lesungskatalog](../src/data/todayReadings.ts). Der [Kalender](../src/data/todayCalendar.ts) zählt die zivilen Tage ab dem 1. Januar 2026. In der nach Büchern sortierten Liste der Einzelimpulse springt er mit jedem Tag ungefähr 38 Prozent des Katalogs weiter. Die Schrittweite ist zur Zahl der Einträge teilerfremd. Dadurch hat jeder Einzelimpuls genau einen Platz pro Umlauf. Der 29. Februar erhält einen eigenen Tag. Die Folge läuft über Silvester hinweg weiter. Sommerzeit und Uhrzeit verschieben die Zuordnung nicht.

Die Feiertagslesung ersetzt die reguläre Lesung auf dem betreffenden Datum. Anschließend läuft der Kalender an seiner vorgesehenen Stelle weiter. Die Tageszuordnung ist innerhalb derselben Fassung des Katalogs reproduzierbar.

## Zwei Erzählreihen im Alltag

Die beiden Reihen erscheinen in allen drei Kalendern. „Teil 1 von 4“ bis „Teil 4 von 4“ zeigen, wo man in der Erzählung steht. Während der Reihe pausieren die Einzelimpulse. Die acht reservierten Lesungen kommen im regulären Umlauf ausschließlich als Teil ihrer Reihe vor. Sollte eine spätere Erweiterung einen Festtag auf einen dieser Tage legen, hat der gewählte Festkalender Vorrang.

| Datum | Reihe | Weg durch die Erzählung |
| --- | --- | --- |
| 14. bis 17. Juli | Die Schöpfung | Es wird Licht (1. Mose 1,3–5), die Erde bringt Pflanzen hervor (1,11–12), die Menschen werden Gottes Ebenbild genannt (1,26–27), der siebte Tag wird gesegnet (2,2–3). |
| 15. bis 18. September | Rut und Noomi | Rut verspricht Noomi zu bleiben (Rut 1,16–17), Boas würdigt ihre Treue (2,10–12), Rut bittet um seinen Schutz (3,9–11), die Frauen von Bethlehem freuen sich mit Noomi über das Kind (4,13–15). |

## Lesefolgen rund um die Feste

Die Redaktion hat die Bibelstellen für die App ausgewählt. Offizielle liturgische Lesebücher der einzelnen Kirchen haben eigene Leseordnungen. Die folgende Übersicht verwendet die Verszählung der in der App gebündelten Lutherbibel 1912.

| Anlass | Redaktionelle Lesung oder Folge |
| --- | --- |
| Advent | An den vier Sonntagen folgen Sacharja 9,9, Jesaja 40,3, Jesaja 35,1–2 und Lukas 1,30–33. An den ersten drei Mittwochen ergänzen Jesaja 11,1–2, Jesaja 40,9 und das Magnificat in Lukas 1,46–47 die Reihe. Fällt der vierte Advent auf den 24. Dezember, erscheint die Lesung für Heiligabend. |
| Orthodoxe Weihnachtsfastenzeit | Sechs Impulse im Wochenabstand beginnen am 15. November julianisch. Die Reihe führt von Jesajas Hoffnung auf den Spross aus Isais Stamm bis zu Marias Lobgesang. |
| Weihnachten und Erscheinungsfest | Die Botschaft an die Hirten, Johannes 1,14 und Jesaja 9,6 begleiten den Vorabend und die beiden Weihnachtstage. Am westlichen Epiphanias folgen die Weisen dem Stern. Zur orthodoxen Theophanie steht die Taufe Jesu in Matthäus 3,16–17 im Mittelpunkt. |
| Fastenzeit | An Aschermittwoch beziehungsweise am ersten Montag der Großen Fastenzeit eröffnet Joel 2,13 die Reihe. An den folgenden fünf Sonntagen führen Psalm 51,12, Jesaja 58,6–7, Matthäus 6,21, Johannes 12,24 und Psalm 130,1–2 von der Umkehr bis zum Gebet aus der Tiefe. |
| Karwoche | Palmsonntag zeigt den Einzug in Jerusalem. Am Mittwoch folgt Micha 6,8. Von Donnerstag bis Samstag stehen Jesu Gebot der Liebe, seine letzten Worte und die Sabbatruhe im Mittelpunkt. |
| Ostern und Osterzeit | Matthäus 28,5–6 führt zum leeren Grab. Am Montag erinnern Lukas 24,28–32 an das Brotbrechen in Emmaus. Am ersten Sonntag danach führt 1. Petrus 1,3–5 von der Auferstehung zur Hoffnung der Gemeinde. Vier weitere Sonntage sprechen von Frieden, Auferstehung und Freude. |
| Himmelfahrt und Pfingsten | Der Ostertermin bestimmt Himmelfahrt am Donnerstag 39 Tage später und Pfingsten 49 Tage später. Es folgen Apostelgeschichte 1,9–11, Apostelgeschichte 2,1–4 und am Montag Römer 8,14. |
| Erntedank und Jahreswechsel | Der westliche Kalender zeigt Psalm 107,1 am ersten Sonntag im Oktober. Psalm 90,12 beschließt das Jahr und der Segen in 4. Mose 6,24–26 eröffnet das neue. |

**Beispiele.** 2026 fiel Ostern westlich auf den 5. April und orthodox auf den 12. April. Im Jahr 2025 fielen beide Ostertermine auf den 20. April. Nach dem julianischen Festkalender fällt der 25. Dezember in diesem Jahrhundert gegenwärtig auf den 7. Januar des bürgerlichen Kalenders. Einige orthodoxe Kirchen feiern Feste mit festem Datum nach einem anderen Kalender. Die App bezeichnet die angebotene Variante deshalb ausdrücklich als julianisch.

## Quellen für die Termine

- Die westlichen Festkreise und die Adventssonntage beschreibt die Evangelische Kirche in Deutschland. [Feste feiern](https://www.ekd.de/Feste-feiern-10805.htm) · [Adventszeit](https://www.ekd.de/advent-ist-im-dezember-advent-52020.htm)
- Den in Deutschland verbreiteten Termin für Erntedank erläutert die EKD. [Erntedank](https://www.ekd.de/Erntedank-Basiswissen-Glauben-65579.htm)
- Das U.S. Naval Observatory erläutert Osterrechnung, Kirchenkalender und die Abstände der beweglichen westlichen Feste. [The Date of Easter](https://aa.usno.navy.mil/faq/easter) · [Selected Christian Observances](https://aa.usno.navy.mil/data/christian_observances)
- Die Orthodox Church in America beschreibt die Festinhalte, Fastenzeiten und beweglichen Daten. [The Church Year](https://www.oca.org/orthodoxy/the-orthodox-faith/worship/the-church-year/church-year) · [Fasting Seasons](https://www.oca.org/liturgics/outlines/fasting-fast-free-seasons-of-the-church) · [Lenten and Paschal Cycle](https://www.oca.org/fs/paschal-cycle)

Die [Kalendertests](../scripts/test-today-calendar.cjs) prüfen mehrere Osterjahrgänge, Weihnachten über die Jahresgrenze, den Schalttag und die drei Profiloptionen.
