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

- `mzTests` (Merken, 24): Inhalte, Umfang und Runden aller zehn Stufen,
  Merkpalast-Regeln.
- `dzTests` (Denken, 27): jede Rätselart auf allen zehn Stufen nachgerechnet,
  genau eine Lösung.
- `ztTests` (Zirkus, 22): Bereiche, Einstiegsstufe je Bereich,
  Wiederholungsplan 1/3/7/21 Tage, Tagesaufgabe, Spielstand-Migration.

Headless in einem Befehl: `node tools/selftest.mjs` (Playwright mit
Chromium; startet `serve.mjs` selbst, Exit 1 bei Testfehler oder
Konsolenfehler). Dasselbe läuft per GitHub Actions
(`.github/workflows/selbsttests.yml`) bei jedem Push und PR.

`node tools/playtest.mjs [Fotoordner]` spielt alle 14 Spiele auf vier Stufen und
zwei Bildschirmgrößen durch (Roboter kennt die Lösung) und prüft Layout,
Sudoku-Fehlversuche, Löschen und Tageswechsel; läuft ebenfalls in GitHub
Actions.

Gerätetest: `.\build.ps1` (Testversion), dann aus `..\apk-builder`
`node tools\pixel.mjs test out\Zirkus-debug-<Stempel>.apk ..\zirkus\tools\geraetetest.mjs --shots <Ordner>`.
Prüft Tastatur, Statusleiste, Zurück-Geste, alle Spiele auf Stufe 1 und 10 und den
Spielstand nach Neustart; eigene Daten, die Profile der Kinder bleiben unberührt.
Auch Kurz- und Nachtests so: neue Prüfpunkte als Schritte in `geraetetest.mjs`, nicht von Hand
in der echten App. Dort nur nachsehen, ob Profile und Version nach dem Update stimmen.
Ohne Handy: `pixel.mjs pc http://localhost:8260/web/ ...`. Der Roboter für beide
Durchspiel-Tests liegt in `tools/robot.mjs`.

Von Hand im Browser: `makeRound` umhüllen
(`makeRound = (g,l,r) => (window.RR = orig(g,l,r))`), dann einen Roboter je
Spiel bis `#r-done` klicken lassen (Kacheln per `pointerdown`, sonst
`click`; bei Kette/Rückwärts/Leuchtweg die Reihenfolge aus `RR`, bei den
Rätseln reicht beliebig antworten, Sudoku per „Aufgeben“). Läuft der
Browser-Pane ausgeblendet, sind Timer gedrosselt: Ergebnisse in `window`
ablegen und in mehreren Aufrufen abfragen.

APK bauen über den Wrapper (seit 1.2 mit Brücke `ZkAndroid` für Fotos):

```powershell
cd "D:\claude code projects\zirkus"
.\build.ps1 -VersionName "1.3.4" -VersionCode 8 -Release   # signiert -> dist\zirkus-<v>.apk
```

## Konventionen

- Alles in `web/index.html`, kein Framework, kein Netzwerk, Bilder nur als
  Emoji – außer den eigenen Fotos der Foto-Route (IndexedDB `zirkus-fotos`,
  `PH` im Speicher, `phGc` löscht verwaiste).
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
- Datenmodell ändern nur mit Migration: `SCHEMA` erhöhen und Schritt in
  `MIGRATE[alte Version]` (siehe README, Datenmodell); alte Schritte nie ändern.
- Tagesaufgabe: `dailyGames(tag, profilId)` ist rein und deterministisch,
  `markDaily` hakt in `finishRound` ab (gespielt zählt, nicht nur
  geschafft).
- Kein Tippen von Wörtern außer beim Anlegen von Routen und Listen. Texte
  für Kinder kurz, in Du-Form. Kein `confirm()`/`alert()`, Dialoge über
  `openModal`. Löschen immer über `twice` (zweiter Tipp nötig).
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
Git-Repo, seit Dezember 2026 auf GitHub als `guushansen-pixel/zirkus`.

**Am Gerät noch nichts getestet, kein Mensch hat gespielt.** Spielstände
der alten Apps werden nicht übernommen (andere Paket-ID, es gab ohnehin
keine). Offen aus den Vorgängern: Emoji-Darstellung auf dem Pixel, ob
Stufenkurven für Daniels Kinder und ihn passen, Bedienbarkeit von 6×6-Sudoku
und Textfeld-Dialog über der Tastatur.

v1.1 (code 2, 2026-12-03): nur Neubau mit dem Template (AppBackup).

v1.2 (code 3, 2026-12-06): Foto-Route im Merkpalast (`photoRoute`, `spotAt`, `hitPt`, `photosUsed`, `spotHtml`, `pickPhoto`, `shrinkImg`, Ansicht `VIEWS.fotoroute` mit Entwurf `FR` in kv `zirkus.fotodraft`, damit er einen WebView-Neustart während der Kamera übersteht). Brücke `ZkAndroid`: `android-src/ZirkusBridge.java` + `PalastFoto.java`, Patch in `build.ps1`. Selbsttests 24/24, 21/21, 14/14; im Browser mit gezeichnetem Testbild über die nachgebaute Brücke: anlegen, Punkte setzen/entfernen, zweites Foto, speichern, Runde einprägen + abfragen (5/5), bearbeiten, löschen samt Fotos. Am Gerät ungetestet (Kamera-Rückgabe, Galerie, Fotogröße, Bedienung).

v1.3 (code 4, 2026-12-07): Design 2026 (gemeinsame Grundlage aus Breathe Well 2.9, Akzent Pink #F27BBD, bewusst verspielter): angehängter CSS-Block „Design 2026“. Bereiche Merken/Denken mit eigenem Verlauf (pink/orange), Treffer/Fehler als innere Ringe statt Rahmen, `.palbtn .sub` darf umbrechen (lief vorher über den Rand). Nur CSS plus Versionsanzeige; im Browser geprüft (Start, Merken, Leuchtweg). APK als GitHub-Release v1.3 (nicht in `dist/` eingecheckt).

v1.3.1 (code 5, 2026-12-13): PRs 1–3 zusammengeführt (Doku, CI-Selbsttests per GitHub Actions, Spielstand-Versionsprüfung mit `SCHEMA`/`MIGRATE`). Selbsttests 24/24, 21/21, 22/22, Konsole fehlerfrei. Am 2026-12-14 per adb am Pixel durchgetestet (Profil „Test“): alles lief, bis auf die drei Punkte, die 1.3.2 behebt.

v1.3.2 (code 6, 2026-12-14): Fixes aus dem Gerätetest. (1) Raster bei Mini-Sudoku (`.sd`) und Muster-Lücke (`.mx`) wurde als Flex-Kind von `#p-body` mit `margin: auto` nur so breit wie sein Inhalt und niedriger als seine Zeilen; Tasten lagen über der letzten Reihe. Jetzt `width: 100%; flex-shrink: 0`, dazu `justify-content: safe center`. (2) Erklärungen bei „Stimmt das sicher?“: Platzhalter `{A}` Mehrzahl, `{a}` Einzahl (vorher „jedes Knurze ist ein Quorks“). (3) `distinct()` verhindert doppelte Aufgaben in einer Runde (Zahlenreihen, Muster, Vergleich, Schluss). Selbsttests 24/24, 23/23, 22/22. APK `dist/zirkus-1.3.2.apk`.

v1.3.3 (code 7, 2026-12-22): Durchsicht. Behoben: Sudoku-Zahlendreher zählte als zwei Fehlversuche, Löschen ohne Rückfrage, alte Tagesaufgabe nach Nacht im Hintergrund. Rätsel: Muster-Antworten ausgewogen (`flips` in `makeMuster`), Sudoku per `sdLogic` ohne Raten lösbar, mehr Reihen auf Stufe 4 und 8. Neu `tools/playtest.mjs`. Selbsttests 24/24, 27/27, 22/22. APK `dist/zirkus-1.3.3.apk`. Am 2026-12-23 am Pixel getestet (Profil „Test“): alles in Ordnung bis auf vier Kleinigkeiten, die 1.3.4 behebt. Nicht am Gerät geprüft: Tageswechsel, Foto-Route.

v1.3.4 (code 8, 2026-12-23): die vier Kleinigkeiten (`.sd button.sel.err`, „woanders“ bei Code knacken, `history.scrollRestoration`, Abstand im Merkpalast). APK `dist/zirkus-1.3.4.apk`.
