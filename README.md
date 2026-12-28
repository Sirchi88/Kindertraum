# Kindertraum – unsere Kuschelwelt

Private Spiel-App für zwei Kinder: ein frei drehbares 3D-Dorf mit sechs Spielhäusern, zwei Großelternhäusern am Rand und einem eigenen Haus samt Garten, in dem abends von selbst die Laternen angehen. Läuft im Browser auf Handy und Tablet, ist als App installierbar (PWA) und funktioniert offline. Keine Anmeldung, kein Server, keine Werbung.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm install` und `npm run dev` | Entwickeln |
| `npm run build` | Fertige App nach `dist/` |
| `npm test` | Tests der Spiellogik |
| `npm run e2e` | Spielt nach dem Build jedes Spiel im echten Browser durch (`-- memory\|puzzle` = nur diese, `QUER=1` = Querformat) |
| `npm run single` | Packt alles in eine einzige HTML-Datei (`.tmp/kindertraum.html`) zum Anschauen |
| `npm run render` | Rendert alle Spielgrafiken aus den 3D-Modellen (`-- 'a-'` = nur Tiere) |

`npm run e2e` und `npm run render` brauchen Playwright mit Chromium.

## Aufbau

- `src/engine/registry.ts`: Verzeichnis aller Spiele. **Neues Spiel = ein Eintrag hier + eine Datei unter `src/games/`.**
- `src/engine/`: Schwierigkeit, Laternenabend, Belohnungen, Ton
- `src/world3d/kit.js`: Baukasten für Gelände, Häuser und Begleiter. `models.js`: Tiere, Gegenstände, Geschenke, Kleidung. `village.ts`: das Dorf
- `src/world3d/kid.js`, `look.ts`: die Kinderfigur und alles, was man an ihr wählen kann. `furniture.js`, `home.ts`: Möbel und das eigene Haus. `props.js`, `props2.js`: Requisiten der Spiele
- `src/world3d/elders.js`, `grand.js`, `parlor.ts`: die vier Großeltern, ihre Häuser und ihre begehbaren Stuben
- `src/world3d/flight.ts`: der Vogelflug beim Start. `fauna.js`, `critters.ts`: Tiere, die ab und zu durchs Dorf huschen
- `src/components/Place.tsx`: gemeinsames Gerüst für Spiele, in denen etwas an seinen Platz gezogen wird. `Decorate.tsx`: Einrichten in 3D
- `src/storage/`: Spielstände in IndexedDB, je Kind getrennt
- `src/parents/`: Elternbereich hinter einer Rechenaufgabe
- `vorschlaege/`: die sechs Entwürfe, aus denen Nr. 1 gewählt wurde

## Entscheidungen

- **Three.js direkt statt React Three Fiber:** Das Dorf wird einmal gebaut und zu wenigen Objekten verschmolzen. Das ist auf Handys sparsamer.
- **Ein Dorf, zwei Lichter:** Tag und Abend sind dasselbe Modell, nur das Licht wird überblendet. Tagsüber sind die Laternen ganz aus.
- **Abend:** ab dem berechneten Sonnenuntergang (Mitte Deutschlands, ohne Standort), spätestens 19 Uhr, bis 6:30 Uhr. Im Elternbereich fest einstellbar.
- **Spielgrafiken** sind Bilder der eigenen 3D-Modelle. So passt alles zusammen und die Spiele starten sofort.
- **Eigene Figuren:** Welpe, Lumo, Tukan und Affe sind eigene Entwürfe, keine Figuren aus Serien oder Filmen. Die Maus auf Omas Shirt ist eine eigene Feldmaus.
- **Ohne 3D** zeigt die App ein Bild des Dorfs und die Häuser als Knöpfe. Nur das Würfel-Abenteuer braucht 3D.
- **Vogelflug beim Start:** dauert rund acht Sekunden, ein Tippen überspringt ihn. Bei reduzierter Bewegung im Gerät entfallen Flug und huschende Tiere.
- **Fernseher bei Oma und Opa Pommes:** nach zwei bis drei kurzen Sendungen ist Schluss, das Kind schaltet selbst aus.

## Stand

Alle 56 Spiele sind fertig, acht in jedem Dorfhaus und vier bei jedem Großelternpaar:

| Haus | Spiele |
|---|---|
| Kuschelhaus | Kuscheltier anziehen, Guten Morgen, Kinderzimmer gestalten, Was gehört zusammen?, Tischlein deck dich, Kuscheltierarzt, Einkaufsladen, Mein Kuschelhaus |
| Kreativatelier | Halbe Bilder, Ausmalbilder, Punkte verbinden, Zeichne das nach, Muster malen, Was fehlt?, Kreativwerkstatt, Stickerwelt |
| Zauberwald | Tier-Memory, Schattenjäger, Tier-Puzzle, Was hat sich verändert?, Wer gehört nicht dazu?, Reihenfolge merken, Versteckte Tiere, Musterdetektiv |
| Zahlenland | Zähle die Tiere, Zahlen zuordnen, Mehr oder weniger, Würfel-Abenteuer, Zahlenreihe, Füttere die Tiere, Zahlen schreiben, Kleine Rechenwelt |
| Abenteuerhof | Farben sortieren, Größenmeister, Formenwelt, Obst und Gemüse, Tierfütterung, Erntezeit, Wetterexperte, Bauernhof-Manager |
| Klangwelt | Geräuschedetektiv, Tierstimmen, Rhythmusklatschen, Instrumente entdecken, Melodie merken, Klangmemory, Meine Band, Musikgeschichte |
| Oma & Opa Pommes | Flimmerkiste, Kissenschlacht, Pommesbude, Kleckerbild |
| Oma & Opa Lippenstift | Babypuppen, Vorlesen mit Oma, Opas Baustelle, Omas Schminktisch |

Dazu kommen die selbst gestalteten Kinderfiguren, das eigene Haus mit Garten und der Startbildschirm. Auf echten Geräten noch nicht geprüft: Bildrate, Klang und die deutsche Vorlesestimme.
