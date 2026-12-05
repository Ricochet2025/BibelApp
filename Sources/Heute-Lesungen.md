# Lesungen für Heute

Der Kalender verwendet freigegebene Lesungen in der Referenzzählung der mitgelieferten Lutherbibel 1912. Eine Lesung kann ein Vers, ein Dialog, eine Strophe oder eine kurze Szene sein. Der vollständige Wortlaut stammt bei der Anzeige aus dem Bibeltext. Das Antippen der Quellenangabe führt zum Kapitel.

## Umfang und Status

Der Katalog enthält **453 Lesungen** aus allen **66 Büchern**, davon **252 Einzelverse** und **201 Versgruppen**. Einige Stücke haben sowohl eine kurze als auch eine längere Fassung. Insgesamt kommen **727 verschiedene Verse** in mindestens einer freigegebenen Lesung vor.

| Entscheidung für eine Versposition | Anzahl Verse | Redaktionelle Bedeutung |
| --- | ---: | --- |
| Einzeln freigegeben | 252 | Die Stelle trägt als eigenständige Lesung. Sie kann zusätzlich Teil einer längeren Lesung sein. |
| In einem Verbund freigegeben | 475 | Der Kalender zeigt die vollständige ausgewählte Passage. |
| Ausdrücklich für den Leser vorgesehen | 1649 | Die Kontextprüfung hat einen konkreten Grund für die Lektüre im Kapitel ergeben. |
| Weitere Prüfung offen | 28726 | Bisher liegt kein Einzelurteil vor. Der Vers bleibt im Leser verfügbar. |
| **Bibeltext gesamt** | **31102** | Jede vorhandene Versposition zählt einmal. |

Die Redaktion hat für jedes Buch zusätzlich ein konkretes Beispiel gegen die isolierte Anzeige vermerkt. Bei Philipper 4,13 reicht der Kontext der ausgewählten Passage 4,11–13 aus. Das eigenständige Ablehnungsargument für 4,13 bleibt im Katalog erhalten. Darüber hinaus erfassen 110 zusammenhängend geprüfte Bereiche unter anderem Generationenfolgen, Lagerordnungen, Ortslisten, Gabenlisten und die Maße des Heiligtums. Die Einteilung folgt jeweils dem literarischen Abschnitt. Das Gebet des Jabez in 1. Chronik 4,9–10 liegt zum Beispiel außerhalb der davor eingeordneten Namensliste.

Psalm 119,105 bleibt bis zur Klärung der abweichenden Wortlaute im Bildkatalog und Luther-Volltext von der Tages- und Zitatfreigabe ausgenommen. [Dokumentierter Quellenkonflikt](../MAC-HANDOVER.md)

## Wie eine Lesung ihre Grenzen erhält

- Einzeln stehen können etwa ein vollständiges Gebet, eine Seligpreisung, eine Frage mit erkennbarem Gegenstand oder ein in sich verständliches Bild.
- Bei Antwort und Gegenrede, Gleichnis und Auflösung, Bedingung und Verheißung oder mehreren Teilen eines Segens bleibt die zusammengehörige Rede erhalten. Auch eine Zeile, die mit „denn“ oder „und“ beginnt, kann einen abgeschlossenen Gedanken enthalten. Entscheidend sind Bedeutung und Rollen der Sprechenden.
- Eine Drohung eines Gegenspielers, ein fremdes Zitat in einer Widerlegung, historische Anweisungen oder ein Satz mitten in einer Liste verlangen ihren literarischen Zusammenhang. Trauer, Protest und schwierige Fragen können dagegen gut selbst zu Wort kommen.
- Historische Kapitelzahlen und Psalmüberschriften unterscheiden sich zwischen Ausgaben. Jesajas Wort vom geborenen Kind steht in den lokalen Luther-Daten bei 9,6. Vor jeder Freigabe einer weiteren Übersetzung werden Wortlaut, Sprecher und Versgrenzen neu geprüft. Das Motiv kann dabei gleich bleiben.
- Die Eignung und die Zuordnung zum Tag werden unabhängig vom Bild beurteilt. Die Stelle geht der Wahl des Bildes voraus.

## Arbeitsliste für die nächste redaktionelle Prüfung

Der erste maschinelle Durchgang erfasst alle **28.726 offenen Stellen** in der installierten Lutherbibel. **6.208** davon tragen mindestens ein Kontextsignal, **22.518** durchlaufen die Prüfung ohne Treffer. Eine Stelle kann mehrere Signale haben.

| Textsignal | Offene Verse | Was Philipp nachliest |
| --- | ---: | --- |
| Möglicher Satzanschluss an den Vorvers | 3.121 | Der vorige Vers endet ohne Satzschlusspunkt, Frage-, Ausrufezeichen oder Auslassungspunkte. Die aktuelle Zeile beginnt mit einem kleingeschriebenen Bindewort wie „und“, „daß“ oder „sondern“. Den Satz vom Vorvers an lesen. |
| Mögliche Fortsetzung im nächsten Vers | 3.113 | Dieselbe Zeichenfolge liegt an der folgenden Versgrenze. Prüfen, ob Begründung, Nachsatz oder Antwort zum gezeigten Text gehören. |
| Redebeginn mit Pronomen oder ausgelassenem Sprecher | 793 | Bei Formeln wie „Und sie sprachen zu ihr“ im Kapitel Sprecher, Adressat und Anlass ermitteln. So verweist Lukas 1,61 auf die Diskussion über den Namen des Kindes. |

Philipp kann zuerst die markierten Zeilen eines Buches im Zusammenhang lesen und den kürzesten verständlichen Abschnitt festlegen. Danach folgen die übrigen offenen Zeilen desselben Buches. Der Durchlauf erkennt an Versgrenzen auch Übergänge zwischen Kapiteln desselben Buchs. Ironie, Zitate von Gegenspielern und geschichtliche Anspielungen erfordern in beiden Gruppen ein redaktionelles Urteil. Alle 28.726 Stellen behalten bis dahin ihren bisherigen Status.

Das [Prüfskript](../scripts/pruefe-heute-kontext.py) benötigt Python 3 und liest den mitgelieferten Text und Katalog. Im Projektstamm zeigt `python3 scripts/pruefe-heute-kontext.py` die Gesamtzahlen. `python3 scripts/pruefe-heute-kontext.py --buch luk --signal rede --liste --limit 10` liefert die ersten zehn offenen Redeanfänge bei Lukas mit Originaltext. Mit `--signal ohne` lässt sich gezielt die Gruppe ohne diese Signale prüfen.

## Beispiele aus allen Büchern

Die letzte Spalte erklärt den Kontextbedarf an einer konkreten Textstelle. Alle Einzelentscheidungen und sämtliche freigegebenen Bereiche stehen mit ihren Gründen im [maschinell lesbaren Lesungskatalog](../src/data/todayReadingCatalog.json). Grundlage ist der [installierte Luthertext](../src/data/luther1912.json).

| Buch | Lesungen | Geeignete Stelle und Grund | Beispiel für nötigen Kontext |
| --- | ---: | --- | --- |
| 1. Mose | 11 | 1. Mose 1,3–5. Auf Gottes Ruf folgen Licht und Finsternis, Name und erster Tagesabschluss. | 1. Mose 5,13. Die Lebensjahre Kenans gehören zur Generationenfolge. |
| 2. Mose | 7 | 2. Mose 3,7–8. Gott hat das Leid seines Volkes gesehen und kündigt an, wie er es aus Ägypten herausführen will. | 2. Mose 26,5. Die Zahl der Schleifen beschreibt ein Bauteil der Stiftshütte. |
| 3. Mose | 5 | 3. Mose 19,18. Das Gebot der Nächstenliebe steht bei der Absage an Rache. | 3. Mose 4,4. Das Auflegen der Hand und die Schlachtung sind Schritte des beschriebenen Sündopfers. |
| 4. Mose | 1 | 4. Mose 6,24–26. Die drei Segenssätze bilden gemeinsam den priesterlichen Segen. | 4. Mose 2,5. Der Name des Hauptmanns hat seinen Platz in der Lagerordnung. |
| 5. Mose | 7 | 5. Mose 10,19. Israels Erfahrung in Ägypten begründet die Liebe zu Fremden. | 5. Mose 21,20. Die Anklage der Eltern ist Figurenrede innerhalb eines antiken Rechtsfalls. |
| Josua | 3 | Josua 1,8. Das Nachsinnen über das Gesetz wird mit dem Handeln verbunden. | Josua 15,34. Die Ortsnamen gehören in die Grenz- und Städtebeschreibung Judas. |
| Richter | 2 | Richter 5,3. Deboras Lied benennt Adressaten und Anlass des Singens. | Richter 21,25. Der Erzähler deutet die vorausgehenden Konflikte Israels. Die isolierte Schlusszeile verdeckt diesen Rückblick. |
| Rut | 4 | Rut 1,16–17. Erst Ruts ganze Antwort zeigt Bindung, Glauben und Tragweite ihrer Entscheidung. | Rut 4,20. Die Abfolge zweier Generationen gewinnt ihren Sinn im Stammbaum bis David. |
| 1. Samuel | 5 | 1. Samuel 2,2. Hannas Gebet spricht in einem abgeschlossenen Bild von Gottes Einzigartigkeit. | 1. Samuel 28,12. Die Frau erkennt Saul während der Begegnung in Endor. Ohne Rollen und Vorgeschichte bleibt ihr Ausruf rätselhaft. |
| 2. Samuel | 4 | 2. Samuel 7,22. Davids Gebet richtet sein Bekenntnis unmittelbar an Gott. | 2. Samuel 11,15. Davids schriftliche Anweisung gegen Uria gehört zur Erzählung seines Machtmissbrauchs. |
| 1. Könige | 3 | 1. Könige 3,9. Salomos Bitte um ein gehorsames Herz nennt seine Verantwortung als Richter. | 1. Könige 7,27. Maße und Material eines Gestühls erklären sich aus der Ausstattung des Tempels. |
| 2. Könige | 3 | 2. Könige 6,17. Elisas Gebet und die geöffneten Augen gehören in dieselbe Szene. | 2. Könige 5,12. Naamans Frage nach den Flüssen von Damaskus ist Teil seiner anfänglichen Zurückweisung Elisas. |
| 1. Chronik | 5 | 1. Chronik 16,8. Das Danklied lädt dazu ein, Gottes Taten weiterzusagen. | 1. Chronik 1,1. Drei aufeinanderfolgende Namen eröffnen die Genealogie. |
| 2. Chronik | 2 | 2. Chronik 6,18. Das Gebet fragt nach Gottes Nähe angesichts der Größe des Himmels. | 2. Chronik 4,2. Maße und Form des gegossenen Meeres gehören zur Tempelbeschreibung. |
| Esra | 2 | Esra 7,10. Esras Weg verbindet das Erforschen, Tun und Lehren des Gesetzes. | Esra 2,3. Die Zahl der Nachkommen einer Familie ist Teil der Rückkehrerliste. |
| Nehemia | 2 | Nehemia 8,10. Das Festwort verbindet Teilen mit Menschen ohne Vorrat und Freude an Gott. | Nehemia 7,8. Die Zahl der Söhne einer Familie gehört zur Registrierung der Heimkehrenden. |
| Ester | 2 | Ester 9,20–22. Das Purimfest erhält mit Mahl, gegenseitigen Gaben und Gaben für Arme ein Profil. | Ester 3,9. Hamans Bitte an den König ist Teil seines Plans gegen die Juden. |
| Hiob | 4 | Hiob 19,25. Hiob spricht seine Hoffnung selbst in der ersten Person aus. | Hiob 2,9. Hiobs Frau fordert ihn in seiner Not auf, Gott abzusagen. Sprecherin und Hiobs Antwort sind wesentlich. |
| Psalmen | 78 | Psalmen 121,2. Das Bekenntnis nennt die Quelle der Hilfe in einem Satz. | Psalmen 137,9. Der Rachewunsch steht am Ende der Klage von Verschleppten in Babel. Der ganze Psalm erschließt diese Stimme. |
| Sprüche | 29 | Sprüche 1,7. Der Eröffnungsspruch benennt die Gottesfurcht als Anfang des Lernens. | Sprüche 26,4–5. Die scheinbar gegensätzlichen Ratschläge zum Antworten auf Torheit verlangen die Lektüre beider Voraussetzungen. |
| Prediger | 6 | Prediger 3,1. Der Auftakt des Zeitgedichts formuliert seinen Gedanken in einem ganzen Satz. | Prediger 3,4. Die Aufzählung von Weinen und Lachen setzt die einleitende Zeitaussage voraus. |
| Hoheslied | 2 | Hoheslied 2,10–13. Der zweimalige Ruf zum Aufbrechen umschließt die Bilder vom Frühlingsanfang. | Hoheslied 5,7. Die Schilderung der Gewalt durch die Wächter steht im Suchlied der Liebenden. |
| Jesaja | 26 | Jesaja 6,8. Frage, Antwort und Bereitschaft zur Sendung bilden eine kleine Szene. | Jesaja 36,18. Hier droht der assyrische Gesandte. Als einzeln gezeigtes Prophetenwort würde seine Stimme verwechselt. |
| Jeremia | 6 | Jeremia 31,3. Die Gottesrede beschreibt bleibende Liebe in der Sprache einer persönlichen Anrede. | Jeremia 28,2. Die Zusage über das zerbrochene Joch ist die Rede Hananjas, deren Wahrheitsanspruch das Kapitel prüft. |
| Klagelieder | 3 | Klagelieder 3,40. Die Aufforderung zur Prüfung der eigenen Wege mündet in einen Ruf zur Umkehr. | Klagelieder 1,1. Die einsame Frau und Witwe stellt die verwüstete Stadt dar. Das folgende Klagelied entfaltet dieses Bild. |
| Hesekiel | 4 | Hesekiel 18,32. Der Ruf zum Leben steht ausdrücklich am Ende des göttlichen Wortes gegen den Tod. | Hesekiel 4,5. Das Tragen der Schuld an einer bestimmten Zahl von Tagen gehört zu einer prophetischen Zeichenhandlung. |
| Daniel | 3 | Daniel 6,10. Daniels Gebet wird im Vers trotz des Erlasses als geübter Tagesrhythmus erzählt. | Daniel 3,5. Der Befehl, das Standbild anzubeten, kommt vom babylonischen Hof und löst den Konflikt der Erzählung aus. |
| Hosea | 3 | Hosea 6,6. Liebe und Gotteserkenntnis werden mit den Opfern ins Verhältnis gesetzt. | Hosea 1,4. Die Namensgebung des Kindes deutet einen bestimmten Abschnitt der Geschichte Israels. |
| Joel | 1 | Joel 2,13. Die prophetische Rede erklärt den Ruf zur inneren Umkehr durch Gottes Güte. | Joel 1,4. Die gestaffelte Vernichtung der Ernte eröffnet die Klage über eine Katastrophe. |
| Amos | 2 | Amos 5,24. Wasser und Strom veranschaulichen den Ruf nach Recht und Gerechtigkeit. | Amos 4,4. Die Einladung zum Sündigen in Bethel ist prophetischer Spott, dessen Pointe erst die Anklage verständlich macht. |
| Obadja | 1 | Obadja 1,15. Der Zusammenhang von eigener Tat und ihrer Rückwirkung steht im selben Gerichtswort über die Völker. | Obadja 1,3. Das Du in der Anklage bezeichnet Edom. Die stolze Felsenwohnung wird im Streit zwischen Völkern gedeutet. |
| Jona | 2 | Jona 2,1–2. Der Beter erzählt von seiner Bedrängnis und der erfahrenen Antwort. | Jona 4,3. Jonas Wunsch zu sterben ist eine Krisenstimme, auf die Gott im weiteren Gespräch antwortet. |
| Micha | 4 | Micha 5,2. Der lokale Vers 2 nennt Bethlehem und die Herkunft des erwarteten Herrschers. | Micha 3,2. Die harte Bildsprache gehört zu einer Anklage gegen führende Männer Israels. |
| Nahum | 1 | Nahum 1,7. Das Bild der Festung spricht von Zuflucht in der Not. | Nahum 3,1. Der Weheruf gilt Ninive im prophetischen Gerichtsgedicht. |
| Habakuk | 2 | Habakuk 2,14. Die Wasser über dem Meer bilden den Vergleich für die Erkenntnis Gottes. | Habakuk 1,2. Die erste Frage nach ausbleibender Hilfe eröffnet einen längeren Dialog des Propheten mit Gott. |
| Zefanja | 1 | Zefanja 3,17. Die Zusage an Zion beschreibt Gottes Nähe in Bildern von Freude und Liebe. | Zefanja 1,2. Die Vernichtungsansage eröffnet eine Gerichtsrede und verlangt ihre geschichtliche und literarische Einbettung. |
| Haggai | 1 | Haggai 1,5–6. Die Aufforderung, die eigenen Wege zu bedenken, wird an Saat, Nahrung und Lohn konkret. | Haggai 2,12. Die Frage nach der Heiligkeit berührter Nahrung gehört zum Lehrgespräch mit den Priestern. |
| Sacharja | 4 | Sacharja 4,6. Die Botschaft an Serubbabel benennt den Geist als Quelle seiner Aufgabe. | Sacharja 5,2. Die Maße der fliegenden Schriftrolle sind Teil einer Vision, deren Deutung erst folgt. |
| Maleachi | 1 | Maleachi 2,10. Die beiden Fragen nach Vater und Schöpfer führen zur Frage nach gegenseitiger Treue. | Maleachi 1,3. Das Wort über Esau fällt in einer Auseinandersetzung über Jakob, Edom und Israels Geschichte. |
| Matthäus | 34 | Matthäus 1,23. Die Namensdeutung im Vers übersetzt Immanuel und macht die Geburtsverheißung verständlich. | Matthäus 4,9. Das Versprechen aller Reiche ist die Rede des Versuchers. Der nächste Vers erzählt Jesu Zurückweisung. |
| Markus | 8 | Markus 1,9–11. Jesus und Johannes werden genannt, ehe Taube und Stimme das Taufgeschehen deuten. | Markus 15,13. Der Ruf nach der Kreuzigung ist eine Äußerung der Menge innerhalb der Passion. |
| Lukas | 21 | Lukas 6,31. Die Regel des gegenseitigen Handelns trägt allein. | Lukas 10,37. Die Aufforderung, ebenso zu handeln, setzt die Erzählung vom barmherzigen Samariter voraus. |
| Johannes | 17 | Johannes 12,24. Das fallende Weizenkorn erklärt den Zusammenhang von Sterben und Frucht. | Johannes 11,35. Jesu Tränen erhalten am Grab des Lazarus ihren erzählerischen Ort. |
| Apostelgeschichte | 10 | Apostelgeschichte 4,32. Das Teilen der Güter erläutert das Bild von einem Herzen und einer Seele. | Apostelgeschichte 19,28. Der Ruf für die Artemis von Ephesus gehört zum Aufruhr in der Stadt. |
| Römer | 16 | Römer 1,16. Paulus beschreibt das Evangelium als Kraft Gottes und nennt Juden und Griechen. | Römer 3,8. Paulus referiert in einer Gegenfrage einen Vorwurf gegen seine Verkündigung. |
| 1. Korinther | 9 | 1. Korinther 10,24. Das Wort verschiebt den Blick vom eigenen Vorteil auf den Nächsten. | 1. Korinther 15,32. Das Wort über Essen und Trinken formuliert eine Gegenposition in der Argumentation zur Auferstehung. |
| 2. Korinther | 6 | 2. Korinther 3,17. Der Satz verbindet den Geist des Herrn mit Freiheit. | 2. Korinther 11,23. Paulus stellt die eigene Rede im Rahmen der ironischen Narrenrede ausdrücklich infrage. |
| Galater | 5 | Galater 3,28. Das Wort über die Einheit in Christus zählt die sozialen und religiösen Unterschiede auf. | Galater 5,12. Die zugespitzte Polemik betrifft den konkreten Konflikt um Beschneidung. |
| Epheser | 6 | Epheser 2,19. Das Bild von Fremden, Mitbürgern und Hausgenossen zeichnet Zugehörigkeit. | Epheser 6,5. Die Anrede an Knechte braucht die historische Einordnung der Haustafel und die folgenden Anreden. |
| Philipper | 7 | Philipper 4,11–13. Paulus spricht von Genügsamkeit in Hunger und Überfluss. Daraus erhält sein Wort vom Vermögen seinen Sinn. | Philipper 4,13. Der vorausgehende Bericht über Hunger und Überfluss erklärt, was Paulus mit seinem Vermögen meint. |
| Kolosser | 5 | Kolosser 3,15. Der Friede im Herzen wird mit dem einen Leib und der Dankbarkeit verbunden. | Kolosser 3,22. Die Anweisung an Knechte gehört zur antiken Haushaltsordnung und braucht deren Kontext. |
| 1. Thessalonicher | 4 | 1. Thessalonicher 3,12–13. Der Segenswunsch verbindet die Liebe zu allen Menschen mit der Bitte um Stärkung der Herzen. | 1. Thessalonicher 4,17. Die Aussage über das Entrücktwerden gehört zur Antwort auf die Sorge um Verstorbene. |
| 2. Thessalonicher | 3 | 2. Thessalonicher 3,5. Der Gebetswunsch gilt der Liebe Gottes und der Geduld Christi. | 2. Thessalonicher 3,10. Die zitierte Regel ist Teil einer konkreten Auseinandersetzung um Arbeitswillen und gegenseitige Versorgung. |
| 1. Timotheus | 4 | 1. Timotheus 4,12. Die Ermutigung an einen jungen Menschen erläutert, wie Vorbildsein aussehen kann. | 1. Timotheus 5,23. Der Hinweis auf Wein bezieht sich auf die persönlichen Beschwerden des Briefempfängers. |
| 2. Timotheus | 3 | 2. Timotheus 1,7. Der Vers antwortet der Furcht mit Kraft, Liebe und der bei Luther als Zucht bezeichneten Selbstbeherrschung. | 2. Timotheus 4,13. Die Bitte um Mantel, Bücher und Pergamente ist ein persönlicher Auftrag mit konkretem Ort und Empfänger. |
| Titus | 2 | Titus 2,11–14. Die Lebensweise aus Gottes Gnade ist mit der Hoffnung auf Christus verbunden, der sich für die Menschen gegeben hat. | Titus 1,12. Das abwertende Wort über Kreter wird als fremder Ausspruch zitiert und verlangt historische Einordnung. |
| Philemon | 1 | Philemon 1,4–6. Paulus dankt für Philemons Liebe und Glauben und bittet darum, dass der gemeinsame Glaube in ihm wirksam werde. | Philemon 1,11. Das Wortspiel mit dem Namen des Onesimus erschließt sich durch die Bitte des Paulus um seine Aufnahme. |
| Hebräer | 7 | Hebräer 4,16. Der Gang zum Thron der Gnade erhält mit Barmherzigkeit und Hilfe ein Ziel. | Hebräer 7,3. Die Aussage über Vater, Mutter und Stammbaum ist Teil der Auslegung Melchisedeks. |
| Jakobus | 7 | Jakobus 1,5. Die Einladung zum Bitten um Weisheit nennt die Großzügigkeit Gottes. | Jakobus 2,24. Die Aussage zu Glaube und Werken antwortet auf die zuvor geschilderte leere Hilfe und den Hinweis auf Abraham. |
| 1. Petrus | 5 | 1. Petrus 4,9. Der kurze Aufruf beschreibt Gastfreundschaft als Haltung untereinander. | 1. Petrus 2,18. Die historische Anrede an Hausknechte braucht den Zusammenhang von Unrecht und Leiden. |
| 2. Petrus | 3 | 2. Petrus 3,8. Das Zeitbild von Tag und tausend Jahren benennt ausdrücklich seine Beziehung zu Gott. | 2. Petrus 2,22. Das Bild vom Hund und der Sau ist ein polemisches Zitat über Irrlehrer. |
| 1. Johannes | 7 | 1. Johannes 1,5. Die Botschaft über Gott verwendet Licht und Finsternis als Gegensatzpaar. | 1. Johannes 2,19. Das wiederholte sie und uns bezieht sich auf eine konkrete Trennung innerhalb der Gemeinschaft. |
| 2. Johannes | 1 | 2. Johannes 1,5–6. Bitte und Gebot werden durch die Liebe untereinander und das Leben nach dem Gebot verbunden. | 2. Johannes 1,10. Die Hausaufnahme betrifft die im Brief geschilderten umherziehenden Lehrer und ihren Einfluss. |
| 3. Johannes | 2 | 3. Johannes 1,2. Der persönliche Briefwunsch umfasst Wohl und Gesundheit seines Adressaten. | 3. Johannes 1,9. Diotrephes wird in einem konkreten Konflikt um Einfluss und Gastfreundschaft genannt. |
| Judas | 2 | Judas 1,20–21. Die Aufforderung verbindet Beten und Bewahren der Liebe mit dem Warten auf Erbarmen. | Judas 1,9. Die Auseinandersetzung um Moses Leichnam ist ein Traditionszitat im Streit über verächtliche Rede. |
| Offenbarung | 6 | Offenbarung 21,3–4. Die Stimme vom Thron erklärt Gottes Wohnung bei den Menschen und das Ende des Leidens. | Offenbarung 13,18. Die Zahl des Tieres steht in einer symbolischen Vision und verlangt den Erzählzusammenhang. |
