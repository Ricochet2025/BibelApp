# Bibel-App

Unter „Heute → Alle Bücher“ stehen vier Ausgaben offline bereit. Die Lutherbibel 1912 enthält 66 Bücher und 31.102 Verse, die deutsche Menge-Bibel 76 lesbare Bucheinträge, die lateinische Vulgata 73 und die altgriechische Septuaginta 52. Suche, Tagesverse, Favoriten, Lesezeichen und Chatbelege verwenden die Lutherbibel 1912. Im Tab „Profil“ lassen sich alle Onboarding-Angaben ändern und Buchwünsche oder Feedback senden. Über „Aa“ im Kapitel lässt sich die Schriftgröße direkt einstellen. Die Begleitung sendet nach Zustimmung eine Bibelfrage an das FastAPI-Backend. Ein Tipp auf die belegte Stelle öffnet den Vers. Über „Zurück“ gelangt man wieder ins Gespräch.

## Auf dem Mac starten

1. Im Repository-Stamm mit Node 24 die App-Abhängigkeiten installieren: `npm ci`.
2. Das lokale Backend gemäß [Startanleitung](backend/README.md) starten. Der OpenAI-Schlüssel liegt ausschließlich in der privaten Backend-Konfiguration.
3. Im zweiten Terminal die App auf einem vorhandenen iPhone-Simulator bauen und starten:

```sh
EXPO_PUBLIC_TEST_LAN=1 EXPO_PUBLIC_API_URL=http://127.0.0.1:8000 npx expo run:ios --configuration Release
```

Der Release-Build enthält die Bibeltexte und Bilder und startet auch bei beendetem Metro. Für die Entwicklung mit sofort sichtbaren Änderungen gibt es `npx expo run:ios`. Für ein physisches iPhone im eigenen WLAN die LAN-Adresse des Macs für Backend und `EXPO_PUBLIC_API_URL` verwenden. Für den lokalen iPhone-Test wird Saschas Team mit der gesonderten Kennung `de.saschawirth.bibelapp.test` verwendet. Der Build benötigt `EXPO_PUBLIC_TEST_LAN=1` für unverschlüsseltes HTTP im privaten Test-WLAN. Für den regulären Build eine HTTPS-Adresse vorgeben.

## Projektunterlagen

Die Mac-Übergabe dokumentiert die Installation von Build 2 auf Saschas iPhone, die geprüften Abläufe und die noch offene Abnahme auf dem entsperrten Gerät. [Übergabe und Testergebnisse](MAC-HANDOVER.md)

| Bereich | Unterlagen |
| --- | --- |
| Produkt und Entscheidungen | [MVP](MVP.md) · [Produktplanung](Produktplanung.md) |
| Gestaltung | [Classic-Theme](Themes/Classic/Classic_Theme.txt) · [Bildkatalog](bildkatalog.json) · [Screenshot-Galerie für den lokalen Browser](App-Ansichten/index.html) · [Heute als PNG](App-Ansichten/Heute.png) |
| Texte und Herkunft | [Bücher je Sprache und Ausgabe](Sources/Buecherverzeichnis.md) · [Quellen und Nutzungshinweise](Sources/README.md) |
| Aktuelle App | [Expo-Konfiguration](app.json) · [App-Routen](src/app) · [Hinweise für die Entwicklung](AGENTS.md) |
