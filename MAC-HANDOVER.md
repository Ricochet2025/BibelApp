# Auf dem Mac weiterarbeiten

## 6. Dezember 2026 · Build 16

„Bibel-App Test“ 1.0.0 (16) ist auf Saschas iPhone 16 Pro installiert und gestartet. Der Sprachchat pausiert das Mikrofon während der Antwort und spielt die Onyx-Aufnahme über denselben Audioplayer wie „Anhören“. Nach dem letzten Ton oder einem Tipp auf „Unterbrechen“ wird das Mikrofon wieder aktiv. Die freundliche, sonore Grundstimme bleibt auch bei wechselnder Sprechweise erhalten. Jede gesprochene Antwort lässt sich im Verlauf in ihrer Originalaufnahme erneut anhören.

Ein separater Test mit dem Audioplayer aus Build 16 spielte auf diesem iPhone nach dem Wechsel aus dem Mikrofonmodus zwei Testaufnahmen und anschließend die erste erneut ab. Alle drei Durchgänge erreichten das Ende mit messbarem Pegel am eingebauten Lautsprecherausgang. Die Chatoberfläche wurde mit zwei simulierten Sprachbeiträgen und einer fehlenden Aufnahme geprüft. Der persönliche Höreindruck im Gespräch steht noch aus.

## 6. Dezember 2026 · Build 15

„Bibel-App Test“ 1.0.0 (15) ist auf Saschas iPhone 16 Pro installiert und gestartet. In der Begleitung öffnet der runde Button mit vier Balken den Sprachchat. Während die Antwort entsteht, kreist ein Lichtpunkt um das Kreuz. „Beenden“ löscht das Gespräch und öffnet „Heute“. Bei erschöpftem Testkontingent zeigt die App einen allgemeinen Verfügbarkeitshinweis.

Der Sprachchat kann eine KI-Aufnahme auch bei ausgefallener Mikrofonerkennung abspielen. Fehlt die Aufnahme, liest iOS den Antworttext vor. Im Simulator lief eine echte, 7,35 Sekunden lange KI-Aufnahme bis zum Ende über den Lautsprecherausgang. Auch das Vorlesen mit der deutschen Gerätestimme wurde dort abgeschlossen. Die hörbare Wiedergabe am physischen iPhone ist noch offen.

## 6. Dezember 2026 · Build 14

„Bibel-App Test“ 1.0.0 (14) wurde auf Saschas iPhone 16 Pro installiert. Die Versionsabfrage am Gerät und der Start waren erfolgreich. Unter „Profil → Chat & Sprache“ lassen sich die Freigabe zur Übermittlung an OpenAI sowie die optionalen religiösen Sichtweisen bis zum Widerruf speichern. Neue Installationen erreichen diese Einstellungen im Onboarding.

Im Chat öffnet „Sprachchat“ das Gespräch mit lokaler deutscher Spracherkennung und einer serverseitig erzeugten Stimme. Beim Sprechen der KI zeigt das Kreuz den Wiedergabepegel. Der gemeinsame Textverlauf bleibt beim Wechsel des Modus erhalten. 31 Backendtests einschließlich PostgreSQL, drei Profilspeichertests, TypeScript und Expo-Lint waren erfolgreich. Das Sprachmodell war mit dem Projektschlüssel erreichbar. Das erste hörbare Gespräch auf dem iPhone bleibt dem Gerätetest vorbehalten.

## 6. Dezember 2026 · Build 13

„Bibel-App Test“ 1.0.0 (13) ist auf Saschas iPhone 16 Pro installiert. Xcode hat die Buildnummer auf dem Gerät bestätigt und die App geöffnet.

„Heute“ teilt die sichtbare Versseite mit Motiv, Wortlaut und Fundstelle als PNG. Das iOS-Sperrbildschirm-Widget öffnet die vollständige Tageslesung. „Buch auf einen Blick“ enthält deutsche Offline-Texte für alle 267 Bucheinträge der vier Ausgaben. [Widget einrichten](Sources/Sperrbildschirm-Widget.md) · [Buchüberblicke](Sources/Buchueberblicke.md)

Nach neun belegten Zusammenführungen sind 3.865 Figurendossiers durchsuchbar. Die alten Links funktionieren weiterhin. Der Bibelchat verwendet für diese Personen dieselben Quellen und unterscheidet mögliche Namensgleichheit von einer durch die Textstelle belegten Zuordnung. [Quellen des Personenregisters](Sources/Charakterbibliothek/Quellen-Personenregister.md)

## 2. Dezember 2026 · Build 6

Auf Saschas iPhone 16 Pro ist „Bibel-App Test“ 1.0.0 (6) installiert. Xcode hat die Buildnummer auf dem Gerät bestätigt. Beim anschließenden Startversuch war das iPhone gesperrt. Der Gerätebuild verwendet die bisherige lokale Testkennung. Das signierte Installationspaket liegt neben dem Repository unter `iPhone-Build/Bibel-App-1.0.0-6.app`.

Am 2. Dezember zeigt der voreingestellte westliche Kalender Jesaja 11,1–2 mit dem neuen Bild „Ein Reis aus dem Stamm“. Im iPhone-17-Pro-Simulator blieben Bildausschnitt, Wortlaut der sichtbaren Seite und Position der Quellenzeile beim Ausblenden und erneuten Aufrufen der Bedienung stabil. Die Quellenangabe öffnete das Kapitel und der Rücksprung führte zur selben Lesung. [Heute mit Bedienung](App-Ansichten/Build-6/Heute-mit-Bedienung.png) · [Heute im Fokus](App-Ansichten/Build-6/Heute-ohne-Bedienung.png)

Der Offline-Leseplan enthält 453 Lesungen und zwei viertägige Erzählreihen. Bei der Auswahl lässt sich zwischen westlichen Festen, dem julianisch-orthodoxen Kalender und einem Plan ohne kirchliche Festtage wechseln. Die Gründe für Einzelverse, Lesungen im Verbund und Kontextstellen sowie offene Einzelprüfungen stehen im [Lesungsverzeichnis](Sources/Heute-Lesungen.md). [Regeln und Kalendertests](Sources/Heute-Kalender.md)

23 neue Classic-Aquarelle ergänzen den Bestand auf 187 nummerierte Illustrationen. Im signierten Gerätepaket wurden alle 187 App-Bilder, 187 Kacheln und vier Standardbilder per SHA-256 mit den Projektdateien verglichen. Unkomprimierte bzw. verlustfrei gespeicherte Originale und Generierungsprompts bleiben im Projekt. [Bildverzeichnis](Themes/Classic/motive/Bildverzeichnis.html) · [Bildauswahl im Jahresplan](Themes/Classic/Motivplan.md)

## Archiv · 2. Dezember 2026 · Build 5

„Bibel-App Test“ wurde auf Saschas iPhone 16 Pro auf 1.0.0 (5) aktualisiert und gestartet. Xcode hat die installierte Version auf dem Gerät bestätigt.

Für alle 84 Buchkennungen ist ein [Buchmotiv](Themes/Classic/motive/buchmotive.json) festgelegt. Übersetzungen eines Buches teilen sich die Illustration. Auf „Heute“ zeigen 355 auswählbare Luther-Verse ihre genaue Stellenillustration und die übrigen 30.746 ihr Buchmotiv. Die Versauswahl folgt weiterhin den Leseinteressen. Augustinus behält das Bild zu seinem Werk.

Im Offline-Webtest öffnete 1. Mose 2 in allen vier Ausgaben dasselbe hochauflösende Bild „Das erste Licht“. Abschnitte ohne Stellenillustration bieten „Bild zum Buch ansehen“ an. Auch die unnummerierte Einleitung der Menge-Bibel wurde geprüft. Bei Psalm 151 in der Septuaginta und Baruch 6 in der Clementina bleiben die geprüften Kapitelbilder mit Versangaben erreichbar.

Im iOS-Simulator zeigte Zefanja 1,1 nach dem Update das Buchbild „Freude in Zion“. Der Leser öffnete dieselbe Illustration und kehrte zum Vers zurück. Die Bildschirmaufnahmen liegen im Repository. [Heute mit Zefanja 1,1](App-Ansichten/Build-5/Heute-Zefanja-1-1.png) · [Buchbild im Leser](App-Ansichten/Build-5/Zefanja-im-Leser.png) · [Bücherliste](App-Ansichten/Build-5/Buecherliste.png)

## Archiv · 2. Dezember 2026 · Build 4

„Bibel-App Test“ wurde auf Saschas iPhone 16 Pro über USB von Build 3 auf **1.0.0 (4)** aktualisiert. Xcode hat die installierte Version auf dem Gerät abgefragt und die App erfolgreich gestartet. Der Build ist mit Saschas Team für die bestehende Testkennung `de.saschawirth.bibelapp.test` signiert.

Der Bibel-Tab zeigt die Bücher aller vier Ausgaben als bebilderte Kacheln. In illustrierten Kapiteln öffnet „Bild zum Kapitel ansehen“ die vollständige Illustration. Nach dem Schließen bleibt die Leseposition erhalten. Die 164 Stellenillustrationen sind 369 einzelnen Versen und einem Augustinus-Zitat zugeordnet. Zu Stellen ohne eigenes Bild gehören weiterhin Wiese, Buchenwald, Leinen und Bachkiesel.

Im signierten Gerätepaket wurden **164 App-Bilder, 164 Kacheln und vier Standardbilder** mit den Dateihashes der Projektquellen verglichen. Das Stadtmotiv und die großen Original-PNGs der neuen Serie liegen ausschließlich im Projektarchiv. Das [Bildverzeichnis](Themes/Classic/motive/Bildverzeichnis.html) öffnet pro Motiv die Originaldatei oder die App-Fassung. Die [Herkunftsnachweise](Themes/Classic/motive/Herkunft.json) enthalten auch die früheren Originale der 16 überarbeiteten Motive.

Der finale iOS-Simulatorlauf hat die Bildanzeige, den Einstieg über die Buchkacheln, den Wechsel zwischen Buch und Kapitel, die Rückkehr zum Tagesvers und die Buchsuche geprüft. Im mobilen Offline-Test wurden zusätzlich die Abbildungen zu Sirach 38 in der Menge-Bibel, Psalm 151 in der Septuaginta, Baruch 6 in der Clementina und dem Augustinus-Zitat geöffnet. Das signierte Installationspaket liegt auf Saschas Mac neben diesem Repository unter `iPhone-Build/Bibel-App-1.0.0-4.app`.

## Archiv · 1. Dezember 2026 · Build 3

Auf Saschas iPhone 16 Pro wurde „Bibel-App Test“ von 1.0.0 (2) auf **1.0.0 (3)** aktualisiert. Xcode hat die Installation und den Start dieser Version auf dem Gerät bestätigt. Die lokale Testkennung bleibt `de.saschawirth.bibelapp.test`.

Die Heute-Seite verwendet fünf mitgelieferte Aquarelle für Stellen ohne Einzelillustration. Alle fünf JPEGs im signierten Paket stimmen per SHA-256 mit den Originaldateien im Projekt überein. Im mobilen Offline-Test waren alle fünf Motive sichtbar. Psalm 23,1 behielt sein Hirtenmotiv. Ester 8,9 war in großer Schrift bei 320 × 568 Punkten über fünf Seiten mit gleichbleibendem Hintergrund lesbar. Die Quellenangaben öffnen das Kapitel, die Bücher der Ausgabe oder die Quelle des Zitats.

Im nativen Simulator zeigte Sprüche 29,12 das Bachkiesel-Motiv über die volle Breite. Herz und Lesezeichen ließen sich unabhängig setzen und zurücknehmen. Beide Quellenlinks, die Rückkehr zum Vers und der Impulswechsel wurden geprüft. Auf Saschas Mac liegt neben dem Repository der Ordner `Simulatorbuild/Vorschau` mit den Aufnahmen `04-Heute.png` und `07-Heute-gemerkt.png`.

Bei der späteren Überarbeitung wurde das neuzeitliche Stadtbild aus Build 3 [archiviert](Themes/Classic/Archiv/Stadt-im-Regen/Herkunft.json). Der [Motivplan](Themes/Classic/Motivplan.md) führt die vier aktuellen Standardbilder, die 164 Illustrationsaufträge und die historischen Gestaltungsregeln. Die [Ausbaukarte](Themes/Classic/Ausbaukarte.md) erschließt alle Kapitel der Lutherbibel 1912.

## Archiv · Übergabe vom 1. Dezember 2026 · Build 2

„Bibel-App Test“ 1.0.0 (2) wurde auf Saschas iPhone 16 Pro installiert. Xcode bestätigte das Update über die bestehende Installation. Beim anschließenden Öffnen war das iPhone gesperrt. Für die persönliche Prüfung der Schriftgröße lässt sich unter „Profil → Schriftgröße“ die gewünschte Größe speichern und auf „Heute“ sowie im Kapitel ansehen.

| Was geprüft wurde | Ergebnis am 1. Dezember |
| --- | --- |
| Nativer iPhone-17-Pro-Simulator, iOS 26.4 | „Heute“ zeigte den Vers mit Herz oben rechts. Statusleiste und vertikale Scrollansicht waren ausgeblendet. „Im Kapitel lesen“ öffnete die richtige Stelle. Die Schriftvorschau reagierte auf „Mittel → Groß“. Speichern und Zurücksetzen gelangen. |
| Kleine mobile Webansicht | Auf 320 × 568 Punkten war Ester 8,9 in großer Schrift über fünf Seiten vollständig lesbar. In Psalm 119 blieb beim Ändern der Schriftgröße Vers 116 an der bisherigen Leseposition. |
| App und Backend | TypeScript, Expo-Lint, 15 Backendtests und zwei Tests zur Profilspeicherung waren erfolgreich. Die Profil- und Feedbackabläufe sowie die Chatfreigabe wurden zusätzlich mit simulierten Serverantworten geprüft. |

**Für das nächste Geräteupdate** die lokale Testkonfiguration mit Saschas Apple-Team, der Kennung `de.saschawirth.bibelapp.test` und dem Anzeigenamen „Bibel-App Test“ verwenden. Die eingecheckte Standardkonfiguration verwendet `com.philippbro.Bibel-App`. Das Team für die Veröffentlichung ist noch offen. Der Release-Build liest die vier Bibelausgaben offline. Für Chat, Profilabgleich und Feedback benötigt er den laufenden Mac-Bibelserver im selben WLAN. [Mac-Startanleitung](README.md#auf-dem-mac-starten) · [Backend starten](backend/README.md#schnellstart-auf-dem-eingerichteten-mac)

Die Quellen zu Build 2 gehören zum Branch `handover/ios-mac-classic`. Das getestete Simulatorpaket und die sechs Bildschirmaufnahmen liegen auf Saschas Mac neben dem Repository im Ordner `Simulatorbuild`. Die Leseausgaben, fehlenden Texte und Freigaben werden in den Fachunterlagen gepflegt. [Bücherverzeichnis](Sources/Buecherverzeichnis.md) · [Offene Textarbeit einschließlich Luther 1545](MVP.md#to-do-für-bücher-und-ausgaben) · [Profil, Widerruf und Feedback](backend/README.md#profil-widerruf-und-feedback)

## Archiv · Ursprüngliche Übergabe von Windows auf den Mac

Die folgenden Angaben und Arbeitsschritte beschreiben den Ausgangsstand vor der Umsetzung von Build 2.

Stand 1. Dezember 2026. Ziel ist eine erste durchgängige Fassung auf Saschas iPhone. Philipp ist Co-Developer und hat die bestehende Expo-App auf GitHub entwickelt. Dieser Übergabebranch baut auf seinem [Stand von main](https://github.com/Ricochet2025/BibelApp/tree/7025fbe0db7558542790eecaa254cdc274daf491) auf. Er ergänzt die auf Windows erarbeitete Planung, Bildwelt, Textquellen und Entwürfe. Der erste Gerätebuild und das visuelle Feintuning stehen auf dem Mac an.

### 1. Projekt öffnen

Für einen frischen Checkout im gewünschten Elternordner auf dem Mac:

```sh
git clone --branch handover/ios-mac-classic https://github.com/Ricochet2025/BibelApp.git
cd BibelApp
```

In einer vorhandenen Arbeitskopie mit gesicherten Änderungen genügen `git fetch origin` und `git switch handover/ios-mac-classic`. In beiden Fällen öffnet man den Ordner mit `package.json` in Codex oder im Editor. Die aktuelle App liegt im Repository-Stamm. [App-Konfiguration](app.json) · [Entwicklungsregeln von Philipp](AGENTS.md)

### 2. Die bestehende App auf dem iPhone starten

1. Node 24 LTS in einer aktuellen 24.x-Version, npm und Xcode einrichten. Für den geprüften Lockfile-Stand gelten Expo 58.1.0, React Native 0.88.1 und React 19.3. Expo nennt für SDK 58 mindestens Xcode 26.4 und iOS 16.4. Beim ersten Start von Xcode die iOS-Plattformkomponenten installieren und sicherstellen, dass CocoaPods für den nativen Build verfügbar ist. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) · [Lokale Entwicklungsumgebung](https://docs.expo.dev/get-started/set-up-your-environment/)
2. iPhone per Kabel verbinden, dem Mac vertrauen, bei Bedarf den Entwicklermodus auf dem iPhone aktivieren. In Xcode unter **Settings → Accounts** den Apple-Account wählen. Für die Signierung das Team und die vorhandene Bundle-ID `com.philippbro.Bibel-App` mit Philipp abgleichen. Modell, iOS-Version und verfügbare Teamrechte auf dem Mac erfassen. Das Testgerät und die Signierung sind bisher unbestätigt.
3. Im Projektstamm starten:

```sh
npm ci
npx expo run:ios --device
```

Der zweite Befehl erzeugt bei Bedarf das native iOS-Projekt, kompiliert, installiert die App und startet Metro. Am Gerätetest zunächst Philipps bisherigen Stand als Ausgangspunkt ansehen. Bei reinen Änderungen an TypeScript reicht in einer späteren Sitzung `npm start` und das Öffnen des installierten Debug-Builds. Nach Änderungen an nativen Modulen oder Widget-Konfiguration erneut bauen. [Expo zum lokalen Build](https://docs.expo.dev/guides/local-app-development/)

Zur Qualitätsprüfung im App-Stamm:

```sh
npm run lint
npx tsc --noEmit
```

Beim Abgleich auf Windows waren Paketinstallation und TypeScript-Prüfung erfolgreich. ESLint meldete bereits auf Philipps Basis zwei unmaskierte Anführungszeichen in [search.tsx, Zeile 55](src/app/(tabs)/search.tsx). Ein iOS-Build erfordert den Mac und wurde bei der Übergabe nicht ausgeführt.

### 3. Was vorhanden ist

| Bereich | Einstieg für die Weiterarbeit |
| --- | --- |
| Frontend | Expo Router unter [src/app](src/app). Vorhanden sind Onboarding, Leser mit einem kleinen Textbestand, Suche, Favoriten und Lesezeichen. [Beispieldaten](src/data/sampleBible.ts) · [Lokale Speicherung](src/lib/storage.ts) |
| Daten und Server | Onboarding, Favoriten und Lesezeichen werden derzeit mit AsyncStorage gespeichert. Der Supabase-Client ist ein vorbereiteter Baustein. Für den Start der bestehenden App ist kein neuer Supabase-Dienst vorgesehen. FastAPI-Service, Compose-Datei, OpenAI-Anbindung und Kaufprüfung sind die nächsten Implementierungsarbeiten. |
| Textbestand | Die [Lutherbibel 1912](Sources/deu1912_vpl.txt) liegt vollständig vor. Die [SQLite-Referenz](alt/app/assets/bibel.sqlite) enthält 66 Bücher, 31.102 Verse und einen Volltextindex. Die [Quellenübersicht](Sources/README.md) dokumentiert Herkunft, weitere Ausgaben und die noch offenen Nutzungsfragen. |
| Classic | Der [Bildkatalog](bildkatalog.json) verbindet freigegebene Bilder mit Fundstellen und getrennten Textfassungen. [Classic](Themes/Classic/Classic_Theme.txt) enthält die Stilregeln, die fünf aktuellen Illustrationen und die Prompts. Die älteren Poster befinden sich im Archiv. |
| Ansichten | Die [Screenshot-Galerie](App-Ansichten/index.html) lokal im Browser öffnen. Die [Heute-Tafel](App-Ansichten/Heute.png) und [Begleitung](App-Ansichten/Begleitung.png) zeigen das Zielbild. Modern und Kinder in der [Theme-Studie](App-Ansichten/Themes.png) sind spätere Designideen. |
| Fachliche Details | [MVP](MVP.md), [Produktplanung](Produktplanung.md) und [Beichtvorbereitung](alt/BEICHTE.md). Unter `alt/` liegen die früheren Entwürfe, der ursprüngliche Flutter-Code als Referenz und das [Importskript](alt/bibeltexte/build_db.py). |

Die Referenzdatenbank lässt sich mit `python3 alt/bibeltexte/build_db.py` aus der Textquelle neu aufbauen. Das Skript schreibt `alt/bibeltexte/bibel.sqlite`. Bei der Anbindung an Expo eine eindeutige Zuordnung der Buchkennungen pflegen. Die Referenzdatenbank nutzt z. B. `JOH` und `PHI`, der Bildkatalog `JHN` und `PHP`. Ein vorhandenes Lesezeichen soll nach der Ablösung der Beispieldaten wieder die passende Stelle öffnen.

Die aktuelle Bildserie umfasst fünf freigegebene, textfreie PNGs im Format 887 × 1774. Psalm 23,1 ist im Bildkatalog ein Auszug ohne „Ein Psalm Davids.“. Bei Psalm 119,105 unterscheiden sich Katalog und VPL-Text in „meines Fußes“ bzw. „meine Fußes“. Diese Stelle redaktionell abgleichen, bevor sie auf dem iPhone geteilt oder als wörtliches Zitat ausgegeben wird.

Die historischen Texte sind in der Quellenübersicht mit ihren eigenen Nutzungshinweisen erfasst. Für die spätere Arbeit an Luther 1545 stellt `python3 Sources/luther1545_beziehen.py` die exakte Transkription auf dem Mac wieder her. Die Bildserien, Prompts und Bildschirmansichten stehen als Einzeldateien bereit. Die beiden früheren Transport-ZIPs, private Chatverweise und rechnergebundene Build-Dateien sind für den Checkout entbehrlich.

### 4. In dieser Reihenfolge weiterbauen

1. **Deutsch, Classic und Luther 1912.** Im Onboarding nur tatsächlich verfügbare Inhalte anbieten. Für den ersten Release ist Classic das einzige sichtbare Theme. Farben, Typografie, Abstände und Illustrationen werden über eine zentrale Theme-Definition bezogen. Zusätzliche Themes sollen sich später einhängen lassen. Auf bereits gespeicherte Entwurfswerte mit Classic zurückfallen. Das Teilsystem soll vorhandene Textgrößen-Einstellungen weiterhin berücksichtigen.
2. **Offline vom Einstieg zum Kapitel.** Die lokale Ausgabe an Leser und Suche anbinden. „Heute“ öffnet eine zufällige Bibelstelle. Zurückkehren erhält die gerade gelesene Stelle, Wischen wechselt den Inhalt. Bei einer passenden, freigegebenen Zuordnung im aktiven Theme erscheint das Aquarell. Sonst trägt die Lesefläche den Text. Der Fokusmodus blendet die Bedienung nach rund sechs Sekunden aus. Der Widget-Tagesvers richtet sich separat nach dem Kalendertag. Für „Heute“ ebenso Wochenbeitrag und belegte spirituelle Zitate vorsehen. Der mögliche Tagesrückblick bleibt offen.
3. **API und Datenbank.** Im gemeinsamen Repository den Python-/FastAPI-Dienst und PostgreSQL mit Docker Compose aufbauen. Für das erste iPhone im selben WLAN die API über die LAN-Adresse des Macs erreichbar machen. In der App auf dem Telefon bezeichnet `localhost` das Telefon. Nur die API muss für den iPhone-Test erreichbar sein. Testguthaben, serverseitige Verbrauchsgrenzen und die Konfiguration des KI-Anbieters gehören ins Backend.
4. **Eine echte Bibelfrage durchspielen.** Der Server sucht in der freigegebenen Ausgabe, wendet die Regeln für bibelbezogene Gespräche an und liefert die Fundstelle strukturiert zurück. Die App startet mit Textchat, springt vom Zitat zum richtigen Vers und zurück zur Antwort. Die bisherige Repository-`AGENTS.md` richtet sich an die Entwicklung. Für den Bibel-Chat eigene fachliche Regeln versionieren und beim Modellaufruf tatsächlich übergeben.
5. **Vertraulichkeit und frühe Gerätetests.** Gespräche im eigenen System zunächst auf die laufende Sitzung beschränken. Keine Gesprächsinhalte in Diagnoseprotokolle schreiben. Vor der Weitergabe persönlicher Eingaben den Datenfluss erklären und die Zustimmung einholen. Die Aufbewahrung beim KI-Anbieter separat prüfen. Beichtvorbereitung und persönliche Lesernotizen zunächst lokal führen. Früh auf dem iPhone außerdem den Wechsel des Widgets bei geschlossener App und einen echten Sprachdialog mit ruhiger Männerstimme, Unterbrechen und Fortsetzen testen.
6. **Classic auf dem Gerät abstimmen.** Das Hirtenmotiv, die Rosen mit einem längeren Vers und die reine Textfläche nebeneinander testen. Schriftvergrößerung, Bildbeschnitt, Gesichter, Zeilenumbrüche, Kontrast, Safe Areas und Erreichbarkeit mit einer Hand prüfen. Erst nach dieser Ansicht auf Saschas iPhone die endgültigen Classic-Werte festlegen.

**Der erste Meilenstein ist erreicht**, wenn Sascha auf seinem iPhone ohne separates App-Konto offline lesen und suchen kann, eine Stelle nach einem App-Wechsel wiederfindet und mit Netzwerk eine eigene Frage mit überprüfbarem, antippbarem Bibelzitat beantwortet bekommt.

### 5. Vor TestFlight und Verkauf

Für eine Runde außerhalb des eigenen WLANs eine per HTTPS erreichbare Test-API, ein KI-Testbudget, Apple-Team und App-Store-Connect-Zugriff einrichten. EAS bleibt eine Option für Cloud-Builds. Vor der ersten externen TestFlight-Runde die Beta-Prüfung einplanen. [TestFlight](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/)

Der vollständige MVP umfasst auch Sprachchat, Beichtvorbereitung, Widgets und Mitteilungen, Wochenrückblick, Teilen, Abzeichen, Abo, Lichtpunkte und Einladungen. Vor dem Verkauf bleiben insbesondere Preise, Kontingente und Sprachkosten festzulegen. Ein gültiges Abo und restliche, separat gekaufte Lichtpunkte müssen sich auch nach Neuinstallation oder auf einem anderen iPhone im ursprünglichen Store wiederherstellen lassen. Einen freiwilligen Wiederherstellungscode zuerst erproben, ohne doppelte Gutschrift und auch ohne laufendes Abo. [Abnahmebedingungen für Käufe](Produktplanung.md#käufe-wiederherstellen)
