# Zirkus

Offline-Android-App: Merken und Denken für Kinder und Erwachsene in einer
App. Entstanden 2026-11-29 durch Zusammenlegen von
[merkzirkus](../merkzirkus) (v1.1) und [denkzirkus](../denkzirkus) (v1.0);
die alten Apps bleiben bis zum Gerätetest bestehen und werden danach
abgelöst. Reine Web-App in einer Datei, die per [apk-builder](../apk-builder)
zur APK wird. Spiele, Rätsel, Regeln und Datenmodell in
[README.md](README.md), Versionen in [CHANGELOG.md](CHANGELOG.md).

## Build & Test

Kein Bundler, kein Build-Step. Testserver `zirkus` aus der
Workspace-`.claude/launch.json` (Port 8260), dann
`http://localhost:8260/web/`. `?debug=1` führt alle drei Selbsttests aus
(Konsole und Zeile auf der Startseite; einzeln per `mzTests()`,
`dzTests()`, `ztTests()`, zusammen `zTests()`). Alle müssen `0 Fehler`
zeigen:

- `mzTests` (Merken, 19): Inhalte, Umfang und Runden aller zehn Stufen,
  Merkpalast-Regeln.
- `dzTests` (Denken, 21): jede Rätselart auf allen zehn Stufen nachgerechnet,
  genau eine Lösung.
- `ztTests` (Zirkus, 14): Bereiche, Einstiegsstufe je Bereich,
  Wiederholungsplan 1/3/7/21 Tage, Tagesaufgabe.

Alle Spiele im Browser durchspielen: `makeRound` umhüllen
(`makeRound = (g,l,r) => (window.RR = orig(g,l,r))`), dann einen Roboter je
Spiel bis `#r-done` klicken lassen (Kacheln per `pointerdown`, sonst
`click`; bei Kette/Rückwärts/Leuchtweg die Reihenfolge aus `RR`, bei den
Rätseln reicht beliebig antworten, Sudoku per „Aufgeben“). Läuft der
Browser-Pane ausgeblendet, sind Timer gedrosselt: Ergebnisse in `window`
ablegen und in mehreren Aufrufen abfragen.

APK bauen über den Wrapper (ohne native Brücke):

```powershell
cd "D:\claude code projects\zirkus"
.\build.ps1 -VersionName "1.0" -VersionCode 1 -Release   # signiert -> dist\zirkus-<v>.apk
```

## Konventionen

- Alles in `web/index.html`, kein Framework, kein Netzwerk, Bilder nur als
  Emoji.
- Zwei Bereiche: `ORDER_M` (Merken) und `ORDER_D` (Denken); jedes Spiel in
  `GAMES` bekommt daraus `area` 'm' oder 'd'. Keys und Symbole sind über
  beide Bereiche eindeutig (Selbsttest).
- `run(R, l)`: Merk-Spiele bekommen ihre Runde aus `makeRound(g, l, rnd)`,
  Rätsel bekommen `null` und erzeugen selbst über ihre `make…(l, rnd)`.
- Merken: Umfang in `N`, Bestehen in `PASS`, Runde in `makeRound`; Ablauf
  nur aus `memorize`, `autoSeq`, `orderRecall`, `choiceRecall`, `keypad`,
  `finishRound`. Merk-Spiele haben `kind` 't' (Technik) oder 'a' (Aufgabe).
- Denken: **kein Rätsel ohne Nachweis.** Jeder Erzeuger braucht in
  `dzTests` eine Prüfung über alle zehn Stufen, dass es genau eine Lösung
  gibt. Neue Schlussformen müssen `formValid` bestehen. Stufen ändern nur
  Parameter-Tabellen (`PLATZ_N`, `CODE_P`, `SD_GIVEN`, `MUSTER_MODES`).
- `AGES[x].start` ist je Bereich (`{m, d}`), `t` ist der Zeitfaktor für
  selbst ablaufende Merkaufgaben.
- Merkpalast (`startPalast`, `VIEWS.palast`) hat keine Stufen. Wiederholung
  über `reviewNext` (rein) in `p.reviews`, Schlüssel `route|liste|teil`.
  Spielertext nur durch `esc()` ins HTML.
- Tagesaufgabe: `dailyGames(tag, profilId)` ist rein und deterministisch,
  `markDaily` hakt in `finishRound` ab (gespielt zählt, nicht nur
  geschafft).
- Kein Tippen von Wörtern außer beim Anlegen von Routen und Listen. Texte
  für Kinder kurz, in Du-Form. Kein `confirm()`/`alert()`, Dialoge über
  `openModal`.
- CSS: `.pal` ist die Paletten-Leiste der Rätsel, der Merkpalast-Knopf
  heißt `.palbtn`.

## Aktueller Stand

v1.0 (code 1, 2026-11-29): aus Merkzirkus 1.1 und Denkzirkus 1.0
zusammengelegt, dazu Merkpalast-Wiederholung nach 1/3/7/21 Tagen und eine
Tagesaufgabe (drei Spiele aus beiden Bereichen, +5 Sterne). Selbsttests
19/19, 21/21, 14/14. Im Browser durchgeklickt: Profil anlegen, alle 14
Spiele per Roboter bis zum Ergebnis, Tagesaufgabe mit Bonus,
Merkpalast anlegen/lernen, fällige Wiederholung von der Startseite,
Info-Seite; Konsole fehlerfrei. Signierte APK `dist/zirkus-1.0.apk`.
Lokales Git-Repo, **noch kein GitHub-Remote** (Daniel legt Repos selbst an).

**Am Gerät noch nichts getestet, kein Mensch hat gespielt.** Spielstände
der alten Apps werden nicht übernommen (andere Paket-ID, es gab ohnehin
keine). Offen aus den Vorgängern: Emoji-Darstellung auf dem Pixel, ob
Stufenkurven für Daniels Kinder und ihn passen, Bedienbarkeit von 6×6-Sudoku
und Textfeld-Dialog über der Tastatur.
