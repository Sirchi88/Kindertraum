# Kindertraum – unsere Kuschelwelt

Private Spiel-App für zwei Kinder: ein 3D-Dorf mit sechs Häusern, in dem abends von selbst die Laternen angehen. Läuft im Browser auf Handy und Tablet, ist als App installierbar (PWA) und funktioniert offline. Keine Anmeldung, kein Server, keine Werbung.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm install` und `npm run dev` | Entwickeln |
| `npm run build` | Fertige App nach `dist/` |
| `npm test` | Tests der Spiellogik |
| `npm run e2e` | Spielt nach dem Build jedes Spiel im echten Browser durch (`-- memory\|puzzle` = nur diese, `QUER=1` = Querformat) |
| `npm run render` | Rendert alle Spielgrafiken aus den 3D-Modellen (`-- 'a-'` = nur Tiere) |

`npm run e2e` und `npm run render` brauchen Playwright mit Chromium.

## Aufbau

- `src/engine/registry.ts`: Verzeichnis aller Spiele. **Neues Spiel = ein Eintrag hier + eine Datei unter `src/games/`.**
- `src/engine/`: Schwierigkeit, Laternenabend, Belohnungen, Ton
- `src/world3d/kit.js`: Baukasten für Gelände, Häuser und Begleiter. `models.js`: Tiere, Gegenstände, Geschenke, Kleidung. `village.ts`: das Dorf
- `src/storage/`: Spielstände in IndexedDB, je Kind getrennt
- `src/parents/`: Elternbereich hinter einer Rechenaufgabe
- `vorschlaege/`: die sechs Entwürfe, aus denen Nr. 1 gewählt wurde

## Entscheidungen

- **Three.js direkt statt React Three Fiber:** Das Dorf wird einmal gebaut und zu wenigen Objekten verschmolzen. Das ist auf Handys sparsamer.
- **Ein Dorf, zwei Lichter:** Tag und Abend sind dasselbe Modell, nur das Licht wird überblendet. Tagsüber sind die Laternen ganz aus.
- **Abend:** ab dem berechneten Sonnenuntergang (Mitte Deutschlands, ohne Standort), spätestens 19 Uhr, bis 6:30 Uhr. Im Elternbereich fest einstellbar.
- **Spielgrafiken** sind Bilder der eigenen 3D-Modelle. So passt alles zusammen und die Spiele starten sofort.
- **Eigene Figuren:** Welpe, Lumo, Tukan und Affe sind eigene Entwürfe, keine Figuren aus Serien oder Filmen.
- **Ohne 3D** zeigt die App ein Bild des Dorfs und die Häuser als Knöpfe. Nur das Würfel-Abenteuer braucht 3D.

## Stand

24 von 48 Spielen sind fertig, vier in jedem Haus:

| Haus | Spiele |
|---|---|
| Kuschelhaus | Kuscheltier anziehen, Guten Morgen, Tischlein deck dich, Kuscheltierarzt |
| Kreativatelier | Halbe Bilder, Ausmalbilder, Punkte verbinden, Kreativwerkstatt |
| Zauberwald | Tier-Memory, Schattenjäger, Tier-Puzzle, Versteckte Tiere |
| Zahlenland | Zähle die Tiere, Würfel-Abenteuer, Füttere die Tiere, Zahlen schreiben |
| Abenteuerhof | Farben sortieren, Größenmeister, Formenwelt, Tierfütterung |
| Klangwelt | Tierstimmen, Instrumente entdecken, Melodie merken, Klangmemory |

`src/components/Place.tsx` ist das gemeinsame Gerüst für alle Spiele, in denen etwas an seinen Platz gezogen wird. Requisiten stehen in `src/world3d/props.js`. Als Nächstes: die übrigen 24.
