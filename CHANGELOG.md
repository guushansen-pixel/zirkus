# Changelog

## 1.3.4 (code 8) – 2026-12-23

Kleinigkeiten aus dem Gerätetest von 1.3.3 am Pixel:
- Mini-Sudoku: Ein rotes Feld bleibt rot, auch wenn es gerade ausgewählt ist.
- Code knacken: „2 woanders“ statt „2 falscher Platz“, die Farben eines Versuchs stehen immer in einer Zeile.
- Startseite: steht nach dem Zurückgehen wieder ganz oben.
- Merkpalast: Abstand zwischen den Routen und „+ Neue Route“.

## 1.3.3 (code 7) – 2026-12-22

- Mini-Sudoku: Zwei vertauschte Zahlen zählen als ein Fehlversuch. Bisher kostete schon das Verbessern des ersten Feldes einen zweiten, die Runde war dann verloren.
- Mini-Sudoku: Jedes Rätsel ist nachweislich ohne Raten lösbar (auf Stufe 10 war es etwa eins von 300 nicht). Alle Felder sind gleich groß, die Kästchen deutlicher getrennt.
- Muster-Lücke: Die richtige Antwort ist nicht mehr daran zu erkennen, dass sie den anderen am ähnlichsten sieht. Ab Stufe 6 hängen Form und Farbe nicht mehr fest zusammen. Nach der Antwort steht die Regel da.
- Zahlenreihen: Stufe 4 und 8 haben 17 und 24 statt je 8 verschiedene Reihen.
- Löschen von Spielern, Routen, Listen und Fotos braucht einen zweiten Tipp.
- Bleibt die App über Nacht offen, zeigt sie am Morgen die neue Tagesaufgabe und fällige Wiederholungen.
- Der Weiter-Knopf rückt nach langen Erklärungen von selbst ins Bild; „1 Fehlgriff“ statt „1 Fehlgriffe“.
- Neuer Durchspiel-Test `tools/playtest.mjs`, läuft bei jedem Push mit.

## 1.3.2 (code 6) – 2026-12-14

Fehler aus dem Gerätetest am Pixel:
- Mini-Sudoku und Muster-Lücke: Das Raster wurde zusammengedrückt, Zifferntasten und Antwortknöpfe lagen über der untersten Reihe. Jetzt hat das Raster seine volle Größe.
- „Stimmt das sicher?“: Die Erklärungen nutzen jetzt die Einzahl, wo sie hingehört („jedes Knurz ist ein Quork“ statt „jedes Knurze ist ein Quorks“).
- Zahlenreihen, Muster-Lücke, Wer ist größer? und Stimmt das sicher? stellen in einer Runde keine Aufgabe mehr doppelt.

## 1.3.1 (code 5) – 2026-12-13

- **Spielstand mit Versionsnummer:** beim Start wird ein älterer Spielstand Schritt für Schritt auf das aktuelle Datenmodell gebracht, vorher gesichert; ein unlesbarer oder neuerer Stand wird nicht überschrieben.
- Selbsttests laufen jetzt bei jedem Push automatisch auf GitHub (Merken 24, Denken 21, Zirkus 22).
- APK `dist/zirkus-1.3.1.apk`.

## 1.3 (code 4) – 2026-12-07

- **Design 2026:** gemeinsame Grundlage aus Breathe Well 2.9 als angehängter CSS-Block, Akzent Pink #F27BBD, bewusst verspielter.
- Merken und Denken haben je einen eigenen Verlauf (pink/orange); Treffer und Fehler zeigen innere Ringe statt Rahmen.
- Die Unterzeile im Merkpalast-Knopf bricht jetzt um, statt über den Rand zu laufen.
- Nur CSS und Versionsanzeige, am Spiel nichts geändert. APK als GitHub-Release v1.3.

## 1.2 (code 3) – 2026-12-06

- **Foto-Route im Merkpalast:** Statt Orte einzutippen die Räume fotografieren (Kamera oder Galerie) und die Orte direkt aufs Foto tippen – nummeriert in Gehreihenfolge, Antippen eines Punkts entfernt ihn, mehrere Fotos pro Route, je Foto ein Raumname. Beim Einprägen und Abfragen erscheint das eigene Zimmer mit pulsierendem Punkt statt der Stecknadel. Neue Knöpfe „📷 Foto-Route“ und Bearbeiten über „Deine Routen“.
- Fotos (höchstens 1024 px, JPEG) liegen in IndexedDB `zirkus-fotos`, nicht im Spielstand; verwaiste Fotos werden beim Start und nach dem Speichern gelöscht. Die gemeinsame Sicherung über HealthLog nimmt sie mit (ganzer WebView-Ordner).
- Erste native Brücke `ZkAndroid` (`ZirkusBridge.java`, `PalastFoto.java`, Kopie von HealthLog `MealPhoto`): Kamera schreibt über einen eigenen Provider ohne Kamera-Berechtigung. Weiter ohne INTERNET.

## 1.1 (code 2) – 2026-12-03

- Neu gebaut mit dem apk-builder-Template vom 2026-12-03: **gemeinsame Sicherung über HealthLog** (ab HealthLog 1.5). Die App schickt einmal am Tag beim Öffnen still ihren Datenstand an HealthLog und kann von dort wiederhergestellt werden (`AppBackup.java`). Am App-Code nichts geändert.

## 1.0 (code 1) – 2026-11-29

Erste Version, entstanden aus Merkzirkus 1.1 und Denkzirkus 1.0.

- Eine App mit zwei Bereichen: Merken (vier Techniken, drei Aufgaben,
  Merkpalast) und Denken (sieben Rätselarten).
- Ein Profil pro Spieler: Altersgruppe, Stufen und Sterne gelten für beide
  Bereiche; die Einstiegsstufe ist je Bereich festgelegt.
- Merkpalast: Wiederholung nach 1, 3, 7 und 21 Tagen; fällige Listen stehen
  auf der Startseite und starten direkt als „Nur abfragen“.
- Tagesaufgabe: jeden Tag drei Spiele aus beiden Bereichen, für alle drei
  gespielt +5 Sterne.
- Zahlenreihen haben jetzt 📈 als Symbol (🔢 bleibt bei Zahlen-Bilder).
