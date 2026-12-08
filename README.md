# KlassenAmpel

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


Version 0.11.0. Die bisherige Version 0.4 wurde in fünf zusammengehörige Arbeitsmodule und ein zentrales Menü überführt.

Die KlassenAmpel ist eine deutschsprachige Web-App für den Unterricht. Sie verbindet eine Mikrofon-Lautstärkeampel mit einer Spielrunde, gemeinsamem Fortschritt, Aufgabenfeld und unabhängigem Aufgaben-Countdown. Sie richtet sich an unterschiedliche Lerngruppen und soll auf Unterrichtsrechnern, interaktiven Tafeln sowie mobilen Geräten nutzbar sein.

Bilder und PDFs können direkt auf die Tafel gezogen werden. Bild auswählen und an einem der vier Eckgriffe proportional skalieren. Unter „Objekte & Text gestalten → Zuschneiden“ lässt sich ein Ausschnitt aufziehen oder genau in Prozent einstellen. „Ganzes Bild“ stellt den Originalausschnitt wieder her; erst „Zuschnitt anwenden“ übernimmt die Änderung. PDF-Seiten werden weiterhin einzeln ausgewählt.

Verbundene Module erkennt man an derselben Randfarbe. Lose Module behalten ihren normalen Rand; es gibt dafür keine zusätzlichen Textanzeigen. Beim Einschieben zwischen zwei Module öffnet sich die Lücke schon während des Ziehens. Kleine Module können einander nicht überlagern. Nur die beiden großen Flächen (Tafel und Spielwelt) nehmen bewusst abgelegte Module vor sich auf; eingebettete Module werden mitgeführt. Fixierte Nachbarn bleiben stehen. „Anordnung zurück“ nimmt die gesamte Verschiebung zurück.

Unter „Einstellungen → Anzeigen im Detail → Texte der Spielwelt anzeigen“ lassen sich Stilbezeichnung, Weltname und Szenenbeschreibung gemeinsam ein- und ausblenden. Die Textgruppe ist zunächst ausgeblendet und gehört zur gespeicherten/exportierten Ansicht.

Das Schließen-X bleibt beim Scrollen innerhalb der Einstellungen sichtbar.

Die Kopfzeile ist eine schmale, beim Scrollen erreichbare Leiste; im App-Vollbild verschwindet sie (Esc beendet Vollbild). Der optionale Präsentationsschalter liegt jetzt unter „Anzeigen im Detail“. Er blendet unter anderem die Mikrofonbedienung aus und ist für die normale Nutzung nicht erforderlich.

Magnetische Spalten: Beim ersten Ziehen nimmt ein Modul unten angeheftete Module mit. Nach erneutem Klick auf denselben Bewegungsgriff ist nur dieses Modul ausgewählt (gelber Griff, gestrichelter Rand). Beim Herausziehen rücken die übrigen zusammen. Ein Klick außerhalb beendet die Einzelauswahl; nach einer Einzelbewegung gilt wieder die normale Gruppenbewegung. Fixierte Nachbarn bleiben stehen.

## Übergabe lesen

- [AGENTS.md](AGENTS.md) enthält die verbindlichen Projektvorgaben und die Präferenzen des Nutzers.
- [PROJECT.md](PROJECT.md) beschreibt Entscheidungen, aktuelle Implementierung, Regeln, Datenhaltung und bekannte Grenzen.
- [ROADMAP.md](ROADMAP.md) unterscheidet verbindliche offene Anforderungen, technische Prüfaufgaben und unverbindliche Ideen.

Die Dokumentation basiert auf dem bisherigen Gespräch und den tatsächlich vorhandenen lokalen Dateien. Seit dem 27.11.2026 werden die freigegebenen Versionen auf GitHub Pages veröffentlicht. Die aktuelle Bestandsaufnahme steht am Anfang von PROJECT.md, die daraus abgeleitete Arbeitsreihenfolge am Anfang von ROADMAP.md.

## Sofort ausprobieren

Öffne die mitgelieferte [index.html](index.html) in einem aktuellen Browser. Die ausgelieferte App besteht aus dieser einen HTML-Datei. CSS, JavaScript und Grafikberechnung sind darin enthalten. Die App benötigt zur Laufzeit keine installierten Pakete und lädt selbst keine externen Medien oder Schriftdateien.

1. Öffne „Einstellungen“. Wähle unter Darstellung eine Spielwelt.
2. Starte für einen ersten Test die Demo. Grün, Gelb und Rot lassen sich dort manuell setzen.
3. Starte zusätzlich eine Spielrunde, wenn Punkte und Rundenzeit laufen sollen.
4. Trage eine Aufgabe ein und stelle den separaten Aufgaben-Countdown ein. Start/Pause und ±1 Minute sind direkt erreichbar. Unter „Uhr einstellen“ gibt es Vorgaben für 2, 5, 10 und 15 Minuten sowie einen abschaltbaren Restzeitbalken. Die Vorgaben sind während des Laufens gesperrt; ±1 Minute erhält den laufenden oder pausierten Zustand.
5. Wähle im Menü die sichtbaren Arbeitsmodule. Aufgabe und Uhr stehen zunächst neben der Spielwelt; am Griff lassen sie sich auch in die Szene ziehen.

Die Arbeitsform erscheint bei der Aufgabe als Symbol mit Text. Unter „Einstellungen → Anzeigen → Anzeigen im Detail“ kannst du sie ausblenden und den Zusatzauftrag „Fertig? Dann …“ einschalten. Der Zusatzauftrag ist innerhalb der Aufgabenbox aufklappbar und wird mitgespeichert.

In der Kopfzeile tauscht „Tafel im Mittelpunkt“ beziehungsweise „Spielwelt im Mittelpunkt“ beide Module direkt. Der Schalter bleibt beim Scrollen erreichbar und führt zur oberen Arbeitsfläche zurück. Runde, Mikrofon und Countdown werden dabei nicht pausiert.

Die Arbeitsform bei der Aufgabe lässt sich per Klick durch Stillarbeit, Partnerarbeit und Gruppenarbeit wechseln. Dabei werden dieselben Pegelprofile wie bei der bisherigen Auswahl unter Unterricht angewendet.

Die fünf Arbeitsmodule sind Spielwelt, Lautstärkeampel, Aufgabe, Countdown und Tafel. Punkte, Rundenrestzeit, Fortschritt, Weltaktion und Rundensteuerung bleiben fest im Spielmodul. Einstellungen besitzen keine eigenen Verschiebegriffe. Die Tafel lässt sich im Menü zuschalten.

„Einstellungen“ enthält eine Mehrfachauswahl der Arbeitsmodule sowie Unterricht, Darstellung und Speichern/Teilen. Das Menü bleibt bei mehreren Auswahlklicks geöffnet. Änderungen an aufgeklappten Einstellungen verschieben die Arbeitsfläche nicht.

Arbeitsmodule lassen sich am Griff ⠿ bewegen und am Pfeil ↘ skalieren. Griffe erscheinen bei Auswahl, Hover oder Tastaturfokus und bleiben auf Touchgeräten sichtbar. „⋯“ öffnet die zentralen Eigenschaften für Akzentfarbe, Hintergrundtransparenz und Positionsfixierung. „Positionen zurücksetzen“ stellt die normale Anordnung wieder her.

„Automatisch anordnen“ verteilt ausschließlich ganze Gruppen in ein bis drei Spalten und passt sie bei Fenstergrößenänderung an. Innenmodule bleiben bei ihrem Elternmodul. Die Vorlagen „Spielwelt im Mittelpunkt“, „Aufgabe & Uhr“ und „Tafel im Mittelpunkt“ priorisieren die entsprechenden Arbeitsmodule. „Anordnung zurück“ nimmt Layoutänderungen zurück; eine Positionsfixierung schützt ein Modul vor Bewegung und automatischem Anordnen.

Magnetische Außenkanten halten zwölf Pixel Abstand. Oben/unten wird die Breite angeglichen; seitlich bleiben inhaltsgerechte Höhen erhalten. Alt unterdrückt das Einrasten. Module können bewusst vollständig auf der Spielszene oder Tafelfläche abgelegt werden; die Zielmarkierung zeigt das Einbetten an. Zufällige Überdeckung anderer Module erzeugt keine neue Gruppe.

Das eigenständige Modul „Tafel“ bietet Stift, Radierer, Textfelder direkt auf der Tafel und lokale Fotos. „Textfeld hinzufügen“ oder das Textfeldwerkzeug erzeugt ein bearbeitbares Feld auf der Zeichenfläche. Darin lässt sich mehrzeilig schreiben. Eigene Griffe verschieben und vergrößern die Felder. Ein separates Texteingabefeld oberhalb der Tafel gibt es nicht. „Verschieben“ wählt Bilder und Striche aus. „Auswahl löschen“ entfernt einzelne Objekte; Textfelder haben zusätzlich ein ×. Ein ausgewähltes Foto lässt sich mit „Fotogröße“ oder seiner unteren rechten Ecke proportional skalieren. „Transparenz“ wirkt auf das ausgewählte Tafelobjekt. Rückgängig stellt auch gelöschte Objekte wieder her.

Die Tafel bietet zusätzlich Schnellfarben, Textmarker und Kreide. Unter „Objekte & Text gestalten“ lassen sich auch verdeckte Objekte auswählen, nach vorne/hinten legen und nachträglich skalieren. Ausgewählter Text kann fett, kursiv, unterstrichen sowie links, mittig oder rechts ausgerichtet werden; Schriftart und Textgröße sind separat änderbar.

„PDF einfügen“ öffnet eine lokale PDF bis 20 MB mit Seitenauswahl. „Seite auf Tafel einfügen“ übernimmt die gewählte Seite als Bild; weitere Seiten können einzeln ergänzt werden. Die eingefügten Seiten sind verschiebbar, skalierbar und beschreibbar, ihr ursprünglicher PDF-Text wird nicht als bearbeitbarer Tafeltext übernommen. PDF-Verarbeitung und HTML-Export funktionieren ohne Upload und ohne externe Bibliotheksabrufe. PDF.js 6.5.438 samt Worker und Apache-2.0-Lizenz liegt in `vendor/pdfjs/` und wird beim Build in die Einzeldatei eingebettet. Daher ist die HTML jetzt ungefähr 2,7 MB groß. Für einen eigenen Build muss auch der vendor-Ordner vorhanden sein.

Anordnung, Größen und Tafelinhalt werden mit der Ansicht gespeichert und als HTML exportiert. Fotos werden lokal eingelesen, verkleinert und in der Ansicht eingebettet. Ansichtslinks können dadurch sehr lang werden. Für Ansichten mit Fotos ist die HTML-Datei der praktische Übertragungsweg.

Für echte Mikrofonmessung die App vorzugsweise über HTTPS oder localhost öffnen und die Browserberechtigung erteilen. Ob Mikrofonzugriff bei direkt geöffneten lokalen Dateien funktioniert, hängt vom Browser ab.

Die Lavalampe reagiert schon bei aktiver Messung oder Demo auf die Ampelfarbe. Eine gestartete Spielrunde ist dafür nicht erforderlich.

## Darstellungsmodi

| Modus | Inhalt |
| --- | --- |
| Aquarium | Riff, Fische, Korallen und weitere Freischaltungen |
| Städtebau | Stadt mit Bauhaus-inspirierter Architektur |
| Weltraum | Mondlandschaft, Planeten und Stationen |
| Fantasy | Bergtal, Burg, Fluss und magische Elemente |
| Natur | Waldlichtung, Bach, Tiere und Baumhaus |
| Neutral | Ruhige Ansicht; Hintergrundbewegung und Bildschirmschoner direkt bei ausgewähltem Neutral-Modus aktivierbar |
| Lavalampe | Klassische Raketenform mit fließender Lava in der aktuellen Ampelfarbe |

Unter „Darstellung → Spielwelt wählen → Grafikstil“ stehen „Verspielt“ und „Retro“ zur Auswahl. Verspielt behält die bisherige freundliche Gestaltung. Retro verwendet fünf unabhängig komponierte Pixelwelten: Unterwasserstation, nächtliche Hafenstadt, orbitales Dock, RPG-Weltkarte und Waldlichtung. Es wird keine verkleinerte oder verpixelte Kopie der verspielten Welt gezeichnet. Beide Stile nutzen dieselben Spielregeln und Freischaltungen. Neutral und Lavalampe behalten ihre eigene Darstellung.

Die Grafikwahl verändert keine Konsequenzen. Die beiden bisherigen Einstellungsprofile bleiben unter „Konsequenzen → Konsequenzprofil“ als Profil A/B erhalten und lassen sich unabhängig vom Stil wählen. Ältere gespeicherte Ansichten werden automatisch zugeordnet.

## Maßgebliches Repository

Der aktuelle Entwicklungsstand ist im lokalen Repository `work/klassenampel/` zusammengeführt. Alle folgenden Entwicklungsbefehle werden von dessen Wurzel ausgeführt. Die Dateien in `outputs/` des bisherigen Arbeitsverzeichnisses sind Auslieferungs- und Dokumentkopien.

| Pfad relativ zur Repository-Wurzel | Aufgabe |
| --- | --- |
| `src/page.html` | HTML-Struktur und Bedienelemente |
| `src/page.css` | Layout, Schrift, Modulansichten und Präsentationsmodi |
| `src/retro.js` | Eigenständige Retro-Kompositionen, Pixel-Sprites und Animationen |
| `src/worlds.js` | Weltkatalog und Canvas-Grafik einschließlich Lavalampe |
| `src/app.js` | Mikrofon, Ampel, Spielrunde, Punkte, Konsequenzen, Vorschau |
| `src/classroom.js` | Aufgabenmodul, Countdown, Signalton, Drag-and-drop, Export und Einstellungen |
| `src/modules.js` | Allgemeine Modulbedienung, Größenänderung und Export-Normalisierung |
| `src/whiteboard.js` | Tafelinhalt mit Freitext, Zeichnungen und lokalen Fotos |
| `scripts/build.cjs` | Erzeugt die eigenständige HTML-Datei an der Repository-Wurzel |
| `tests/browser-check.cjs` | Vorhandene lokale Edge-Prüfungen |
| `index.html` | Aktueller auslieferbarer Stand und Einstieg für GitHub Pages |
| `AGENTS.md` | Projektanweisungen für Codex an der Repository-Wurzel |
| `.gitignore` | Schließt erzeugte Browserprofile, Testbilder und Test-HTML aus |
| `.gitattributes` | Sichert LF-Zeilenenden für einen reproduzierbaren Einzeldatei-Build |

Die alten Quellen direkt in `work/` des bisherigen Arbeitsverzeichnisses bleiben als Vergleichsstand erhalten. Sie werden ab der Zusammenführung nicht weiter als Entwicklungsquelle verwendet. Das Repository enthält nur die tatsächlich benötigten Quell-, Build-, Prüf- und Dokumentdateien. Erzeugte Browserdaten werden ignoriert.

## Bauen

Von der Repository-Wurzel aus mit Node.js ausführen.

```powershell
node scripts/build.cjs
```

Das Skript liest HTML und CSS ein und fügt die JavaScript-Dateien in dieser Reihenfolge zusammen.

1. `retro.js`
2. `worlds.js`
3. `app.js`
4. `classroom.js`
5. `modules.js`
6. `whiteboard.js`

Die Ausgabe wird nach `index.html` an der Repository-Wurzel geschrieben. Der Build benötigt ausschließlich die Dateien im Repository.

Die Entwicklung wurde mit Node.js 24 auf Windows durchgeführt. Eine Mindestversion wurde bisher nicht definiert. Der Prüflauf benötigt unter anderem globale `fetch`- und `WebSocket`-Unterstützung.

## Prüfen

```powershell
node --check src/app.js
node --check src/classroom.js
node --check src/worlds.js
node --check src/modules.js
node --check src/whiteboard.js
node tests/browser-check.cjs
```

Die Browserprüfungen starten Edge im Hintergrund, einen lokalen HTTP-Server und ein temporäres Browserprofil. Der Edge-Pfad ist derzeit fest auf die Windows-Installation unter `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` eingestellt.

Beispiel für den zuletzt ergänzten Countdown-Signalton.

```powershell
$env:ALARM_ONLY='1'
node tests/browser-check.cjs
Remove-Item Env:ALARM_ONLY
```

Weitere gezielte Modi sind `RETRO_ONLY`, `BOARD_PLUS_ONLY`, `TIME_TASK_ONLY`, `LIBRARY_ONLY`, `VERSION5_ONLY`, `DOCK_TEXT_ONLY`, `TEXT_INPUT_ONLY`, `MODULES_ONLY`, `LAVA_ONLY`, `SCREENSAVER_ONLY`, `PREVIEW_ONLY`, `WORLDS_ONLY`, `CITY_ONLY`, `BACKGROUND_ONLY` und `FONTS_ONLY`. Nur den gewünschten Schalter setzen und danach wieder entfernen. Das Skript beendet sich beim ersten zutreffenden Modus. Diese Schalter sind Teststeuerung und keine App-Konfiguration.

Der Gesamtlauf ohne Schalter ist historisch gewachsen. Am 26.11.2026 endete er einschließlich simuliertem Mikrofon mit Exitcode 0. Zusätzlich waren ALARM_ONLY, LAVA_ONLY, SCREENSAVER_ONLY, PREVIEW_ONLY, BACKGROUND_ONLY und FONTS_ONLY erfolgreich. Ein älterer Lauf war zuvor bei der simulierten Mikrofonfreigabe stehengeblieben. Die aktuellen Ergebnisse ersetzen keine Erprobung auf realer Unterrichtshardware.

Nach der Zusammenführung wurden der Gesamtlauf und alle acht Zusatzmodi einschließlich CITY_ONLY und WORLDS_ONLY auch aus dem neuen Repository-Aufbau erfolgreich geprüft. Bei gleichzeitigem Browserstart trat einmal ein zu früher Seitenzugriff im Lavalampe-Test auf. Der unveränderte Einzeltest war erfolgreich. Für die zuverlässigste Ausführung die Modi nacheinander starten.

## Ansicht auf anderen Geräten verwenden

Unter „Ansicht speichern und teilen“ stehen drei Wege bereit.

- Einen Namen eingeben und „Als neue Ansicht speichern“ wählen.
- Unter „Gespeicherte Ansichten“ eine Ansicht auswählen und mit „Ansicht öffnen“ direkt wieder aufrufen. Aufgabe, Tafel einschließlich Fotos, Layout, Einstellungen und Spielstand werden übernommen; Spielrunde und Countdown pausieren dabei. „Öffnen rückgängig“ bringt die vorherige Arbeitsfläche zurück.
- Unter „Gespeicherte Ansicht verwalten“ lassen sich Einträge umbenennen, ausdrücklich ersetzen oder löschen. Die bisherige einzelne Speicherung wird als „Bisher gespeicherte Ansicht“ übernommen.
- Die Sammlung liegt ausschließlich in diesem Browser auf diesem Gerät. Export und Ansichtslink enthalten jeweils die aktuelle Ansicht, nicht die gesamte Sammlung.
- „Ansicht als HTML exportieren“ erzeugt eine eigenständig nutzbare HTML-Datei mit Aufgabe, Layout, Einstellungen und Spielstand.
- „Online-Link erstellen“ erzeugt auf einer HTTP-/HTTPS-Seite einen Link mit der Einrichtung im URL-Fragment.

Der HTML-Export lässt sich auf ein anderes Gerät übertragen. Beim Öffnen werden Spielrunde und Aufgaben-Countdown pausiert übernommen. Der Online-Link enthält eine Momentaufnahme. Eine laufende geräteübergreifende Synchronisierung ist nicht implementiert.

## GitHub Pages aktualisieren

Das im Gespräch benannte Repository ist [OrmondSacker/klassenampel](https://github.com/OrmondSacker/klassenampel). Die vorgesehene Adresse ist [ormondsacker.github.io/klassenampel](https://ormondsacker.github.io/klassenampel/).

1. Den aktuellen Repository-Stand vor Änderungen lesen und mit der lokalen Auslieferung vergleichen.
2. Die HTML im Repository mit `node scripts/build.cjs` erzeugen. Sie liegt anschließend als `index.html` direkt im Veröffentlichungsordner.
3. Änderung committen und pushen.
4. Bei Veröffentlichung aus einem Branch unter Settings → Pages den vorgesehenen Branch und Ordner prüfen. Historisch wurden `main` und `/ (root)` verwendet.
5. Die Veröffentlichung unter Actions kontrollieren und danach die tatsächliche HTTPS-Seite prüfen.

Am 27.11.2026 wurde Version 0.5.0 mit Genehmigung des Nutzers auf main veröffentlicht. Der GitHub-Pages-Build war erfolgreich; die HTTPS-Seite liefert die geprüfte HTML bytegenau aus. Der Browser-Prüflauf VERSION5_ONLY war zusätzlich direkt auf der Live-Seite erfolgreich. Die offizielle [GitHub-Pages-Anleitung](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) beschreibt die Veröffentlichung aus einem Branch.

## Datenschutz und Einsatz im Unterricht

Die App berechnet den Pegel lokal im Browser. Der geprüfte Code enthält keine Tonaufzeichnung, Spracherkennung, Benutzerkonten oder Übertragung der Mikrofondaten. Aufgaben und Einstellungen werden lokal gespeichert und können in Exporten und Links enthalten sein.

Personenbezogene Aufgabentexte gehören deshalb nicht in öffentlich geteilte Ansichten. Für die konkrete schulische Zulässigkeit sind Bundesland, Schulvorgaben, Endgerät und Hosting zu prüfen. Eine schulische Datenschutzfreigabe wurde nicht dokumentiert. Weitere Einzelheiten stehen in [PROJECT.md](PROJECT.md).

Eine Lizenzentscheidung ist in der bisherigen Entwicklung nicht dokumentiert. Vor einer Weiterverbreitung oder Lizenzkennzeichnung den Repository-Stand und die Rechtefrage prüfen.
