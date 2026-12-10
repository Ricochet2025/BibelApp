# Vers des Tages auf dem iPhone

1. Die Bibel-App nach der Installation einmal öffnen. Unter **Profil → Kalender für den Tagesvers** lässt sich der Leseplan wählen.
2. Das iPhone entsperren und den Finger auf den Sperrbildschirm legen. **Anpassen** wählen und auf den **Sperrbildschirm** tippen.
3. Das Widget-Feld **unter der Uhr** antippen. Unter **Bibel-App** (in der lokalen Testfassung **Bibel-App Test**) das rechteckige Widget **Vers des Tages** wählen. Es benötigt zwei nebeneinanderliegende kleine Widget-Plätze.
4. Die Widget-Auswahl schließen und **Fertig** antippen.

Für den Home-Bildschirm beim Bearbeiten des Home-Bildschirms in der Widget-Galerie „Vers des Tages“ suchen und die kleine oder mittlere Größe wählen. Das Aquarell trägt dasselbe Motiv wie die heutige Lesung und verwendet den redaktionellen Bildausschnitt. Im rechteckigen Sperrbildschirm-Widget erscheint das Motiv als Miniatur neben dem Text. Die Farbwirkung richtet sich nach der Darstellung von iOS.

Das Widget zeigt die Fundstelle und die ersten sichtbaren Zeilen der Tageslesung aus der Lutherbibel 1912. Ein Tipp auf das Widget öffnet den ganzen Abschnitt im Leser. [Apple-Anleitung zu Widgets auf dem iPhone](https://support.apple.com/de-de/118610)

## Tageswechsel und Kalender

App und Widget verwenden denselben Tagesplan und dieselbe Reihenfolge im Lesungskatalog. Die Erweiterung berechnet die örtlichen Kalendertage selbst. Sie liefert WidgetKit den aktuellen Tag und die nächsten 14 Tage und fordert ab dem nächsten örtlichen Tagesbeginn eine neue Zeitleiste an. iOS entscheidet, wann es die Zeitleiste abrufen und darstellen kann. Das funktioniert offline, auch wenn die Haupt-App seit Tagen geschlossen ist. Eine in der App geänderte Kalenderwahl fordert ebenfalls eine Aktualisierung an. [Leseplan für Heute](Heute-Kalender.md)

Der Xcode-Build enthält das WidgetKit-Ziel `DailyVerseWidget`. Beim Expo-Prebuild schreibt das lokale Konfigurationsplugin die verwendeten Bibeltexte und die gemeinsame Kalenderfunktion in dessen Ressourcen. App und Erweiterung teilen ausschließlich die Kalenderwahl über eine eigene Schlüsselbundgruppe. Die Voreinstellung ist der westliche Kalender. Die Bundle-IDs und der Link zum Leser folgen der jeweiligen App-Konfiguration. [Apple zu Sperrbildschirm-Widgets](https://developer.apple.com/documentation/widgetkit/creating-accessory-widgets-and-watch-complications)
