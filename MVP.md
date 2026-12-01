# Bibel-App – MVP-Dokumentation

Stand: 1. Dezember 2026 · Entwurf 0.12

## Ziel
Eine Bibel-App zum Lesen, Durchsuchen und persönlichen Organisieren von Bibelstellen. Persönliche Daten aus dem Lesebereich bleiben zunächst auf dem Gerät.

## Plattformen und KI-Anbindung

- Die iOS- und Android-App teilen sich Oberfläche und Anwendungslogik in React Native mit Expo und TypeScript. Für Widgets nutzen wir Expo und ergänzen bei Bedarf Swift mit WidgetKit unter iOS oder Kotlin unter Android.
- Das Backend bindet die OpenAI API für den Bibel-Chat, die Sprachausgabe und die KI-Erstellung des Wochenbeitrags ein. Beide Apps verwenden dieselbe Backend-Schnittstelle.
- Wir bauen das Backend mit Python, FastAPI und PostgreSQL. Die API und die Datenbank laufen für die lokale Entwicklung in Docker Compose. [Technische Aufteilung](Produktplanung.md#technik)

## Erster Meilenstein auf dem iPhone

Wir entwickeln auf Philipps vorhandener Expo-App am Mac weiter und bauen mit Xcode zuerst für das eigene iPhone. Der Test läuft auf Deutsch mit der lokal gebündelten Lutherbibel 1912. Eine Person kann offline lesen, eine eigene Frage stellen, das Zitat in der Antwort im richtigen Kapitel öffnen und zurück zur Antwort springen. Für den Chat verwendet das Backend ein begrenztes Testbudget. Der volle MVP-Umfang folgt auf diese erste durchgängige Funktion. [Übergabe für den Mac](MAC-HANDOVER.md)

Die erste Veröffentlichung enthält ausschließlich Classic. Farben, Typografie, Abstände und Illustrationszuordnungen sind je Theme gebündelt, sodass später weitere Gestaltungen hinzukommen können. Modern und Kinder sind Designstudien. Wir stimmen Kontrast, Bildausschnitte und Schriftgrößen von Classic auf dem iPhone ab.

## Bisher vereinbarte Funktionen

### 1. Bibel lesen
- Bibeltexte in der App lesen und zu einzelnen Bibelstellen navigieren.
- Im Kapitel sind die Verse nummeriert und die gelesene Ausgabe ist erkennbar. [Vorschläge für Leser und Suche](Produktplanung.md#bibelleser-und-gespeicherte-stellen)

### 2. Lesezeichen
- Mehrere Lesezeichen an Bibelstellen setzen, verwalten und entfernen.
- Gespeicherte Lesezeichen zum direkten Wiederaufrufen von Lesestellen verwenden.
- Lesezeichen sind ein eigenständiges Konzept, unabhängig von Labels und Favoriten.

### 3. Labels
- Bibelstellen mit verschiedenen Labels versehen.
- Beispiele: „Das mag ich“ und „Das möchte ich noch mal lesen“.
- Labels dienen der inhaltlichen Kennzeichnung und sind keine Lesezeichen.

### 4. Textmarkierungen
- Bibelstellen farbig hervorheben (Highlighter-Funktion).

### 5. Persönliche Notizen
- Kurze Notizen an Bibelstellen hinterlegen.
- Notizen bei Bedarf aufklappen und lesen.

### 6. Likes und Favoriten
- Einzelne Verse über ein Herz-Symbol liken.
- Gelikte Verse unter Favoriten speichern und wieder aufrufen.
- Likes und Favoriten werden zunächst als zusammengehörige Funktion dokumentiert.

### 7. Suche
- Bibeltexte über Wörter und Schlagwörter durchsuchen.
- Gefundene Bibelstellen anzeigen und direkt aufrufen.

### Bibelstudium im Lesebereich
- Bibelstellen lesen, direkt markieren und persönliche Notizen dazu anlegen. Die bereits vorgesehenen Funktionen decken das persönliche Bibelstudium im MVP ab.

### 8. KI-Bibelchat

- Fragen in einem Chat der App stellen. Eine KI im Server-Backend beantwortet Fragen zur Bibel sowie religiöse und spirituelle Fragen mit Bibelbezug. Themenfremde Anfragen wie ein Wetterbericht erhalten einen kurzen Hinweis auf den Zweck des Chats.
- Der Chat gehört zur ersten MVP-Version. Als Textgrundlage sind das Alte und Neue Testament sowie die lateinische Vulgata vorgesehen. Die vorhandenen Ausgaben und die altgriechische Septuaginta stehen im [Quellenverzeichnis](Sources/README.md). Dort ist auch die spätere Einbindung von WiBiLex beschrieben.
- Der Chat öffnet standardmäßig als Textchat. Nutzende können im laufenden Gespräch zwischen Text und einem Live-Sprachgespräch mit gesprochener Eingabe und Antwort wechseln. Der bisherige Gesprächskontext bleibt beim Wechsel verfügbar.
- Wer eine zitierte Stelle antippt, sieht den Vers hervorgehoben im zugehörigen Kapitel und in der zitierten Ausgabe. „Zurück zum Gespräch“ führt direkt zur selben Antwort. [Gespräch und Vorlesen](Produktplanung.md#gespräch-und-vorlesen)
- Für die Umsetzung vorgeschlagen ist eine Suche im ausgewählten Textbestand. Der Server ruft zu jeder Frage passende Passagen ab. Die Antwort nennt Ausgabe und Fundstelle und kennzeichnet Auslegungen als solche. Bei fehlenden Belegen weist sie darauf hin.
- Die Regeln für Thema, Quellen und Antwortverhalten in einer `AGENTS.md` festhalten. Das Backend bindet diese Regeln ausdrücklich als System- oder Entwickleranweisung für das Chatmodell ein. Als zusätzliche Begrenzung sind eine serverseitige Prüfung des Themenbezugs und ein auf den ausgewählten Textbestand beschränkter Suchzugriff vorgeschlagen. [OpenAI zur Verwendung von Entwickleranweisungen](https://developers.openai.com/api/docs/guides/text)

#### Sprachausgabe im Bibelchat

- Chatantworten im MVP auch als Audio ausgeben. Im Textchat lassen sich Antworten vorlesen. Im Live-Sprachchat antwortet die KI direkt gesprochen. Die Stimme soll möglichst sonor, männlich, ruhig und erhaben klingen.
- Bei jeder Sprachausgabe erhält das Sprachmodell den Antworttext und eigene Regiehinweise zur Stimmung, Klangfarbe, Aussprache, Betonung, zu Tempo und Pausen. Für einzelne Abschnitte können unterschiedliche Hinweise mitgegeben werden. Ein Trostwort kann beispielsweise warm und behutsam klingen, ein Bibelzitat getragen und eine Erklärung ruhig und klar.
- Die Audioausgabe liest ausschließlich den Antworttext vor. Die Antwort bleibt in der App als Text verfügbar.

#### Lichtpunkte

- „Lichtpunkte“ ist der Arbeitsname für das Guthaben für Text- und Live-Sprachchats mit dem Backend. Ein Live-Sprachgespräch verbraucht mehr Lichtpunkte als ein vergleichbarer Textchat.
- Lichtpunkte lassen sich per In-App-Kauf nachladen. Das Monatsabo schreibt pro Abrechnungsmonat eine feste Menge gut. Zusätzliche Lichtpunkte sind über das Einladungsprogramm erhältlich.

### 9. Vorbereitung auf die Beichte

- Der Ablauf hilft, das eigene Gewissen zu prüfen, Worte für ein Gebet zu finden und einen konkreten nächsten Schritt zu wählen, etwa eine Entschuldigung oder Wiedergutmachung. Die Fragen lassen sich auf Wunsch still für sich beantworten.
- Die Begleitung kann katholisch, evangelisch, orthodox oder ohne Angabe einer Tradition erfolgen. In der katholischen Variante bereitet die App auf die persönliche Beichte beim Priester vor. Dort erfolgt die sakramentale Lossprechung.
- Persönliche Schilderungen sind freiwillig. Der erste Beichtablauf bleibt auf dem Gerät. Der Verlauf für Eingaben und Antworten ist standardmäßig ausgeschaltet. Vor einer Eingabe erklärt die App, wo sie verarbeitet wird. Die weitere Ausgestaltung folgt dem [Fachentwurf zur Beichtvorbereitung](alt/BEICHTE.md).

### 10. Startansicht „Heute“ und Fokusmodus

- Beim ersten Öffnen von „Heute“ zeigt die App einen zufällig ausgewählten Psalm oder eine andere Bibelstelle mit Fundstelle und Ausgabe. Wer kurz zu einer anderen Ansicht oder App wechselt und zurückkehrt, sieht dieselbe Stelle. Per Wischen lässt sich zum nächsten Inhalt wechseln. Die üblichen Bedienelemente sind zunächst sichtbar.
- Findet der Bildkatalog für diese Stelle ein passendes Motiv im gewählten Theme, erscheint es als Hintergrund. Der Text steht in einem ruhigen Bildbereich mit ausreichendem Kontrast. Bei längeren Abschnitten kann der Text unter dem Bild beginnen. Ohne passendes Motiv erscheint die Stelle auf der Lesefläche des Themes.
- Nach ungefähr sechs Sekunden ohne Interaktion blendet die Versansicht die Bedienelemente aus. Ein Tipp bringt sie zurück.
- Auf derselben Startansicht lassen sich der Wochenrückblick „Woche im Licht“ und spirituelle Zitate anzeigen. Bekannte und weniger bekannte Stimmen kommen infrage. Zu einem Zitat gehören Autor und Quelle. Ein Tagesrückblick ist eine weitere Idee. [Inhalte und Gestaltung von „Heute“](Produktplanung.md#inhalte-und-gestaltung-von-heute)

### 11. Bibelstellen teilen

- Verse und ausgewählte Textstellen mit ihrer Fundstelle über das Teilen-Menü des Geräts weitergeben, etwa an WhatsApp oder Instagram.
- Für bildbasierte Ziele lässt sich eine hochformatige Versgrafik erstellen. Die App legt den Text beim Export über ein Motiv. Das gespeicherte Motiv bleibt textfrei.
- Nach einem erkannten Screenshot öffnet sich in der App automatisch das Teilen-Menü. Vorgeschlagen ist, dafür das gerade sichtbare App-Motiv als Bild nachzubilden und den automatischen Ablauf auf Inhalte wie Verse und den Wochentext zu beschränken. [Ablauf für Screenshot-Teilen](Produktplanung.md#screenshot-teilen)

### 12. Widgets und Mitteilungen

- Widgets für den Startbildschirm und, auf unterstützten Geräten, den Sperrbildschirm anbieten. Das Tagesvers-Widget richtet sich nach dem Kalendertag, unabhängig vom Wischen auf „Heute“. Es zeigt auch dann den aktuellen Tagesvers, wenn die App mehrere Tage geschlossen war. Ein Tipp öffnet die angezeigte Bibelstelle im Leser. [Apple WidgetKit](https://developer.apple.com/documentation/widgetkit/developing-a-widgetkit-strategy) · [Android Developers](https://android-developers.googleblog.com/2025/03/widgets-on-lock-screen-faq.html)
- Die App kann Mitteilungen zum Vers des Tages und Gebetserinnerungen senden. Nutzende können die Arten von Mitteilungen auswählen und die Uhrzeit für Gebetserinnerungen einstellen.

### 13. Wöchentlicher Beitrag „Woche im Licht“

- Im Backend erstellt die KI einmal pro Woche einen Beitrag zum aktuellen Weltgeschehen auf Basis nachvollziehbarer Nachrichtenquellen. Die App zeigt den Beitrag an. Er soll in höchstens fünf Minuten lesbar sein.
- Der Text ordnet ausgewählte Ereignisse aus christlicher Glaubensperspektive ein und bietet ruhige, hoffnungsvolle Orientierung für den Alltag. Ein kurzer Gebetsimpuls oder eine Frage zum Nachdenken kann den Beitrag abschließen. Quellen und geistliche Einordnung sind klar erkennbar.
- Ein kleines Symbol in der App zeigt an, wenn ein neuer Wochenbeitrag verfügbar ist. „Woche im Licht“ ist der Arbeitsname.

### 14. Einladungen und Prämien

- Sobald eine eingeladene Person erstmals die Bezahlversion freischaltet, bekommt die einladende Person pro erfolgreicher Einladung ein festes Kontingent Lichtpunkte. Auch die eingeladene Person erhält einen Lichtpunkte-Bonus.
- Kündigt die eingeladene Person, verfällt der noch ungenutzte Teil des zugehörigen Bonus der einladenden Person. Pro Einladung wird der Bonus einmal vergeben.
- Bei fünf erfolgreichen Einladungen kommt ein kostenloser Abomonat dazu, bei zehn kommen drei kostenlose Monate dazu. Die Aboprämien gibt es zusätzlich zu den Lichtpunkten. [Buchung und Meilensteine](Produktplanung.md#einladungen-und-lichtpunkte)

### 15. Abzeichen und Fortschritt

- Abzeichen würdigen tägliche Serien, betrachtete Verse, gelesene Kapitel, Bibelstudium, Markierungen und Notizen, Likes, geteilte Verse und erfolgreiche Einladungen. Im Profil ist der Fortschritt zum nächsten Abzeichen sichtbar.
- Der [Abzeichenkatalog](Produktplanung.md#abzeichen-und-fortschritt) enthält die vorgeschlagenen Stufen und Zählregeln.

### 16. Onboarding

- Nach dem Willkommensbildschirm fragt die App nach gewünschter Anrede, Alter und Glaubensrichtung, nach religiösen Zielen sowie nach Vorlieben für Widgets, Sperrbildschirm, Mitteilungen und „Woche im Licht“.
- Die App fragt außerdem, wie Nutzende auf sie aufmerksam geworden sind. Nach dem Onboarding öffnet sich „Heute“ mit einer zufällig ausgewählten Bibelstelle. [Bildschirme und Vorgaben](Produktplanung.md#onboarding)

### 17. Käufe wiederherstellen

- **„Käufe wiederherstellen“ ist Pflicht im MVP.** Nach einer Neuinstallation oder einem Gerätewechsel im selben Store stellt die App mit dem ursprünglichen Store-Konto ein gültiges Abo wieder her. Das Backend ordnet das dazugehörige Guthaben anhand der bestätigten Käufe zu.
- Auch separat gekaufte und noch verfügbare Lichtpunkte müssen ohne laufendes Abo wiederherstellbar sein. Die App stellt den aktuellen Guthabenstand her. Eine wiederholte Wiederherstellung erzeugt keine neue Gutschrift. [Ablauf und Prüffälle](Produktplanung.md#käufe-wiederherstellen)

## Mögliche spätere Erweiterungen

- **Lesezeit mit App-Sperre.** Nutzende wählen freiwillig andere Apps und ein persönliches Ziel für ihre Zeit mit Bibellesen oder Bibelstudium. Die ausgewählten Apps bleiben bis zum Erreichen des Ziels gesperrt, sofern die Plattform dies unterstützt. Umsetzung und Zielmessung werden für eine spätere Version geprüft.

## Speicherung und Abgrenzung
- Der Einstieg und die Wiederherstellung im ursprünglichen Store sind ohne separates App-Konto vorgesehen. Die App kann Käufe und Guthaben einem internen Profil zuordnen.
- Lesezeichen, Labels, Markierungen, Notizen und Favoriten zunächst lokal speichern.
- Für den KI-Bibelchat werden Fragen serverseitig verarbeitet. Im ersten iPhone-Test besteht der Gesprächskontext nur während der Sitzung. Notizen und Markierungen bleiben lokal. Vor dem Senden persönlicher Text- oder Spracheingaben erklärt die App die Weitergabe an OpenAI und holt die ausdrückliche Zustimmung ein. Die Aufbewahrung beim Anbieter wird für die eingesetzte API-Konfiguration gesondert geprüft.
- Kein Notizexport im bisherigen MVP-Umfang vorgesehen.

## Noch offene Entscheidungen
- Hosting außerhalb des lokalen Netzes, Höhe des Testbudgets und unterstützte Mindestversionen von iOS und später Android. Modell und iOS-Version des ersten Testgeräts sowie Apple-Entwicklerteam und Zuordnung der Bundle-ID sind beim Mac-Start zu prüfen.
- Ausgaben und Nutzungsrechte für zusätzliche Texte über die Lutherbibel 1912 hinaus.
- Genaue Navigation, Suchlogik, Label-Verwaltung und Markierungsfarben.
- Ob mehrere Labels gleichzeitig an derselben Stelle vergeben werden können.
- Ob Likes und Favoriten dauerhaft eine gemeinsame Funktion bleiben.
- Reihenfolge und Mischung der weiteren Inhalte auf „Heute“ sowie Formate und Motive beim Teilen.
- Inhalt und Umfang eines möglichen Tagesrückblicks.
- Welche Textausgaben und ergänzenden Quellen der Chat nutzt und wie er unterschiedliche Auslegungstraditionen darstellt.
- Ob es nach dem ersten iPhone-Test eine freiwillige, sitzungsübergreifende Chat-Historie mit Löschfunktion geben soll.
- Welche Stimme und welche Sprachsynthese eingesetzt werden und wie das Vorlesen im Textchat ausgelöst wird.
- Paketgrößen, Preise, monatliches Kontingent und Abrechnungseinheiten für Lichtpunkte sowie die Höhe der beiden Einladungsboni.
- Vor dem Verkauf den Wiederherstellungsweg für separat gekaufte Lichtpunkte ohne aktives Abo erproben, zunächst mit einem freiwillig angelegten Wiederherstellungscode. Die endgültige Lösung folgt nach Tests auf einem neuen iPhone und nach Neuinstallation. Freiwillige Anmeldung und Synchronisation zwischen iOS und Android sind mögliche spätere Erweiterungen.
- Einlösung der Aboprämien je Store und Bestätigung, ob die Monatsprämien bei fünf und zehn Einladungen addiert werden.
- Ablauf und Veröffentlichungstag für „Woche im Licht“.
- Ob die erste Version eine Hörbibel mit fertigen Kapitelaufnahmen enthält. Die geprüften Aufnahmen und Produktionsoptionen stehen in den [Notizen zur Bibelvertonung](Sources/README.md#bibelvertonung-für-die-app).

Diese Dokumentation hält den bisherigen Gesprächsstand fest. Offene Entscheidungen sind noch nicht als Anforderungen beschlossen.
