# Produktplanung der Bibel-App

Stand 6. Dezember 2026. [Einstieg in das Repository und die Arbeit auf dem Mac](MAC-HANDOVER.md)

## Bibel lesen

**Namenslinks zu Figurendossiers (umgesetzt).** In allen vier Bibelausgaben öffnet ein Tipp auf einen unterstrichenen Namen das zugehörige Dossier. „Zurück“ führt wieder zur vorherigen Leseposition. Die Zuordnung gilt für die konkrete Nennung in der jeweiligen Ausgabe. Bei offener Identität bleibt die Nennung gewöhnlicher Text. 59.639 Namenslinks erschließen 3.475 Dossiers. Die 3.865 öffentlichen Dossiers erläutern Personen, belegte Lebensstationen, Beziehungen und Bildszenen. 100 Figuren haben bereits ein eigenes Porträt. Gestaltungsbegründungen und Bildaufträge zu den 795 Figuren der Bildplanung stehen in der internen Charakterbibliothek. [Lesefassung und Bildredaktion](Sources/Charakterbibliothek/README.md#was-das-öffentliche-dossier-erzählt) · [Beispiele für Namenslinks](Sources/Charakterbibliothek/README.md#namenslinks-im-bibeltext)

**Buch auf einen Blick.** Die Kapitelauswahl öffnet einen redaktionellen Überblick zur gewählten Ausgabe. Die vier Ausgaben enthalten zusammen 267 Bucheinträge zu 84 verschiedenen Büchern. Bei abweichendem Umfang oder Aufbau erläutert der Überblick die jeweilige Fassung. Alle Texte sind offline verfügbar. [Buchüberblicke und Textgrundlagen](Sources/Buchueberblicke.md)

## To-do für das Onboarding

- [ ] Die redaktionell freigegebenen Nutzungsbedingungen im Onboarding zugänglich machen und die Annahme mit Version und Zeitpunkt erfassen. Die freiwillige Übermittlung an OpenAI und die Auswahl religiöser Sichtweisen separat im Profil widerrufbar halten.

## To-do für den Bibel-Chat

- [ ] **Idee · Aus dem Bibelleser eine Frage zur Stelle stellen.** Beim Übergang in den Chat die gewählte Ausgabe und die markierten Verse übergeben. Das Backend kann den umgebenden Abschnitt, belegte Personenangaben, Parallelstellen und je nach Frage Sachwissen, Übersetzungsvergleiche oder Auslegungsnotizen ergänzen. Als ersten Fall Rut 2,2–3 mit der Frage erproben, warum Rut Ähren sammelt. 3. Mose 19,9–10 erklärt den Brauch. Die verwendeten Belege sollen aus der Antwort erreichbar sein.

## Screenshot-Teilen

Auf „Heute“ öffnet „Teilen“ die Bildfreigabe. Das PNG zeigt das aktuelle Motiv mit dem gerade sichtbaren Text, der Fundstelle und der Ausgabe. Bei mehrseitigen Lesungen kann jede Seite einzeln geteilt werden.

Für das Teilen über die Screenshot-Tasten des Geräts ist folgender Ablauf geplant.

1. Auf einem Bildschirm wie dem Vers, dem Bibelleser oder dem Wochentext macht die Person einen Screenshot. Sobald die App das Systemereignis empfängt, erstellt sie ein Bild aus der sichtbaren App-Ansicht und öffnet das native Teilen-Menü. Vorschau, Ziel und Senden bleiben unter Kontrolle der Person.
2. Auf der Versansicht enthält das Bild den sichtbaren Vers mit Fundstelle, Motiv und der gerade verwendeten Darstellung. Bei einer angezeigten Textauswahl bleibt diese erhalten. Eine bereits geöffnete Teilen-Ansicht bleibt bei weiteren Screenshots bestehen. Die Originalaufnahme kann über die Screenshot-Vorschau des Geräts oder seine Galerie geteilt werden.
3. Als Voreinstellung bleiben persönliche Ansichten wie Beichtvorbereitung, Notizen, Bibel-Chat, Profil und Guthaben vom automatischen Teilen ausgenommen. In den Einstellungen lässt sich das automatische Menü abschalten. Das manuelle Teilen von Versen ist weiterhin möglich.

| Plattform | Umsetzung |
| --- | --- |
| iOS | Die App kann nach einem Screenshot ein Ereignis empfangen. Sie erzeugt das App-Bild aus der eigenen Ansicht und öffnet das Teilen-Menü. [Apple](https://developer.apple.com/documentation/uikit/uiapplication/userdidtakescreenshotnotification) |
| Android | Ab Android 14 kann die sichtbare App einen Screenshot über die System-API erkennen. Die App erstellt das teilbare Bild aus ihrer eigenen Ansicht. Auf Geräten ohne unterstützte Erkennung steht die manuelle Teilen-Funktion zur Verfügung. [Android Developers](https://developer.android.com/about/versions/14/features/screenshot-detection?hl=de) |

## Einladungen und Lichtpunkte

**Lichtpunkte** sind das Guthaben für den Bibel-Chat. In der Guthabenansicht stehen der aktuelle Stand und die Herkunft der Punkte, etwa „Abo“, „Kauf“, „Einladungsbonus“ und „Willkommensbonus“. Das Einladungsprogramm ist freiwillig.

| Ereignis | Folge |
| --- | --- |
| Jemand teilt einen persönlichen Einladungslink oder -code | Ein neues App-Profil kann genau einer einladenden Person zugeordnet werden. Die Zuordnung erfolgt vor der ersten Bezahlfreischaltung. |
| Die eingeladene Person schließt erstmals ein bestätigtes Bezahlabo ab | Die einladende Person erhält je qualifizierter Einladung einmal `X` Lichtpunkte. Die eingeladene Person erhält zum selben Zeitpunkt einmal einen Willkommensbonus. Standardvorschlag sind ebenfalls `X` Punkte, mit getrennt einstellbarer Höhe. Nach einer Testphase zählt die erste bestätigte Zahlung. |
| Die eingeladene Person kündigt | Sobald der Store die Kündigung beziehungsweise das Abschalten der automatischen Verlängerung bestätigt, verfällt der noch ungenutzte Rest der dieser Einladung zugeordneten Werbeprämie. Der bereits bezahlte Zugang der eingeladenen Person läuft nach den Regeln ihres Stores weiter. |
| Fünf qualifizierte Einladungen insgesamt | Ein kostenloser Monat der Bezahlversion zusätzlich zu den Lichtpunkten. Die Prämie wird an dieser Schwelle einmal vergeben. |
| Zehn qualifizierte Einladungen insgesamt | Drei weitere kostenlose Monate der Bezahlversion zusätzlich zu den Lichtpunkten. Der Vorschlag ergibt insgesamt vier Gratismonate über beide Schwellen. Die Prämie wird an dieser Schwelle einmal vergeben. |

### Guthaben und Prämien nachvollziehen

- Jede Bonusgutschrift wird der jeweiligen Einladung zugeordnet. Wenn von 100 Bonuspunkten bereits 40 verbraucht sind, können bei der Kündigung noch 60 Punkte verfallen. Gekaufte Lichtpunkte, das monatliche Kontingent, bereits eingesetzte Punkte und andere Einladungsboni bleiben davon unberührt. Die Apple-Richtlinien schließen den Verfall von per In-App-Kauf erworbenem Guthaben aus. [App Review Guidelines, Abschnitt 3.1.1](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase)
- Das Backend bestätigt Zahlungen und Kündigungen anhand der Kaufdaten und Meldungen des Stores. Dieselbe Zahlung und derselbe Meilenstein lösen auch bei wiederholten Store-Meldungen nur eine Buchung aus. Verlängerungen und ein späteres Wiederaufnehmen desselben Abos erzeugen keine neue qualifizierte Einladung. Die App zeigt als Einladungsstatus „Offen“, „Qualifiziert“ oder „Bonus beendet“. [Apple zu Abo-Angeboten und Statusmeldungen](https://developer.apple.com/documentation/storekit/implementing-promotional-offers-in-your-app) · [Google zum Abo-Lebenszyklus](https://developer.android.com/google/play/billing/lifecycle/subscriptions)
- Als Entwurf zählt für die Meilensteine jede bestätigte Erstzahlung dauerhaft einmal. Eine reguläre spätere Kündigung betrifft nur die restlichen Werbepunkte. Rückerstattete oder widerrufene Erstzahlungen zählen bis zur Einlösung einer Prämie nicht als qualifizierte Einladungen. Der Umgang mit schon eingelösten Prämien nach einer Rückerstattung ist offen.
- Gratismonate werden über die Abo-Funktionen des jeweiligen Stores eingelöst. Auf iOS kommen kostenlose Abo-Angebote mit konfigurierter Berechtigung infrage. Bei Google Play kann unter geeigneten Voraussetzungen der nächste Abrechnungstermin verschoben werden. Die Einlösung mehrerer Zeitprämien, der Umgang mit anderen Tarifen und die Gutschrift des monatlichen Kontingents während der Gratismonate werden je Store geprüft. [Apple Abo-Angebote](https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-subscription-offer-codes/) · [Google Play Billing](https://developer.android.com/google/play/billing/subscriptions#defer-billing)

## Käufe wiederherstellen

- In den Einstellungen und in der Kaufansicht gibt es die Aktion „Käufe wiederherstellen“. Sie funktioniert nach einer Neuinstallation oder auf einem anderen Gerät im selben Store mit dem ursprünglichen Store-Konto und ohne separates App-Login. [Apple zur Wiederherstellung](https://support.apple.com/de-de/108096) · [Google Play zu verfügbaren Käufen](https://developer.android.com/google/play/billing/integrate)
- Das Backend prüft den Kaufbeleg, stellt ein gültiges Abo wieder her und lädt das verfügbare Guthaben des zugehörigen Profils. Der verfügbare Saldo besteht aus bestätigten Gutschriften abzüglich Verbrauch und Verfall. Dieselbe Kauftransaktion wird genau einmal verbucht.
- Für separat gekaufte Lichtpunkte braucht es auch ohne laufendes Abo einen verlässlichen Weg zurück zum bestehenden Guthaben. Auf dem iPhone erproben wir zuerst einen freiwillig erzeugten Wiederherstellungscode. Die endgültige Lösung wird vor dem Verkauf auf Neuinstallation, Gerätewechsel und wiederholte Einlösung geprüft. Für die spätere Android-Fassung werden dieselben Prüffälle auf Android wiederholt. [Apple zu In-App-Käufen](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase)
- Prüffälle für beide Stores sind Neuinstallation und neues Gerät mit aktivem Abo, Wiederherstellung eines Guthabens ohne aktives Abo und wiederholtes Wiederherstellen. Die App unterscheidet einen erfolgreich wiederhergestellten Kauf, fehlende Käufe und einen Fehler mit der Möglichkeit, es erneut zu versuchen.

## Abzeichen und Fortschritt

Der Bereich „Meine Abzeichen“ zeigt erreichte Meilensteine und die nächste Stufe, zum Beispiel „Noch 8 Verse bis zum nächsten Abzeichen“. Aktivitäten können mehrere Abzeichenreihen voranbringen. Abzeichen werden einmal freigeschaltet. Der persönliche Fortschritt ist standardmäßig privat. Lichtpunkte und Gratismonate folgen den Regeln des Einladungsprogramms.

### Zählregeln

- **Aktiver Tag.** Eine bewusste Handlung zählt, etwa einen Vers länger betrachten, ein Kapitel als gelesen markieren, einen Wochentext lesen oder eine Studienaktion ausführen. Ausgelieferte Mitteilungen, Widgets und ein bloßer App-Start zählen nicht. Für Tagesgrenzen gilt die Ortszeit der Person. Ein verpasster Tag setzt die aktuelle Serie zurück. Die längste Serie und erreichte Abzeichen bleiben sichtbar.
- **Betrachteter Vers.** Ein Vers zählt bei etwa sechs Sekunden Sichtbarkeit im Vordergrund oder wenn er bewusst als gelesen markiert wird. Die manuelle Aktion unterstützt auch Menschen, die Vorlesen oder einen Screenreader nutzen. Für Meilensteine zählt dieselbe Fundstelle einmal. Ein Wechsel der Übersetzung zählt dieselbe Stelle erneut nur, wenn sie als eigener Textbestand ausdrücklich vorgesehen ist.
- **Kapitel und Bücher.** Ein Kapitel zählt nach Bestätigung „Als gelesen markieren“. Ein Buch ist vollständig, wenn alle Kapitel dieser Ausgabe markiert sind. Für das Alte und Neue Testament sowie die gesamte Bibel gilt der Umfang der gewählten Ausgabe.
- **Studium.** Eine Sitzung zählt, wenn im Lesebereich mindestens fünf Minuten aktiv gelesen oder gearbeitet wurde und mindestens eine Studienaktion vorkommt, etwa ein gespeicherter Abschnitt, eine Markierung oder eine Notiz. Unterbrechungen im Hintergrund pausieren die Zeit. Das Abzeichen braucht nur den Ereignistyp und gegebenenfalls die zugehörige Fundstelle.
- **Teilen, Likes und Organisation.** Pro Reihe zählt eine Fundstelle einmal. Beim Teilen zählt die bewusste Übergabe an das Teilen-Menü oder der gewählte Export. Ein automatisch geöffnetes Menü ohne weitere Handlung zählt nicht. Beim erneuten Liken, Markieren oder Anlegen derselben Zuordnung gibt es keinen weiteren Zähler.
- **Wochentext und Einladungen.** Ein Wochenbeitrag zählt, wenn die Person ihn als gelesen markiert. Jede Ausgabe zählt einmal. Einladungen zählen nach der bestätigten Erstzahlung unter den Regeln des Einladungsprogramms.

### Vorgeschlagener Abzeichenkatalog

| Reihe | Abzeichen und Schwellen |
| --- | --- |
| Tage am Stück | **Dranbleiben** · 3 Tage / **Eine Woche im Wort** · 7 / **Zwei Wochen** · 14 / **Fester Rhythmus** · 30 / **Treue Gewohnheit** · 60 / **Hundert Tage am Stück** · 100 / **Ein halbes Jahr** · 180 / **Ein Jahr am Stück** · 365 |
| Aktive Tage insgesamt | **Wiederkehr** · 10 Tage / **Zeit fürs Wesentliche** · 50 / **Hundert Lesetage** · 100 / **365 Tage im Wort** · 365 |
| Wiedereinstieg und Regelmäßigkeit | **Wieder angefangen** · erster aktiver Tag nach mindestens 7 Tagen Pause / **Vier Wochen dabei** · 4 aufeinanderfolgende Kalenderwochen mit jeweils mindestens 3 aktiven Tagen |
| Verschiedene Verse betrachtet | **Ein Vers für heute** · 1 / **Spuren im Text** · 25 / **Hundert Verse** · 100 / **Quer durch die Schrift** · 250 / **Tausend Verse** · 1.000 / **Wort für Wort** · 5.000 |
| Kapitel gelesen | **Erstes Kapitel** · 1 / **Kapitel für Kapitel** · 10 / **Fünfzig Kapitel** · 50 / **Hundert Kapitel** · 100 / **Weitergelesen** · 250 |
| Bücher abgeschlossen | **Ein Buch durchgelesen** · 1 / **Fünf Bücher** · 5 / **Zehn Bücher** · 10 |
| Ganze Textsammlungen gelesen | **Das Alte Testament** · alle Kapitel im Alten Testament / **Das Neue Testament** · alle Kapitel im Neuen Testament / **Einmal durch die Bibel** · beide Testamente in derselben Ausgabe |
| Sitzungen im Bibelstudium | **Tiefer lesen** · 1 Sitzung / **Zeit zum Nachdenken** · 5 / **Mit Muße** · 20 / **Schriftstudium** · 50 |
| Notizen zu verschiedenen Stellen | **Ein Gedanke bleibt** · 1 / **Fünf Gedanken** · 5 / **Mein Studienheft** · 25 |
| Markierte Stellen | **Hervorgehoben** · 1 / **Wichtige Zeilen** · 10 / **Fünfzig Markierungen** · 50 |
| Stellen mit Labels | **Geordnet** · 1 / **Gut wiederzufinden** · 10 |
| Lesezeichen an verschiedenen Stellen | **Hier lese ich weiter** · 1 / **Zehn Wegmarken** · 10 |
| Verschiedene Verse gelikt | **Ein Herz für diesen Vers** · 1 / **Lieblingsverse** · 10 / **Fünfzig Favoriten** · 50 / **Hundert Herzensverse** · 100 |
| Verschiedene Stellen geteilt | **Ein Wort weitergeben** · 1 / **Worte für andere** · 5 / **Fünfundzwanzig geteilte Stellen** · 25 |
| Erfolgreiche Einladungen | **Die erste Einladung** · 1 / **Drei Einladungen** · 3 / **Fünf Einladungen** · 5 / **Zehn Einladungen** · 10 / **Eine wachsende Runde** · 25 |
| Ausgaben von „Woche im Licht“ gelesen | **Ein Blick auf die Woche** · 1 Ausgabe / **Vier Wochen im Licht** · 4 / **Ein Dutzend Wochen** · 12 |
| Bibel-Chat | **Nachgefragt** · erste beantwortete Frage im Text- oder Sprachchat |

## Onboarding

Der aktuelle Einstieg funktioniert ohne Anmeldung. Die Person kann Anrede, Lese- und Studienziele, mehrere Glaubenstraditionen, Schriftinteressen, Schriftgröße und Herkunftsangabe freiwillig auswählen. Alle Eingaben bleiben anfangs lokal und lassen sich im Profil einzeln ändern. Der Beispielvers in der Größenwahl verwendet die gewählte Schriftgröße. Optionen für Alter, Widgets, Mitteilungen, Sperrbildschirm, „Woche im Licht“ und Einladungen gehören zum späteren Ausbau.

| Angabe | Verwendung im aktuellen Stand |
| --- | --- |
| Anrede, Herkunft | Die Anrede personalisiert die App. Nach allgemeiner Freigabe können beide Felder mit dem eigenen Backend abgeglichen werden. |
| Ziele, Bücher und Schriftengruppen | Die Auswahl steht für passende Leseeinstiege zur Verfügung. Die Bibliothek führt die tatsächlich lesbaren Bücher je Ausgabe. [Bücherverzeichnis](Sources/Buecherverzeichnis.md) |
| Glaubenstraditionen | Eine eigene Einwilligung steuert den Abgleich dieser Angaben mit dem Server. Unabhängig davon kann die Person für ein einzelnes Chatgespräch bestimmte Blickwinkel auswählen und deren Übermittlung erlauben. |
| Schriftgröße | Die lokale Einstellung ist im Profil und aus dem Leser erreichbar und wird gespeichert. |
| Feedback | Verbesserung, Buchwunsch und Fehlerbericht gehen als separate Einreichungen an den eigenen Server. Buch und Sprache sind beim Buchwunsch optional. |

Bei Widerruf des Profilabgleichs werden die Profilfelder auf dem Server gelöscht. Bei einem Offline-Widerruf folgt die Löschung, sobald die Verbindung wieder verfügbar ist. Die frühere Frage nach Beichte oder Glaubensphase wird nicht aus Altdaten mitgesendet. [Backend-Vertrag](backend/README.md)

### Geplanter Ausbau des Einstiegs

Für den nächsten Ausbau gilt Philipps vollständiges Onboarding vor der dreiteiligen Paywall. Die neue Planung beschreibt die einzeln überspringbaren Angaben, das Classic-Design, den interaktiven Chat mit Lichtpunktekauf im Profil sowie Journal, Tagespunkte und Lernangebote. [Aktueller Umsetzungsplan](Onboarding-und-Paywall-Abgleich.md)

Die folgende Tabelle dokumentiert den früheren Fünf-Bildschirm-Entwurf als Referenz für einzelne Inhalte.

| Bildschirm | Inhalt und Auswahl | Wirkung |
| --- | --- | --- |
| 1. Willkommen | „Willkommen“ mit einer kurzen Einordnung der App und der Aktion „Loslegen“. | Öffnet den ersten Schritt. „Später einrichten“ öffnet „Heute“ mit der geplanten Tageslesung. |
| 2. Über dich | „Wie sollen wir dich nennen?“ mit Rufname oder Spitzname. Altersgruppe, etwa unter 18, 18–29, 30–49, 50–64 oder ab 65. Glaubensrichtung etwa katholisch, evangelisch, orthodox, freikirchlich, andere, keine Zuordnung oder keine Angabe. | Der Name dient der Ansprache. Alter und Glaubensrichtung können Empfehlungen und den gewünschten Kontext für Glaubensthemen beeinflussen. Die Altersgruppen sind ein Planungsvorschlag. |
| 3. Deine Ziele | Mehrfachauswahl, etwa „Regelmäßig Bibel lesen“, „Die Bibel besser verstehen“, „Öfter beten“, „Trost und Orientierung finden“, „Meinen Glauben vertiefen“ oder „Mich auf eine Beichte vorbereiten“. | Die App kann passende Einstiege vorschlagen, zum Beispiel Bibellesen, eine Gebetserinnerung oder die Beichtvorbereitung. Ohne Zielauswahl öffnet sich die reguläre „Heute“-Ansicht. |
| 4. So nutzt du die App | Startbildschirm-Widget, Sperrbildschirm-Widget und angezeigter Inhalt, etwa Vers des Tages oder nur die Fundstelle. Mitteilungen nach Typ und Häufigkeit wählen, etwa täglich für den Vers, an gewählten Tagen zum Gebet, bei einem neuen Wochentext oder aus. Für Gebete lässt sich eine Uhrzeit wählen. Der Mitteilungstext kann beispielsweise nur einen Titel oder eine Versvorschau enthalten. Separate Auswahl „Woche im Licht in der App anzeigen“. | Eine Vorschau zeigt den gewählten Inhalt. Die App bietet die Einrichtung unterstützter Widgets an und fragt die Systemberechtigung für Mitteilungen erst nach Aktivierung ab. Die Darstellung auf dem Sperrbildschirm folgt auch den Geräteeinstellungen. Die App-Anzeige des Wochentexts lässt sich unabhängig von ihrer Mitteilung einstellen. |
| 5. Wie hast du uns gefunden? | Antwortoptionen „Empfehlung“, „Gemeinde oder Kirche“, „App Store oder Google Play“, „Social Media“, „Websuche“, „Sonstiges“ und „Keine Angabe“. Ein vorhandener Einladungslink oder -code kann auf diesem Schritt geprüft oder nachgetragen werden. | Mit „Zur Bibel“ wird das Onboarding abgeschlossen. Die Startansicht zeigt die für das Datum vorgesehene Lesung. Die freiwillige Antwort zur Herkunft und die Zuordnung einer Einladung sind getrennte Angaben. |

- [x] **Schriftgröße und Heute im iOS-Simulator.** Build 2 wurde auf dem iPhone-17-Pro-Simulator getestet. Die Statusleiste war verborgen, die Heute-Seite hatte keine vertikale Scrollansicht, und die Schriftvorschau reagierte auf die Auswahl. Speichern und Zurücksetzen waren im Profil sichtbar.
- [x] **Leseposition und kleine Bildschirme.** In der mobilen Webansicht blieb beim Größenwechsel in Psalm 119 Vers 116 an der vorherigen Leseposition. Suche und Sammlung übernahmen die Größe. Ester 8,9 ließ sich bei großer Schrift auf 320 × 568 Punkten vollständig in der Verskarte durchblättern.
- [ ] **Persönliche Geräteabnahme.** Auf dem eigenen iPhone die bevorzugte Schriftgröße und Lesbarkeit beurteilen.

## Bibelleser und gespeicherte Stellen

Die folgenden Vorschläge konkretisieren die Bedienung aus den früheren Entwürfen. [Interaktive Vorschau](alt/Bibel-App-Entwurf.html) · [Früherer Lesebereich](alt/app/lib/features/bible)

| Aufgabe | Vorgeschlagener Ablauf |
| --- | --- |
| Eine Stelle aufschlagen | Altes oder Neues Testament wählen, dann Buch und Kapitel. Eine Kapitelübersicht erlaubt große Sprünge. Im Leser blättert man zum vorigen oder nächsten Kapitel. Ausgabe und Textquelle sind im Leser erreichbar. |
| Einen Vers suchen | Schon beim Tippen erscheinen Treffer mit Fundstelle und Textausschnitt in biblischer Reihenfolge. Ein Tipp zeigt den Treffer im Zusammenhang seines Kapitels. |
| Eine Stelle wiederfinden | Am Vers lassen sich Herz und Lesezeichen getrennt setzen. Ein Lesezeichen kann einen eigenen Namen tragen, etwa „Für schwere Tage“. In einer gemeinsamen Übersicht haben Favoriten und Lesezeichen je eine eigene Liste. Die zuletzt gespeicherte Stelle steht oben. |
| Eine Stelle teilen | Vor dem Teilen lässt sich die fertige Versgrafik im Hochformat ansehen. Für eine Textnachricht stehen Wortlaut und Fundstelle zusammen zur Verfügung. |

## Gespräch und Vorlesen

Ein Bibelzitat in der Antwort führt zur genauen Stelle in der genannten Ausgabe. Im Kapitel wird der Vers vorübergehend hervorgehoben. Der Rückweg führt zur ursprünglichen Antwort an derselben Leseposition. Der Ablauf gilt auch für eine Fundstelle, die im Sprachgespräch angezeigt wird. [Gesprächs- und Leseansicht](alt/Bibel-App-Entwurf.html)

| Idee aus dem Entwurf | Einsatz in der App |
| --- | --- |
| „Die Bibel fragen“ und „Vom Tag erzählen“ | Zwei mögliche Einstiege in denselben Bibel-Chat. Wer von Sorgen oder Dankbarkeit erzählt, bekommt einen biblischen Impuls mit Fundstelle. Beispiel aus der Vorschau ist Psalm 126,3 als Antwort auf ein freudiges Erlebnis. |
| Sprachgespräch mitlesen und steuern | Mitlaufender Text für beide Gesprächsseiten. Die Anzeige unterscheidet Zuhören, Vorbereiten der Antwort, Sprechen und stummgeschaltetes Mikrofon. Wer die Antwort unterbricht, kann direkt selbst weitersprechen. |
| Vorlesen steuern | Chatantworten auf Wunsch automatisch vorlesen. Für die Beichtvorbereitung startet jede Ausgabe ausdrücklich auf Wunsch der Person. Bibelkapitel zum Anhören bleiben eine eigene Produktentscheidung. Für abspielbare Texte sind Pause, Fortsetzen und Stopp vorgesehen. |

## Weitere Ideen aus den früheren Entwürfen

| Bereich | Vorschlag und Entscheidungsstand |
| --- | --- |
| Erinnerungen | Bei mehreren Erinnerungen pro Tag kann die Person eine Anzahl und ein Zeitfenster wählen. Die Einstellungen zeigen, ob das Telefon Mitteilungen zulässt. Das ergänzt die geplante Wahl von Typ, Häufigkeit und Gebetszeit. |
| Mitgliedschaft | In den Einstellungen können Tarif und verbleibende Testtage sichtbar sein. Weitere Tarifideen sind eine kostenlose Testphase mit Erinnerung 24 Stunden vor Ablauf, ein Jahresabo und ein eingeschränkter Gratiszugang. Beim früher skizzierten Einmalkauf wäre zu klären, welche dauerhaft freigeschalteten Funktionen er umfasst und wie KI-Gespräche über Lichtpunkte abgerechnet werden. Preise und Tarifumfang sind offen. |
| Gestaltung und Sprache | Die Vorschau zeigt warmes Papierweiß, dunkles Grün und sparsame Goldakzente. Diese Gestaltung kann als Referenz für den Leser dienen. Die App-Sprache und die gelesene Bibelausgabe getrennt wählen zu können, ist eine Option für weitere Sprachen und Ausgaben. |

## Inhalte und Gestaltung von „Heute“

Beim Öffnen steht die im örtlichen Tageskalender vorgesehene Lesung im Mittelpunkt. Jeder Eintrag kommt aus dem redaktionellen Katalog. Versgruppen bleiben beim Anzeigen und Speichern zusammen. Per Wischen sind weitere Impulse erreichbar. Beim Antippen der Fundstelle öffnet sich die Lesung im Kapitel. [Kalender und Folgen](Sources/Heute-Kalender.md) · [Begründungen je Buch](Sources/Heute-Lesungen.md) Das iOS-Sperrbildschirm-Widget öffnet dieselbe Tageslesung im Leser. Ein separat zuschaltbarer Wochenbeitrag ist geplant.

| Inhalt | Darstellung auf „Heute“ |
| --- | --- |
| Psalm oder andere Bibelstelle | Über dem randlosen Bild stehen Vers, Fundstelle und Ausgabe. Bei langen Versen blättert man auf demselben Bild. Ein Tipp auf die Fundstelle öffnet das Kapitel, ein Tipp auf die Ausgabe die Bibliothek. |
| Spirituelles Zitat | Ein typografisch gesetztes Zitat mit Autor, Werk und nach Möglichkeit genauer Fundstelle. Das eignet sich auch für weniger bekannte Stimmen und für Stellen ohne eigenes Bild. |
| „Woche im Licht“ (geplant) | Der Titel, der Zeitraum und ein kurzer Einstieg führen zum Wochenbeitrag mit Quellen und geistlicher Einordnung. |
| Möglicher Tagesrückblick | Ein eigener Inhaltstyp ist denkbar. Offen ist, ob der Rückblick das Tagesgeschehen oder die persönliche Reflexion über den Tag aufgreift. |

Die App wählt zuerst die Bibelstelle aus. Erst danach sucht sie im Bildkatalog ein freigegebenes Motiv zur Stelle und zum gewählten Theme. Gesichter, Hände und zentrale Gegenstände bleiben sichtbar. Ein örtlich begrenzter Verlauf kann Schrift über Bild lesbar machen. Auch bei großer Schrift passt die Heute-Seite in die verfügbare Bildschirmhöhe. Auf ein zum Einzelvers gehörendes Bild folgen die zum Abschnitt passende Illustration und schließlich das feste, übersetzungsübergreifende Buchmotiv. Die Bücherkachel nutzt einen Ausschnitt derselben Illustration. Für weitere Quellen ohne Werkbild oder künftige Bücher ohne Zuordnung stehen vier Standardmotive bereit. Wiese, Buchenwald, Leinen und Bachkiesel unterscheiden sich in Umgebung, Perspektive und Licht. Figuren, Werkzeuge und bebaute Schauplätze in Einzelmotiven folgen der Zeit und Region der Quelle. Die Zuordnung zu einem Inhalt ist im ausgelieferten Bildbestand stabil. [Bildkatalog](bildkatalog.json) · [Gestaltung des Classic-Themes](Themes/Classic/Classic_Theme.txt)

Die erste Veröffentlichung bietet ausschließlich Classic. Papierweiß und dunkle Tinte tragen den Lesetext, Salbei und Olivgrün die Navigation, warmer Ocker einzelne Markierungen. Farben nach Funktion, Schriften, Abstände und Formgebung werden zentral je Theme definiert. Der Bildkatalog ordnet Illustrationen über die Theme-ID und die Bibelstelle zu. Dadurch können später weitere Themes dieselben Ansichten verwenden. Modern und Kinder in der Screenshot-Galerie sind Studien für diesen Ausbau. Die Abstimmung von Schrift, Kontrast, Bildausschnitten und Übergang in den Fokusmodus erfolgt, sobald Classic auf dem eigenen iPhone läuft. [Screenshot-Galerie](App-Ansichten/index.html)

Der [frühere klickbare Designentwurf](Designkonzept.html) zeigt die fünf Classic-Aquarelle, den Weg vom Gespräch zur Stelle im Kapitel und den Fokusmodus.

Bibelstudium findet direkt im Leser statt. Chat und Beichtvorbereitung gehören zur ersten Version. Das frühere Dashboard, die zusätzliche Rubrik „Bible Studio“, die damaligen Platzhalter für Chat und Beichte und die Beispielpreise bleiben historische Entwürfe. [Ansichten](alt/Bibel-App-Ansichten.png) · [Früherer Mobilentwurf](alt/app/lib/features)

## Technik

Die iOS- und Android-App teilen sich Oberfläche und Anwendungslogik in React Native, Expo und TypeScript. Für einzelne Widget-Funktionen können wir im selben Projekt Swift oder Kotlin ergänzen. PostgreSQL ist als Serverdatenbank festgelegt. Die OpenAI API wird über das eigene Backend angebunden. Der frühere Flutter-Entwurf liefert eine fachliche Vorlage für den Lesebereich und die vorhandene Bibeldatenbank. [Flutter-Entwurf](alt/app/pubspec.yaml) · [Nativer Code in Expo](https://docs.expo.dev/workflow/customizing/)

### Repository und lokale Entwicklung

Philipp ist Co-Developer. Von ihm stammt die bisherige Implementierung im GitHub-Repository. Sein bestehendes React-Native-/Expo-Projekt auf `main` bildet die Grundlage der Weiterentwicklung. [Ricochet2025/BibelApp](https://github.com/Ricochet2025/BibelApp)

Auf dem Entwicklungs-Mac läuft FastAPI mit einer lokalen PostgreSQL-17-Instanz über einen privaten Unix-Socket. Zusätzlich beschreibt die Compose-Datei den Betrieb über ein internes Datenbanknetz und ein benanntes Volume. [Start und Wiederanlauf](backend/README.md) [Docker Compose](https://docs.docker.com/compose/intro/compose-application-model/)

Für die Entwicklung auf dem Mac lässt sich Metro starten. Der mit Xcode erstellte Release-Build enthält das App-Bundle und startet eigenständig. Das eigene iPhone erreicht die Test-API im selben WLAN über die Netzwerkadresse des Mac. [Mac-Einstieg und nächste Arbeitsschritte](MAC-HANDOVER.md)

### Grundlage der Backend-Entscheidung

Die folgende Gegenüberstellung dokumentiert den Vergleich vor der Wahl von Python mit FastAPI.

| Bereich | Fastify mit TypeScript | FastAPI mit Python |
| --- | --- | --- |
| API und Typen | App und Server nutzen TypeScript. Gemeinsame Schnittstellentypen sind möglich. Fastify prüft Anfragen anhand von JSON Schema. Für OpenAPI gibt es ein Plugin. [Validierung](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/) · [OpenAPI](https://github.com/fastify/fastify-swagger) | FastAPI prüft Anfragen mit Pydantic-Modellen und erzeugt daraus eine OpenAPI-Beschreibung. Daraus lassen sich der HTTP-Client und seine TypeScript-Typen für Expo erzeugen. Das Projekt nutzt zwei Sprachen. [FastAPI-Funktionen](https://fastapi.tiangolo.com/features/) · [Client erzeugen](https://fastapi.tiangolo.com/advanced/generate-clients/) |
| Quellen und Wochenbeitrag | Der Server kann vorhandene Python-Importskripte separat ausführen. Die übrigen Backend-Aufgaben laufen in TypeScript. | Python bleibt auch für Import, Aufbereitung und Wochenbeitrag verfügbar. Das vorhandene [Importskript](alt/bibeltexte/build_db.py) ist ein Ausgangspunkt. |
| OpenAI und Live-Sprache | Offizielles TypeScript-SDK für OpenAI. Die App verbindet sich für Live-Audio über das WebSocket-Plugin mit unserem Backend. [OpenAI-SDKs](https://developers.openai.com/api/docs/libraries) · [Fastify-WebSockets](https://github.com/fastify/fastify-websocket) | Offizielles Python-SDK für OpenAI. FastAPI stellt WebSocket-Endpunkte für Live-Audio bereit. [OpenAI-SDKs](https://developers.openai.com/api/docs/libraries) · [FastAPI-WebSockets](https://fastapi.tiangolo.com/advanced/websockets/) |
| Käufe und Lichtpunkte | Kaufprüfung, Verarbeitung der Store-Meldungen und Guthabenbuchungen in PostgreSQL. | Kaufprüfung, Verarbeitung der Store-Meldungen und Guthabenbuchungen in PostgreSQL. |

**Das Backend wird mit Python und FastAPI umgesetzt.** Dafür sprechen die Vertrautheit mit Python und die Möglichkeit, aus der HTTP-Schnittstelle einen typisierten Client für die Expo-App zu erzeugen. Für Live-Sprache messen wir die Zeit bis zur ersten hörbaren Antwort und testen Unterbrechungen zunächst auf dem iPhone, später auf Android.

### Erste iPhone-Testversion

Philipps Expo-Projekt war die Grundlage für Build 2. Die lokale Testversion ist mit Saschas Team signiert und auf seinem iPhone 16 Pro installiert. Die Wahl des Teams für TestFlight und die Veröffentlichung steht noch aus. Den Installationsnachweis, die Ergebnisse aus Simulator und mobiler Webansicht sowie die offene Geräteabnahme enthält die Mac-Übergabe. [Mac-Übergabe](MAC-HANDOVER.md) · [Ursprünglicher Repository-Stand](https://github.com/Ricochet2025/BibelApp/tree/7025fbe0db7558542790eecaa254cdc274daf491)

| Zeitpunkt | Entscheidung oder Abnahme |
| --- | --- |
| Erster Build auf dem iPhone | Oberfläche auf Deutsch, ausschließlich Classic. Die gebündelte Lutherbibel 1912 ersetzt die Beispieldaten. Onboarding und Einstellungen bilden den verfügbaren Bestand ab. Die Startstelle auf „Heute“ folgt dem gewählten Kalender und dem Datum. Per Wischen gelangt man zum nächsten Inhalt. Das Widget folgt dem Kalendertag. |
| Erste durchgängige Backend-Funktion | FastAPI und PostgreSQL laufen lokal. Der OpenAI-Zugang liegt auf dem Server. Das Testkontingent wird vor jedem Modellaufruf atomar geprüft und dauerhaft gezählt. Der Server sucht Belegstellen und liefert Ausgabe und genaue Fundstelle. Der Test ist erfolgreich, wenn auf dem iPhone eine eigene Frage eine belegte Antwort ergibt, das Zitat den passenden Vers öffnet und der Rücksprung an dieselbe Antwort führt. |
| Datenschutz vor echten Gesprächen | Im ersten Test existiert der Chatverlauf im eigenen System nur für die Sitzung. Notizen und die Beichtvorbereitung bleiben auf dem Gerät. Vor der ersten Weitergabe persönlicher Text- oder Spracheingaben an OpenAI den Datenfluss erklären und die ausdrückliche Zustimmung einholen. Die Aufbewahrung beim Anbieter gesondert für die eingesetzte API-Konfiguration prüfen. [Apple, App Review Guidelines 5.1.2(i)](https://developer.apple.com/app-store/review/guidelines/#data-use-and-sharing) |
| Spätere Verteilung per TestFlight | Apple-Entwicklerteam, Bundle-ID und Testerkreis bestätigen. Für Nutzende außerhalb des eigenen WLANs eine per HTTPS erreichbare Test-API mit begrenztem KI-Budget bereitstellen. Für externe Tester den ersten Build zur Beta-Prüfung einreichen. [Expo, iOS-Build](https://docs.expo.dev/build/setup/) · [Apple, externe Testgruppe](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/) |
| Frühe Tests für das vollständige MVP | Auf dem iPhone den Widget-Tageswechsel bei geschlossener App und das Unterbrechen einer gesprochenen Chatantwort erproben. Vor dem Verkauf ein Abo und separat gekauftes Restguthaben nach einer Neuinstallation sowie auf einem neuen iPhone wiederherstellen, auch wenn kein Abo aktiv ist. Tarif, Punkteverbrauch und Wiedererkennung des internen Profils bleiben offen. [Käufe wiederherstellen](#käufe-wiederherstellen) |

### Aufteilung für das MVP

| Bereich | Umsetzungsvorschlag |
| --- | --- |
| Lesen und Bibelstudium | `expo-sqlite` für die vorhandene Bibeldatenbank und die lokale Volltextsuche mit FTS5 prüfen. Persönliche Notizen, Markierungen und Lesezeichen bleiben lokal. [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) |
| Widgets | Das iOS-Sperrbildschirm-Widget „Vers des Tages“ ist mit WidgetKit und SwiftUI umgesetzt. Es verwendet den lokalen Lesekalender. Startbildschirm und Android sind für den späteren Ausbau vorgesehen. [Einrichtung und Kalenderlogik](Sources/Sperrbildschirm-Widget.md) |
| Mitteilungen | `expo-notifications` kann lokale Gebetserinnerungen und Push-Mitteilungen für „Woche im Licht“ abdecken. [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) |
| Backend und Speicherung | Eine API in einem Serverprozess, der länger laufende Sprachverbindungen bedienen kann. PostgreSQL speichert interne App-Profile, Lichtpunkte-Buchungen, Einladungsprämien, Store-Ereignisse und Wochenbeiträge. Supabase ist eine Option für verwaltetes PostgreSQL und Dateispeicher. [Datenbank](https://supabase.com/docs/guides/database/overview) · [Dateispeicher](https://supabase.com/docs/guides/storage) |
| Bibel-Chat und Vorlesen | Das Backend sucht die relevanten Bibelstellen und übergibt sie mit Ausgabe, Fundstelle und Gesprächskontext an die Responses API. Die Text-to-Speech-API übernimmt das Vorlesen mit den vorgesehenen Regiehinweisen. Beide Chatmodi verwenden dieselben serverseitigen Regeln, dieselbe Quellensuche und einen gemeinsamen Gesprächskontext. [Responses API](https://developers.openai.com/api/docs/guides/text) · [Text-to-Speech](https://developers.openai.com/api/docs/guides/text-to-speech) |
| Live-Sprachchat | Der iPhone-Testbuild erkennt Sprache auf dem Gerät und nutzt den Textchat mit anschließender KI-Sprachausgabe. Ein Kreuz zeigt während der Wiedergabe einen pegelabhängigen, nach Sprechweise gefärbten Schein. Für den späteren Streaming-Ausbau sendet und empfängt die App Audio fortlaufend über das eigene Backend. Das Backend verbindet sich per WebSocket mit der OpenAI Realtime API und prüft das Lichtpunkte-Guthaben. Am Anfang auf iOS und Android testen, wie sich kurze Pausen, Unterbrechungen und der Wechsel vom Text- zum Sprachchat anfühlen. [Realtime-Gespräche](https://developers.openai.com/api/docs/guides/realtime-conversations) |
| Käufe und Einladungen | Apples StoreKit und Google Play Billing per `expo-iap` in einem Expo Development Build anbinden und auf beiden Plattformen testen. Das Backend prüft Käufe und stellt beim Gerätewechsel im ursprünglichen Store die Freischaltung wieder her. Lichtpunkte und Einladungsprämien werden in PostgreSQL pro Ereignis einmal gebucht. [Expo In-App-Käufe](https://docs.expo.dev/guides/in-app-purchases/) · [Google Play Billing](https://developer.android.com/google/play/billing) |
| „Woche im Licht“ | Ein geplanter Backend-Job erstellt einmal pro Woche einen Beitrag mit Quellen. Der veröffentlichte Text liegt in PostgreSQL und kann eine Push-Mitteilung auslösen. Fertig vertonte Bibelkapitel und größere Bilddateien können über den Dateispeicher ausgeliefert werden. |

Auf dem iPhone prüfen wir früh die Offline-Suche, das Vers-Widget und ein kurzes Sprachgespräch mit Bibelstellenbezug. Beim Widget testen wir den Tageswechsel, auch wenn die Haupt-App seit mehreren Tagen geschlossen ist. Ein Tipp auf den angezeigten Vers soll genau diese Stelle im Bibelleser öffnen. Beim Sprechen prüfen wir die ruhige Männerstimme, die Zeit bis zur hörbaren Antwort sowie das Unterbrechen und Fortsetzen. Für die spätere Android-Fassung wiederholen wir diese Prüfungen auf einem Android-Gerät.
