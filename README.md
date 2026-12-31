# Asobia

Private Spiel-App für zwei Kinder: eine kleine 3D-Insel im Meer mit Spielhäusern, Strand, Großelternhäusern, den Häusern von Luna und Malik, einer Schule und einem eigenen Haus samt Garten. Abends gehen von selbst die Laternen an. Läuft im Browser auf Handy und Tablet, ist als App installierbar (PWA) und funktioniert offline. Keine Anmeldung, kein Server, keine Werbung.

Die App hieß früher „Kindertraum“. Der Speicher auf dem Gerät heißt weiter `kindertraum`, damit kein Spielstand verloren geht.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm install` und `npm run dev` | Entwickeln |
| `npm run build` | Fertige App nach `dist/` |
| `npm test` | Tests der Spiellogik |
| `npm run e2e` | Spielt nach dem Build jedes Spiel im echten Browser durch (`-- memory\|puzzle` = nur diese, `QUER=1` = Querformat, `LEVEL=5` = Stufe, `W=1` = ein Browserfenster statt zwei) |
| `npm run shots` | Fotografiert nach dem Build jedes Spiel für die Auswahlkarten (`public/shots/`), danach noch einmal bauen |
| `npm run icon` | Zeichnet das App-Icon neu: Schriftzug, Vogel und beide Kinder (`tools/icon.html`) |
| `npm run pages` | Baut die App und legt sie in `docs/` ab. GitHub Pages liefert diesen Ordner aus, nach dem Pushen ist die neue Fassung online |
| `npm run single` | Packt alles in eine einzige HTML-Datei (`.tmp/kindertraum.html`) zum Anschauen |
| `npm run render` | Rendert alle Spielgrafiken aus den 3D-Modellen (`-- 'a-'` = nur Tiere) |

`npm run e2e`, `npm run shots` und `npm run render` brauchen Playwright mit Chromium.

## Aufbau

- `src/engine/registry.ts`: Verzeichnis aller Spiele. **Neues Spiel = ein Eintrag hier + eine Datei unter `src/games/`.**
- `src/engine/`: Schwierigkeit, Laternenabend, Belohnungen, Ton, eigene Lieder (`tracks.ts`)
- `src/app/`: Startbild, Menü, Insel mit Knöpfen, Spielrahmen mit Übergang, Bewegungspause, Figuren-Editor
- `src/world3d/kit.js`: Baukasten für Gelände, Häuser und Begleiter. `models.js`: Tiere, Gegenstände, Geschenke, Kleidung. `village.ts`: das Dorf, `isles.js`: Insel, Strand und die drei Nebeninseln, `sealife.ts`: Delfin und Wal, `friends.ts`: Luna und Malik
- `src/world3d/kid.js`, `look.ts`: die Kinderfigur und alles, was man an ihr wählen kann. `furniture.js`, `home.ts`: Möbel und das eigene Haus. `props.js` bis `props4.js`: Requisiten der Spiele
- `src/world3d/elders.js`, `grand.js`, `parlor.ts`: die vier Großeltern, ihre Häuser und ihre begehbaren Stuben
- `src/world3d/flight.ts`: der Vogelflug beim Start. `fauna.js`, `critters.ts`: Tiere, die ab und zu durchs Dorf huschen
- `src/components/Place.tsx`: gemeinsames Gerüst für Spiele, in denen etwas an seinen Platz gezogen wird. `Decorate.tsx`: Einrichten in 3D
- `src/games/Board.tsx`: Zeichenfläche für Spiele mit eigener Bewegung (Strand, Luna, Malik). `Trace.tsx`: Tafel zum Nachfahren. `Amount.tsx`: Finger- und Würfelbilder
- `src/storage/`: Spielstände in IndexedDB, je Kind getrennt
- `src/parents/`: Bereich für Erwachsene, geöffnet durch langes Drücken im Menü
- `vorschlaege/`: die sechs Entwürfe, aus denen Nr. 1 gewählt wurde

## Entscheidungen

- **Three.js direkt statt React Three Fiber:** Das Dorf wird einmal gebaut und zu wenigen Objekten verschmolzen. Das ist auf Handys sparsamer.
- **Ein Dorf, zwei Lichter:** Tag und Abend sind dasselbe Modell, nur das Licht wird überblendet. Tagsüber sind die Laternen ganz aus.
- **Abend:** ab dem berechneten Sonnenuntergang (Mitte Deutschlands, ohne Standort), spätestens 19 Uhr, bis 6:30 Uhr. Im Elternbereich fest einstellbar.
- **Spielgrafiken** sind Bilder der eigenen 3D-Modelle. So passt alles zusammen und die Spiele starten sofort.
- **Eigene Figuren:** Die sechs Kuscheltiere sind eigene Entwürfe, keine Figuren aus Serien oder Filmen. Die Maus auf Omas Shirt ist eine eigene Feldmaus.
- **Ohne 3D** zeigt die App ein Bild des Dorfs und die Häuser als Knöpfe. Nur Würfel-Abenteuer und Quatschgesicht brauchen 3D.
- **Fester Mittelpunkt:** Das Dorf dreht sich immer um den Brunnen, verschieben geht nicht. Zoomen ist erlaubt.
- **Schärfe:** Wird es dem Gerät zu viel, sinkt die Auflösung nur während der Bewegung. In Ruhe wird das Bild wieder scharf.
- **Eigene Musik:** Lieder werden im Bereich für Erwachsene ausgewählt und nur auf dem Gerät gespeichert. Ohne eigene Lieder spielt in Menü und Pause eine leise Spieluhr. Streamingdienste sind nicht eingebunden.
- **Bewegungspause:** Nach der eingestellten Spielzeit macht die eigene Figur Übungen vor, danach geht es weiter. Ein laufendes Spiel darf zu Ende gespielt werden.
- **Kleidung gewinnen:** Jede Runde bringt einen Stern, eine gute Runde zwei. Bei sechs Sternen darf sich das Kind ein Kleidungsstück aussuchen. Sterne gehen nie verloren.
- **Schule:** nur für Malia, und erst nachdem ein Erwachsener den Knopf zwei Sekunden gedrückt hält.
- **Vogelflug beim Start:** dauert rund acht Sekunden, ein Tippen überspringt ihn. Bei reduzierter Bewegung im Gerät entfallen Flug und huschende Tiere.
- **Fernseher bei Oma und Opa Pommes:** nach zwei bis drei kurzen Sendungen ist Schluss, das Kind schaltet selbst aus.

## Stand

Alle 74 Spiele sind fertig: acht in jedem Dorfhaus, vier bei jedem Großelternpaar, am Strand, bei Luna und bei Malik, sechs in der Schule:

| Haus | Spiele |
|---|---|
| Kuschelhaus | Mein Kuscheltier, Guten Morgen, Kinderzimmer gestalten, Was gehört zusammen?, Tischlein deck dich, Kuscheltierarzt, Einkaufsladen, Mein Kuschelhaus |
| Kreativatelier | Halbe Bilder, Ausmalbilder, Punkte verbinden, Zeichne das nach, Muster malen, Was fehlt?, Kreativwerkstatt, Stickerwelt |
| Zauberwald | Tier-Memory, Schattenjäger, Tier-Puzzle, Was hat sich verändert?, Wer gehört nicht dazu?, Reihenfolge merken, Versteckte Tiere, Musterdetektiv |
| Zahlenland | Zähle die Tiere, Zahlen zuordnen, Mehr oder weniger, Würfel-Abenteuer, Zahlenreihe, Füttere die Tiere, Zahlen schreiben, Kleine Rechenwelt |
| Abenteuerhof | Farben sortieren, Größenmeister, Formenwelt, Obst und Gemüse, Tierfütterung, Erntezeit, Wetterexperte, Bauernhof-Manager |
| Klangwelt | Geräuschedetektiv, Tierstimmen, Rhythmusklatschen, Instrumente entdecken, Melodie merken, Klangmemory, Meine Band, Musikgeschichte |
| Oma & Opa Pommes | Flimmerkiste, Kissenschlacht, Pommesbude, Kleckerbild |
| Oma & Opa Lippenstift | Babypuppen, Vorlesen mit Oma, Opas Baustelle, Omas Schminktisch |
| Strand | Sandburg bauen, Sandförmchen, Schatzsuche, Angelspiel |
| Bei Luna | Quatschgesicht, Lockenwickler, Lunas Drehrock, Trampolin |
| Bei Malik | Elfmeter, Trikot-Werkstatt, Slalom, Torwart |
| Malias Schule | Buchstaben, Mein Name, Bienenschwung, Zehnerfeld, Silben klatschen, Womit fängt es an? |

Dazu kommen die selbst gestalteten Kinderfiguren, das eigene Haus mit Garten und der Startbildschirm. Auf echten Geräten noch nicht geprüft: Bildrate, Klang und die deutsche Vorlesestimme.

## Woran sich die Schule orientiert

Die sechs Spiele kratzen den Stoff der ersten Klasse nur an. Sie üben, was laut Fachliteratur vor dem Lesen, Schreiben und Rechnen hilft: Laute und Silben heraushören, Mengen sehen, Schwünge und große Druckbuchstaben.

- [Berlin-Brandenburg: Begleitmaterial sprachliche Kompetenzen](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/themen/sprachbildung/Lesecurriculum/Leseprozesse/Begleitmaterial_sprachl._Kompetenzen_2025_06_23.pdf)
- [Universität Würzburg: Phonologische Bewusstheit](https://opus.bibliothek.uni-wuerzburg.de/files/20805/Tibken_Catharina_PhonologischeBewusstheit.pdf)
- [Universität Potsdam: Risiko beim Rechnenlernen erkennen](https://www.uni-potsdam.de/fileadmin/projects/inklusion/PDFs/ZEIF-Blog/Poltz_2022_Risiko.pdf)
- [Grundschulverband: Grundschrift](https://grundschulverband.de/wp-content/uploads/2024/09/191108_Grundschrift-Broschuere-2019.pdf)
- [ISB Bayern: Handreichung Ausgangsschrift](https://www.isb.bayern.de/fileadmin/user_upload/Grundschule/Handreichung_Ausgangsschrift/ausgangsschrift-teil-1.pdf)
