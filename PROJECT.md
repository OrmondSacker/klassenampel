# Projektstand und Entscheidungen

## Version 0.11.0 – Farbeimer und Farbpipette

Umgesetzt am 8. Dezember 2026: Tafel → Werkzeug → Füllen färbt die zusammenhängende Fläche unter dem Klick in der gewählten Zeichenfarbe. Geschlossene Form- und Stiftkonturen begrenzen den Bereich; getrennte gleichfarbige Bereiche bleiben unverändert. Offene Konturen lassen die Farbe entsprechend durch. Die Farbpipette neben dem Farbfeld nimmt per Klick oder Touch eine Farbe von der Tafel auf, einschließlich Bildern/PDF-Seiten und sichtbarer Transparenz. Danach ist wieder das vorherige Werkzeug aktiv; Escape bricht die Pipette ab. Bei ausgewählten Zeichen-/Textobjekten übernimmt die normale Farbauswahl die aufgenommene Farbe.

Füllungen sind eigenständige transparente Rasterobjekte namens „Füllung“ im vorhandenen Bildformat, keine neue Modulart. Sie lassen sich löschen, verschieben, skalieren und in der Transparenz ändern; Konturänderungen berechnen eine bereits erzeugte Füllung nicht automatisch neu. Rückgängig, Radierer und Bibliothek/HTML/Link bleiben nutzbar. Auswahlrahmen und Werkzeuggriffe werden nicht in die Farbaufnahme einbezogen. Transparente Bild-/Füllbereiche blockieren die Auswahl darunterliegender Objekte nicht. Textfelder werden für die Komposition ohne Bediengriffe angenähert gerastert; automatischer Textumbruch kann vom Browser geringfügig abweichen.

Geprüft: Begrenzung durch Formen/freie Striche, getrennte Bereiche, Außenfüllung mit transparenten Aussparungen, gleiche Farbe ohne zusätzliches Objekt, Bildfarben und Teilflächen, Pipettenabbruch, Touch bei 360 Pixel Breite, Rückgängig und Bibliothek/HTML/Link. Vorhandene Formen, Text/Bild/PDF, Stift/Kreide/Radierer und die feste Schreibfläche separat geprüft. Keine externen Dienste oder Bildschirmfreigabe für diese Werkzeuge erforderlich.


## Version 0.10.0 – Formenwerkzeug für die Tafel

Umgesetzt am 7. Dezember 2026: Unter Tafel → Werkzeug → Formen stehen Rechteck, Ellipse, Linie und Pfeil bereit. Mit Ziehen aufziehen; Umschalt erzeugt Quadrate, Kreise oder Linien in 45°-Schritten. Escape bricht eine laufende Zeichnung ab. Rechteck und Ellipse können gefüllt werden.

Formen bleiben einzelne bearbeitbare Objekte: auswählen, verschieben, über Eckgriffe skalieren, Farbe, Strichstärke und Transparenz ändern sowie nach vorn/hinten stellen oder löschen. Beide Radierer und Rückgängig funktionieren auch mit Formen. Bibliothek, HTML-Export und Freigabelink erhalten Formgeometrie und Gestaltung; bisherige Ansichten bleiben ladbar. Die feste Zeichenfläche und alle bisherigen Werkzeuge bleiben erhalten.

Geprüft: vier Formen, Zeichenrichtung, Umschalt, Abbruch, Auswahl/Bewegen/Skalieren, Farbe/Füllung/Stärke/Transparenz/Ebenen, tatsächliche Pixelradierung und Objektradierung, Rückgängig, Bibliothek/HTML/Link sowie stabile Zeichenfläche auf Desktop und bei 360 Pixel Breite. Bestehende Text-, Bild-, PDF-, Stift-/Kreide- und Radierfunktionen separat geprüft.


## Version 0.9.6 – kein Zwischenbild mit internem Scrollbalken

Umgesetzt am 7. Dezember 2026: Die 0.9.5-Prüfungen erfassten den Höhen-/Breitensprung bei inkonsistenten Dock-Breiten, aber noch nicht die kurzzeitig veränderte Szenenbreite im nativen Aufklapp-Zwischenzustand. Ein MutationObserver zeigte beim Öffnen einen internen Scrollbalken: Die Szene wurde vor dem Toggle-Handler von 820,25 auf 805,25 Pixel schmaler und anschließend wieder breiter.

Das Spielmodul erzeugt diesen internen Scrollcontainer nicht mehr. Der Klick auf die Spielrunden-Zusammenfassung ändert Aufklappzustand und Modulgeometrie synchron innerhalb desselben Ereignisses. Native Toggle-Ereignisse decken weiterhin programmatische Zustandsänderungen ab; doppelte Nachberechnung wird vermieden. Enter/Leertaste aktivieren denselben Weg einmalig. Alle Bedienelemente bleiben über die nach unten wachsende Modul-/Seitenhöhe erreichbar.

Geprüft: frisch geladenes Aquarium, Stadt, Weltraum, Fantasy und Natur, jeweils Normal/Retro in Standard- und freier Anordnung (20 Erstzustände); echte Animation statt simulierter Einzelbilder; Breite, Höhe, Position und interne/externe Scrollposition sowohl im MutationObserver als auch über acht echte Animationsframes unmittelbar nach dem ersten Klick. Zusätzlich Tastatur und bisherige Erstklick-/Dock-Breitenfälle geprüft.


## Version 0.9.5 – kein Größensprung vor dem Aufklappen

Umgesetzt am 7. Dezember 2026: Bei verschieden breiten, senkrecht angedockten Modulen wird zuerst die endgültige gemeinsame Breite aufgelöst. Erst danach werden Fußbereich und Szenenhöhe gemessen. Zuvor konnten schmale Dock-Partner den Fußbereich umbrechen, während die gespeicherte Höhe noch für die vorherige breite Darstellung galt. Ein bloßer Pointerdown löste dann eine Nachberechnung aus: Das geschlossene Spielmodul wurde größer und rückte bei umgekehrter Verbindung nach oben. Dieser Zustand ist mit einem 40-Pixel-Sprung reproduziert worden.

Bloße Auswahlklicks aktualisieren nur Verbindungsmarkierungen und lösen keine Größenberechnung mehr aus. Die Normalisierung der Magnetrichtung beim Klick auf einen Aufklapppfeil verändert vor dem tatsächlichen Toggle keine Geometrie. Sichtbare Szene, Modulgröße und Seitenhöhe bleiben vor dem Öffnen stabil; der erste Klick öffnet direkt. Die getrennte Szenenhöhe und das dauerhafte Transparenzfeld bleiben erhalten.

Geprüft: drei unterschiedliche Dock-Breiten in beiden Magnetrichtungen, ausdrücklich vor dem Drücken/nach Pointerdown/nach dem ersten Loslassen, exakte Rückkehr beim Schließen und keine Größenänderung beim Klick in ein anderes Modul.


## Version 0.9.4 – eigenständige Szenenhöhe und dauerhaftes Transparenzfeld

Die Spielszene hat jetzt eine eigene gespeicherte Höhe (sceneHeight), unabhängig von der Höhe des Fußbereichs. Sie darf im Flex-Layout nicht schrumpfen. Aufklappen der Spielrunde berechnet die Gesamthöhe aus unveränderter Szene plus Bedienelementen; vorhandene Magnetketten folgen nach unten. Das gilt auch vor Verarbeitung des Toggle-Ereignisses, bei kleinen Modulhöhen, in der Standardanordnung und beim wiederholten Auf-/Zuklappen. Bewusstes manuelles Vergrößern/Verkleinern sowie automatische Anordnung berechnen die Szenenhöhe neu. Alte Ansichten werden aus ihrer Gesamthöhe übernommen; neue Ansichten erhalten die Szenenhöhe ausdrücklich.

Das Transparenzfeld der Tafel bleibt dauerhaft sichtbar. Ohne ausgewähltes Objekt ist der Regler deaktiviert. Der feste Werkzeugbereich und die stabile Schreibfläche bleiben erhalten.

Geprüft: wiederholte echte Mausklicks bei drei Modulhöhen und beiden Magnetrichtungen; unveränderte Szenenhöhe auch im MutationObserver vor dem Toggle-Handler; Standardanordnung; stabile Tafel einschließlich permanentem Transparenzfeld; Andocken, Größenänderung und Speicherwege.


## Version 0.9.3 – stabile Schreibfläche und Spielrunden-Faltung

Umgesetzt am 4. Dezember 2026: Die Tafelwerkzeuge haben einen festen Bereich oberhalb der Zeichenfläche. Farb-/Text-/Transparenz-/Objektwerkzeuge und Hinweise wechseln innerhalb dieses Bereichs; zusätzliche Werkzeuge lassen sich darin aufklappen und bei Bedarf scrollen. Ihre Sichtbarkeit verschiebt oder skaliert die Schreibfläche nicht mehr. Die Tafel bleibt als Modul wie bisher beweglich und skalierbar; die Korrektur betrifft ihren inneren Zeichenbereich.

Aufklappungen verändern die Modulhöhe direkt über native Toggle-Ereignisse. ResizeObserver misst nur noch und löst keine Falt-Rückkopplung aus. Nach oben gerichtete Magnetketten werden beim Falten von oben nach unten ausgerichtet: Die obere Position und die Spielfeldhöhe bleiben erhalten, angeheftete Module folgen unmittelbar nach unten/oben. Wiederholte echte Klicks in beiden Magnetorientierungen geprüft.

Geprüft: unverrückte Zeichenfläche beim ersten echten Stiftstrich, bei Transparenz-/Werkzeugwechseln sowie inneren Faltungen auf Desktop und schmalem Bildschirm; bestehende Tafel-/Foto-/PDF-/Text-/Ebenenfunktionen und Faltketten.


## Version 0.9.2 – Stadteingänge und Spielwelt-Ampel

Umgesetzt am 4. Dezember 2026: Die Grafikstile heißen „Normal“ und „Retro“. Die bestehenden Speicherkennungen primary/college und die unabhängigen Renderer bleiben kompatibel. In der normalen Stadt ist der Eingang des schmalen Schulflügels jetzt innerhalb der Fassade; Hauseingänge, Schulvordach und Fensterbereiche sind getrennt. Das Hochhaus besitzt einen bodenbündigen Eingang. Im Retro-Stil werden Fenster nicht mehr hinter Türen gezeichnet; die Bäckerei hat getrennte Tür- und Schaufensterflächen. Alle 25 Stadtstände je Stil visuell geprüft.

Eine reine Ampel mit drei Leuchten steht unten rechts innerhalb der Spielszene – ohne Text, Pegelwert oder Bedienelemente. Sie folgt derselben Mikrofon-/Demomessung wie das Ampelmodul und ist unabhängig vom HUD und der Sichtbarkeit des Mikrofonmoduls. Unter „Anzeigen im Detail → Ampel in der Spielwelt“ abschaltbar. Standard an, auch bei alten Ansichten ohne Einstellung. Sichtbarkeit lokal und in Bibliothek, HTML und Link erhalten. Die HUD-Fläche hält rechts Platz frei.


## Version 0.9.1 – Speicherort direkt beim Plan wählen

Umgesetzt am 4. Dezember 2026: Die Phasenplanung besitzt einen direkten Knopf „Speicherordner wählen …“ und zeigt den aktuellen Zielordner samt Speicherstatus. Ohne festen Ordner öffnet die Dateiablage „Speichern unter“, sofern die Browser-Schnittstelle vorhanden ist; sonst wird eine verfügbare Alternative ausdrücklich angeboten. Gewählte Ordner gelten weiterhin für Plan-Dateien, HTML und Sicherungen und bleiben gerätegebunden gemerkt. Ein fehlender/gesperrter Ordner verursacht keinen automatischen Download mehr. Abbruch startet ebenfalls keinen Download. Browser-Downloads müssen über „Downloads verwenden“ oder im Fallback-Dialog bewusst gewählt werden. Der Dialog erklärt bei fehlender Browserunterstützung die Abfrage des Zielordners in den Download-Einstellungen.

Geprüft: direkter Plan-Ordnerzugang, Speichern-unter-Auswahl, Abbruch, verweigerte Freigabe und ausdrücklicher Download. Echte Browser-Dateihandles im privaten Testdateisystem wurden geschrieben, über IndexedDB gespeichert und nach Neuladen wiederverwendet; Namenskollisionen erhalten getrennte Dateien. Native Betriebssystem-Dialoge wurden simuliert, nicht auf dem Nutzergerät bedient. Die zuvor im UX-Review festgestellten anderen Bedienprobleme sind durch diese gezielte Korrektur nicht behoben.


## Version 0.9.0 – Ablaufansicht, automatische Phasen und Speicherordner

Umgesetzt am 2. Dezember 2026:

- Vor der ersten Unterrichtsphase steht optional die Schüleransicht „Ablauf“. Standard ist eine nummerierte Liste der Phasennamen. Direkt im Aufgabenfeld oder unter „Phasen vorbereiten → Ablaufansicht“ bearbeiten; „Phasennamen verwenden“ stellt die automatische Liste wieder her. Ablaufansicht ist abschaltbar. Planladen und Reset beginnen bei aktiviertem Ablauf dort. Zusatzauftrag und Sozialform sind nur in der eigentlichen Phase sichtbar. Das ist eine Ansicht innerhalb der Aufgabe, kein neues bewegliches Modul.
- Am linken/rechten Rand des Aufgabentexts erscheinen beim Darüberfahren Pfeile zum Zurück-/Weiterklicken. Auf Touchgeräten sind vorhandene Pfeile sichtbar. Die normalen Phasenpfeile und die direkte Auswahl bleiben erhalten.
- „Nachfolgende Phase automatisch starten“ je Phase in der Planung und im Timer. „Alle Übergänge automatisch“ setzt die Übergänge des vorbereiteten Plans gemeinsam; einzelne bleiben separat änderbar. Standard weiterhin manuell. Bei Ablauf folgt nur ein angehaktes, vorhandenes Folgeelement; mit positiver Zeit läuft dessen Countdown sofort. Der optionale bisherige Signalton gilt auch für automatische Übergänge. Ohne Zeitvorgabe wird die nächste Phase angezeigt, der Timer bleibt pausiert. Am Planende keine Schleife. Beim manuellen Wechsel setzt eine positive Zeitvorgabe weiterhin neu und pausiert. Verstrichene Hintergrundzeit wird entlang der begrenzten Phasenkette berücksichtigt; vollständige Gerätesuspendierung bleibt Browsergrenze.
- Unter „Einstellungen → Ansicht speichern und teilen → Speicherort & Sicherungen“ ist ein Ordner wählbar/änderbar. HTML-Ansichten, Plan-Dateien und Sicherungen verwenden ihn. Gleiche Dateinamen erhalten eine Nummer statt vorhandene Exporte zu überschreiben. Die interne Sammlung bleibt im Browser. Der Ordnerzugriff wird gerätegebunden in IndexedDB gemerkt und bei Bedarf vom Browser erneut freigegeben; er wird nicht in Ansichten/Links übertragen. Unterstützt der Browser keine Ordnerwahl oder ist der Ordner nicht erreichbar, werden Browser-Downloads verwendet. Keine frei eingegebene Pfadzeichenfolge kann Browserzugriffsrechte ersetzen.
- Vollständige JSON-Sicherung der lokalen App-Daten samt aktueller Ansicht, Sammlungen und Plänen; Wiederherstellung nach Bestätigung. Ungültige Dateien verändern nichts; Schreibfehler versuchen den vorherigen Stand wiederherzustellen. Nur App-Schlüssel werden verarbeitet. Sicherungen können persönliche Unterrichtsinhalte enthalten und werden ausschließlich auf Benutzeraktion als lokale Datei gespeichert.

Geprüft: bearbeitbarer Ablauf, Rückkehr zur Namensliste, Phasennavigation, einzelne/alle automatische Übergänge, Signalton und stumm, Hintergrund-Zeitsprung, Speicherwege von Plan/HTML und mobile Ansicht; Planbibliothek/Reset/Undo und bisheriger Alarm. Ordner-Dateioperationen mit simulierter Browser-Dateisystem-Schnittstelle, Dateinamenskollisionen, Downloads sowie gültige/ungültige Sicherungswiederherstellung geprüft. Ein nativer Ordnerdialog auf dem konkreten Nutzergerät ist nicht automatisiert geprüft. Der vollständige Spiel-/Mikrofonlauf mit simuliertem Eingangssignal, Punkten, Konsequenzen und Reset sowie kompakte Oberfläche, Themes, Faltketten und Moduleinstellungen sind ebenfalls erfolgreich geprüft.


## Version 0.8.6 – vorübergehende Moduleinstellungen

Modul-Direktzugänge zeigen nur ihren passenden aufgeklappten Bereich. Schließen und Escape stellen die vorherigen Aufklappungen wieder her. Wechsel zu einem anderen Modul räumt den bisherigen Direktzugang auf. Die zentrale Startleisten-Schaltfläche wechselt zum vollständigen Menü und bewahrt dessen reguläre Aufklappungen. Auch vorübergehend geöffnete Timereinstellungen werden bei Escape/Wechsel zurückgenommen; Einstellungswerte bleiben erhalten.

## Version 0.8.5 – passende Einstellungen je Modul

Drei Punkte: Ampel → Mikrofonabgleich, Spielwelt → Weltauswahl, Aufgabe → Aufgabe gestalten, Tafel → Tafel gestalten, Countdown → Timer einstellen direkt im Modul. Der Timer wird dafür gegebenenfalls ausgeklappt. Der Einstellungszugang in der Startleiste öffnet weiterhin das vollständige Grundeinstellungsmenü. Die vorherige pauschale Weiterleitung aller Module zur Gestaltung ist ersetzt.

## Version 0.8.4 – direkter Weg zu Moduleinstellungen

Die drei Punkte öffnen „[Modul] gestalten“ im zentralen Menü, wählen das angeklickte Modul aus und scrollen den Bereich unter die feste Menüleiste. Farbe, Transparenz und Fixierung sind direkt erreichbar. Schließen/Escape führt den Tastaturfokus zum auslösenden Modul zurück.

## Version 0.8.3 – Zusatzauftrag in bestehenden Ansichten

Alte lokale Einstellungen und Ansichten aktivieren die bisher möglicherweise ausgeblendete Zusatzaufgabe einmalig und öffnen die Box. Ab dieser Version bewusst gewählte Ausblendung und Faltung bleiben erhalten; Text, Plan und übrige Einstellungen bleiben unverändert.

## Version 0.8.2 – Reihenfolge im Aufgabenmodul

Oben stehen Aufgabentext und der standardmäßig sichtbare, aufgeklappte Zusatzauftrag „Wenn fertig, dann …“. Darunter folgen Phasenwahl und Sozialform/Planauswahl, zuletzt die einklappbare Phasenvorbereitung. Bewusst gespeicherte Sichtbarkeit und Faltzustände bleiben beim Laden erhalten.

## Version 0.8.1 – sichtbare Farbauswahl

Behoben: Die Schnellfarben der Tafel behalten ihre tatsächliche Farbe im Hell- und Dunkelmodus, auch beim Darüberfahren und Tastaturfokus. Allgemeine Schaltflächenfarben hatten die Farbfelder im hellen Modus überdeckt. Kompakte Farbfelder und Bedienung geprüft.

## Version 0.8.0 – kompakte Oberfläche, Hell/Dunkel und mitrückende Faltungen

Umgesetzt am 2. Dezember 2026:

- „Wenn fertig, dann …“ ist eine vollflächig anklickbare, einklappbare Box innerhalb der Aufgabe. Der vorhandene Zusatzauftrag, seine Sichtbarkeit und alle Speicherwege bleiben erhalten.
- „Phasen vorbereiten“ liegt als einklappbarer Bereich unter dem Aufgabentext. Dort befinden sich Vorbereitung, Speichern und Planaktionen. Die Phasenwahl sowie die Kombination aus Sozialform und Planauswahl bleiben direkt erreichbar. Die doppelte Vorbereitungsschaltfläche im zentralen Menü ist entfallen. Kein zusätzliches bewegliches Modul.
- Kompaktere Schaltflächen, konsistente Rundungen und kleinere Abstände. Tafel-Farbe und Palette erscheinen nur beim Zeichnen/Text oder passender Objektauswahl. Strichstärke erscheint beim Zeichnen, Pixelradierer oder ausgewählten Strichen; beim Objektradierer entfällt sie. Transparenz und Bildwerkzeuge erscheinen nur bei passender Auswahl. Foto/PDF/Text/Leeren liegen unter „Einfügen & weitere Werkzeuge“, die Farbpalette unter „Farben“. Die Objektgestaltung ist erst relevant, wenn Objekte vorhanden sind. Alle bisherigen Werkzeuge bleiben erreichbar.
- Hell/Dunkel über wechselnde Sonnen-/Mond-Symbole in der Kopfzeile. Wechsel zwischen Tafel und Spielwelt ebenfalls nur über wechselnde Symbole, mit zugänglichen Namen und Tooltips. Auf schmalen Geräten werden Einstellungen und Vollbild zusätzlich als Symbole dargestellt, damit die Leiste einzeilig bleibt. Die Moduswahl wird lokal und mit vollständigen Ansichten/HTML/Links gespeichert. Alte Ansichten ohne Modus verwenden die lokale Präferenz, sonst Dunkel. Spielweltgrafiken und selbst gewählte Tafel-/Objektfarben werden nicht umgefärbt.
- Beim Einklappen von Aufgabe, Countdown oder Ampel schrumpft auch die tatsächliche Modulhöhe; darunter angeheftete Ketten rücken mit hoch. Beim Aufklappen wird die gespeicherte aufgeklappte Höhe wiederhergestellt. Das gilt auch für innere Bereiche wie Zusatzauftrag, Phasenvorbereitung, Timer-Einstellungen, Tafel-Werkzeuge und Rundensteuerung. Die Positionen ergeben sich aus den vorhandenen Dock-Beziehungen. Einstellungen im zentralen Menü lösen keine Umordnung aus. Manuell knappe Modulgrößen bleiben bei einem Auf-/Zu-Rundgang stabil. Zusammengeklappte Module behalten eine sichtbare Überschrift.

Geprüft: echte Klicks auf Zusatzauftrag, Vorbereitung und Symbolleiste; relevante Tafelwerkzeuge; Hell/Dunkel ohne Zeitpause oder Anordnungsänderung; lokale Präferenz und Bibliothek/HTML/Link; 320-px-Ansicht und Bildprüfung beider Farbschemata. Ganze und innere Faltungen mit angehefteten Ketten, große Screens, knappe Größen und Wiederherstellung aus HTML geprüft. Bestehende Phasen-/Plan-/Tafel-/PDF-/Kreide-/Radierer-/Andock-/Gruppen-/Vollbildprüfungen erfolgreich. Der vollständige normale Spiel-/Mikrofonlauf mit simuliertem Eingangssignal, Punkten, Konsequenzen und Reset war ebenfalls erfolgreich.


## Version 0.7.4 – kontrolliertes Andocken und stabile Innenränder

Umgesetzt am 2. Dezember 2026: Die beiden großen Screens (Spielwelt und Tafel) werden nicht ineinander eingebettet, sondern können außen aneinander andocken. Beim Vorbeiziehen innerhalb eines großen Screens wird der bewegte große Screen nicht verkleinert und verschiebt nicht sofort seine Nachbarn. Automatisches Einschieben und Kollisionsausgleich während des Ziehens bleiben für kleine Module erhalten; bei großen Screens erfolgt der Kollisionsausgleich beim Ablegen. Bereits gespeicherte versehentliche Verschachtelungen großer Screens werden in ein äußeres Andocken untereinander überführt.

Die Magnetreichweite für äußere Modulverbindungen wurde von 18 auf 10 Pixel und für den Seitenrand des Arbeitsplatzes auf 5 Pixel verringert. Seitliches Andocken verlangt keine ähnlichen Modulhöhen mehr: Die Höhe bleibt unabhängig und die vertikale Position entlang der Seite wird beibehalten, mitgeführt und gespeichert. Nahe der oberen oder unteren Ausrichtung bleibt eine saubere Kantenausrichtung möglich.

Kleine Module innerhalb einer Fläche richten sich nur an Nachbarn derselben Fläche aus. Außen liegende Module dürfen sie nicht aus der Fläche herausziehen. Der obere Innenrand toleriert den überstehenden Griff; das Modul wird passend nach innen begrenzt. Zufällige Überlappungen erzeugen weiterhin keine automatische Elternbeziehung, Fixierung und Gruppenregeln bleiben erhalten.

Geprüft mit echten Ziehbewegungen: Spielwelt unter Tafel, Durchziehen ohne vorzeitiges Verbinden/Verschieben, Migration alter Verschachtelung, seitliches Andocken links und rechts bei unterschiedlichen Höhen, obere Innenränder beider Screens mit außen liegendem Nachbarn, Mitführen, geringere Randempfindlichkeit sowie Link-/HTML-Wiederherstellung. Bestehende Prüfungen für Magnetspalten, Einschieben, Kollisionsschutz, Rückgängig, innere Ablage und fünf Module/automatische Anordnung erfolgreich. Der Test für reine Außenkanten nutzt eine Fläche ohne überlagerte Spielfläche; das Einbetten wird separat geprüft.


## Version 0.7.3 – direkte Planauswahl und eigene Plansammlung

Umgesetzt am 2. Dezember 2026: Die Aufgabenbox enthält zwei direkte Auswahllisten: oben die einzelnen Unterrichtsphasen, darunter gespeicherte Pläne. Ein Phasensprung oder Planwechsel benötigt kein Einstellungsmenü. Der Stiftknopf öffnet weiterhin die Vorbereitung.

„Speichern“ öffnet direkt in der Aufgabenbox ein Namensfeld. Pläne werden unabhängig von der gesamten Ansicht lokal gespeichert (bis zu 100); erneutes Speichern unter demselben Namen aktualisiert den Plan. Die Auswahl lädt den benannten Plan und beginnt bei seiner ersten Phase. Die vorhandenen Regeln für optionale Phasenzeiten gelten: positive Zeitvorgabe setzt und pausiert nur den Aufgaben-Countdown, 0 behält ihn bei. Spielrunde, Punktestand, Tafel und Modulanordnung bleiben erhalten.

↺ stellt bei einem benannten Plan die gespeicherte Fassung wieder her und beginnt von vorn. Ohne gespeicherte Vorlage beginnt der aktuelle Arbeitsplan von vorn. + erstellt einen leeren Arbeitsplan, ohne die gespeicherte Sammlung zu löschen. „Zurück“ nimmt jeweils den letzten Planwechsel, Neustart oder das Leeren zurück, einschließlich Aufgabe, Sozialform und vorherigem Countdownzustand. Beim Öffnen einer anderen vollständigen Ansicht wird dieser lokale Rückweg verworfen, damit keine fremden Aufgaben/Zeiten zurückgeholt werden.

In der Vorbereitung lassen sich einzelne Pläne über „Plan-Datei speichern / laden“ als eigene Datei übertragen. Import prüft Format und Dateigröße vor dem Wechsel; ein ungültiger Import verändert den Arbeitsplan nicht. Ein geladener Dateiplan wird erst durch ausdrückliches Speichern in die lokale Sammlung aufgenommen. Die Sammlung gehört nicht in HTML-/Linkexporte der gesamten Ansicht: nur der aktuelle Arbeitsplan wird übertragen. Listen anderer Pläne und alte Editorinhalte werden aus der exportierten HTML entfernt. Bestehende Ansichten und Pläne ohne Namen bleiben nutzbar.

Geprüft: direkte Phasen-/Planauswahl, mehrere benannte Pläne, Aktualisieren, Zurücksetzen/Leeren mit Rückweg und laufender Spielrunde/Uhr, eigene Plan-Dateien, ungültige Dateien, Speicherfehler, Sammlung nach Neustart, vollständige Ansichtsexporte ohne fremde Pläne sowie 320-px-Ansicht. Bestehende Phasen- und Timerprüfungen erfolgreich.


## Version 0.7.2 – füllender Zeitbalken, Kreide und Radierer

Umgesetzt am 2. Dezember 2026: Der eigenständige Balken startet leer und füllt sich mit der vergangenen Aufgabenzeit von links nach rechts. Bei Ablauf ist er voll. Kreis, Digitaluhr und der optionale kleine Zusatzbalken zeigen weiterhin Restzeit. Alle Formen nutzen dieselbe Zeitlogik. Der Hauptbalken wird als eigene SVG-Grafik gezeichnet; die anfängliche Fehlermeldung wurde vom Nutzer ausdrücklich zu einem Änderungswunsch für die Füllrichtung korrigiert.

Kreide zeichnet jetzt eine reproduzierbare körnige Spur mit unregelmäßigen Kanten und sichtbaren Lücken. Die frühere Strichelung wurde durch breite runde Linienenden fast geschlossen und war kaum vom Stift zu unterscheiden. Stift bleibt glatt, Textmarker bleibt halbtransparent. Gespeicherte Kreidestriche verwenden die neue Darstellung ohne Datenverlust; Muster flackern beim Neuzeichnen nicht.

Bei Werkzeug „Radierer“ erscheint die Auswahl „Pixel / Objekt“. Pixel erhält die bisherige Radierfunktion für überstrichene Stellen auf Strichen, Fotos und eingefügten PDF-Seiten. Objekt entfernt ganze berührte Striche, Textfelder oder Bilder; bei Strichen wird die tatsächliche Linie getroffen, nicht nur ihr umschließendes Rechteck. Schnelle Ziehbewegungen werden entlang ihres Weges geprüft. Eine Radierbewegung lässt sich als Ganzes rückgängig machen. Bearbeitbare Textfelder werden im Objektmodus vollständig entfernt; Pixelradieren rastert Texte nicht um. Die Radiererwahl gehört zum Tafelzustand und wird lokal, in Bibliothek, HTML und Link gespeichert; ältere Tafeln verwenden Pixel.

Geprüft: Balken bei 0/25/50/100 Prozent, Zeitpause/Reset/Alarm, Ansichtsspeicher/Export und mobile Anzeige; sichtbarer und stabiler Kreideunterschied; echtes Pixelradieren, Objektlöschen von Strichen/Text/Bildern, Rückgängig und Bibliothek/HTML/Link; bestehende Tafel-/PDF-/Zuschnittfunktionen.


## Version 0.7.1 – Timerformen und Ablage vor der Spielwelt

Umgesetzt am 1. Dezember 2026: Unter „Timer einstellen → Darstellung“ stehen Digitaluhr, Kreis und Balken zur Auswahl. Kreis und Balken ersetzen die sichtbaren Ziffern. Alle drei Formen verwenden denselben Countdown samt Pause, Zeitkorrektur, Reset, Ablaufalarm und Phasenzeit. Beim Umschalten wird die Zeit weder neu gesetzt noch pausiert. In der Digitalansicht bleibt der optionale zusätzliche Restzeitbalken erhalten. Die visuelle Auswahl ist Teil des lokalen Speichers, der Bibliothek, des HTML-Exports und des Ansichtslinks; Altdaten ohne Auswahl verwenden Digitaluhr. Kreis und Balken haben zugängliche Restzeitangaben für Hilfstechnologien.

Beim bewussten Ziehen eines Moduls auf Spielwelt oder Tafel genügt jetzt der Bewegungsgriff innerhalb der jeweiligen Inhaltsfläche. Vollständiges Hineinpassen war zuvor Voraussetzung und verhinderte häufig die Ablage vor der kleineren Spielwelt. Das Modul wird nun auf der gewählten Fläche ausgerichtet und bei Bedarf auf deren Größe begrenzt. Es liegt davor und wird beim Bewegen der Fläche mitgeführt. Keine automatische Übernahme allein durch zufällige Überlappung. Kleine Module können einander weiterhin nicht überlagern. Magnetische Verbindungen, Fixierung, Abbruch/Rückgängig und Speicherwege bleiben erhalten.

Geprüft: alle Timerformen mit laufender Zeit, Pause/Reset/Alarm, Bibliothek, HTML, Link, Altdaten und 320-px-Ansicht. Aufgabe, Timer und Mikrofonmodul per echten Rand-Ziehbewegungen vor beiden großen Flächen abgelegt; Größenbegrenzung, Markierung, Mitführen und Export geprüft. Bestehende Phasen-, Magnet- und Aufgabenzeitprüfungen erfolgreich. Der Browser-Prüflauf wartet beim Start jetzt auf die fertig geladene App statt auf eine feste kurze Wartezeit.


## Version 0.7.0 – Unterrichtsphasen und Ausbau aller Spielwelten

Umgesetzt am 1. Dezember 2026:

- Alle fünf Spielwelten besitzen jetzt 24 dauerhafte Freischaltungen in Verspielt und Retro. Die bisherigen zwölf bleiben erhalten; zwölf neue Ausbaustufen je Städtebau, Weltraum, Fantasy und Natur ergänzen bestehende Gebäude, Lebensräume und Bewegungsbahnen. Vorschau enthält alle Stufen. Nach 720 Grünpunkten ist der Ausbau vollständig; weitere Punkte und unbegrenzte Spielzeit bleiben möglich, ohne Freischaltungen zu wiederholen.
- Bis zu 30 Unterrichtsphasen im vorhandenen Aufgabenmodul vorbereiten: Name, Aufgabe, Sozialform, Zusatzauftrag und optionale Aufgabenzeit. Kein weiteres bewegliches Modul. „Phasen vorbereiten“ in der Aufgabenbox oder unter Unterricht öffnet die Planung. Phasen hinzufügen, duplizieren, mit Pfeilen sortieren und löschen. „Plan speichern“ übernimmt den Ablauf; „Ab hier starten“ aktiviert die gewählte Phase. Nicht gespeicherte Planänderungen lassen sich mit Abbrechen/X/Escape verwerfen.
- Während des Unterrichts mit den Pfeilen neben dem Phasennamen vor- und zurückwechseln. Die letzte Phase bleibt stehen; kein zyklischer Neustart. Änderungen am angezeigten Aufgabentext, Zusatzauftrag oder der Sozialform bleiben für diese Phase erhalten. Die Spielrunde und ihre Punkte laufen beim Phasenwechsel weiter.
- Aufgabenzeit 0 behält den vorhandenen Countdown bei, auch wenn dieser läuft. Eine Vorgabe von 1–180 Minuten setzt beim Phasenwechsel ausschließlich den Aufgaben-Countdown auf diese Zeit und pausiert ihn; Start erfolgt bewusst über die vorhandene Countdown-Taste. Keine automatische Phasenumschaltung oder automatische Zeitplanung implementiert.
- Sozialform „Plenum“ ergänzt Stillarbeit, Partnerarbeit und Gruppenarbeit. Das Plenum nutzt zunächst dieselben Pegelgrenzen wie Gruppenarbeit (60/88 Prozent), weiterhin manuell anpassbar.
- Pläne und aktive Phase werden lokal gespeichert sowie in benannte Ansichten, HTML-Export und Ansichtslinks aufgenommen. Beim Öffnen einer gespeicherten Ansicht gelten die vorhandenen Pausenregeln. Alte Ansichten ohne Phasen laden einen leeren Plan und übernehmen keinen fremden lokalen Ablauf. Die Planung ist als eigene Quelle src/phases.js gekapselt und wird in die Einzeldatei eingebettet.
- „Fertig? Dann …“ ist für neue Ansichten und Altdaten ohne ausdrücklichen Wert standardmäßig eingeschaltet. Ein gespeichertes false bleibt erhalten. Der Zusatzauftrag bleibt einklappbar und kann unter Anzeigen im Detail abgeschaltet werden.

Neue Freischaltungen (Stufen 13–24):

- Städtebau: Dachgarten, Solardach, Belebter Stadtpark, Bäckerei-Markise, Blumenkästen, Parkcafé, Marktfahnen, Fassadenkunst, Dachantenne, Pflanzkübel, Parkskulptur, Lichterstadt.
- Weltraum: Solarfeld, Vorratslager, Mondrover, Gewächshaus, Funkmast, Basisradar, Stationsdock, Forschungssonde, Astronaut, Meteoritenfeld, Flugkorridor, Blauer Heimatplanet.
- Fantasy: Turmuhr, Rankenhäuser, Kristallblüten, Brückengeländer, Burglichter, Talvögel, Dorfbrunnen, Drachenjunges, Tor-Runen, Dorfgirlande, Turmfeuer, Sternendrache.
- Natur: Singvögel, Seerosen, Schmetterlingswiese, Insektenhotel, Totholzbiotop, Waldpilze, Vogelnest, Teichfrösche, Kräuterblüten, Bachbrücke, Fuchsfamilie, Goldene Waldlichtung.

Geprüft: alle 250 Kombinationen aus Welt, Grafikstil und Stufe 0–24 mit sichtbarem Unterschied je Stufe; Vollausbau und mobile Darstellung; Planbearbeitung/-wechsel, lokale Wiederherstellung, Bibliothek, HTML, Link, Altdaten, Countdown/Alarm, Standard-Zusatzauftrag, Tafel/PDF und normaler Mikrofon-/Spiel-/Konsequenzablauf. Mikrofonprüfung mit simuliertem Eingangssignal; keine Aussage über ein bestimmtes Schulgerät.


## Version 0.6.6 – direkte Weltauswahl

Umgesetzt am 1. Dezember 2026: Eigener Knopf „Welten“ in der schmalen Kopfzeile. Öffnet eine kompakte Auswahl aller fünf Spielwelten, Neutral und Lavalampe mit kleinen eingebetteten SVG-Symbolen. Aktuelle Welt und Grafikstil sind markiert; Verspielt/Retro können direkt umgeschaltet werden. Auswahl schließt nach dem Weltwechsel, Escape und Schließen-X funktionieren. Punkte, laufende Spielrunde, Aufgaben-Countdown und Modulanordnung bleiben beim Wechsel erhalten. Beim Verlassen von Neutral endet der neutrale Bildschirmschoner. Bestehende Auswahl in den Einstellungen bleibt erhalten. Kein zusätzliches bewegliches Modul. Export startet mit geschlossener Weltauswahl.

Stand der Welten: Aquarium 24 dauerhafte Ausbaustufen, Städtebau/Weltraum/Fantasy/Natur jeweils zwölf; unbegrenzte Spielzeit für alle. Ein gleichwertiger längerfristiger Ausbau der übrigen Welten ist eine offene Weiterentwicklung, hier noch nicht implementiert. Die Namensfrage bleibt ausdrücklich offen; ClassTL ist lediglich Kandidat, keine beschlossene Umbenennung.


## Version 0.6.5 – dauerhaftes Aquarium und freie Spielzeit

Umgesetzt: Die Spielrunde bietet „Ohne Zeitlimit“ und zeigt dann die verstrichene Spielzeit. Pause, Wiederherstellung und Ansichtsexport erhalten diese Wahl; alte Ansichten bleiben zeitbegrenzt. Der separate Aufgaben-Countdown bleibt unverändert. Das Aquarium besitzt 24 dauerhafte Freischaltungen, weiterhin alle 30 Grünpunkte. Fischschwarm, Röhrenwürmer, Seesterne, Anemonenwiese, Putzerfische, Fächerkorallen, Höhlenbewohner, Quallenpaar, Seeigel, Schildkrötenjunges, Schwarmnachwuchs und lebendiges Riff ergänzen die bisherigen zwölf Stufen. Beide Grafikstile stellen diese eigenständig dar. Die Grotte gehört zur Felsbank. Freischaltungen lösen keine wiederkehrenden kurzzeitigen Schwärme mehr aus. Nach vollständigem Ausbau bleiben Bewohner und Dekoration erhalten; Punkte und Spielzeit laufen weiter. Die anderen vier Spielwelten behalten ihre zwölf Ausbaustufen, ohne wiederholte Scheinfreischaltungen. Mehr langfristige Ausbaustufen dieser Welten sind noch offen.


Stand ist der 27. November 2026. Grundlage sind der Gesprächsverlauf, die lokalen Quell- und Ausgabedateien und die unten dokumentierte erneute Bestandsaufnahme.

## Version 0.6.4 – freigegebenes Ruhepegel-Logo

Am 1. Dezember 2026 nach ausdrücklicher Freigabe eingebaut: Vorschlag 2B „Ruhepegel“ ersetzt die vorherigen drei senkrechten Ampelpunkte. Geometrische Sprechblase und drei nach rechts abfallende Pegelbalken in Koralle, Amber und Mint. Die helle Kontur entspricht der freigegebenen Variante für den dunklen App-Hintergrund. src/logo.svg ist die scharf skalierbare Produktionsfassung des gezeigten Entwurfs. Der Build bettet das SVG direkt in die Kopfzeile und zusätzlich als Base64-SVG-Favicon ein. Mobile Ansicht zeigt das Symbol neben den Bedienknöpfen; die Leiste bleibt schmal. HTML-Exporte enthalten das Logo und Favicon ohne zusätzliche Dateien oder Netzabrufe. Die vorherige Ähnlichkeitsrecherche ergab verbreitete ähnliche Grundmotive; eine Exklusivität oder rechtliche Markenfreigabe wird nicht behauptet. Keine Änderungen an Spielregeln, Zeiten oder Modulbedienung.

## Version 0.6.3 – Welttexte, Magnetregeln und Kopfzeile

Umgesetzt am 1. Dezember 2026: Eigener Schalter „Texte der Spielwelt anzeigen“ unter „Anzeigen im Detail“. Schaltet die gesamte vorhandene Textgruppe aus Stilbezeichnung, Weltname und Szenenbeschreibung; kein weiteres Arbeitsmodul. Die Anzeige folgt dem Weltwechsel in beiden Grafikstilen, einschließlich Neutral und Lavalampe. Standardmäßig aus; alte Ansichten ohne controls.showWorldName bleiben ohne Namen. Der boolesche Wert gehört zum bestehenden Ansichtssnapshot und damit zu lokalem Speichern, Bibliothek, HTML und Ansichtslink. Bewusst klein gehaltene Überschrift; Stilname und Szenenbeschreibung werden gemeinsam mit dem Namen geschaltet. Browserprüfung: alle Welten, beide Stile, lokaler Neustart, HTML/Link, Altdaten und schmale Ansicht.

Der Welttext-Schalter steuert die vollständige Textgruppe einschließlich Stil und Beschreibung. Die Einstellungs-Kopfzeile mit Schließen-X bleibt innerhalb des scrollbaren Fensters angeheftet; der Schließbutton bleibt auch auf schmalen Geräten erreichbar.

### Ergänzungen der Version 0.6.3

Magnetische Spalten werden für Bewegungen von oben nach unten ausgerichtet, auch bei älteren nach oben gerichteten gespeicherten Kanten. Erstes Ziehen führt die untere Kette mit. Erneuter Klick auf denselben Griff wählt nur das einzelne Modul; gelber Griff und gestrichelter Rand kennzeichnen dies, ohne neue Beschriftung. Herausziehen des obersten Moduls lässt die verbleibende Kette auf dessen Startposition aufrücken; Herausziehen eines mittleren verbindet den unteren Nachbarn direkt mit dem oberen. Einzelauswahl wird nach einer Einzelbewegung oder Klick außerhalb aufgehoben. Fixierte Nachfolger werden nicht mitgezogen. Vorschau, Abbrechen, Rückgängig und Export erhalten die neue Kette. Der Layout-Ladevorgang löst Beziehungen erst nach Einlesen aller Module auf, damit Vorwärtsverweise auf später geladene Ziele erhalten bleiben.

Kopfzeile: einzeilig und schmal, am oberen Rand erreichbar, auch im neutralen Bildschirmschoner. Ausschließlich :fullscreen blendet sie aus; Esc zeigt sie wieder. Menü und Fokuswechsel bleiben erreichbar. Präsentation bietet unabhängig von Vollbild einen Nutzen (Mikrofonbedienung ausblenden, mehr Darstellungsfläche), ist aber nicht für den normalen Betrieb erforderlich. Deshalb aus der Hauptleiste nach „Anzeigen im Detail“ verschoben; der Modus und alte gespeicherte Ansichten bleiben erhalten.

Zusätzliche Browserprüfungen: Gruppenmitnahme, Einzelauswahl, Lückenschluss oben/mittig, umgekehrte Altkanten, feste Nachfolger, Rückgängig/Abbrechen und HTML. Kompakte Kopfzeile auf Desktop/Mobil, tatsächlicher Vollbildeintritt und -austritt im freigegebenen Testbrowser, Bildschirmschoner, Menü und laufende Zeiten.

## Version 0.6.2 – sichtbare Verbindungen und Einschieben

Umgesetzt am 1. Dezember 2026: Verbundene Komponenten aus magnetischen Kanten und bewusst eingebetteten Modulen teilen eine Randfarbe. Getrennte Gruppen verwenden verschiedene Farben. Lose Module behalten ihren normalen Rand. Der zunächst erwogene Ansatz zusätzlicher sichtbarer Statusbeschriftungen wurde vom Nutzer ausdrücklich verworfen; keine „Lose/Verbunden“-Textkacheln ergänzen. Zugängliche Griffnamen bleiben erhalten, Verbindungsdetails sind nur als Griff-Tooltip verfügbar.

Während des Ziehens werden vertikale/horizontale Lücken zwischen Nachbarn erkannt und geöffnet. Die Vorschau wird aus derselben Ausgangsanordnung neu berechnet, um kumulatives Wegschieben zu vermeiden. Ausgerichtetes Einschieben teilt die magnetische Kante in eine neue Kette. Andere unerlaubte Überschneidungen werden durch Ausweichen benachbarter Module aufgelöst, auch bei Größenänderungen und tatsächlicher Fensterverkleinerung. Fehlt seitlich Platz, wird nach unten ausgewichen. Fixierte Nachbarn bleiben stehen. Bereits gespeicherte Anordnungen werden nicht pauschal beim Laden neu gepackt.

Bewusste Vordergrundablage ist ausschließlich auf Spielwelt und Tafel zulässig, nicht auf den kleinen Modulen. Beide großen Module bleiben hinter den kleinen. Neue Einbettungen speichern im bestehenden Layoutformat 2 optional parent.surface:true; x/y beziehen sich dann auf die eigentliche Spiel-/Tafelfläche statt auf die gesamte Box. Dadurch bleiben Kinder bei responsive umbrochenen Tafelwerkzeugen auf der Inhaltsfläche. Alte Elternkoordinaten bleiben lesbar. Ein bloßes Überdecken durch Bewegung eines großen Moduls übernimmt keine fremden Module.

Abbrechen stellt die vollständige Ausgangsanordnung wieder her; Anordnung zurück, lokale Ansicht, Bibliothek, HTML und Link verwenden die bestehenden Speicherwege. Keine neuen fachlichen Arbeitsmodule. Spielregeln, Mikrofon und Zeiten bleiben unverändert. Geprüft werden echte Mausbewegungen, vertikales/horizontales Einschieben, Ränder, Fixierung, Vergrößern, Abbrechen/Rückgängig, Tafeleinbettung, Export und schmale Ansicht sowie die bestehenden Bedienwege. Touch auf tatsächlichen Unterrichtsgeräten bleibt eine Geräteprüfung.

## Version 0.6.1 – Dateiablage und Bildausschnitte

Umgesetzt am 30. November 2026: Retro-Stadt mit rundem Pixelmond und Kratern. Lokale Bilder (PNG/JPEG/WebP/GIF/AVIF bis 12 MB) und PDFs (bis 20 MB) auf die Tafel ziehen; mehrere Dateien werden nacheinander verarbeitet, eine PDF bleibt zur Seitenauswahl geöffnet. Animierte Bilddateien werden als Standbild übernommen. Keine Uploads. Vier sichtbare Eckgriffe skalieren Bilder und PDF-Seiten proportional mit Maus/Touch; Pfeiltasten sind ebenfalls nutzbar.

Zuschneiden öffnet das Original mit einem ziehbaren Auswahlrahmen, Eckgriffen und optionalen Prozentfeldern. Abbrechen verändert nichts. Ganzes Bild und erneutes Anwenden können den Ausschnitt wieder erweitern. Das Bildmodell behält src und ergänzt optional crop mit normalisierten x/y/width/height. Rückgängig, lokale Speicherung, Bibliothek und exportierte Ansichten erhalten die Ausschnitte. Das gespeicherte Original ist die beim Import verkleinerte Bilddatei beziehungsweise die gerenderte PDF-Seite, nicht die ursprüngliche PDF-Datei.

Gezielt geprüft: echte Dateiablage und Maus-Ziehgriffe im Browser, sichtbarer Zuschnitt samt Pixelkontrolle, Abbrechen/Reset/Rückgängig, Wiederherstellung und exportierte Einzeldatei, mobile Breite. Die bestehenden Tafel-, Retro- und Kernprüfungen werden erneut ausgeführt. Reale Touchgeräte bleiben eine Geräteprüfung.

## Version 0.6.0 – Verspielt und eigenständiges Retro

Auf Nutzerauftrag umgesetzt: Die Grafikstile heißen Verspielt und Retro und werden unter Darstellung gewählt. Die bisherigen Schulform-Bezeichnungen sind aus der Oberfläche entfernt. Der verspielte Stil behält seine vorhandenen Szenen. Neutraler Modus und Lavalampe behalten ihre eigene gemeinsame Darstellung.

src/retro.js zeichnet alle fünf Retro-Welten unabhängig vom verspielten Renderer: versunkene Forschungsstation mit Unterwasserleben, nächtliche Hafenstraße, orbitales Dock, topografische RPG-Weltkarte mit Flusstal und eine Waldlichtung in Draufsicht. Eigene begrenzte Paletten, integerbasierte Rechtecke/Polygonraster und Pixel-Sprites ersetzen die frühere bloße Auflösungsreduktion. Bauformen, Wege, Perspektiven und Platzierungen werden nicht aus den verspielten Funktionen übernommen. Ein separates 480×270-Szenenbild wird mit Nearest-Neighbor auf eine native Retro-Zeichenfläche gesetzt; die Oberfläche berücksichtigt Seitenverhältnis und den tatsächlich benötigten Platz der Statusanzeige. Bewegungen laufen in zurückhaltenden Retro-Schritten; reduzierte Bewegung friert die Animation ein. Alle bisherigen sechs Haupt- und sechs Zusatzfreischaltungen sowie Weltaktionen bleiben erhalten. Die verspielten Routinen werden bei einem Retro-Spielweltframe nicht aufgerufen.

Kompositionsprüfung: Korallenbogen links und Riffhöhle rechts bleiben getrennt sichtbar; Gebäude enden vor der freien Hafenstraße; Weltkartenbäume stehen neben den Wegen, der Fluss kommt aus dem nördlichen Gebirgspass und die Brücke quert ihn an einem definierten Übergang; Naturpfade lassen die Bachquerung für freigeschaltete Trittsteine frei. Ereignisfiguren dürfen Wege kreuzen, feste Gebäude und Landschaftsobjekte bleiben räumlich nachvollziehbar.

Kompatibilität: Die historischen internen age-Werte primary/college und die HTML-Kennung age bleiben als Speicheradapter erhalten; neue Spielspeicher und Snapshots ergänzen style: playful/retro. Die sichtbaren Namen sind ausschließlich Verspielt/Retro. Bestehende Bibliotheks-, HTML- und Link-Ansichten bleiben lesbar.

Ein Grafikwechsel ändert keine Konsequenzen mehr. Die beiden bisherigen gespeicherten Profile bleiben unter dem bisherigen Schlüssel klassenampel-penalties-v03 erhalten und sind jetzt ausdrücklich als Profil A/B unter Konsequenzen auswählbar. state.penaltyProfile und das gleichnamige Steuerelement speichern diese unabhängige Auswahl. Bei alten Ansichten ohne penaltyProfile wird sie einmal aus dem früheren age-Wert übernommen; anschließend verändert Grafikumschalten das aktive Profil nicht. Die vollständigen gespeicherten Konsequenzwerte werden wie bisher beim Restore übernommen.

RETRO_ONLY bestätigt alle 65 Ausbaustände, unabhängigen Renderweg ohne verspielte Canvas-Gradienten, Animationen, reduzierte Bewegung, Weltaktionen, unveränderte Punkte und laufende Zeiten, unabhängige Konsequenzprofile, alte Ansichten, HTML/Link und alle fünf Welten auf schmalem Bildschirm. WORLDS_ONLY prüft zusätzlich beide Stile über die bisherigen Weltstufen. Die bisherigen fachlichen Regressionstests werden ebenfalls durchgeführt. Eine neue Prüfung auf realer Schulhardware ist damit nicht behauptet.

## Version 0.5.3 – direkter Fokuswechsel und Tafelwerkzeuge

Umgesetzt auf Nutzerauftrag: Ein Schalter in der nun beim Scrollen erreichbaren Kopfzeile tauscht Tafel und Spielwelt. Das Zielmodul wird sichtbar und auf die obere Hauptposition gesetzt, das andere darunter. Dies ist eine Layoutaktion in der normalen Ansicht, kein separater Tafelmodus. Der Wechsel ist über Layout-Rückgängig umkehrbar und ändert die fachlichen Gruppen nicht. Er darf auch fixierte Hauptmodule bewusst umsetzen; deren Fixierung bleibt anschließend erhalten. Die Auswahl wird über preset mitgespeichert. Bei Fenstergrößenwechsel wird das gewählte Hauptmodul priorisiert neu angeordnet, bis wieder manuell gezogen oder skaliert wird. Mikrofon, Spielrunde und Countdown bleiben beim Wechsel unverändert aktiv.

Die Anzeige der Arbeitsform ist jetzt ein zugänglicher Button. Ein Klick wechselt zyklisch Stillarbeit → Partnerarbeit → Gruppenarbeit und löst denselben change-Weg aus wie die vorhandene Auswahl. Die bestehenden Pegelprofile werden entsprechend angewendet und gespeichert.

Tafel: Schnellfarben und nachträgliche Farbe für Text und Striche, Stift/Textmarker/Kreide/Radierer, Strichstärke auch nach Auswahl, Fett/Kursiv/Unterstrichen, vier Schriftartenoptionen, drei Textausrichtungen, generisches Vergrößern/Verkleinern sowie Vorder-/Hintergrund. Eine Objektauswahl erreicht auch vollständig verdeckte Objekte. Bilder behalten zusätzlich ihren proportionalen Größenregler. Ein gemeinsamer geordneter Layer aus Textfeldern und einzelnen Raster-Canvas-Elementen macht die Reihenfolge auch zwischen Text und Bildern wirksam. Radierstriche maskieren zuvor vorhandene Rasterobjekte; Text wird weiterhin über seine eigenen Werkzeuge geändert. Der eigentliche Tafelcanvas bleibt die Eingabe- und Koordinatenfläche. Die generierten Ebenen werden vor Export entfernt und aus dem Modell rekonstruiert.

Objekte behalten Format version:1. Textfelder können zusätzlich fontFamily, bold, italic, underline und align enthalten; Striche brush (marker/chalk), PDF-Seiten als Bild zusätzlich sourceName. Fehlende Felder älterer Objekte behalten die bisherigen Standardwerte. Undo, Bibliothek, HTML und Link übernehmen die Objektfolge und Eigenschaften.

PDF-Import: lokal bis 20 MB, Seitenauswahl und Vorschau; jede gewählte Seite wird einzeln als JPEG mit maximal 1600 Pixel längster Kante eingefügt. Original-PDF und deren editierbare Text-/Formularstruktur werden nicht gespeichert. Ungültige und passwortgeschützte PDFs zeigen einen Hinweis und ändern die Tafel nicht. Generationen schützen vor überholten Ladevorgängen und Seitenvorschauen. PDF.js 6.5.438 (Mozilla, Apache-2.0) liegt mit Worker und Lizenz unter vendor/pdfjs. Der Build bettet beide Module als Base64 sowie den Lizenztext in ein inertes JSON-Element ein; erst beim Import werden lokale Blob-Module geladen. Es gibt keinen CDN-Abruf und keinen PDF-Upload. Die Einzeldatei ist dadurch etwa 2,7 MB groß. Die vendorte Engine ist keine Lizenzfestlegung für den eigenen Projektcode.

BOARD_PLUS_ONLY prüft den Fokuswechsel bei aktiven Zeiten, echten Klick nach Scrollen, mobile Kopfzeile, Arbeitsformwechsel, Textformatierung, neue Pinsel, Größen- und Ebenenänderungen, echten zweitseitigen PDF-Import, fehlerhafte PDFs, Export/Restore und erneuten PDF-Import aus der lokalen Exportdatei bei abgeschaltetem Netzwerk. MODULES_ONLY und TEXT_INPUT_ONLY bestätigen die bestehenden Foto-/Touch- und Texteingabewege. Weitere fachliche Regressionstests wurden ebenfalls ausgeführt. Reale Schulhardware ist für diese neuen Funktionen weiterhin nicht zusätzlich nachgewiesen.

## Version 0.5.2 – Zeit und Arbeitsauftrag

Auf Nutzerauftrag umgesetzt: Der Aufgaben-Countdown besitzt direkt sichtbare Start-/Pause- und ±1-Minute-Schaltflächen. Anpassungen behalten den laufenden beziehungsweise pausierten Zustand. Die Restzeit wird vor der Änderung anhand der bisherigen Deadline aktualisiert. Verkürzen bis null löst während eines laufenden Countdowns den bestehenden Ablaufalarm einmal aus; Verlängern nach Ablauf bleibt pausiert und setzt den Balken auf den neuen Zeitrahmen. Obergrenze sind weiterhin 180 Minuten. Die Vorgaben 2/5/10/15 Minuten setzen eine neue pausierte Zeit und sind während des Laufens gesperrt.

Ein abschaltbarer progress-Balken zeigt die verbleibende Aufgabenzeit. countdownTotal speichert den Bezugszeitraum; Minutenkorrekturen ändern Zeitbudget und Restzeit gemeinsam. Ältere Ansichten ohne countdownTotal erhalten mindestens den größeren Wert aus Restzeit und eingestellten Minuten. Der Balken besitzt einen zugänglichen Restzeittext.

Die vorhandene Arbeitsform wird im Aufgabenmodul als Symbol plus Text gespiegelt. Ihre Anzeige ist abschaltbar. Ein optionaler aufklappbarer Zusatzauftrag „Fertig? Dann …“ bleibt Teil derselben Aufgabenbox. Die Zusatzanzeige wird unter „Anzeigen im Detail“ eingeschaltet. Snapshot-Feld followUpTask und die Steuerelemente showWorkMode/showFollowUp/showCountdownProgress werden in Bibliothek, HTML und Link übernommen. Für ältere Ansichten gelten Arbeitsform/Balken sichtbar, Zusatzauftrag aus und leer. Einzeländerungen ohne gespeicherte Gesamtansicht werden unter klassenampel-task-extras lokal gehalten.

Bei der Mobil-Sichtprüfung wurde eine vorhandene Konkurrenz zweier Resize-Timer behoben: Der ResizeObserver konnte das automatische Nachordnen nach einem Fenstergrößenwechsel abbrechen. Beide verwenden jetzt unabhängige Timer. Die Fußzeile bleibt bei freier Anordnung unterhalb der Module. Fachliche Gruppen und deren Anzahl bleiben unverändert.

TIME_TASK_ONLY prüft laufende und pausierte Korrektur, Vorgaben und Sperre während des Laufens, Null-/Maximalgrenze, Balken, einmaligen Ablaufalarm, Arbeitsform, Zusatzauftrag, Bibliothek/HTML/Link, ältere Ansichten und überlappungsfreie mobile Neuanordnung. Die bisherigen fachlichen Regressionstests werden ebenfalls ausgeführt. Reale Geräte bleiben durch diesen lokalen Browserlauf nicht zusätzlich geprüft.

## Version 0.5.1 – Ansichtsbibliothek

Implementiert: Mehrere benannte Ansichten direkt in „Ansicht speichern und teilen“ speichern und öffnen. Einträge können umbenannt, nach ausdrücklicher Bestätigung ersetzt und gelöscht werden. Die aktuelle Arbeitsfläche bleibt beim Löschen erhalten. Die letzte Öffnung kann rückgängig gemacht werden. Beim Öffnen werden Spielrunde und Countdown pausiert; ein noch laufender Countdown-Signalton wird gestoppt. Modul- und Tafeldaten werden über ihre bestehenden validierenden Restorewege zur Laufzeit übernommen, ohne Seitenneuladen. Die Freischaltvorschau wird beim Wechsel vollständig zurückgesetzt beziehungsweise wiederhergestellt.

Speicherschlüssel: klassenampel-view-library, Format {version:1, entries:[{id,name,config}]}. Jeder Eintrag enthält einen vollständigen bestehenden Ansichtssnapshot. Der bisherige Schlüssel klassenampel-view bleibt für die zuletzt gespeicherte/geöffnete Ansicht erhalten und wird beim ersten Start ohne Sammlung als „Bisher gespeicherte Ansicht“ übernommen. Fehlgeschlagene Bibliotheksschreibvorgänge ändern die vorhandene Sammlung nicht und zeigen einen Exporthinweis. Sammlung und Namen werden nicht mit HTML oder Link exportiert; diese enthalten ausschließlich die aktuelle Ansicht. Die Sammlung ist geräte- und browserlokal, ohne Cloud-Synchronisierung.

LIBRARY_ONLY bestätigt mehrere Einträge, direktes Öffnen mit Text und Foto/Transparenz, Layout, Welt und Countdown, Öffnen-Rückgängig, Umbenennen, Ersetzen, Löschen, Speicherfehler, Wiederanlauf, Export ohne Bibliotheksliste und Übernahme der bisherigen Speicherung. VERSION5_ONLY, MODULES_ONLY und der vollständige bestehende Edge-Prüflauf waren erfolgreich.

## Version 0.5.0 – Grundlage der aktuellen Implementierung

Veröffentlichung am 27.11.2026 vom Nutzer ausdrücklich genehmigt und erfolgreich durchgeführt: main wurde über die verbundene GitHub-Schnittstelle auf den exakt lokal getesteten Dateibaum aktualisiert. Der Pages-Build für Commit 9f3f3ee86e8cd8666a0ac38eb0ae10aac43ef21b war erfolgreich (Actions-Lauf 45964080959). https://ormondsacker.github.io/klassenampel/ antwortet mit HTTP 200 und dem Titel KlassenAmpel 0.5.0. Die ausgelieferte HTML stimmt bytegenau mit der getesteten Datei überein (Git-Blob 92e6e7060c75e64c501de71992c148cc6ee8255f). VERSION5_ONLY war direkt auf der Live-Seite erfolgreich. Der Nutzer meldete zuvor nach Durchführung des Praxistests keine aufgefallenen Probleme; konkrete Geräte- und Browserangaben wurden nicht genannt.

Nachtrag: Die Bildschirmschoner-Steuerung liegt innerhalb „Spielwelt wählen“ und erscheint ausschließlich bei ausgewähltem Neutral-Modus. Der separate Menüpunkt wurde entfernt. Start wechselt nicht mehr selbstständig aus einer anderen Welt zu Neutral. Der gezielte SCREENSAVER_ONLY-Lauf bestätigt die bedingte Anzeige, Animation, reduzierte Bewegung, Rückwege und HTML-Wiederherstellung.

Am 27.11.2026 auf Nutzerauftrag umgesetzt. Die Oberfläche trägt 0.5.0; der vollständige Ansichtssnapshot ergänzt appVersion. Die angekündigte Vorabbezeichnung 0.5.0-dev.1 wird nicht verwendet.

Es gibt fünf data-board-Gruppen: mainScreen (Spielwelt mit HUD, Fortschritt, Weltaktion und Rundensteuerung), microphone, task, countdown und whiteboard. Die bisher separat beweglichen Status- und Einstellungsbereiche sind feste Bestandteile der Spielgruppe beziehungsweise des zentralen Menüs. Keine Mikrofon-, Spiel-, Countdown-, Konsequenz- oder Weltlogik wurde entfernt.

Das breite Menü enthält Mehrfachauswahl, Unterricht, Darstellung und Speichern/Teilen. Öffnen und Aufklappen verändert die Position der Arbeitsmodule nicht. Tafel ist bei neuer Einrichtung ausgeschaltet und über die Auswahl zugänglich. Aufgabe und Uhr stehen zunächst außerhalb der Szene. Die Tafel besitzt weiterhin Texte, Stift/Radierer, lokale Fotos, Einzellöschen, Undo, unabhängige Fotoskalierung und Objekttransparenz. Texteigenschaften werden bei Auswahl sichtbar.

Die Anordnung packt ganze Gruppen in ein bis drei Spalten. Mindestmaße sichern Lesbarkeit; zu kleine Innenflächen begrenzen eingebettete Module. Seitliches Andocken richtet die Oberkante aus, ohne fremde Höhen zu erzwingen; oben/unten kann die Breite angeglichen werden. Aufgaben-, Countdown- und Tafelgruppen können bewusst in die markierte Spielszene gezogen werden. Andere Überdeckungen erzeugen keine Gruppenzugehörigkeit. Drei Vorlagen ändern die Priorität der Packung. Fixierte Gruppen werden ausgelassen, die übrigen Gruppen darunter angeordnet. Layoutänderungen haben einen eigenen Rückgängig-Verlauf von maximal 20 Schritten. Öffnen von Spielrundendetails vergrößert nicht automatisch die äußere Gruppe; bei begrenzter Höhe bleibt der Inhalt scrollbar.

moduleLayout verwendet Version 2 mit items, appearance, colors, locked, visible, preset und automatic. Version-1-Anordnungen aus 0.4 behalten die unterstützten fünf Modulpositionen; frühere einzelne HUD-, Status- und Einstellungspositionen entfallen zugunsten fester Gruppen. Spielstand, Steuerungswerte und Tafelobjekte bleiben über den bestehenden Ansichtssnapshot erhalten. Der alte Snapshot-Außenrahmen bleibt version:1. HTML-Export entfernt generierte Bedienelemente, setzt die Modulstruktur zurück und rekonstruiert anschließend die gespeicherte Version-2-Anordnung. Der Online-Link bleibt eine Momentaufnahme.

Die Browserprüfung VERSION5_ONLY deckt fünf Gruppen, Menüauswahl, stabile Arbeitsfläche beim Aufklappen, automatische Packung, fixierte Positionen, Akzentfarbe/Transparenz, Einbetten und Mitbewegen, Layout-Undo, HTML/Link, 0.4-Migration und die schmale Ansicht ab. Der bisherige Packtest für 18 unabhängige Teile wurde durch diesen fachlichen Gruppentest ersetzt. Am 27.11.2026 erfolgreich: VERSION5_ONLY, MODULES_ONLY (einschließlich lokalem Foto und simuliertem Touch), TEXT_INPUT_ONLY (echte Maus-/Tastatureingabe), DOCK_TEXT_ONLY, ALARM_ONLY und SCREENSAVER_ONLY. Der vollständige bestehende Edge-Lauf bestätigt zehn animierte Szenen, 360-Pixel-Ansicht, alte Spielstände, Timer, Demo, simuliertes Mikrofon mit Testton, Kalibrierung, Punkte, Konsequenzen und Reset. Reale Unterrichtsgeräte und Veröffentlichung sind weiterhin offen.

## Historie bis einschließlich 0.4

Die folgenden Bestandsaufnahmen und Zwischenstände beschreiben die Entwicklung vor 0.5.0. Bei Widersprüchen hat der aktuelle Abschnitt Vorrang.

## Bestandsaufnahme nach dem Wechsel zu Codex

### Adaptive Anordnung und einzelne Tafelobjekte

Implementiert am 26.11.2026: Magnetisches Andocken gleicht die gemeinsame Kantenlänge an (seitlich Höhe, oben/unten Breite) und führt diese bei Größenänderung nach. Der Fangbereich bleibt 18 Pixel, der Abstand 12 Pixel. Für das erstmalige Andocken werden Größenverhältnisse zwischen 1:2 und 2:1 berücksichtigt; Alt umgeht das Einrasten. Die frühere Ablösung allein wegen einer Größenabweichung ist damit ersetzt.

„Automatisch anordnen“ verteilt sichtbare Hauptmodule mit zwölf Pixel Abstand in ein bis drei Spalten. Es wählt den jeweils niedrigsten verfügbaren Spaltenbereich; Hauptscreen und Tafel dürfen zwei Spalten belegen. Innenmodule werden passend angeordnet. Dies ist eine heuristische Packung, keine mathematisch lückenlose Flächenoptimierung. Solange automatic aktiv ist, führen Fenstergrößenänderungen und aufklappende Einstellungen zu einer neuen Packung. Manuelles Verschieben, Skalieren oder Reset beendet dieses Nachordnen. Der Zustand wird mitgespeichert.

Vollständig eingebettete freie Module erhalten eine gespeicherte parent-Beziehung mit relativen Innenkoordinaten. Beim Bewegen und Skalieren des Elternmoduls folgen sie und werden auf dessen Fläche begrenzt. Native DOM-Kinder bewegen sich bereits mit. Beim Aufnehmen eines größeren Moduls werden geometrisch enthaltene freie Module übernommen; ein herausgezogenes Kind löst sich. Kinder bleiben über der Elternfläche bedienbar. Der Hauptscreen bleibt auf der Hintergrundebene.

Jedes Modul hat unter ◐ eine Hintergrundtransparenz. Tafelobjekte besitzen unabhängig davon eine eigene Transparenz. „Auswahl löschen“ löscht einzelne ausgewählte Fotos, Striche oder Texte; Textfelder haben zusätzlich ×. Fotos besitzen einen proportionalen Größenregler und einen Ziehpunkt unten rechts. Löschen und Skalieren sind rückgängig zu machen. Ältere Objekte ohne opacity werden vollständig deckend übernommen. parent, appearance und opacity werden lokal und im vollständigen Ansichtssnapshot gespeichert und exportiert.

LAYOUT_OBJECTS_ONLY prüft enthaltene Module, überlappungsfreie äußere Packung, automatisches Nachordnen bei schmaler Ansicht und geöffneten Einstellungen, Modultransparenz, unabhängige proportionale Fotoskalierung, Fototransparenz, Einzellöschen für alle Objektarten, Rückgängig, lokale Speicherung und HTML-/Link-Wiederherstellung. DOCK_TEXT_ONLY wurde auf die neue Größenanpassung aktualisiert. Die Sichtprüfung führte zusätzlich zur Innenanordnung auf schmalen Displays. Die Prüfungen verwenden lokalen Edge; reale Unterrichtsgeräte bleiben ungeprüft.

### Leere Flächen nach Modulbewegungen

Nach Rückmeldung zu einer leeren Fläche außerhalb der Module wurde die Platzhalterlogik korrigiert. Der frühere Platz eines bewegten oder skalierten Moduls reserviert keine sichtbare Höhe mehr. Es bleibt nur eine unsichtbare Rückkehrmarke für Reset und Export. Die normale Anordnung rückt nach. Die Texteingabe auf der Tafel wurde zusätzlich über echte Maus- und Tastaturereignisse geprüft.

### Magnetisches Andocken und direkte Tafel-Textfelder

Historischer erster Stand: Gleich große Module konnten an den Außenkanten eines Nachbarn andocken. Ein Fangbereich von 18 Pixeln und eine Größentoleranz von 12 Pixeln unterstützten die Bedienung. Zwischen den Modulen blieben 12 Pixel Abstand. Die gespeicherte Verbindung nannte Nachbar und Kante. Beim Verschieben wurde die Position nachgeführt, bei abweichender Größe die Verbindung gelöst. Diese Größenregel wurde durch die oben beschriebene adaptive Verbindung ersetzt.

Das Andocken ist eine Ergänzung zur freien Platzierung. Das bewusste Anordnen von Modulen über dem Hauptscreen bleibt verfügbar. Andockverbindungen werden im moduleLayout mitgespeichert und exportiert.

Tafeltext wird jetzt in echten, mehrzeiligen Textfeldern direkt auf der Zeichenfläche eingegeben. Ein Feld hat eigene Verschiebe- und Größengriffe. Der frühere Editor oberhalb der Tafel ist entfernt. Textgröße und Farbe werden über die Werkzeugleiste auf das ausgewählte Feld angewendet. Ältere Textobjekte werden beim Öffnen in Textfelder umgewandelt. Breite und Höhe gehören zum gespeicherten Textobjekt.

Beim HTML-Export wird die erzeugte Textfeld-Oberfläche entfernt und nach dem Öffnen aus den gespeicherten Textobjekten rekonstruiert. So entstehen keine doppelten Felder. Zeichnungen, Fotos und Rückgängig bleiben Teil der Tafel.

Der damalige DOCK_TEXT_ONLY bestätigte das äußere Einrasten, Nachführen und die Wiederherstellung aus HTML. Der aktuelle Test erwartet die automatische Größenanpassung. Direkte mehrzeilige Eingabe, Textfeldgröße und duplikatfreier Export wurden ebenfalls geprüft. MODULES_ONLY und der vollständige vorhandene Browserlauf waren erfolgreich.

### Korrektur des Tafelverständnisses am 26.11.2026

Der Nutzer hat die separate Tafelansicht ausdrücklich als Missverständnis korrigiert. Der Stand aus Commit cc6bf7f ist damit als Ansatz verworfen.

Aktuell haben alle 18 Module direkt in der normalen Oberfläche Verschiebe- und Größengriffe. Erst eine manuelle Bewegung oder Größenänderung löst ein Modul aus seinem normalen Layout. Frei platzierte Module können über dem Hauptscreen liegen. Ein separater Modusschalter ist entfernt.

Die Tafel ist ein eigenes Teilmodul für mehrzeiligen Freitext, Stiftzeichnungen, Radierer und lokal eingefügte Fotos. Text und Fotos lassen sich auf der Tafel verschieben. Text kann nach Auswahl bearbeitet werden. Rückgängig und Leeren sind vorhanden. Fotos werden im Browser auf höchstens 1280 Pixel Kantenlänge verkleinert und als JPEG eingebettet. Die Auswahl ist auf PNG/JPEG/WebP bis 12 MB ausgelegt.

src/modules.js ersetzt src/board.js. src/whiteboard.js verwaltet die Tafelobjekte. Die Speicherung verwendet klassenampel-modules und klassenampel-whiteboard sowie die Felder moduleLayout und whiteboard im vollständigen Ansichtssnapshot. Ältere exportierte board-Anordnungen werden beim Wiederherstellen als freie Modulpositionen übernommen.

Die Tafelobjekte werden lokal gespeichert und im HTML-Export eingebettet. Ein Ansichtslink kann die eingebetteten Fotos enthalten und dadurch sehr lang werden. Der Browser-Speicher kann bei mehreren großen Fotos sein Limit erreichen. Dann wird ein Hinweis zum HTML-Export angezeigt. Es gibt keinen Foto-Upload an einen Dienst.

Der korrigierte MODULES_ONLY-Prüflauf deckt allgemeine Verschiebe-/Größenbedienung, Tafeltext, Stiftzeichnung, lokales Foto, Objektbewegung, Leeren/Rückgängig, Speicherung und Wiederherstellung über HTML sowie Link ab. Der vollständige bestehende Browserlauf und der neutrale Bildschirmschoner wurden ebenfalls erfolgreich geprüft. Echte Schulhardware ist weiterhin ungeprüft.

Die folgenden Absätze dokumentieren den zuvor implementierten und anschließend verworfenen separaten Modus.

### Historischer Zwischenstand des separaten Tafelmodus

Ein neuer Tafelmodus stellt eine freie Arbeitsfläche mit 17 eigenständig verschiebbaren Modulen bereit. Dazu gehören Hauptscreen, Aufgabe, Countdown, Ampelstatus, Spielstand, Entdeckungen, Mikrofon-/Spielrundensteuerung, Weltwahl und sämtliche Einstellungsblöcke.

Module lassen sich mit Maus, Touch oder Pfeiltasten verschieben und am unteren rechten Griff vergrößern. Die Module können direkt über dem Hauptscreen angeordnet werden. Der Hauptscreen bleibt als Hintergrundebene hinter den übrigen Modulen. Auf schmalen Displays ist die mindestens 960 Pixel breite Arbeitsfläche scrollbar.

Die bisherige normale Darstellung wird beim Beenden wiederhergestellt. Eine laufende Spielrunde und der unabhängige Countdown werden beim Moduswechsel nicht pausiert. Die Tafelansicht hat eigene normalisierte horizontale Koordinaten, vertikale Positionen, Größen und Ebenen. Sie wird unter klassenampel-board lokal sowie als board-Objekt im Ansichtssnapshot gespeichert.

src/board.js verwaltet diese Anordnung. Beim HTML-Export werden die tatsächlich verschobenen DOM-Elemente in der exportierten Kopie zuerst in ihre normale Struktur zurückgesetzt. Nach dem Laden wird der gespeicherte Tafelzustand wiederhergestellt. Dadurch bleiben die bisherigen Startabläufe und älteren Ansichten kompatibel.

Offene Details-Bereiche werden ergänzend nach Kennung gespeichert. Der ältere positionsbezogene Exportwert wird für die Rückwärtskompatibilität weiterhin gelesen. Die Normalansicht behält die bisherige Innen-/Außenplatzierung von Aufgabe und Uhr.

Der gezielte BOARD_ONLY-Prüflauf bestätigte alle registrierten Module, Platzierung über dem Hauptscreen, Verschieben mit Maus und simuliertem Touch, Tastatur, Größenänderung, fortlaufende Spielrunde, Speichern, HTML-Export, Ansichtslink und Rückkehr. Der vollständige vorhandene Browserlauf und die Bildschirmschonerprüfung waren ebenfalls erfolgreich. Eine echte interaktive Schultafel wurde dabei nicht verwendet.

### Zusammenführung des Projekts am 26.11.2026

Phase 1 der Roadmap wurde auf Nutzerauftrag umgesetzt. Das bestehende lokale Git-Repository unter `work/klassenampel/` ist jetzt der maßgebliche Entwicklungsort.

| Bestandteil | Neuer Ort relativ zur Repository-Wurzel |
| --- | --- |
| Unveränderte fünf Quellcodedateien | src/ |
| Buildskript mit angepassten Verzeichnispfaden | scripts/build.cjs |
| Vorhandener Browserprüflauf mit angepasstem HTML-Pfad | tests/browser-check.cjs |
| Fertige App für GitHub Pages | index.html |
| README, AGENTS, PROJECT und ROADMAP | Repository-Wurzel |

Die Zusammenführung übernimmt den Funktionsstand unverändert. Die fünf Quellcodedateien und die gebaute HTML werden per SHA-256 mit dem vorherigen Stand verglichen. Die Referenz der HTML ist `c49839e528e52396a0978dde8d3be194c16d698bbfb9f7cae62393aae9913fe0`.

Build und Prüfskript erhalten ausschließlich die für den neuen Aufbau erforderlichen Pfadanpassungen. Eine .gitignore schließt Testprofile, generierte Bilder und Test-HTML aus. Eine .gitattributes hält Textdateien mit LF-Zeilenenden reproduzierbar.

Die alten Quellen direkt in work bleiben außerhalb des Repositorys als Vergleich erhalten. Weitere Entwicklung erfolgt in src. Ein lokaler Ausgangscommit sichert diesen Stand. GitHub-main und Pages bleiben bis zu einem gesonderten Veröffentlichungsauftrag auf ihrem bisherigen Stand.

Für die Zusammenführung wurden der vollständige Browserlauf sowie ALARM_ONLY, LAVA_ONLY, SCREENSAVER_ONLY, PREVIEW_ONLY, BACKGROUND_ONLY, FONTS_ONLY, CITY_ONLY und WORLDS_ONLY im neuen Repository-Aufbau erfolgreich ausgeführt. Der Hashvergleich bestätigt die bytegenaue Erhaltung aller fünf Quelldateien und der gebauten HTML.

Beim parallelen Start der Zusatzprüfungen griff der Lavalampe-Prüflauf einmal auf eine noch nicht geladene Seite zu. Die unveränderte Einzelprüfung war anschließend erfolgreich. Dies ist eine Grenze der festen Wartezeiten im Prüfharness und bleibt ein Wartungspunkt für Phase 2.

### Gesamtbewertung

Die Anwendung ist eine funktionsreiche, lokal lauffähige Basis. Der aktuelle vollständige Edge-Prüflauf und sechs ergänzende Prüfmodi sind erfolgreich. Der nächste Schwerpunkt ist ein gemeinsamer, versionierter Entwicklungsstand mit reproduzierbaren Prüfungen und anschließender Erprobung auf Unterrichtsgeräten.

| Bereich | Befund am 26.11.2026 | Einordnung |
| --- | --- | --- |
| Funktionen | Fünf Spielwelten, Neutral, Bildschirmschoner, Raketen-Lavalampe, Aufgabenmodule, Timer, Signalton, Export und Vorschau im Code vorhanden | Implementiert |
| Spielmechanik | Mikrofon-/Demo-Eingabe, Punkte, 30er-Freischaltungen und Konsequenzen im Gesamtlauf erfolgreich | Aktuell lokal geprüft |
| Build | Aus den Quellen zusammengesetzte HTML stimmt exakt mit outputs/index.html überein | Reproduzierbar |
| Syntax | app.js, classroom.js und worlds.js bestehen node --check | Aktuell geprüft |
| Quellorganisation | Quellen, Build, Prüfskript, HTML und Dokumente im lokalen Repository zusammengeführt | Phase 1 umgesetzt |
| Agentenanweisungen | AGENTS.md liegt an der Repository-Wurzel | Umgesetzt |
| GitHub main | HEAD ist weiterhin 4fc5bbc vom 15.11.2026 und enthält nur README.md sowie eine ältere index.html | Lokale Erweiterungen dort nicht enthalten |
| Zielgeräte | Neuester Stand noch nicht auf realer Schultafel und mehreren mobilen Browsern nachgewiesen | Geräteabnahme offen |
| Schulische Freigabe | Bundesland, konkrete Einsatzbedingungen und Datenschutzfreigabe weiterhin unbekannt | Klärung offen |

### Heute erneut geprüfte Abläufe

Der vollständige vorhandene Edge-Prüflauf endete mit Exitcode 0. Er prüft unter anderem animierte Weltansichten, 360-px-Darstellung, alte Spielstände, Timer, Demo, simuliertes Mikrofon mit Testton, Kalibrierung, Punkte, Konsequenzen und Reset.

Zusätzlich endeten diese sechs gezielten Prüfmodi jeweils mit Exitcode 0.

| Modus | Schwerpunkt |
| --- | --- |
| ALARM_ONLY | Dreiklang einmalig bei Ablauf, stumm ohne Ton, Pause und Export der Option |
| LAVA_ONLY | Bewegung, Lautstärkefarben über Demo, Export, Mobilansicht und reduzierte Bewegung |
| SCREENSAVER_ONLY | Animation, reduzierte Bewegung, Rückkehr und HTML-Export |
| PREVIEW_ONLY | Freischaltungsvorschau in fünf Welten ohne Scoreänderung und Wiederherstellung |
| BACKGROUND_ONLY | Zeit und Demo-Punkte ohne Animationsframes, Pause und Countdown-Ende |
| FONTS_ONLY | Schriftart, drei Größen, Zurücksetzen und Übernahme per HTML/Link |

Diese Prüfungen verwenden einen automatisierten lokalen Edge und teilweise virtuelle Zeit bzw. ein simuliertes Audiogerät. Das bestätigt keine Hörbarkeit auf realen Lautsprechern, keine Mobilgeräte-Mikrofonfreigabe und keinen langfristigen Standbybetrieb. Ein neuer visueller Durchgang über jede Weltstufe wurde heute nicht zusätzlich durchgeführt.

### Abgleich mit GitHub

Der verbundene GitHub-Zugang wurde ausschließlich lesend verwendet. main zeigt auf den vollständigen Commit 4fc5bbc8caab1606cf81bfc5db75e2b1f661efc3.

Der Remote-Baum enthält README.md mit 65 Byte und index.html mit 48243 Byte. Die lokale Ausgabe hat 101659 Byte. Ihre Git-Blob-Kennung ist 662e7218e8c11a0702275528183ef02a5290bfb0, die Remote-HTML hat 55cdefcecdc18a133e8aa503eeb5f30ded0fe889.

Damit ist bestätigt, dass der lokale Entwicklungsstand und die index.html auf main voneinander abweichen. Die tatsächlich veröffentlichte GitHub-Pages-Seite und ihre Konfiguration wurden heute nicht geprüft. Eine Aussage zum ausgelieferten Live-Stand bleibt deshalb offen.

### Prioritäten aus der Bestandsaufnahme

1. Erledigt ist die Zusammenführung von Quellen, HTML und Dokumentation im lokalen Repository. Dieser Stand ist die neue Ausgangsbasis.
2. Die erfolgreichen Prüfungen als wiederholbare Ausgangsbasis sichern und den Prüfharness portabler machen.
3. Speicher-/Export-Randfälle, lange Zeitlücken und die Wechselwirkung zwischen Signalton und Mikrofon gezielt untersuchen.
4. Touch, Mikrofon, Hintergrundbetrieb und Signalton auf den tatsächlich eingesetzten Unterrichtsgeräten abnehmen.
5. Danach gezielte visuelle Feinarbeit und erst anschließend zusätzliche Produktfunktionen auswählen.

Die ausführliche Arbeitsreihenfolge mit Abnahmekriterien steht in ROADMAP.md. Die folgenden Kapitel dokumentieren den funktionalen Stand und die Entwicklungsgeschichte.

## Statusbegriffe

| Kennzeichnung | Bedeutung |
| --- | --- |
| Implementiert | Im aktuellen lokalen Code vorhanden |
| Verbindlich beschlossen | Vom Nutzer ausdrücklich gefordert und weiterhin gültig |
| Offen | Umsetzung, Entscheidung oder Prüfung steht noch aus |
| Idee | Vorschlag ohne verbindlichen Entwicklungsauftrag |
| Unklar / möglicherweise veraltet | Aus den verfügbaren Informationen nicht zuverlässig feststellbar |

„Implementiert“ beschreibt den lokalen Stand. Veröffentlichung, Gerätefreigabe und Rechtskonformität folgen daraus nicht.

## Projektidentität und Herkunft

- Name ist KlassenAmpel.
- Die Oberfläche heißt weiterhin Version 0.4, obwohl nach der ersten 0.4-Ausgabe zahlreiche Erweiterungen entstanden sind.
- Ausgangsprojekt ist das im Gespräch benannte Repository `OrmondSacker/klassenampel`.
- Ursprünglicher Referenzchat war „Klassenampel Entwickeln“, Kennung `6af991ab-daf4-83eb-892f-1e8a34393c94`.
- Die erste Überarbeitung basierte auf der damaligen 0.3-HTML aus dem Repository.
- Der Nutzer berichtete vor dieser Weiterentwicklung bereits von funktionierendem Mikrofonzugriff auf Android über GitHub Pages.
- Aktueller lokaler Referenzcheckout unter `work/klassenampel/` hat bei dieser Übergabe HEAD `4fc5bbc8caab1606cf81bfc5db75e2b1f661efc3`, Commitdatum 2026-11-15, Nachricht „Add files via upload“.
- In einer früheren Sitzung wurde ein anderer Remote-HEAD gelesen. Die Entwicklungsgeschichte und Aktualisierung dieses Checkouts wurden hier nicht rekonstruiert.
- Am 26.11.2026 wurde main erneut gelesen. Dort liegt weiterhin der genannte Commit mit einer älteren HTML. Ein möglicherweise abweichender Live-Deployment-Stand wurde nicht geprüft.

## Architektur

Die Anwendung ist eine statische, eigenständig ausführbare HTML-Datei. Es gibt keine Anwendungskonten, Datenbank oder serverseitige App-Logik.

Die bearbeitbaren Quellen liegen im Repository unter `src/` und bestehen aus HTML, CSS und fünf JavaScript-Dateien. `scripts/build.cjs` fügt zuerst `worlds.js`, danach `app.js`, `classroom.js`, `modules.js` und schließlich `whiteboard.js` in die HTML ein.

- `worlds.js` definiert den Weltkatalog und zeichnet mit Canvas 2D. Die Stadt verwendet `bauhausCity`, vier weitere Spielwelten `sculptedWorld`, die Lavalampe `lavaLamp`.
- `app.js` verwaltet Messung, Ampel, Rundenstatus, Score, Konsequenzen und Vorschau.
- `classroom.js` verwaltet Aufgabenfeld, Countdown, Signalton, Layout, Schrift, Bildschirmschoner und Ansichtsexport.
- `modules.js` ergänzt die allgemeine Verschiebe- und Größenbedienung aller Module.
- `whiteboard.js` verwaltet Freitext, Stift-/Radiererstriche und lokale Fotos.
- `window.klassenampel.snapshot()/restore()` ist die Schnittstelle für Spielzustände.
- `window.classroomView.snapshot()/exportHtml()` stellt Ansichts-Snapshot und HTML-Export bereit.

Canvas-Grafiken entstehen im Browser aus Formen und Berechnungen. Es werden keine Bildpakete oder externen Assets nachgeladen.

## Implementierte Ansichten

| Kennung | Ansicht | Stand |
| --- | --- | --- |
| `aquarium` | Aquarium | Lichtstrahlen, Blasen, Sand, Felsen, zusammenhängendes Riff und schwimmende Tiere |
| `city` | Städtebau | Bauhaus-inspirierte Flachdachbauten, Fensterbänder, räumliche Seitenflächen, Straßen und Stadtpark |
| `space` | Weltraum | Ringplanet, Mondlandschaft, verbundene Basen, Satelliten und Flugbewegung |
| `fantasy` | Fantasy | Bergtal, dort entspringender Fluss, Burg, Pilzdorf, Brücken, Kristalle, Tor und Drache |
| `nature` | Natur | Waldlichtung, Obstbaum, Blumen, Bach, Teich, Bienen, Fuchs und Baumhaus |
| `neutral` | Neutral | Ruhige Fläche, optional langsam bewegte dezente Formen |
| `lava` | Lavalampe | Raketenförmige alte Lavalampe mit Metallspitze, Glasreflexen, Standfuß und fließender Masse |

Für Grundschule wird glatt und freundlich gezeichnet. Berufskolleg verwendet eine reduzierte Canvas-Auflösung und pixelige Darstellung. Lavalampe bleibt in beiden Unterrichtsmodi glatt.

Die Betriebssystemeinstellung für reduzierte Bewegung wird berücksichtigt. Dann steht die Bewegung still. Die Ampelfarbe der Lavalampe kann weiterhin reagieren.

## Mikrofon und Ampel

Implementiert ist lokale Messung über `getUserMedia` und Web Audio. Der Analyser verwendet 2048 Zeitbereichssamples. Aus dem RMS-Wert entstehen ein relativer Pegel von 0 bis 100 und eine geglättete Ampelfarbe.

- Verstärkung ist zwischen 1 und 12 in 0,5er-Schritten einstellbar. Vorgabe ist 5.
- Fünf Sekunden Kalibrierung erfassen den Grundpegel. Der gespeicherte Basiswert dieser Sitzung ist 65 Prozent des gemessenen RMS-Mittels.
- Stillarbeit verwendet zunächst Grenzwerte 35 und 65.
- Partnerarbeit verwendet 48 und 78.
- Gruppenarbeit verwendet 60 und 88.
- Grün gilt unter der unteren Grenze, Gelb zwischen den Grenzen, Rot ab der oberen Grenze.
- Demo bietet feste Zustände Grün, Gelb und Rot. Die Demo und das echte Mikrofon schließen sich gegenseitig aus.
- Unterbrochene, stumme oder beendete Mikrofontracks werden berücksichtigt.
- Der Pegel ist relativ und nicht als geeichter Dezibelwert zu behandeln.

Die Lavalampe verwendet dieselbe Ampelfarbe mit weichen Farbübergängen. Ohne aktuelle Eingabe ist ihre Farbe gedämpft blaugrau. Ihre Farbsteuerung funktioniert auch ohne gestartete Spielrunde.

## Spielrunde und Fortschritt

Verbindlich beschlossen und implementiert sind folgende Regeln.

- Eine Spielrunde wird ausdrücklich gestartet. Mikrofonstart allein startet sie nicht.
- Eine Runde lässt sich pausieren, fortsetzen oder zurücksetzen.
- Wählbare Dauer sind 5, 10, 15, 20, 30, 45 und 60 Minuten. Anfangswert ist 15 Minuten.
- Bei laufender Runde und Grün gibt es einen Punkt pro Sekunde. Bruchteile grüner Sekunden werden gesammelt.
- Gelb und Rot stoppen das Sammeln. Der Rundentimer läuft weiter.
- Eine Entdeckung entspricht jeweils 30 Punkten. Die sichtbare Zahl ergibt sich aus `floor(score / 30)`.
- Score wird auf maximal 999999 begrenzt.
- Weltwechsel und Altersmoduswechsel verwenden denselben gemeinsamen Score. Es gibt keine getrennten Spielstände je Welt.
- Neue Runde nach Ablauf setzt den Rundentimer und die Rundenzähler zurück. Punkte bleiben erhalten.
- „Zurücksetzen“ mit Bestätigung setzt auch den Score und damit die Weltelemente zurück.
- Grünzeit wird als Anteil an der verstrichenen Rundenzeit angezeigt.

Neutral und Lavalampe blenden Spielobjekte, Entdeckungsbereich und Punkteanzeigen aus. Wenn eine Runde weiterläuft, bleibt die Spielrechnung im Hintergrund aktiv. Dies ist der tatsächliche Codezustand. Eine abweichende Regel für diese beiden Ansichten wurde nicht ausdrücklich beschlossen.

## Alle dauerhaften Freischaltungen

Für die fünf Spielwelten gibt es je zwölf dauerhafte Stufen. Beide Unterrichtsmodi verwenden dieselbe Reihenfolge.

| Punkte | Aquarium | Städtebau | Weltraum | Fantasy | Natur |
| --- | --- | --- | --- | --- | --- |
| 30 | Clownfisch | Wohnhaus | Ringplanet | Zauberturm | Obstbaum |
| 60 | Korallengarten | Bäckerei | Mondbasis | Pilzdorf | Blumenwiese |
| 90 | Qualle | Stadtpark | Satellit | Kristallhain | Teich |
| 120 | Schildkröte | Schule | Observatorium | Burg | Bienenstock |
| 150 | Schatztruhe | Rathaus | Komet | Drache | Fuchs |
| 180 | Mantarochen | Hochhaus | Raumstation | Sternentor | Baumhaus |
| 210 | Seegraswiese | Straßenlaternen | Landebaken | Weglaternen | Frühlingsblüten |
| 240 | Korallenbogen | Stadtbäume | Mondkrater | Pilzlichtung | Gewässerpflanzen |
| 270 | Perlenpfad | Zebrastreifen | Sternbild | Kristallbrücke | Trittsteine |
| 300 | Muschelbank | Marktstände | Eisfeld | Burgbanner | Wilder Kräutergarten |
| 330 | Riffhöhle | Brunnen | Frachtkapseln | Drachennest | Fuchsbau |
| 360 | Leuchtplankton | Lichterkette | Nordlicht | Sternenpfad | Glühwürmchen |

Nach zwölf dauerhaften Stufen entstehen keine weiteren permanenten Objekte. Die numerische Zahl der Entdeckungen kann dennoch weiter steigen.

## Weltaktionen und manuelle Vorschau

| Welt | Aktion |
| --- | --- |
| Aquarium | Fischschwarm rufen |
| Städtebau | Stadtlichter einschalten und zusätzlichen Abendverkehr zeigen |
| Weltraum | Flugmanöver mit Leuchtspur |
| Fantasy | Drachenzeichen senden |
| Natur | Schmetterlinge locken |

Diese Aktionen sind per Schalter jederzeit verfügbar. Bei regulärem Fortschritt werden sie bei 180 und 360 Punkten sowie anschließend alle 30 Punkte ausgelöst. Sie dauern ungefähr 6,2 Sekunden.

Unter „Freischaltungen ansehen“ lassen sich eine leere Welt und die Stufen 1 bis 12 auswählen. Die Vorschau zeigt die gewählte Ausbaustufe und verändert den Score nicht. „Aktueller Spielstand“ beendet sie. Ein Weltwechsel beendet ebenfalls die aktuelle Vorschau.

Die Vorschau wird beim vollständigen Ansichtsexport als Spielzustandsfeld `previewCount` übernommen. Neutral und Lavalampe haben keine Freischaltungsvorschau.

## Konsequenzmodul

Das Modul ist optional und abschaltbar. In einer frischen Installation ist es aktuell eingeschaltet.

| Einstellung | Vorgabe | Auswahl |
| --- | --- | --- |
| Durchgehend Rot | 5 Sekunden | 3, 5 oder 10 Sekunden |
| Stärke | Mittel | Mild 5, Mittel 15, Streng 30 Punkte |
| Schutzpause | 20 Sekunden | 10, 20 oder 30 Sekunden |
| Punktabzug | Ein | Separat abschaltbar |
| Weltrückschritt | Ein | Separat abschaltbar |

Profile werden je Altersmodus gespeichert. Nach einer Konsequenz startet die Schutzpause. Bei anhaltendem Rot kann danach erneut eine Konsequenz folgen. Gelb oder Grün unterbricht den durchgehenden Rotzähler.

Weltrückschritt funktioniert über den Score. Bei mindestens einer Entdeckung wird nötigenfalls so viel abgezogen, dass die zuletzt erreichte 30er-Schwelle unterschritten wird. Wenn beide Optionen aktiv sind, gilt der größere erforderliche Abzug, keine Addition beider Beträge.

Beispiel bei 45 Punkten und mittlerer Stärke mit Weltrückschritt sind 16 Punkte Abzug nötig. Der Score fällt auf 29 und die erste Entdeckung verschwindet. Ohne Weltrückschritt wären es 15 Punkte Abzug auf 30.

Die letzte Konsequenz kann einmal rückgängig gemacht werden. Der verlorene Betrag wird auf den dann aktuellen Score addiert, sodass inzwischen gewonnene Punkte erhalten bleiben.

## Aufgabe, Uhr und modulare Bedienung

- Das Aufgabenfeld erlaubt bis zu 2000 Zeichen und speichert den Text lokal.
- Der Aufgaben-Countdown ist unabhängig von der Spielrunde, benötigt kein Mikrofon und bietet 1 bis 180 ganze Minuten.
- Start, Pause, Neustart und Neusetzen sind vorhanden.
- Ein Pfeil klappt das jeweilige Modul ein oder aus.
- Ziehen am Griff positioniert die Module innerhalb der Spielwelt. Loslassen außerhalb verschiebt sie in den Bereich oberhalb der Welt.
- Die Position wird relativ zur Weltgröße gespeichert und an die verfügbaren Grenzen angepasst.
- Pointer Events unterstützen Maus und Touch. Tatsächliche Touchtests auf Schulhardware sind nicht dokumentiert.
- Pfeiltasten können Module innerhalb der Welt verschieben. Ein Tastaturweg zum Wechsel zwischen Innen- und Außenbereich ist bislang nicht implementiert.
- Aufgabe, Countdown, HUD und Entdeckungsbereich können separat ein-/ausgeblendet werden.
- „Positionen zurücksetzen“ setzt die Innenkoordinaten zurück. Es setzt aktuell weder Einklappzustände noch Außenplatzierung zurück.
- Die Weltüberschrift ist visuell verborgen. Die Weltwahl erfolgt im ausklappbaren Menü.

Schriftarten sind Systemschrift, Arial, Verdana, Georgia und Consolas. Die tatsächliche Verfügbarkeit ist geräteabhängig.

Die Oberfläche bietet 12 bis 24 px, der Aufgabentext 12 bis 48 px und der Countdown 20 bis 96 px. Die Uhr wird bei schmalem Modul zusätzlich an die verfügbare Breite angepasst, damit die Zeit in einer Zeile bleibt.

## Countdown-Signalton

Die zuletzt umgesetzte Nutzeranforderung ist der Ton beim Ablauf des Aufgaben-Countdowns.

- Der Ton ist ein kurzer, aufsteigender Dreiklang aus Web-Audio-Sinusoszillatoren.
- Frequenzen sind 659,25 Hz, 830,61 Hz und 987,77 Hz.
- Der Ton wird beim Übergang einer laufenden Uhr auf null einmal ausgelöst.
- In „Uhr einstellen“ ist „Signalton bei Ablauf“ standardmäßig eingeschaltet und abschaltbar.
- Pause, stummer Ablauf und wiederholtes Rendern lösen keine zusätzlichen Töne aus.
- Neusetzen oder Stummschalten beendet einen gerade vorbereiteten bzw. laufenden Alarm.
- Die Einstellung wird lokal und im vollständigen Ansichtsexport gespeichert.
- Die Audiofreigabe wird beim Start der Uhr vorbereitet. Browserrichtlinien, stummgeschaltete Geräte und suspendierte AudioContexts können die Ausgabe verhindern.
- Ein Signalton am Ende der Spielrunde wurde nicht ausdrücklich angefordert und ist nicht implementiert.

## Hintergrundbetrieb

Verbindliches Ziel ist das Weiterlaufen bei Tabwechsel.

Die Spielrechnung wird durch ein 100-ms-Intervall und zusätzlich aus dem Animationszyklus angestoßen. Verstrichene Rundenzeit verwendet `performance.now()`. Die Darstellung verwendet `requestAnimationFrame`. Ein bloßer Sichtbarkeitswechsel pausiert die Runde nicht.

Der Aufgaben-Countdown verwendet eine mit `Date.now()` berechnete Deadline und aktualisiert die Anzeige alle 200 ms sowie beim Sichtbarkeitswechsel.

Für echte Mikrofonbewertung werden im aktuellen Code nur Abstände von höchstens zwei Sekunden zwischen Rechenschritten berücksichtigt. Bei längeren Lücken laufen die Rundenzeit und der Countdown weiter, ohne dafür im Nachhinein Lautstärkebewertungen zu erfinden. Demo-Grün kann deterministisch auch größere Zeitlücken aufholen.

Beim tatsächlichen Verlassen der Seite über `pagehide` wird das Mikrofon beendet und eine laufende Runde pausiert. Geschlossener Browser oder Gerätestandby sind damit nicht als dauerhaft messender Betrieb zugesichert.

## Präsentation, Bildschirmschoner und Lavalampe

Präsentationsmodus blendet Bedienbereiche aus und vergrößert die Welt. Browser-Vollbild wird angeboten, wenn die Fullscreen-API verfügbar ist.

„Neutraler Bildschirmschoner“ wechselt zu Neutral, schaltet die langsame Hintergrundbewegung ein und nutzt eine bildfüllende, reduzierte Oberfläche. Aufgabe und Uhr folgen ihren Modulzuständen. Der Rückweg erfolgt über ↩ oder Escape. Bildschirmschonerzustand wird im Ansichtsexport übernommen.

Die Lavalampe ist ein eigener Modus. Sie simuliert Wachs mit zusammenfließenden Feldern, einem unteren Reservoir, langsam aufsteigenden Massen, schmalen Verbindungen und Tropfen. Die Verformung variiert zwischen zäher und flüssiger Wirkung. Dies ist eine visuelle Näherung und keine physikalisch validierte Flüssigkeitssimulation.

Die Farbe folgt dem Signal mit weichem Übergang. Die Form mit Metallspitze, Glasreflexen und Standfuß wurde vom Nutzer ausdrücklich als alte Raketen-Lavalampe gewünscht.

Der dedizierte Bildschirmschoner-Schalter aktiviert momentan ausschließlich Neutral. Lavalampe kann mit dem vorhandenen Präsentationsmodus gezeigt werden. Ein eigener Lavalampe-Bildschirmschoner-Schalter wurde nicht beschlossen.

## Speicherung und Übertragung

| localStorage-Schlüssel | Inhalt |
| --- | --- |
| `klassenampel-v02` | Welt, Altersmodus, Arbeitsform und Score |
| `klassenampel-penalties-v03` | Konsequenzprofile für Grundschule und Berufskolleg |
| `klassenampel-task` | Aufgabentext |
| `klassenampel-layout` | Relative Innenpositionen der beiden Module |
| `klassenampel-module-state` | Eingeklappt / außerhalb je Modul |
| `klassenampel-fonts` | Schriftart und Schriftgrößen |
| `klassenampel-view` | Ausdrücklich gespeicherter vollständiger Ansichtssnapshot |
| `klassenampel-countdown-sound` | Signalton an / aus |
| `klassenampel-modules` | Frei platzierte Module, Größen und Ebenen |
| `klassenampel-whiteboard` | Freitext, Zeichnungen und eingebettete Tafel-Fotos |

Die alten Schlüssel mit v02 und v03 werden aus Kompatibilitätsgründen weiterverwendet.

Vollständige Ansichten verwenden Schema `version: 1`. Sie enthalten Aufgabe, Layout, Modulzustände, gewählte Bedieneinstellungen, Countdownrestzeit, Spielzustand, Präsentations-/Bildschirmschonerzustand und eine positionsbezogene Liste geöffneter Details-Bereiche.

Reihenfolge beim Öffnen ist Ansichtslink `#ansicht=...`, dann eingebetteter JSON-Block `viewConfig`, dann lokal gespeicherte vollständige Ansicht. Ohne vollständige Ansicht werden einzelne lokale Einstellungen verwendet.

Der HTML-Export klont das aktuelle Dokument und bettet den Snapshot als JSON ein. Das Zeichen `<` wird beim Einbetten maskiert. Die exportierte Datei enthält die App selbst und kann unabhängig geöffnet werden.

Der Online-Link speichert denselben Snapshot URL-kodiert im Fragment. Er bietet keine Zugriffskontrolle. Jede Person mit dem vollständigen Link kann den enthaltenen Aufgabentext lesen. Der Fragmentinhalt gehört zum geteilten Link, auch wenn er bei einem normalen HTTP-Aufruf nicht als URL-Pfad zum Server übertragen wird.

Beim Wiederherstellen werden beide Timer pausiert übernommen. Mikrofonberechtigung, aktive Audioverbindungen und Demobetrieb werden nicht übertragen.

Nicht enthalten sind unter anderem die Mikrofonkalibrierung, aktive Gerätereferenzen, der grüne Sekundenbruchteil und eine noch rückgängig machbare Konsequenz. Der vollständige Export enthält die gerade sichtbare Konsequenzkonfiguration, nicht ausdrücklich alle separat gespeicherten Altersprofile.

Es gibt keine Live-Synchronisierung und keinen direkten Upload aus der App. Der Nutzer kann die exportierte HTML selbst als Website veröffentlichen.

## Bekannte Grenzen und prüfbedürftige Stellen

### Bestätigte Grenzen

1. Eine gespeicherte Gesamtansicht hat beim nächsten Start Vorrang vor einzelnen inzwischen geänderten lokalen Einstellungen. Für die neueste Gesamtansicht erneut „Ansicht speichern“ verwenden.
2. Ältere exportierte Ansichten speichern offene Details-Bereiche nur nach DOM-Reihenfolge. Neue Exporte verwenden zusätzlich stabile Kennungen. Sehr alte Exporte können bei geänderter Struktur weiterhin abweichende Bereiche öffnen.
3. Rundenreset löscht keine Aufgabentexte, Schriftprofile oder vollständigen gespeicherten Ansichten.
4. Alle Module können nun aus dem normalen Layout gelöst und frei positioniert werden. Bei älteren gespeicherten Ansichten kann zunächst weiterhin die frühere Aufgaben-/Uhrplatzierung verwendet werden.
5. Beliebige manuelle Platzierung kann Aufgabe und Uhr wieder über Inhalte der Welt legen. Es gibt keine allgemeine automatische Kollisionsvermeidung für Benutzerpositionen.
6. Der neutrale Modus und die Lavalampe verbergen Punkte, deaktivieren aber keine bereits laufende Spielrechnung.
7. Anzeige und numerische Anzahl der Entdeckungen können nach Stufe 12 weiter wachsen, obwohl die dauerhafte Grafik bei zwölf Stufen endet.
8. Hintergrundverarbeitung und Audio sind von Browser- und Betriebssystembedingungen abhängig.
9. Die aktuelle lokale HTML ist auf dem geprüften GitHub-main nicht enthalten. Eine abweichende Live-Veröffentlichung, Datenschutzfreigabe, reale Schultafeltests und erneute Android-Prüfung der neuesten Version sind nicht nachgewiesen.

### Aus dem Code abgeleitete Prüfpunkte

Diese Punkte wurden nicht als Nutzerfehler reproduziert und sollen zunächst gezielt geprüft werden.

- Bei großen nachgeholten Zeitschritten kann die Punktelogik mehrere 30er-Schwellen gleichzeitig überschreiten, aber nur ein Freischaltungsereignis auslösen.
- Langer Demo-Rot-Zeitsprung holt nicht zwangsläufig jede zwischenzeitliche Konsequenz einzeln nach.
- Ein sichtbarer Signalton kann bei offenem Mikrofon selbst in die Lautstärkemessung eingehen. Eine automatische Unterdrückung dafür gibt es nicht.
- Wiederherstellung setzt controls über change-/input-Ereignisse. Das kann auch lokale Profile aktualisieren und bei aktiver Tonoption Audiofreigabe anstoßen.
- Testen, ob anstehende Alarmfreigaben bei mobilen Browsern oder im Hintergrund zuverlässig abgeschlossen bzw. korrekt abgebrochen werden.
- Wiederholte Wechsel von Seitenzuständen, bfcache und sehr langsame Geräte benötigen eine gezielte Hintergrund-/Audio-Prüfung.
- Der Prüfharness verwendet einen fest kodierten Edge-Pfad, temporäre Profile und teilweise eine virtuelle Zeit. Er ist noch keine portable CI-Testsuite.

## Grafische Entscheidungen und zurückgewiesene Zwischenstände

1. Erste Emojireihen wirkten statisch und unausgereift. Dauerhafte Bewegung und zusammenhängende Welten wurden gewünscht.
2. Auch die ersten selbst gezeichneten Objektreihen wirkten zusammenhanglos. Szenen bekamen gemeinsame Landschaften, Wege und Aktionen.
3. Die Bauhaus-Stadt wurde ausdrücklich positiv bewertet. Diese Richtung führte anschließend zur Überarbeitung der anderen vier Welten.
4. Fantasy wurde wiederholt wegen überlappender Objekte kritisiert. Kristalle stehen inzwischen einzeln, Pilzhäuser mit Abstand, der Drachenflug liegt über der Burg.
5. Der Fantasy-Fluss passte zunächst nicht zu den Bergen. Er beginnt jetzt schmal in einem Bergsattel und wird zum Vordergrund hin breiter.
6. In der Stadt wurden die Fahrbahn höher im Bild angeordnet, Marktstände und Fußgänger zurückgesetzt und eine überlappende hintere Querstraße entfernt.
7. Der Wunsch nach „Screens speichern“ meinte vollständige Ansichten auf anderen Geräten. Die zwischenzeitliche PNG-Galerie wurde entfernt.
8. Textschalter zum Einklappen und Heraussetzen wurden durch Pfeile und Drag-and-drop ersetzt.
9. Die erste Lavalampe füllte die ganze Fläche mit Blasen. Der Nutzer verlangte danach ausdrücklich die aktuelle klassische Raketenform und zähen Wachsfluss.

Alte PNG-Vorschauen in `outputs/` können diese Entwicklung nur teilweise abbilden. Die aktuelle HTML ist maßgeblich.

## Prüfstand

In der Entwicklung wurden gezielte lokale Edge-Prüfungen durchgeführt.

- Kernregeln, Timer, Konsequenzen und Rückgängigfunktion.
- Alte Spielstände, lokale Speicherung und Reset.
- Aufgabenmodul, Countdown, Layoutwechsel, Einklappen und Drag-and-drop mit Maus.
- HTML-Export, Ansichtslink und Wiederherstellung.
- Schriftgrößen, Schriftart und Zurücksetzen.
- Hintergrundlogik ohne sichtbare Animationsframes.
- Fünf Spielwelten in beiden Grafikstilen, mehrere bzw. alle Freischaltstufen und 360-px-Ansicht.
- Manuelle Vorschau, neutraler Bildschirmschoner und reduzierte Bewegung.
- Lavalampe, Demo-Farbwechsel, Raketenform und Export.
- Dreiklang genau einmal bei Countdown-Ende, Stummschaltung, Pause und Export der Toneinstellung.

Frühere Mikrofontests mit einem simulierten Gerät und definiertem Testton waren erfolgreich. Ein damaliger zusätzlicher Gesamtlauf blieb bei der simulierten Freigabe hängen. Bei der Bestandsaufnahme am 26.11.2026 lief der vollständige vorhandene Prüflauf einschließlich simuliertem Mikrofon erfolgreich durch. Der reale Mikrofonbetrieb der neuesten Gesamtversion auf Android, Prowise, iOS und verschiedenen Schulbrowsern wurde weiterhin nicht nachgewiesen.

Beim Signalton wurden die erzeugten Audioereignisse im Browser geprüft. Ein erfolgreicher Test bestätigt nicht die Lautstärke und Hörbarkeit an realen Schullautsprechern.

## Datenschutzgespräch

Der Nutzer fragte nach schulischer Zulässigkeit. Der geprüfte App-Code verarbeitet den Pegel lokal, enthält keine Tonaufzeichnung, Spracherkennung, Benutzerkonten, externen Analyseprogramme oder Übertragung der Mikrofonwerte.

Aufgabentexte und Einstellungen liegen jedoch im Browser und in Exporten bzw. Links. Für diese Inhalte besteht keine automatische Löschfrist. Das Mikrofon bleibt bei Tabwechsel aktiv, solange der Browser dies erlaubt.

Bei Onlinehosting fallen Verbindungsdaten beim Hoster an. GitHub beschreibt die Speicherung von Besucher-IP-Adressen für GitHub Pages. Ein lokales HTML vermeidet diesen Hostingaufruf.

Das Bundesland und eine schulische Datenschutzfreigabe sind unbekannt. NRW wurde im Gespräch nur als bedingtes Beispiel behandelt. Daraus darf keine allgemeine Nutzungserlaubnis abgeleitet werden.

Weiterführende Quellen aus der damaligen Prüfung sind die [DSGVO](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A32016R0679), [Medienberatung NRW](https://www.medienberatung.schulministerium.nrw.de/de/themen/datenschutz_1/datenschutz_und_informationssicherheit.html) und [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Bei einer rechtlichen Einsatzentscheidung die aktuellen Vorgaben erneut prüfen.
