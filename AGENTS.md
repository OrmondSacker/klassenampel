# Entwicklungsanweisungen für KlassenAmpel

Diese Datei übergibt die vom Nutzer festgelegten Projektanforderungen. Stand ist der 27. November 2026. Sie ist zusammen mit README.md, PROJECT.md und ROADMAP.md zu lesen.

Diese Datei liegt seit der Zusammenführung am 26. November 2026 an der Repository-Wurzel. Das lokale Repository ist im bisherigen Arbeitsverzeichnis unter `work/klassenampel/` zu finden. Die Fassung in `outputs/` ist eine Dokumentkopie.

## Verbindliche Produktvorgaben

1. Die Anwendung und die Kommunikation mit dem Nutzer sind deutschsprachig und verständlich zu halten.
2. Mikrofonmessung und Ampel sind Kernfunktionen. Grafikänderungen müssen die funktionierende Messung erhalten.
3. Die fünf Spielwelten Aquarium, Städtebau, Weltraum, Fantasy und Natur müssen erhalten bleiben.
4. Grafikstile heißen „Normal“ und „Retro“, ohne Zuordnung zu Schulformen. Normal (vormals „Verspielt“) behält die freundliche Darstellung. Retro besitzt einen vollständig unabhängigen Renderer mit eigenen Kompositionen, Paletten, Sprites und Animationen für alle fünf Welten. Die verspielte Darstellung nicht für Retro herunterskalieren oder lediglich verpixeln. Spielregeln und Freischaltungen bleiben identisch. Konsequenzprofile werden unabhängig vom Grafikstil gewählt; alte Ansichten und beide bisherigen Profile migrieren.
5. Neutraler Modus und Raketen-Lavalampe ergänzen die Spielwelten. Der Bildschirmschoner ist ausschließlich innerhalb des gewählten neutralen Modus aktivierbar und besitzt keinen eigenen Menüpunkt.
6. Grün bringt während einer laufenden Runde einen Punkt pro Sekunde. Alle 30 Punkte entsteht Fortschritt. Gelb und Rot pausieren die Punktevergabe.
7. Das optionale Konsequenzmodul bleibt abschaltbar und konfigurierbar. Vorgabe sind fünf Sekunden durchgehend Rot, mittlere Stärke und 20 Sekunden Schutzpause.
8. Spielwelt-Rückschritt, Punktabzug und Rückgängigmachen müssen konsistent bleiben. Bestehende Speicherstände und Strafprofile berücksichtigen.
9. Aufgabenfeld und Countdown müssen einzeln ein-/ausblendbar, einklappbar und innerhalb oder außerhalb der Spielwelt platzierbar sein.
10. Einklappen erfolgt über einen Pfeil. Positionierung und Wechsel nach außen erfolgen per Drag-and-drop. Die kleinen Griffe benötigen zugängliche Namen.
11. Einstellungen sind ausklappbar. Das Layout soll möglichst modular bleiben.
12. Schriftart und Größen für Oberfläche, Aufgabe und Uhr sind anpassbar und Teil der übertragbaren Ansicht.
13. Countdown und Spielrunde sollen bei einem Tabwechsel weiterlaufen. Vollständige Browser-/Gerätesuspendierung als Plattformgrenze ehrlich benennen.
14. Der Aufgaben-Countdown gibt am Ende einen kurzen Ton aus. Die aktuelle Stummschaltung erhalten.
15. Ganze Ansichten müssen gespeichert, als eigenständige HTML exportiert und nach Veröffentlichung per Link auf anderen Geräten geöffnet werden können.
16. Freischaltungen müssen manuell als Vorschau angezeigt werden können. Die Vorschau darf den wirklichen Spielstand nicht verändern.
17. Die laufzeitfähige Einzeldatei `index.html` und die Nutzbarkeit über GitHub Pages erhalten.
18. Version 0.5.0 hat fünf bewegliche Arbeitsmodule: Spielwelt, Lautstärkeampel, Aufgabe, Countdown und Tafel. Spielanzeige, Fortschritt und Rundensteuerung bleiben im Spielmodul. Einstellungen bleiben im zentralen Menü. Ein separater Tafelmodus ist verworfen. Tafeltext, Zeichnungen und lokale Fotos einschließlich Export erhalten.
19. Magnetische Außenkanten ausrichten und Beziehungen beim Verschieben erhalten. Oben/unten passende Breiten, seitlich inhaltsgerechte Höhen verwenden. Keine unnötigen Leerhöhen durch erzwungene Höhenangleichung. Tafeltext bleibt in direkt bearbeitbaren Textfeldern auf der Zeichenfläche.
20. „Automatisch anordnen“ verschiebt nur ganze fachliche Gruppen, niemals einzelne Statusanzeigen oder Einstellungen. Bewusst in der Spielszene eingebettete Module mitführen; keine automatische Gruppierung allein aus zufälliger Überdeckung. Keine sichtbaren leeren Platzhalter. Aufklappen im Menü darf die Unterrichtsansicht nicht umordnen.
21. Tafelobjekte einzeln löschbar und Änderungen rückgängig halten. Eingefügte Fotos unabhängig von der Tafel proportional skalierbar halten. Hintergrundtransparenz je Modul und Transparenz je Tafelobjekt einschließlich Speicherung und Export erhalten.
22. Der Nutzer hat Version 0.5.0 beauftragt. Die zuvor vorgeschlagene Bezeichnung 0.5.0-dev.1 ist damit ersetzt. Neue Versionsnummer sichtbar und im Ansichtsexport führen; alte 0.4-Ansichten auf die fünf Gruppen migrieren. Farben, Fixierung, Sichtbarkeit und Layoutvorlagen gehören zur gespeicherten Ansicht.

23. Benannte Ansichten direkt auf der Seite speichern, öffnen und verwalten können. Vorhandene einzelne Speicherung übernehmen; Tafel-Fotos, Layout und Einstellungen erhalten. Beim Öffnen Zeiten pausieren und die vorherige Arbeitsfläche über Rückgängig erreichbar halten. Die lokale Sammlung nicht ungefragt in HTML-Exporte oder Links aufnehmen.

24. Version 0.5.2 ergänzt ±1 Minute ohne Neustart/Pause, Zeitvorgaben, abschaltbare visuelle Restzeit, sichtbare Arbeitsform und einen optionalen aufklappbaren Zusatzauftrag „Fertig? Dann …“. Diese Elemente innerhalb der bestehenden Aufgabe/Uhr halten und in allen Speicherwegen berücksichtigen.

25. Version 0.5.3: Direkter Tausch von Tafel/Spielwelt in der stets erreichbaren Kopfzeile, ohne Einstellungen und ohne Zeitpause. Arbeitsform per Klick wechseln. Textformatierung, Pinsel, nachträgliche Objektgrößen und echte Ebenen für Text/Bilder/Striche erhalten. PDF-Seiten lokal einfügen; PDF.js samt Lizenz für offline nutzbare Einzeldateien einbetten.

Neue eigenständige Module mit einer stabilen data-board-Kennung für die allgemeine Modulbedienung registrieren. Der frei positionierte Hauptscreen bleibt auf der Hintergrundebene, damit überlagerte Module beim Verschieben erreichbar bleiben.

26. Version 0.6.1: Bilder und PDFs per Dateiablage auf der Tafel einfügen. Vier sichtbare, auch per Touch bedienbare Eckgriffe skalieren proportional. Zuschnitt nicht destruktiv als normalisierte Originalbild-Koordinaten speichern, einschließlich Undo, Bibliothek und Export. PDF-Seiten benutzen dieselben Bildwerkzeuge. Der Retro-Stadthimmel enthält einen erkennbaren runden Pixelmond.

27. Version 0.6.2: Verbindungen ausschließlich visuell über gemeinsame farbige Ränder kennzeichnen; keine sichtbaren Status-Texte oder Textkacheln für „Lose/Verbunden“. Unterschiedliche Gruppen unterscheiden. Bei Einschieben eines Moduls zwischen Nachbarn während des Ziehens Platz schaffen; kleine Module dürfen einander nicht überdecken. Ausschließlich Spielwelt und Tafel dürfen bewusst abgelegte Vordergrundmodule aufnehmen. Ihre Kinder mitführen, auf der tatsächlichen Inhaltsfläche halten und in Speicher/Export erhalten. Fixierte Nachbarn nicht verschieben. Abbrechen und Anordnungs-Rückgängig müssen alle verdrängten Module wiederherstellen.

28. Version 0.6.3: Der Name der Spielwelt ist unter „Anzeigen im Detail“ einzeln schaltbar. Standardmäßig verborgen, auch bei alten Ansichten ohne diesen Wert. Sichtbarkeit in Bibliothek, HTML und Link erhalten. Kein eigenes bewegliches Modul hinzufügen. Die jüngste Entscheidung ergänzt die frühere generelle Entfernung der Weltüberschrift um diese optionale Anzeige.

29. Magnetische Spalten: Normales Ziehen eines oberen Moduls führt die unten angehefteten Module mit. Erneuter Klick auf denselben Bewegungsgriff wählt nur dieses Modul. Einzelauswahl ohne neue Textkachel sichtbar machen. Herausnehmen des oberen oder mittleren Moduls schließt die Lücke durch Hochrücken und korrektes Neuverbinden der verbleibenden Kette. Abbrechen/Rückgängig stellen die gesamte Spalte wieder her. Fixierte Module nicht mitziehen. Alte nach oben gerichtete Dock-Verbindungen müssen dieselben Regeln erfüllen.

30. Die Kopfzeile ist schmal, einzeilig und beim Scrollen sichtbar; sie wird ausschließlich im App-Vollbild ausgeblendet. Neutraler Bildschirmschoner darf die Kopfzeile nicht mehr entfernen. Präsentation ist optional und aus der Kopfzeile in „Anzeigen im Detail“ verlagert; Funktion erhalten, da sie Mikrofonbedienung ausblendet und die Darstellung vergrößert.

31. Der Welttext-Schalter steuert Stilbezeichnung, Weltname und Beschreibung gemeinsam. Die Kopfzeile des Einstellungsfensters einschließlich Schließen-X bleibt beim Scrollen im Fenster sichtbar.

32. Freigegebenes Logo: „2B – Ruhepegel“, geometrische Sprechblase mit drei nach rechts abfallenden Pegelbalken in Koralle, Amber und Mint. Kein Buch und keine drei kreisförmigen Schreibpunkte. Die Zustimmung zum Einbau erfolgte nach Vorschau und Hinweis auf nicht garantierte Alleinstellung. Als skalierbares SVG in der schmalen Kopfzeile und als eingebettetes Favicon führen; mobile Symbolversion sichtbar halten. Offline-/HTML-Export ohne externe Bildabrufe erhalten.

## Gestaltung und Nutzerpräferenzen

- Der Nutzer bevorzugt klare, zusammenhängende Szenen mit räumlicher Tiefe und sichtbarer Entwicklung.
- Die überarbeitete Bauhaus-Stadt wurde ausdrücklich als deutlich besser bewertet. Flachdächer, Fensterbänder, räumliche Fassaden, Cremeweiß, Rot, Blau und Ocker bilden dafür die akzeptierte Richtung.
- Das Aquarium war unter den bisherigen Welten am besten bewertet. Seine ruhigen Farben, schwimmenden Tiere, Lichtstrahlen und das zusammenhängende Riff sind eine wichtige Referenz.
- Gebäude, Landschaft und Bewegungsbahnen müssen räumlich zueinander passen. Flüsse brauchen nachvollziehbare Quellen und Talverläufe.
- Straßen müssen zwischen den Gebäuden erkennbar und frei bleiben. Statusanzeigen dürfen die Fahrbahn nicht verdecken.
- Prüfe alle Ausbaustufen und bewegte Figuren. Die maximale Stufe allein genügt für eine Kollisionsprüfung nicht.
- Große Weltüberschriften innerhalb der Szene sind unerwünscht. Der Nutzer verlangte insbesondere die Entfernung von „Aquarium“ aus der Spielwelt.
- Wenige notwendige Bedienelemente und kompakte Symbole bevorzugen. Bei Aufgabe und Uhr sind Textkacheln zum Einklappen oder Heraussetzen ausdrücklich verworfen.
- Die Lavalampe soll wie eine klassische alte Lampe mit Raketenform wirken. Metallspitze, Glas, Standfuß und langsam wechselnd zäher/flüssiger Wachsfluss sind verbindlich. Die Leuchtfarbe folgt der Lautstärkeampel.

## Verworfene Ansätze respektieren

- Die alten Welten aus nebeneinandergestellten Emojis oder isolierten primitiven Objekten nicht erneut als Zielbild verwenden.
- Screenshots und PNG-Galerien lösen den gewünschten Ansichtsexport nicht. Dieser frühere Ansatz wurde vom Nutzer ausdrücklich korrigiert und entfernt.
- „Außerhalb platzieren“ als Textschalter für Module wurde durch direktes Ziehen ersetzt.
- Automatisches Pausieren beim Verlassen des sichtbaren Tabs wurde auf Wunsch entfernt.
- Die ältere flächige Lavablasen-Animation wurde durch die klassische Raketen-Lavalampe ersetzt.
- Fantasy mit überlappenden Kristallen, Pilzhäusern, Burg und Drachenflug wurde beanstandet. Den aktuellen Abstand nicht durch neue Dekoration wieder verlieren.
- Die hintere Querstraße der Stadt wurde nach wiederholter Kritik entfernt. Eine erneute Einführung braucht eine bewusst kollisionsfreie Gestaltung und einen passenden Auftrag.
- Die separate Tafelansicht aus Commit cc6bf7f beruhte auf einem Missverständnis und ist verworfen. Allgemeine Modulbedienung und ein eigenes Tafel-Teilmodul sind die korrigierte Anforderung.

## Arbeitsweise

- Vor Änderungen den aktuellen Code und die Dokumentation lesen. Maßgeblich sind die jüngste Nutzerentscheidung und der tatsächliche Code. Widersprüche offen dokumentieren.
- Die Dateien in `src/` sind die bearbeiteten Quellen. `node scripts/build.cjs` erzeugt daraus die `index.html` an der Repository-Wurzel. Änderungen an der Ausgabe allein würden beim nächsten Build verschwinden.
- Das lokale Repository `work/klassenampel/` enthält seit dem 26.11.2026 den zusammengeführten Entwicklungsstand. Die alten Dateien direkt in `work/` des bisherigen Arbeitsverzeichnisses dienen nur als Vergleichsstand.
- Vor Veröffentlichungen den aktuellen Remote-Stand prüfen. Ein lokaler Commit bedeutet noch keine Veröffentlichung.
- Prüfungen werden mit `node tests/browser-check.cjs` von der Repository-Wurzel gestartet. Erzeugte Profile, Bilder und Testseiten sind ignoriert und gehören nicht in Commits.
- Bestehende Logik und Darstellungshilfen wiederverwenden, Änderungen lesbar halten und unnötige Framework- oder Infrastrukturwechsel vermeiden.
- Bei einer neuen Funktion zuerst passende vorhandene Zustände, Speicherwege und Exportlogik nutzen.
- Neue Einstellungen müssen bei lokalem Speichern, HTML-Export und Ansichtslink geprüft werden. Fehlende Felder älterer Ansichten müssen sinnvolle Standardwerte erhalten.
- Begrenzungen klar benennen. Keine ungeprüften Aussagen zu Datenschutzfreigabe, Veröffentlichung, realer Mikrofonfunktion auf einem bestimmten Schulgerät oder Live-Synchronisierung machen.
- Keine neue Pflicht zu Nutzerkonten, Cloudspeicherung oder persönlichen Schülerdaten einführen.
- Zusätzliche Funktionen in ROADMAP.md als Idee kennzeichnen, solange sie nicht vom Nutzer beschlossen wurden.
- Nach Codeänderungen die HTML neu bauen und die unmittelbar betroffenen normalen Bedienwege testen.
- Für Grafikänderungen visuelle Browserprüfungen durchführen. Cartoon, Pixel-Art, schmale Ansicht, Vollausbau und relevante Animationen berücksichtigen.
- Für Timer, Strafmodul, Ton und Export gezielt Wiederholung, Pause, Reset, Fehlerfälle und Wiederherstellung prüfen.
- Historische Testausgaben sind kein Nachweis, dass ein heute geänderter Stand vollständig geprüft ist.
- Bestehende Dokumentation bei fachlichen Änderungen gezielt aktualisieren. Keine unaufgeforderten umfassenden Umstrukturierungen.

## Abschluss eines Entwicklungsauftrags

- Eine aktuelle, nutzbare HTML bereitstellen.
- Tatsächlich durchgeführte Prüfungen und relevante Grenzen knapp nennen.
- Bei Deployment-Aufträgen den Remote-Stand und das Veröffentlichungsergebnis prüfen.
- Offene Entscheidungen und ungeprüfte Annahmen ausdrücklich kennzeichnen.
- Keine bereits erledigte Funktion erneut als bloßes Angebot stehenlassen.

Diese Vorgaben sind keine pauschale Erlaubnis für irreversible Veröffentlichungen oder die Verarbeitung personenbezogener Schülerdaten. Für solche Schritte gilt der konkrete Nutzerauftrag.

33. Version 0.6.5: Spielrunde optional ohne Zeitlimit, mit verstrichener Spielzeit. Aufgaben-Countdown unabhängig erhalten. Dauerhafte Aquarium-Freischaltungen (24) dürfen nicht zeitweise verschwinden; keine Endlosschleife identischer Scheinfreischaltungen nach vollständigem Ausbau. Vorschau und alle Speicherwege müssen die zusätzlichen Stufen sowie unbegrenzte Spielzeit erhalten. Die bestehenden 30 Punkte pro Stufe bleiben erhalten.

34. Version 0.6.6: Direkte kompakte Weltauswahl über „Welten“ in der Kopfzeile. Fünf Spielwelten, Neutral und Lavalampe sowie beide Grafikstile erreichbar halten; aktuelle Auswahl visuell markieren. Weltwechsel darf Punkte, laufende Zeiten und Layout nicht zurücksetzen. Auswahl per Escape/X schließen; auf 320 px nutzbar halten. Keine Umbenennung: ClassTL bleibt offene Namensfrage.

35. Version 0.7.0: Alle fünf Welten besitzen 24 dauerhafte Ausbaustufen. Fortschritt alle 30 Grünpunkte, vollständiger Ausbau bei 720 Punkten; keine wiederholten Scheinfreischaltungen. Eigenständige Grafikstile und freie Straßen/Flussverläufe erhalten. Unterrichtsphasen gehören zum Aufgabenmodul: benannte Phasen mit Aufgabe, Sozialform, Zusatzauftrag und optionaler Zeit vorbereiten und manuell vor/zurück schalten; nicht automatisch durchlaufen. Pläne und aktive Phase in lokalen Speicher, Bibliothek, HTML und Link aufnehmen. Aufgabe/Sozialform dürfen während der Stunde geändert werden, ohne diese Änderungen beim Zurückwechseln zu verlieren. Die Spielrunde läuft weiter. Phasenzeit 0 übernimmt die laufende Uhr; positive Vorgabe setzt nur den Aufgaben-Countdown neu und pausiert ihn. Planänderungen vor Übernahme abbrechbar halten. „Fertig? Dann …“ standardmäßig an, explizit gespeichertes Aus beibehalten. Plenum ist als vierte Sozialform verfügbar.

36. Version 0.7.1: Aufgaben-Timer wahlweise als Digitaluhr, Kreis oder Balken. Dieselbe Zeitlogik, Alarm, Phasenzeiten und Speicherwege verwenden. Umschalten ohne Zeitverlust/Neustart/Pause. Alte Ansichten standardmäßig Digitaluhr; optionalen Zusatzbalken dort erhalten. Bewusstes Ablegen vor Spielwelt und Tafel per Griff innerhalb der Inhaltsfläche ermöglichen, auch wenn das Modul noch nicht vollständig hineinpasst; anschließend passend begrenzen und mit dem Elternmodul bewegen. Keine zufällige automatische Adoption und keine Überlagerung kleiner Module untereinander.

37. Version 0.7.2: Der Haupt-Zeitbalken füllt sich mit verstrichener Zeit von links nach rechts (leer bei Start, voll bei Ablauf). Kreis/Digitaluhr/optionaler Zusatzbalken bleiben Restzeitanzeigen. Kreide muss sichtbar körnig und vom glatten Stift verschieden zeichnen, mit reproduzierbarer Textur. Radierer zwischen Pixel und Objekt wählbar: Pixel erhält partielle Rasterradierung; Objekt entfernt berührte Striche, Textfelder und Bilder vollständig. Rückgängig, lokale Speicherung und alle Ansichtsexporte erhalten. Alte Tafeln standardmäßig Pixel.

38. Version 0.7.3: Phasen und benannte Unterrichtspläne direkt in der Aufgabenbox auswählen, ohne Einstellungsmenü. Pläne unabhängig von vollständigen Ansichten benannt speichern/laden und als einzelne Plan-Dateien übertragen können. ↺ beginnt von vorn und stellt eine vorhandene gespeicherte Vorlage wieder her; + leert nur den Arbeitsplan. Letzten Planwechsel/Reset/Leeren einschließlich Unterrichtsinhalten und Countdown rückgängig halten. Spielrunde, Punkte, Tafel und Layout nicht mit zurücksetzen. Nur den aktuellen Plan in vollständige Ansichtsexporte aufnehmen, nicht die private Sammlung oder fremde Editorinhalte. Alte unbenannte Pläne weiter unterstützen.

39. Version 0.7.4: Spielwelt und Tafel nicht gegenseitig einbetten, sondern außen andocken; alte versehentliche Großscreen-Verschachtelungen in eine äußere Verbindung migrieren. Große Screens beim Durchziehen nicht automatisch einfügen oder Nachbarn sofort wegschieben. Weniger empfindliche Randmagnete. Seitliches Andocken bei unabhängigen Höhen und entlang der Seite frei gewählter Position ermöglichen und speichern. Kleine Module innerhalb großer Flächen nur mit inneren Nachbarn ausrichten; obere Innenränder griff-tolerant halten. Gruppenbewegung, Fixierung, Kollisionsschutz beim Ablegen, Undo und Ansichtsexporte erhalten.

40. Version 0.8.0: Zusatzauftrag als klickbare Box in der Aufgabe. Phasenvorbereitung unter dem Aufgabentext einklappbar; tägliche Phasen-/Planauswahl direkt erreichbar halten. Menüs kompakt und kontextbezogen gestalten, keine Funktionen streichen. Nur relevante Farb-/Stärke-/Objektwerkzeuge zeigen; Einfügen und Zusatzwerkzeuge einklappbar halten. Hell/Dunkel oben ausschließlich als Mond-/Sonnen-Symbole, Tafel/Spielwelt ebenfalls als Symbole mit zugänglichen Namen. Modus in lokaler Präferenz und Ansichtsexporten führen, Grafikwelten und selbst gewählte Objektfarben erhalten. Ganze und innere Faltungen müssen die tatsächliche Modulhöhe ändern und unten angeheftete Ketten in beide Richtungen mitführen; aufgeklappte Größen und Faltzustände speichern. Zentrale Einstellungen nicht automatisch umordnen lassen.

41. Version 0.9.0: Ablauf als optionale bearbeitbare Ansicht vor der ersten Phase, standardmäßig Phasennamen. Laden/Reset beginnt bei aktiviertem Ablauf dort. Randpfeile am Text erhalten normale Auswahl zusätzlich. Automatische Übergänge bleiben opt-in je Phase (zusätzlich Sammelauswahl im Editor und Schalter am Timer); das ergänzt die frühere reine Handsteuerung. Folgezeit positiv startet unmittelbar, ohne Vorgabe pausiert die Folgephase; nie am Ende schleifen. Signalton optional; Zeitablauf im Hintergrund berücksichtigen. Speicherordner gilt für HTML-/Plan-/Sicherungsdateien, interne Sammlung bleibt im Browser. Gerätegebundene Ordnerhandles niemals exportieren. Keine vorherigen Dateien still überschreiben; Downloads als Rückfall. Sicherungsimport nur für App-Daten, validiert und mit Bestätigung.

42. Version 0.9.1: Speicherordner direkt in der Phasenplanung auswählbar und sichtbar. Ohne festen Ordner „Speichern unter“ verwenden, wenn verfügbar. Bei fehlender Freigabe niemals automatisch in Downloads wechseln; Alternativen ausdrücklich anbieten. Abbruch startet keinen Download. Die frühere automatische Download-Rückfallregel aus 0.9.0 ist damit ersetzt. Interne Plansammlung und Dateiablage verständlich auseinanderhalten.

43. Version 0.9.2: Normal/Retro sind die aktuellen sichtbaren Stilnamen; Speicherkennungen und eigenständige Renderer erhalten. Stadt-Türen gehören innerhalb der Fassaden auf Bodenniveau und dürfen keine Fenster schneiden. Die zusätzliche Spielwelt-Ampel ist ausschließlich eine Ampel unten rechts, ohne Text oder weitere Elemente; unter Anzeigen im Detail abschaltbar, unabhängig von HUD und Mikrofonmodul. Standard an und alle Speicherwege unterstützen.

44. Version 0.9.3: Kontextwerkzeuge dürfen die innere Schreibfläche der Tafel nicht bewegen oder skalieren. Werkzeugbereich fest reservieren; Aufklappungen darin verändern keine Modulhöhe. Das ist keine globale Fixierung des Tafelmoduls. Spielrunden-Faltung muss mehrfach unmittelbar reagieren, Szenenhöhe erhalten und darunter angedockte Module mitführen; umgekehrte Magnetrichtungen normalisieren.

45. Version 0.9.4: Spielfläche und darunterliegende Spielrunden-Bedienung besitzen getrennte Höhen. Die Szene darf auch kurzfristig vor einem Toggle-Handler nicht schrumpfen. Neue Ansichten speichern sceneHeight, alte bleiben ladbar; manuelles Skalieren und Anordnung müssen weiter funktionieren. Das Transparenzfeld der Tafel bleibt sichtbar und ist ohne Objektauswahl deaktiviert.

46. Version 0.9.5: Gemeinsame Breiten senkrechter Dock-Partner vor Höhen-/Szenenmessung auflösen. Pointerdown oder bloße Auswahl dürfen keine Größenberechnung, Seitenvergrößerung oder Modulverschiebung auslösen. Erster Klick öffnet direkt; vor dem Toggle keine geometrische Normalisierung. Unterschiedliche Ausgangsbreiten und umgekehrte Magnetrichtungen explizit testen.

47. Version 0.9.6: Spielrunde atomar im Klick öffnen und gleichzeitig die nach unten benötigte Höhe setzen. Das Spielmodul darf vor dem Toggle-Handler keinen internen Scrollbalken erzeugen, der die Szene kurz schmaler macht. Erstklick-Tests nach frischem Laden müssen auch Szenenbreite, Lage und Scrollposition mit echter Animation prüfen; Höhenmessungen nach einer Wartezeit reichen nicht. Maus und Enter/Leertaste dürfen nur einmal toggeln.

48. Version 0.10.0: Formen gehören als Werkzeug in die bestehende Tafel, ohne neues Modul. Rechteck, Ellipse, Linie und gerichteter Pfeil bleiben nachträglich auswählbare, bewegliche und skalierbare Objekte mit Farbe, Stärke, optionaler Füllung und Transparenz. Umschalt unterstützt Quadrat/Kreis/45°-Winkel, Escape bricht das Zeichnen ab. Ebenen, beide Radierer, Rückgängig und alle Ansichtsspeicherwege erhalten. Kontextwerkzeuge dürfen die Zeichenfläche weiterhin nicht verschieben. Alte Tafeln ohne Formen bleiben ladbar.

49. Version 0.11.0: Farbeimer als Werkzeug innerhalb der Tafel, Farbpipette unmittelbar neben der Farbauswahl. Zusammenhängende Flächen statt globalem Farbersetzen füllen; geschlossene Konturen erhalten. Füllungen im vorhandenen übertragbaren Bildformat als eigenständige Objekte mit Undo speichern. Pipette nimmt Tafelinhalt ohne Auswahlrahmen/Griffe auf, kehrt zum bisherigen Werkzeug zurück und ist mit Escape abbrechbar. Touch und Offlinebetrieb ohne Bildschirmfreigabe erhalten. Transparente Rasterbereiche dürfen darunterliegende Objekte bei Auswahl/Objektradierung nicht verdecken. Die feste Zeichenfläche und alle bisherigen Werkzeuge erhalten.
