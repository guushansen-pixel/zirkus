# Changelog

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
