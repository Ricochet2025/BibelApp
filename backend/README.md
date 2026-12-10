# Bibelchat auf dem Mac

Text- und Sprachchat senden bei jeder Anfrage die im lokalen Profil bevorzugte Leserausgabe im Feld `edition`. Das funktioniert auch bei ausgeschaltetem Profilabgleich. Ohne Feld gilt für ältere Clients Luther 1912. Die FastAPI durchsucht die gewählte Ausgabe. Elberfelder 1905, Schlachter 1951, Menge, Vulgata und Septuaginta erhalten bei der ersten Verwendung je einen temporären SQLite-Suchindex aus den Offline-Texten des Lesers. Der Modellkontext enthält den Namen der Ausgabe auch bei Gesprächen ohne Zitat. Bei der mehrzeiligen Menge-Fassung können zitierte Zeilen Auszüge sein. Sie schickt die aktuelle Frage, die mitgesendeten Sitzungsturns und bis zu zehn gefundene Belegstellen an die OpenAI Responses API. Das Modell liefert eine kurze Auslegung und die Nummern der verwendeten Stellen. Der Server setzt den Wortlaut, die Edition und die Verskoordinaten selbst aus dem lokalen Text ein. Psalm 119,105 der Lutherbibel bleibt bis zur Klärung der abweichenden Wortfassung für Zitate gesperrt.

## Schnellstart auf dem eingerichteten Mac

Im Repository-Stamm startet ein Befehl die private PostgreSQL-Instanz und die API für den Simulator:

```sh
backend/.venv/bin/python -m backend.serve_mac
```

Für den gleichzeitigen Test von Simulator und iPhone die WLAN-Adresse dieses Macs ergänzen, etwa `backend/.venv/bin/python -m backend.serve_mac --lan 192.168.178.111`. Im lokalen Netz ist nur die API auf Port 8000 erreichbar. Der Mac-Befehl liest den Schlüssel aus `backend/.env.local`. Ein vorhandenes `DATABASE_URL` verwendet er als Datenbankverbindung. Mit Strg+C endet die API.

## Start im Repository-Stamm

Für den lokalen Simulator-Test liegen der serverseitige Projektschlüssel in `backend/.env.local` unter `OPENAI_API_KEY` und die Python-Umgebung in `backend/.venv`. Bei einem frischen Checkout die Umgebung einmal anlegen.

```sh
python3.12 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
```

Auf diesem Mac ist PostgreSQL 17 projektlokal unter `backend/.state/postgres-runtime` eingerichtet. Mit folgenden Befehlen lassen sich Datenbank und API wieder starten.

```sh
backend/.venv/bin/python -m backend.local_postgres start
export DATABASE_URL="$(backend/.venv/bin/python -m backend.local_postgres url)"
backend/.venv/bin/python -m uvicorn backend.app:app --env-file backend/.env.local --host 127.0.0.1 --port 8000 --no-access-log
```

PostgreSQL nimmt ausschließlich Verbindungen über den privaten Unix-Socket unter `backend/.state/pg/socket` entgegen. Der Serverprozess läuft unter dem macOS-Nutzer. Die API greift über das eigene Datenbankkonto `bibel` zu. Zum Beenden zuerst die API anhalten und dann `backend/.venv/bin/python -m backend.local_postgres stop` ausführen. Beim Wiederstart bleibt der Verbrauchszähler im selben Datenverzeichnis erhalten. Für einen frischen Mac mit vorhandener PostgreSQL-17-Installation kann `BIBLE_PG_BIN` auf deren Verzeichnis mit `pg_ctl` und `initdb` zeigen.

Für einen separaten Test ohne PostgreSQL kann die API mit ungesetzter `DATABASE_URL` laufen. Dann liegt der Zähler in `backend/.state/chat.sqlite`. Für den einmaligen Umstieg die SQLite-API zuerst beenden, PostgreSQL starten und vor dem API-Neustart `backend/.venv/bin/python -m backend.local_postgres import-sqlite-usage` ausführen. Ein bereits höherer PostgreSQL-Verbrauch bleibt erhalten.

Für ein iPhone im eigenen WLAN beim Start die LAN-Adresse des Macs als `--host` angeben. Die Adresse der API für das Telefon lautet dann `http://<Mac-LAN-IP>:8000`. Wer den Dienst im WLAN erreichen kann, teilt das begrenzte Testguthaben. Die lokalen Web-Entwicklungsadressen auf den Ports 8081 und 8094 sind für Browser freigegeben. Über `BIBLE_WEB_ORIGIN` lässt sich ein weiterer genauer Ursprung erlauben.

## Start mit PostgreSQL

Docker Compose startet die API und PostgreSQL 17. Im Repository-Stamm das lokale Datenbankpasswort einmal erzeugen. Das Kennwort bleibt für weitere Starts im privaten, von Git und Docker-Builds ausgeschlossenen Verzeichnis.

```sh
mkdir -p backend/.state
(umask 077; test -e backend/.state/compose.env || openssl rand -hex 32 | sed 's/^/BIBLE_DB_PASSWORD=/' > backend/.state/compose.env)
docker compose --env-file backend/.state/compose.env up --build
```

Die Datenbank ist im internen Compose-Netz erreichbar und behält ihren Zähler im benannten Volume. Die API lauscht standardmäßig am Loopback-Port 8000. Für ein Gerät im eigenen WLAN `BIBLE_BIND_ADDRESS` beim Compose-Aufruf auf die LAN-Adresse des Macs setzen. Die unveränderlichen Bibeltexte samt Suchindex kommen in beiden Betriebsarten aus der eingecheckten SQLite-Referenz.

## Schnittstelle und Verbrauch

`GET /health` meldet die Bereitschaft des lokalen Dienstes. `POST /chat` erwartet `question` mit maximal 1.200 Zeichen und die explizite Zustimmung `consent: true`. Optional enthält `history` bis zu sechs Sitzungsturns mit `role` (`user` oder `assistant`) und `text` mit je maximal 1.600 Zeichen. Die Antwort enthält `answer` und `citations`. Jedes Zitat trägt `bookId`, `chapter`, `verse`, `text` und `translation`. Ohne passenden Beleg bleibt die Liste leer. Bei Fehlern enthält `detail` eine deutsche Meldung.

`OPENAI_MODEL` und `BIBLE_CHAT_LIMIT` lassen sich im Server-Environment konfigurieren. Die Voreinstellung verwendet `gpt-4.1-mini`, zehn Modellaufrufe für die gesamte Testinstallation, höchstens 700 Ausgabetokens pro Aufruf und ein Zeitlimit von 30 Sekunden beim Modell. Jeder abgeschickte Versuch belegt vor dem Modellaufruf atomar einen Platz. Das gilt auch bei einem Verbindungsabbruch, da der Anbieter den Aufruf bereits bearbeiten kann. Das Limit ist ein dauerhaftes Aufrufkontingent. Ein Neustart erhält den Zähler. Ein Wechsel zwischen SQLite und PostgreSQL verwendet den Zähler der jeweiligen Installation.

Für den Chat speichert der Server ausschließlich den Verbrauchszähler. Bei gesondert aktivierter Profilsynchronisierung und eingereichtem Feedback entstehen die unten beschriebenen Datensätze. Der Chat verwendet Sitzungsverlauf aus der App, schaltet HTTP-Caching aus, unterdrückt Zugriffsprotokolle im dokumentierten Startbefehl und setzt `store=false` bei OpenAI. Die Aufbewahrung für Missbrauchskontrollen beim Anbieter hängt von den Einstellungen des OpenAI-Projekts ab. [OpenAI-Datenkontrollen](https://developers.openai.com/api/docs/guides/your-data)

## Persönliche Gespräche und iPhone-Sprachchat

Bei persönlichen Anliegen kann die KI frei und ohne Versangabe antworten. Für Bibelauslegungen prüft der Server weiter die Belegverse. Mit `speak: true` kann der Client die Antwort zusätzlich als Base64-kodiertes Mono-PCM (24 kHz, 16 Bit Little Endian) anfordern. Das iPhone liefert ein lokal erkanntes Transkript. Pro Gesprächsbeitrag reserviert der Server einen Modellaufruf für den Text und einen weiteren für die verlangte Sprachausgabe. Für jede gesprochene Antwort hält das iPhone die KI-Aufnahme in einer geschützten temporären Datei bis zum Ende des Chats vor. Der Sprachchat und „Anhören“ spielen dieselbe Aufnahme ab. Während der Wiedergabe pausiert das Mikrofon. Nach dem letzten Ton oder einem Tipp auf „Unterbrechen“ hört die App wieder zu. Für Antworten ohne KI-Aufnahme bietet der Textchat ausdrücklich „Mit iPhone-Stimme vorlesen“ an. Die KI wählt eine von vier Sprechweisen; die konkreten Regieanweisungen stammen vom Server.

## Bibelglossar

Für Begriffe wie Bund, Gnade, Sabbat und Reich Gottes lädt der Server eigene deutsche Erläuterungen aus dem [Bibelglossar](../Sources/Bibelglossar.json). Jeder Eintrag enthält einen Begriff, Suchformen und Beispielverse aus der Lutherbibel 1912. Bei einer passenden Frage gelangen bis zu drei Erklärungen in den bestehenden Modellaufruf. Der Chat zeigt die vom Modell ausgewählten und vom Server geprüften Bibelverse an. Eine ausdrücklich genannte Fundstelle hat Vorrang vor den Beispielversen. Das Glossar ist auch ohne aktivierte Studiennotizen verfügbar.

## Theologischer Kontext

Der Bibelchat nutzt denselben OpenAI-Zugang, dasselbe Modell und einen Modellaufruf pro beantworteter Anfrage. Der Client aktiviert den Studienkontext mit `includeCommentary: true`, sobald er Quellenhinweise anzeigen kann. Ohne diese Option bleibt die Suche auf die bisherigen Bibelbelege ausgerichtet. Für die eigentliche Frage gilt die bestehende Zustimmung. Die Auswahl einer persönlichen Gesprächsperspektive hat eine eigene Freigabe.

Beispiel für den JSON-Body von `POST /chat`:

```json
{"question":"Wie wird Apg 8,14–19 gedeutet?","consent":true,"includeCommentary":true}
```

Der Server löst Versbereiche innerhalb eines Kapitels bis zur bestehenden Obergrenze von zehn Versen auf. Zur Beispielstelle stehen die unterschiedlichen Auslegungen von Stevanus und Mitautoren sowie Nel als Kontext bereit. Das Modell erhält die deutsche Notiz, ihre Einordnung, die Autorenschaft und eine Kennung. `citations` enthält die verifizierten Bibelverse. `commentarySources` enthält ausschließlich Nachweise für Studien, deren Kennung das Modell aus der aktuellen Auswahl als verwendet gemeldet hat. Eine nicht angebotene Kennung führt zu HTTP 502. Bei reinen Bibelantworten und bei fehlender Evidenz ist die Quellenliste leer.

`GET /chat/sources` liefert die öffentlichen Quellenangaben für die geplante Seite **Quellen & Lizenzen**. Dieser Abruf benötigt weder Chatfreigabe noch Modellzugang und verbraucht kein Chatkontingent. Katalog und Antwortnachweise verwenden dieselben Felder: `id`, `authors`, `title`, `year`, `publication`, `location`, `doi`, `sourceUrl`, `license`, `licenseUrl`, `attribution` und `adaptation`. Die DOI und die Werkseite führen zur externen Veröffentlichung. Das Backend lädt allein das [interne Quellenregister](../Sources/Theologische-Auslegung/Quellenregister.json). Die PDFs werden für den Betrieb nicht benötigt.

## Profil, Widerruf und Feedback

Die App speichert die Einstellungen zunächst auf dem Gerät. Erst bei Aktivierung des Profilabgleichs erzeugt sie mit dem UUID-v4-Generator von Expo eine zufällige Geräteberechtigung. Der Server verwendet deren SHA-256-Hash als pseudonyme Kennung. `GET`, `PATCH` und `DELETE /profile` erfordern diese Berechtigung als Bearer-Token. Eine Freigabe übermittelt Anrede, Herkunftsangabe, gewählte Ziele und Schriften, Textgröße, Kalender für den Tagesvers, Theme und Bibelausgabe. Traditionen erfordern zusätzlich eine eigene Einwilligung. Ältere lokale Angaben wie Glaubensphase bleiben auf dem Gerät.

Jede Änderung enthält die bekannte Serverversion und eine eindeutige Vorgangskennung. Der Server führt nur Änderungen an den mitgesendeten Feldern aus. Wiederholte Anfragen mit derselben Vorgangskennung liefern die Bestätigung zurück. Die App speichert lokale Änderungen, ausstehende Löschungen und den Synchronisierungsstand zusammen. Beim Wiederöffnen, bei Rückkehr in die App und nach vorübergehendem Ausfall versucht sie die Übertragung erneut. Bei zeitgleichen Änderungen werden nur die noch lokal geänderten Felder mit der aktuellen Serverversion gesendet.

Wer die Traditionsfreigabe zurücknimmt, löscht die Traditionen aus dem aktiven Serverprofil. Abschalten des gesamten Profilabgleichs löscht alle Profilfelder. Bis der Server die Löschung bestätigt hat, zeigt die App den ausstehenden Abgleich an. Ein Sperrvermerk enthält den irreversiblen Hash der alten Geräteberechtigung, damit eine verspätete Änderung das gelöschte Profil nicht erneut anlegt. Bei neuer Einwilligung entsteht eine neue Geräteberechtigung.

Die App speichert die Freigabe zur Übermittlung und die separat ausgewählten religiösen Sichtweisen bis zum Widerruf auf dem Gerät. Die API prüft die Freigaben weiterhin bei jeder Anfrage. Nur bei `perspectiveConsent: true` und einer expliziten Auswahl über `perspectives` erhält das Modell die bezeichneten Blickwinkel. Anrede, Herkunft, Gerätekennung und restliche Einstellungen gehören nicht zum Chat-Aufruf.

`POST /feedback` akzeptiert Verbesserung, Buchwunsch oder Fehler, einen Text bis 2.000 Zeichen und für Buchwünsche optional Buch und Sprache. Eine eigene zufällige Vorgangskennung erlaubt die Wiederholung nach unterbrochener Bestätigung. Das Feedback wird unabhängig von einem Profil gespeichert. Eine öffentliche Lese- oder Auflistungsroute für Rückmeldungen gibt es nicht.

Im regulären Build erfordern Profil und Feedback einen HTTPS-Endpunkt. Für den ausdrücklich aktivierten Gerätetest mit `EXPO_PUBLIC_TEST_LAN=1` oder im Entwicklungsmodus dürfen die lokalen Testclients einen privaten HTTP-Endpunkt verwenden. Das private WLAN transportiert den Bearer-Token und die freigegebenen Angaben in diesem Fall unverschlüsselt. Der PostgreSQL-Server behält seinen privaten Socket.

## Prüfung

```sh
backend/.venv/bin/python -m unittest -v backend.test_backend backend.test_profiles
node --test scripts/test-profile-storage.cjs
```

Die lokalen Vertragstests verwenden einen simulierten HTTPS-Transport für das echte OpenAI-SDK und vergleichen jeden der 31.102 Datenbankverse mit der VPL-Quelle. Mit `BIBLE_TEST_POSTGRES` als Verbindungsadresse einer Testdatenbank werden das atomare Kontingent sowie Profilabgrenzung, Wiederholung, Widerruf und Feedback in eigenen, kurzlebigen PostgreSQL-Schemata geprüft. Die App-Prüfung deckt gleichzeitige lokale Änderungen, Altdaten, getrennte Freigaben und ausstehende Vorgänge nach Neustart ab.

### Personen im Bibelchat

Für Fragen zu den zusammengeführten Figuren verwendet der Chat dieselbe redaktionelle Quelle wie die Dossiers. Er wählt die Einträge anhand der genannten Namen und Bibelstellen aus und erhält Namensformen, Begründung und Quellen. Der Versnachweis für die Antwort kommt aus der lokalen Bibeldatenbank. So kann der Chat zum Beispiel zwischen Bebai als Vater Sacharjas und der Sippe Bebai unterscheiden. [Personenzuordnungen](../Sources/Charakterbibliothek/Personengleichsetzungen.json) · [Fachliche Begründungen](../Sources/Charakterbibliothek/Quellen-Personenregister.md)
