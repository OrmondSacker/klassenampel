# Weiterentwicklung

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


Stand ist der 27. November 2026. Diese Roadmap wurde nach der Bestandsaufnahme in Codex priorisiert. Sie unterscheidet bestehende Nutzeranforderungen, empfohlene Wartungsarbeiten und unverbindliche Ideen.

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

## Zuletzt umgesetzte Nutzeranforderungen

### Version 0.6.0 – unabhängige Grafikstile

„Verspielt“ und „Retro“ ersetzen die Schulform-Bezeichnungen. Alle fünf Retro-Spielwelten besitzen neue, unabhängige Pixel-Kompositionen und Animationen. Der bisherige Ansatz, dieselbe Welt nur mit weniger Auflösung darzustellen, ist verworfen. Grafikstil und Konsequenzprofil sind entkoppelt; beide alten Profile und gespeicherte Ansichten bleiben nutzbar.

Alle 13 Fortschrittsstände jeder Retro-Welt und beide Stile werden visuell beziehungsweise im Browser geprüft. Weiterer Grafikfeinschliff soll auf konkrete Beobachtungen auf den Unterrichtsgeräten reagieren; neue Welten oder neue Spielregeln sind nicht Teil dieses Auftrags.

### Version 0.5.3 – Tafel und Spielwelt direkt wechseln

Direkter Fokus-Schalter, klickbare Arbeitsform, erweiterte Text-/Pinselwerkzeuge, Objektskalierung und echte Ebenen sowie lokale PDF-Seitenauswahl sind umgesetzt. Keine separate Tafelansicht und keine neue Spielmechanik. PDF-Seiten werden als Bilder gespeichert, nicht als editierbare PDF-Dokumente.

Weiterhin offen: längere Performanceprüfung mit sehr vielen Tafelobjekten und komplexen/ungewöhnlichen PDFs auf den tatsächlichen Schulgeräten. Automatische PDF-Texterkennung, Cloud-PDF-Verwaltung und Import kompletter umfangreicher Dokumente sind nicht Bestandteil des Auftrags.

### Version 0.5.2 – Unterrichtskomfort

Das bestätigte Viererpaket aus Timer-Schnellbedienung, visueller Restzeit, sichtbarer Arbeitsform und optionalem Zusatzauftrag ist umgesetzt. Kein neues Arbeitsmodul und keine neue Spielregel. Vorgaben und Abschaltoptionen befinden sich bei der Uhr beziehungsweise unter „Anzeigen im Detail“. Bei der Prüfung wurde zusätzlich das automatische Nachordnen nach Fenstergrößenwechseln korrigiert.

Die weiteren Vergleichsideen (Vorlagenstart ohne alten Spielstand, komplette Sammlung übertragen, ruhiger Beamerbetrieb, sichtbares Klassenziel, Stundenphasen und Geräteauswahl) sind weiterhin Vorschläge und nicht Teil dieses Auftrags.

### Version 0.5.1 – gespeicherte Inhalte wieder öffnen

Die benannte lokale Ansichtsbibliothek mit Öffnen, Öffnen-Rückgängig, Umbenennen, Ersetzen, Löschen und Übernahme bisheriger Speicherungen ist umgesetzt und geprüft. Cloud-Synchronisierung und die Übertragung einer kompletten Sammlung sind weiterhin keine implementierten Funktionen.

### Version 0.5.0 umgesetzt

Der am 27.11.2026 bestätigte Entwurf ist lokal implementiert: fünf fachliche Arbeitsmodule, zentrales Menü mit Mehrfachauswahl, fest gruppierte Spielanzeigen und Rundensteuerung, ruhige Menübedienung, semantische automatische Anordnung, bewusste Innenplatzierung, drei Layoutvorlagen, Fixierung, Layout-Rückgängig und zentrale Farbe/Transparenz. Die endgültig gewünschte Versionsnummer 0.5.0 ersetzt den früheren Vorschlag 0.5.0-dev.1.

Version-1-Anordnungen aus 0.4 werden auf die unterstützten fünf Gruppen migriert; Einzelpositionen der bisherigen Status- und Einstellungsfelder entfallen. Funktionen und Spielstände bleiben erhalten. VERSION5_ONLY, die betroffenen fachlichen Zusatzprüfungen und der vollständige bestehende Edge-Lauf waren am 27.11.2026 erfolgreich.

Am 27.11.2026 abgeschlossen: Nutzer-Praxistest ohne gemeldete Auffälligkeiten und genehmigte Veröffentlichung auf GitHub Pages mit erfolgreichem Build, Dateivergleich und Live-Browserprüfung. Weiterhin offen: dokumentierte Geräte-/Browserangaben und Verhalten sehr großer Tafel-Fotosammlungen auf Mobilgeräten. Unterschiedliche Farbvoreinstellungen und eine interaktive Layoutvorschau vor dem Anwenden sind mögliche spätere Ideen. Mathematisch lückenlose Packung ist kein zugesagtes Ziel.

### Historischer Zwischenstand 0.4

Adaptive magnetische Kanten, Nachführen von Innenmodulen, „Automatisch anordnen“ für Haupt- und Innenmodule, Modul-Hintergrundtransparenz sowie einzelnes Löschen, proportionale Fotogröße und Objekttransparenz auf der Tafel sind lokal implementiert. Speicherung und HTML-/Link-Wiederherstellung sind geprüft. Die aktive automatische Anordnung reagiert auf Bildschirmbreite und geöffnete Einstellungen, bis wieder manuell verschoben oder skaliert wird. Die reale Bedienung auf Unterrichtsgeräten bleibt Teil der Geräteabnahme; eine Veröffentlichung ist noch offen.

## Empfohlene Reihenfolge ab jetzt

Die Bestandsaufnahme bestätigt einen erfolgreichen lokalen Gesamtlauf und sechs erfolgreiche gezielte Prüfmodi. Die bearbeiteten Quellen liegen jedoch außerhalb des lokalen Git-Checkouts, und auf GitHub-main steht eine ältere HTML. Daraus ergibt sich die folgende Reihenfolge. Sie ist ein Vorschlag für die nächsten Arbeitsaufträge und löst selbst keine Veröffentlichung aus.

### Phase 1 – Einen maßgeblichen Projektstand schaffen

Status ist am 26.11.2026 auf Nutzerauftrag umgesetzt. Quellen, Build, vorhandene Prüfungen, fertige HTML und Dokumentation sind im lokalen Repository `work/klassenampel/` zusammengeführt. Die Entwicklung erfolgt ab jetzt unter `src/`. AGENTS.md liegt an der Repository-Wurzel, generierte Browserdaten sind ignoriert.

Die folgende Aufgabenliste beschreibt den Umfang dieser erledigten Phase.

Priorität ist hoch. Diese Phase sollte vor neuen Produktfunktionen erfolgen.

- Aktuelle Quellen aus work, aktuelle index.html und die vier Projektdokumente kontrolliert in den Repository-Stand übernehmen.
- AGENTS.md an der Repository-Wurzel platzieren.
- Entwicklungscode, auslieferbare HTML und Prüfdateien nachvollziehbar anordnen. Bestehende Buildpfade bei einer Umordnung gezielt aktualisieren.
- Temporäre Browserprofile, erzeugte Testseiten und Zwischenstände vom Versionsverlauf ausschließen.
- Einen überprüfbaren Ausgangscommit mit aktueller Dokumentation erstellen.

Abnahme ist erreicht, wenn ein frischer Checkout die aktuelle HTML erzeugt, die Agentenanweisungen am richtigen Ort liegen und die bekannten Prüfwege dokumentiert sind.

Der Repository-Abgleich und die lokale Übernahme sind erledigt. Die Versionierung erfolgt als lokaler Ausgangscommit. Ein Push oder Pages-Deployment gehört zur späteren Veröffentlichungsphase.

### Phase 2 – Die Prüfungen verlässlich wiederholbar machen

Priorität ist hoch und baut auf dem gesicherten Ausgangsstand auf.

- Erfolgreichen Gesamtlauf und die sechs heute verwendeten Zusatzprüfungen als Baseline festhalten.
- Prüflauf übersichtlich in Spielregeln, Module/Export, Audio und Grafik aufteilen.
- Edge-Pfad und gegebenenfalls Browserwahl konfigurierbar machen.
- Browserprofile und temporäre Ausgaben eindeutig dem jeweiligen Prüflauf zuordnen.
- Aussagekräftige Zeitlimits und Fehlermeldungen für Mikrofon-/Audiofreigaben erhalten.

Abnahme ist erreicht, wenn die beschriebenen Prüfungen aus einem frischen Checkout nachvollziehbar laufen und Fehler einem konkreten Bereich zugeordnet werden können. CI ist eine mögliche spätere Ergänzung, bisher keine Nutzeranforderung.

### Phase 3 – Gezielte Zuverlässigkeitsarbeit

Priorität ist hoch bis mittel. Erst reproduzieren und dann die konkrete Ursache beheben.

| Thema | Nächster Arbeitsschritt | Abnahmekriterium |
| --- | --- | --- |
| Gespeicherte Ansichten | Vorrang einer Gesamtansicht gegenüber späteren Einzeländerungen testen und gewünschtes Verhalten festlegen | Beim Neustart gehen bewusst gespeicherte Änderungen nachvollziehbar auf |
| Geöffnete Einstellungen | Positionsliste der details-Bereiche durch stabile Kennungen ersetzen und ältere Exporte berücksichtigen | Neue oder verschobene Bereiche öffnen nach Restore weiterhin korrekt |
| Hintergrundzeit | Große Zeitlücken über mehrere Freischalt-/Konsequenzschwellen testen | Verhalten ist konsistent und bewertet keine ungemessenen Geräusche |
| Countdown und Mikrofon | Signalton bei offenem Mikrofon auf echter Hardware beobachten | Eigener App-Ton verursacht keine unbeabsichtigte Unterrichtskonsequenz oder wird transparent behandelt |
| Exportumfang | Beide Alters-Konsequenzprofile und fehlende Felder älterer Ansichten gezielt prüfen | Übernommene Einstellungen sind vollständig beschrieben und rückwärtskompatibel |
| Module | Reset, Außenplatzierung, Einklappen und Tastaturbedienung prüfen | Module bleiben erreichbar und der Reset entspricht einer klaren Beschreibung |

Dies sind überwiegend aus dem Code abgeleitete Risiken. Die Bestandsaufnahme hat dafür noch keine neuen reproduzierten Produktfehler bestätigt.

### Phase 4 – Abnahme im Unterrichtskontext

Diese Phase sichert die bestehenden Anforderungen auf den tatsächlichen Geräten ab.

- Mit der konkret eingesetzten interaktiven Tafel bzw. dem Unterrichtsrechner testen.
- Zusätzlich ein tatsächlich verwendetes Mobilgerät prüfen.
- Mikrofonberechtigung, Grundpegel, Tabwechsel, Lautsprecher und Touch-Drag-and-drop über die normalen Bedienelemente testen.
- Einen HTML-Export und einen Ansichtslink auf einem zweiten Gerät öffnen.
- Datenschutz- und Gerätevorgaben der zuständigen Schule klären.

Abnahme ist erreicht, wenn ein kurzes Geräteprotokoll Browser, Betriebssystem, Mikrofon, Lautsprecher und die beobachteten Ergebnisse festhält. Gerätestandby und Browser-Suspendierung bleiben ausdrücklich zu beschreibende Grenzen.

Die Zielgeräte und schulischen Rahmenbedingungen wurden bisher nicht vollständig benannt. Diese Angaben werden vor der realen Geräteabnahme benötigt.

### Phase 5 – Grafikfeinschliff und kontrollierte Veröffentlichung

- Weltstufen, Flugbahnen, Straßen, Flüsse und frei platzierte Module auf den Zielauflösungen visuell kontrollieren.
- Besonders Aquarium als gestalterische Referenz sowie die zuletzt kritisierten Fantasy- und Stadtbereiche beachten.
- Erst nach lokalem und gerätebezogenem Prüfergebnis eine Veröffentlichung des maßgeblichen Stands durchführen.
- Die tatsächlich veröffentlichte GitHub-Pages-Seite nach dem Deployment prüfen.

Abnahme ist erreicht, wenn freigegebene Quelle, gebaute Datei und geprüfte Live-Version zusammengehören. Eine weitere Versionsnummer wird bewusst festgelegt. Dafür existiert bislang keine Nutzerentscheidung.

Zusätzliche Funktionen aus der Ideenliste erst anschließend nach Nutzerpriorität auswählen.

## Verbindlich beschlossen und bereits umgesetzt

Diese Anforderungen gelten weiter und sind bei jeder Weiterentwicklung zu erhalten.

- Fünf lebendige Spielwelten mit Cartoon-/Pixel-Art-Unterscheidung.
- Lokale Mikrofonmessung, Ampel, Rundenzeit, Punktesystem und sichtbarer Fortschritt.
- Abschaltbares Konsequenzmodul mit Vorgaben 5 Sekunden Rot, mittlere Stärke und 20 Sekunden Schutzpause.
- Aufgabenfeld, unabhängiger Countdown und ausklappbare Einstellungen.
- Pfeile zum Einklappen, Drag-and-drop zum Verschieben innerhalb und außerhalb der Spielwelt.
- Modulare Sichtbarkeit und anpassbare Schrift.
- Vollständige Ansichten speichern, als eigenständige HTML exportieren und online per Ansichtslink aufrufen.
- Weiterlaufen bei Tabwechsel.
- Neutraler Modus, dezenter neutraler Bildschirmschoner und eigene Lavalampe.
- Manuelle Vorschau aller zwölf Freischaltungen je Spielwelt.
- Bauhaus-Stadt und überarbeitete übrige Welten.
- Bereinigte Fantasy-Überlappungen, Fluss mit Talbezug und freigelegte Stadtstraße.
- Raketen-Lavalampe mit zähem bis flüssigem Wachsfluss und Lautstärkefarbe.
- Kurzer Signalton beim Ablauf des Aufgaben-Countdowns.
- Allgemein frei verschiebbare und skalierbare Module in der normalen Ansicht, einschließlich Platzierung über dem Hauptscreen.
- Eigenständiges Tafel-Teilmodul für Freitext, Zeichnungen und lokale Fotos.
- Magnetisches Andocken gleich großer Module an den Außenkanten und direkt bearbeitbare Textfelder innerhalb der Tafel.

Es ist keine eindeutig noch unimplementierte, ausdrücklich beschlossene neue Produktfunktion aus dem bisherigen Verlauf bekannt. Die Umsetzung der genannten Anforderungen hat technische Grenzen und noch offene Prüfungen, die in PROJECT.md beschrieben sind.

## Verbindliche Qualitätsziele mit weiterer Prüfung

Diese Punkte ergeben sich aus bereits bestehenden Nutzeranforderungen. Sie sind keine Zusage, Browser- oder Betriebssystemgrenzen technisch vollständig aufheben zu können.

| Priorität | Aufgabe | Erkennbares Ergebnis |
| --- | --- | --- |
| Hoch | Hintergrundbetrieb auf den tatsächlich eingesetzten Geräten prüfen | Timer laufen beim Tabwechsel korrekt, Mikrofonunterbrechungen sind erkennbar, fehlende Messungen erzeugen keine erfundenen Bewertungen |
| Hoch | Countdown-Signal auf realer Unterrichtshardware prüfen | Nach bewusstem Start ertönt einmalig der Ton, Stummschaltung und Pause funktionieren |
| Hoch | Drag-and-drop mit Touch prüfen | Module lassen sich auf Mobilgerät und Tafel zuverlässig ein-/auslagern und bleiben erreichbar |
| Hoch | Neueste Gesamtversion im Zielbrowser testen | Mikrofon → Ampel → Spielrunde → Fortschritt → Konsequenz funktioniert über die normalen Bedienelemente |
| Mittel | Visuelle Abnahme aller fünf Welten auf Zielauflösungen | Keine unbeabsichtigten Objekt-, Straßen- oder Flugbahnüberlappungen in allen zwölf Stufen |
| Mittel | Export und Link auf einem zweiten echten Gerät prüfen | Aufgabe, Schrift, Module, Vorschau, Tonoption und pausierte Zeiten werden korrekt übernommen |
| Mittel | Rückwärtskompatibilität alter exportierter Ansichten prüfen | Fehlende neuere Einstellungen erhalten sinnvolle Standards |

## Technische Prüfliste aus dem aktuellen Code

Diese Aufgaben sind als Wartungskandidaten dokumentiert. Umfang und Reihenfolge sollten sich nach dem nächsten Auftrag und reproduzierten Fehlern richten.

- Vor einem späteren Update erneut prüfen, ob GitHub-main seit dem bestätigten Abgleich vom 26.11.2026 geändert wurde.
- Erledigte Phase 1 beibehalten. Neue Dateien entsprechend der Struktur src/scripts/tests einordnen und erzeugte Testdaten weiterhin ausschließen.
- Die Bedeutung von „Positionen zurücksetzen“ bei außerhalb platzierten oder eingeklappten Modulen klären.
- Neue Ansichten verwenden seit dem Tafelmodus zusätzlich Kennungen für offene Details-Bereiche. Die Wiederherstellung sehr alter Exporte weiter prüfen.
- Prüfen, wie eine gespeicherte Gesamtansicht und später einzeln geänderte Einstellungen beim nächsten Laden zusammenwirken sollen.
- Nachgeholte große Zeitintervalle für mehrere Freischaltungen und Konsequenzen testen.
- Prüfen, ob der Countdown-Ton vom offenen Mikrofon erfasst wird und dadurch unerwünschte Spielkonsequenzen entstehen.
- Datenspeicher- und Exportumfang für beide Alters-Konsequenzprofile prüfen.
- Die numerische Anzeige „Entdeckungen“ nach zwölf dauerhaften Stufen verständlich halten.
- Einen Tastaturweg zum Platzieren außerhalb der Welt erwägen, da bisher nur die Bewegung innerhalb per Pfeiltasten möglich ist.
- Den historischen Gesamttest auf den aktuellen Stand bringen und die gezielten Prüfmodi klar trennbar halten.
- Browserpfad, temporäre Profile und eventuelle Aufräumarbeiten des Prüfharness portabler machen.

## Datenschutz und Veröffentlichung

Offen ist die konkrete schulische Einordnung. Bundesland, zuständige Schule, genehmigtes Gerät, Hosting und verantwortliche Datenschutzstelle wurden nicht abschließend genannt.

Vor einer behaupteten schulischen Freigabe sind diese Angaben und die tatsächlichen Datenflüsse im vorgesehenen Betrieb zu prüfen. Die bisherige Codeprüfung ersetzt diese Freigabe nicht.

Der Nutzer hat bislang keine eigene Datenschutzerklärung, ein Löschkonzept oder einen bestimmten Hostinganbieter außerhalb des bestehenden GitHub-Pages-Wegs verbindlich beauftragt.

GitHub-main enthält am 26.11.2026 eine ältere HTML. Die neueste lokale Ausgabe wurde dort nicht gefunden. Die Pages-Konfiguration und Live-Seite wurden nicht geprüft. Deployment bleibt eine gesondert zu überprüfende Tätigkeit.

## Unverbindliche Ideen

Die folgenden Möglichkeiten sind Vorschläge für spätere Entscheidungen und bisher keine beauftragten Funktionen.

- Ein eigener Knopf zum vollständigen Löschen lokaler Aufgaben, Ansichten und Profile.
- Benannte Ansichtsvorlagen für mehrere Unterrichtsphasen.
- Weitere dauerhafte Ausbaustufen nach den vorhandenen zwölf.
- Zusätzliche Auswahl für Signalton oder Lautstärke des Countdowns.
- Ein eigener Lavalampe-Bildschirmschoner.
- Import einer separat gespeicherten Konfigurationsdatei.
- Automatische Kollisionshinweise für frei platzierte Aufgaben- und Uhrmodule.
- Eine verständlichere Trennung zwischen aktivem Spielfortschritt und ruhigen Ansichten.

Geräteübergreifende Live-Synchronisierung, Schülerkonten, Cloudspeicherung, Multiplayer, Benotung oder individuelle Verhaltensprofile wurden nicht als Ziele festgelegt. Solche Funktionen würden neue fachliche und datenschutzrechtliche Entscheidungen erfordern.

## Langfristige Richtung

Aus dem bisherigen Nutzerfeedback ergibt sich als gemeinsames Ziel eine optisch ausgereifte, zuverlässige und ruhig bedienbare Unterrichts-App. Die Bauhaus-Stadt und das Aquarium sind akzeptierte gestalterische Referenzen. Auch bei weiteren Erweiterungen sollen die Welten zusammenhängend wirken, die Bedienung modular bleiben und die Übertragung als eigenständige HTML möglich sein.

Eine nächste Versionsnummer, feste Veröffentlichungstermine, Budget, Lizenz, verbindliche Browser-Mindestversionen oder ein Migrationsplan zu einem Framework wurden nicht beschlossen.

## Nicht erneut vorschlagen

- Die entfernte Screenshot-/PNG-Galerie als Lösung für den Ansichtsexport.
- Textkacheln zum Einklappen oder Heraussetzen von Aufgabe und Uhr.
- Automatische Tabwechsel-Pause als Standard.
- Reine Emojireihen oder unverbundene Objektansammlungen als fertige Spielwelt.
- Die alte flächige Blasenanimation anstelle der gewünschten Raketen-Lavalampe.
- Eine hintere Stadtquerstraße ohne kollisionsfreien Entwurf.
- Einen separaten Tafelmodus. Dieser Ansatz wurde ausdrücklich korrigiert und durch allgemeine Modulbedienung plus Tafel-Teilmodul ersetzt.
- Pauschale Aussagen über eine bereits vorliegende Datenschutzfreigabe oder eine bereits erfolgte Veröffentlichung.
