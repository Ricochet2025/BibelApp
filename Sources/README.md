# Quellen der Bibel-App

## Vorhandene Texte

| Ausgabe | Datei und Umfang | Herkunft und Nutzungsangabe |
| --- | --- | --- |
| Lutherbibel 1912 | [VPL-Text](deu1912_vpl.txt) · 66 Bücher des Alten und Neuen Testaments in einer Datei | eBible.org weist diese Ausgabe als gemeinfrei aus. Sie dient bereits als Grundlage der Bibeldatenbank des früheren App-Entwurfs. [eBible.org](https://ebible.org/deu1912/copyright.htm) |
| Lutherbibel 1545, Ausgabe letzter Hand | Historische deutsche Ausgabe mit zusätzlichen Texten. [XML für die lokale Arbeit beziehen](luther1545_beziehen.py) | Digitalisierung von Zefania, Fassung vom 14. August 2012. Für diese Transkription ist im Übergabekatalog keine standardisierte Lizenz ausgewiesen. Die Nutzungsbedingungen vor einer Einbindung klären. [Zefania](https://sourceforge.net/projects/zefania-sharp/files/Bibles/GER/Lutherbibel/Luther%201545%20%28Letzte%20Hand%29/) |
| Vulgata Clementina | [USFX-XML](vulgata-clementina-latein-usfx.xml) · 73 Bücher des Alten und Neuen Testaments auf Latein | Transkription des Clementine Vulgate Project. Die Quelle weist den Text als gemeinfrei aus. [Textgrundlage und Zählung](https://vulgate.contabulate.org/sources.html) |
| Septuaginta nach Lancelot C. L. Brenton | [USFX-XML](septuaginta-brenton-griechisch-usfx.xml) · 52 Bucheinträge in Altgriechisch, einschließlich deuterokanonischer Texte | eBible.org, Ausgabe `grcbrent` vom 4. November 2026, als gemeinfrei ausgewiesen. Die XML-Datei wurde unverändert aus dem bereitgestellten USFX-Download übernommen. [Ausgabe](https://ebible.org/find/details.php?id=grcbrent) · [Rechtehinweis](https://ebible.org/grcbrent/copyright.htm) |
| Augustinus, *Bekenntnisse* | [EPUB](augustinus-bekenntnisse-hofmann-1914-de.epub) · deutsche Übersetzung von Alfred Hofmann (1914), mögliche Ergänzung für spätere Fragen zur Auslegung | Die Bibliothek der Kirchenväter der Universität Freiburg geht von freier Verwendbarkeit aus und bittet um Quellenangabe. [Ausgabe](https://bkv.unifr.ch/de/works/cpl-251/versions/aug-conf-bkv) · [Rechtehinweis](https://bkv.unifr.ch/de/about/copyrights) |

Der [Übergabekatalog](../alt/bibeltexte/katalog-uebergabe.json) enthält die Herkunftsdaten und Prüfsummen der vier aus `alt` übernommenen Dateien.

Für den ersten iPhone-Build ist die Lutherbibel 1912 vollständig eingecheckt. Die historische Luther-1545-Transkription lässt sich für den lokalen Abgleich mit `python3 Sources/luther1545_beziehen.py` aus dem Projektstamm beziehen. Wer den Originaldownload bereits vorliegen hat, kann ihn mit `--archiv /Pfad/zur/Datei.zip` angeben. Das Skript prüft den SHA-256-Wert vor dem Ablegen der XML-Datei. Bei einer Weiterverwendung der Quellentexte gelten die ausgabespezifischen Hinweise in der Tabelle.

Für historische Ausgaben sieht die frühere Planung vor, den Wortlaut in seiner Originalschreibweise zu zeigen. Das gilt auch beim Zitieren im Chat. Bei Luther 1545 sollen die zusätzlichen Schriften der Ausgabe im Buchverzeichnis erkennbar sein. Als Ergänzung zum Lesen ist die erste Luther-Gesamtausgabe von 1534 mit ihren beiden Bänden als externer Faksimile-Verweis vorgemerkt. [Nachweis im Übergabekatalog](../alt/bibeltexte/katalog-uebergabe.json) · [Klassik Stiftung Weimar](https://haab.klassik-stiftung.de/highlights/details/cranach-luther-gott)

### Hinweise für die Einbindung in den Bibelchat

- Beim Import Sprache, Ausgabe, Buch, Kapitel und Vers pro Fundstelle beibehalten. Die Zählung kann je nach Ausgabe abweichen. Ein Beispiel sind die Psalmen der Vulgata. Vergleiche zwischen Ausgaben brauchen eine ausdrückliche Zuordnung der Versstellen. [Zählung der Vulgata Clementina](https://vulgate.contabulate.org/sources.html)
- Die Septuaginta eignet sich für Vergleiche mit alttestamentlichen Zitaten im Neuen Testament. Bei Büchern wie Tobit, Judit und Weisheit Salomos den jeweiligen Kanon bei Bedarf benennen. [Septuaginta](https://www.die-bibel.de/scholarly-bible-editions/the-septuagint-lxx/septuaginta-deutsch/wissenschaftliche-ausgaben/septuaginta) · [Deuterokanonische Schriften](https://www.die-bibel.de/ressourcen/bibelkunde/bibelkunde-at/apokryphen)
- Weitere Kandidaten sind die Schlachter-Bibel 1951 (CC BY 4.0 mit Namensnennung), die lateinische Nova Vulgata sowie Ausgaben des hebräischen und aramäischen Alten Testaments und des griechischen Neuen Testaments. Vor der Einbindung die Bedingungen der konkreten Digitalausgaben für Speicherung, Suche und Zitate prüfen. [Schlachter 1951](https://ebible.org/deu1951/copyright.htm) · [Nova Vulgata](https://www.vatican.va/latin/latin_bible.html) · [Wissenschaftliche Ausgaben](https://www.die-bibel.de/vulgata/wissenschaftliche-ausgaben)

## WiBiLex für eine spätere Version

WiBiLex ist das wissenschaftliche Bibellexikon der Deutschen Bibelgesellschaft. Es kommt für Hintergrundfragen zu Begriffen, Personen, Orten und historischem Kontext infrage. Die Rechte an den Artikeln liegen bei den jeweiligen Autorinnen und Autoren. Vor einer Übernahme in die Suche klären, ob ein geeigneter Zugang bereitsteht und welche Nutzungsrechte für Speicherung, Indexierung, Übergabe von Auszügen an das Chatmodell und Zitate in Antworten gelten. [WiBiLex](https://www.die-bibel.de/de/wibilex-nutzung/wibilex) · [Nutzungshinweise](https://www.die-bibel.de/wibilex/wibilex-nutzung)

Bis dahin können redaktionell ausgewählte Artikel als weiterführende Links hinterlegt werden. Für jeden Link Titel, Autorenschaft, Jahr oder Fassung und URL erfassen. Bei einer späteren Einbindung in Chatantworten die verwendeten Artikel mit diesen Angaben ausweisen.

## Bibelvertonung für die App

Stand der Recherche vom 29. November 2026. Vollständige deutschsprachige Aufnahmen der Lutherbibel 1912 sind verfügbar. Für die geprüften vollständigen Aufnahmen war keine veröffentlichte Freigabe zur kommerziellen Einbindung in eine App auffindbar. Für eine bestehende Lesung sind die Rechte an der Darbietung und an der Aufnahme zusätzlich zu den Rechten am Text zu klären. [Lutherbibel-Text bei eBible.org](https://ebible.org/deu1912/copyright.htm) · [§ 77 UrhG](https://www.gesetze-im-internet.de/urhg/__77.html) · [§ 85 UrhG](https://www.gesetze-im-internet.de/urhg/__85.html)

| Aufnahme oder Katalog | Umfang und Lizenzstand |
| --- | --- |
| Hörbibel Luther 1912, Lichtzeichen Verlag | Altes und Neues Testament auf acht MP3-CDs, ISBN 978-3-86954-197-6. Der Verlag ist die erste Anlaufstelle für eine kommerzielle App-Lizenz. Bei einer Anfrage die erlaubten Länder, Streaming und gegebenenfalls Offline-Abruf angeben. [Hörbibel](https://lichtzeichen-shop.com/bibeln/hoerbibeln/3266/hoerbibel-luther-1912-mp3) · [Verlagskontakt](https://lichtzeichen-shop.com/kontaktformular) |
| Luther 1912 bei Sermon-Online | Die Seite listet alle 66 Bücher mit 1.189 Kapiteln. Die FAQ erlauben grundsätzlich die kostenlose Weitergabe. Die kommerzielle Einbindung müsste für diese Aufnahme eigens geklärt werden. [Aufnahme](https://www.sermon-online.com/de/contents/879) · [FAQ](https://www.sermon-online.com/de/faq) |
| Wordproject und Bible Brain | Wordproject beschränkt die Nutzung seiner Audiodateien auf nicht-kommerzielle Zwecke. Die Standardbedingungen von Bible Brain schließen eine kommerzielle Nutzung seiner Inhalte aus. [Wordproject](https://www.wordproject.org/bibles/resources/languages/german/1-disclaimer.htm) · [Bible Brain](https://www.faithcomesbyhearing.com/bible-brain/terms-conditions) |

Als Alternative kann die Lutherbibel 1912 einmalig kapitelweise vertont werden, mit einem Sprecher oder einer für den geplanten Einsatz lizenzierten KI-Stimme. Zuerst einige Kapitel mit Namen, unterschiedlichen Textsorten und längeren Passagen anhören. Die fertigen Dateien über Ausgabe, Buch und Kapitel zuordnen, damit die App sie bei jedem Abspielen wiederverwenden kann. Dialoge und wechselnde Chatantworten werden weiterhin bei Bedarf erzeugt. [Lutherbibel 1912](https://ebible.org/deu1912/copyright.htm) · [Text-to-Speech-Dokumentation](https://developers.openai.com/api/docs/guides/text-to-speech)
