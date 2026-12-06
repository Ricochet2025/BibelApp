# Bibel-App

Der Tab „Bibel“ öffnet die bebilderte Bücherliste der vier Offline-Ausgaben. Ein Tipp auf eine Kachel führt zur Kapitelauswahl. Jedes Buch hat in allen Ausgaben dasselbe Buchbild. Die Kapitelgalerie zeigt das Buchbild zusammen mit den Illustrationen zur Textstelle. Jedes Bild lässt sich in voller Größe öffnen. Auf „Heute“ führt die verlinkte Editionsangabe direkt zur Bücherauswahl. Die Lutherbibel 1912 enthält 66 Bücher und 31.102 Verse, die deutsche Menge-Bibel 76 lesbare Bucheinträge, die lateinische Vulgata 73 und die altgriechische Septuaginta 52. Suche, Tagesverse, Favoriten, Lesezeichen und Chatbelege verwenden die Lutherbibel 1912. Im Tab „Profil“ lassen sich alle Onboarding-Angaben ändern und Buchwünsche oder Feedback senden. Über „Aa“ im Kapitel lässt sich die Schriftgröße direkt einstellen. Text- und iPhone-Sprachchat teilen denselben Gesprächsverlauf. Persönliche Anliegen können eine Antwort ohne Zitat erhalten. Unter „Profil → Chat & Sprache“ lassen sich die lokale OpenAI-Freigabe und die gewünschten religiösen Sichtweisen ändern. Im Sprachchat zeigt das Kreuz den Pegel und die Sprechweise der KI-Stimme. Ein Tipp auf die belegte Stelle öffnet den Vers. Über „Zurück“ gelangt man wieder ins Gespräch.

„Heute“ öffnet offline die für das Datum geplante Lesung. Bild, Vers und Quelle bleiben beim Ausblenden der Navigation an ihrem Platz. Über „Teilen“ lässt sich die sichtbare Seite als PNG mit Motiv, Wortlaut und Fundstelle verschicken. Im Profil lässt sich der Festkalender wählen. Das iPhone-Widget „Vers des Tages“ zeigt die für diesen Kalender geplante Lesung auf dem Sperrbildschirm. [Widget einrichten](Sources/Sperrbildschirm-Widget.md) Die Redaktion begründet Einzelauswahl, Versgruppen und Kontextstellen je Buch. [Leseplan](Sources/Heute-Kalender.md) · [Lesungskatalog und Buchprüfung](Sources/Heute-Lesungen.md)

Über **Bibel → Buch auswählen → Buch auf einen Blick** öffnet sich die deutsche Zusammenfassung zur gewählten Ausgabe. Alle 84 Bücher sind abgedeckt. Die Texte sind in der App gespeichert und auch im Flugmodus lesbar. [Alle Buchüberblicke](Sources/Buchueberblicke.md)

Unter **Bibel → Figuren** sind alle 3.865 Dossiers durchsuchbar. Sie enthalten Kurzbeschreibungen, Bibelstellen, belegte Lebensstationen und bekannte Beziehungen. Neun belegte Zusammenführungen sind im jeweiligen Dossier erläutert. Ältere Links öffnen das gemeinsame Dossier. 100 Figuren haben bereits ein Porträt. Beim Lesen öffnet ein Tipp auf einen unterstrichenen Namen das zugehörige Dossier. Mit „Zurück“ gelangt man wieder zur Lesestelle. Die Bildredaktion findet ihre Gestaltungsnotizen in der internen Charakterbibliothek. [Lesefassung der Dossiers](Sources/Charakterbibliothek/README.md#was-das-öffentliche-dossier-erzählt) · [Interne Charakterbibliothek](Sources/Charakterbibliothek/Charakterbibliothek.html)

Das Chat-Backend kann zehn theologische Studien als internen Kontext heranziehen und liefert die Nachweise für die geplante Seite **Quellen & Lizenzen**. [Schnittstelle](backend/README.md#theologischer-kontext) · [Quellendokumentation](Sources/Theologische-Auslegung/README.md)

## Auf dem Mac starten

Der Übergabebranch für den Mac heißt `handover/ios-mac-classic`.

```sh
git clone --branch handover/ios-mac-classic https://github.com/Ricochet2025/BibelApp.git
cd BibelApp
```

1. Im Repository-Stamm mit Node 24 die App-Abhängigkeiten installieren: `npm ci`.
2. Das lokale Backend gemäß [Startanleitung](backend/README.md) starten. Der OpenAI-Schlüssel liegt ausschließlich in der privaten Backend-Konfiguration.
3. Im zweiten Terminal die App auf einem vorhandenen iPhone-Simulator bauen und starten:

```sh
EXPO_PUBLIC_TEST_LAN=1 EXPO_PUBLIC_API_URL=http://127.0.0.1:8000 npx expo run:ios --configuration Release
```

Der Release-Build enthält die Bibeltexte und Bilder und startet auch bei beendetem Metro. Für die Entwicklung mit sofort sichtbaren Änderungen gibt es `npx expo run:ios`. Für ein physisches iPhone im eigenen WLAN die LAN-Adresse des Macs für Backend und `EXPO_PUBLIC_API_URL` verwenden. Für den lokalen iPhone-Test wird Saschas Team mit der gesonderten Kennung `de.saschawirth.bibelapp.test` verwendet. Der Build benötigt `EXPO_PUBLIC_TEST_LAN=1` für unverschlüsseltes HTTP im privaten Test-WLAN. Für den regulären Build eine HTTPS-Adresse vorgeben.

## Projektunterlagen

Die Mac-Übergabe dokumentiert den Gerätebuild, die Prüfungen der bebilderten Bücherliste und den Installationsstand auf Saschas iPhone. [Übergabe und Testergebnisse](MAC-HANDOVER.md)

| Bereich | Unterlagen |
| --- | --- |
| Produkt und Entscheidungen | [MVP](MVP.md) · [Produktplanung](Produktplanung.md) |
| Gestaltung | [Bildverzeichnis mit Originalen](Themes/Classic/motive/Bildverzeichnis.html) · [Motivplan und Standardbilder](Themes/Classic/Motivplan.md) · [Classic-Theme](Themes/Classic/Classic_Theme.txt) · [Bildkatalog](bildkatalog.json) · [Screenshot-Galerie für den lokalen Browser](App-Ansichten/index.html) · [Heute als PNG](App-Ansichten/Heute.png) |
| Biblische Figuren | [Charakterbibliothek öffnen](Sources/Charakterbibliothek/Charakterbibliothek.html) · [Lebensphasen, Familien und Bildgestaltung](Sources/Charakterbibliothek/README.md) |
| Texte und Herkunft | [Bücher je Sprache und Ausgabe](Sources/Buecherverzeichnis.md) · [Quellen und Nutzungshinweise](Sources/README.md) |
| Aktuelle App | [Expo-Konfiguration](app.json) · [App-Routen](src/app) · [Hinweise für die Entwicklung](AGENTS.md) |
