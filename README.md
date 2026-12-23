# Zirkus

[![Selbsttests](https://github.com/guushansen-pixel/zirkus/actions/workflows/selbsttests.yml/badge.svg)](https://github.com/guushansen-pixel/zirkus/actions/workflows/selbsttests.yml)

Offline-Android-App: Gedächtnis- und Logik-Training für Kinder und
Erwachsene. Zwei Bereiche in einer App: **Merken** (Merktechniken der
Gedächtnissportler, schräge Merkaufgaben, eigener Merkpalast) und **Denken**
(sieben Rätselarten, jedes erzeugt und mit genau einer Lösung). Ein Profil
pro Spieler; Alter, Stufen und Sterne gelten in beiden Bereichen.
Entstanden aus [Merkzirkus](../merkzirkus) 1.1 und [Denkzirkus](../denkzirkus) 1.0.

APK: [dist/zirkus-1.3.4.apk](dist/zirkus-1.3.4.apk) (Stand 1.3.4), ältere
Stände unter [Releases](https://github.com/guushansen-pixel/zirkus/releases).
Gebaut wird lokal unter Windows mit `build.ps1` (siehe [CLAUDE.md](CLAUDE.md)).

## Startseite

- **Spieler** mit Sternen und Altersgruppe.
- **Heute im Zirkus:** drei Spiele des Tages, mindestens eins aus jedem
  Bereich, für Tag und Spieler fest. Wer alle drei spielt (geschafft oder
  nicht), bekommt einmal +5 ⭐.
- **Merkpalast: heute wiederholen** (nur wenn etwas fällig ist).
- Die beiden Bereiche **Merken** und **Denken**, dazu die Erklärseite.

# Bereich Merken

## Spiele

| Spiel | Art | Ablauf | Umfang (Stufe 1 → 10) | Geschafft, wenn |
|---|---|---|---|---|
| Geschichten-Kette | Technik | Wörter einzeln ansehen, mit dem vorigen zu einem verrückten Bild verbinden; danach Kacheln in der Reihenfolge antippen (ab Stufe 5 mit zwei falschen dazwischen) | 4 → 13 Wörter | höchstens 1 Fehlgriff (ab 12 Wörtern 2) |
| Zahlen-Bilder | Technik | Stufe 1–2: zu jeder Ziffer das Bild wählen. Ab Stufe 3: Zahl mit ihren Bildern ansehen, dann eintippen | Quiz, dann 4 → 11 Ziffern | Quiz 9 von 10, Zahl exakt |
| Körper-Route | Technik | Dinge an Körperstellen ablegen (Füße bis Haare); danach je Stelle das Ding aus vier wählen, ab Stufe 5 in gemischter Reihenfolge | 3 → 10 Stationen | alle, ab 6 Stationen ein Fehler erlaubt |
| Namen & Gesichter | Technik | Gesicht, Name und Merkbild ansehen; danach zu jedem Gesicht den Namen aus vier wählen | 3 → 9 Personen | alle, ab 6 Personen ein Fehler erlaubt |
| Rückwärts-Kette | Aufgabe | Dinge blitzen nacheinander auf, rückwärts antippen | 3 → 12 Dinge | fehlerfrei |
| Was ist anders? | Aufgabe | Bildfeld ansehen, nach einer Pause ist ein Feld getauscht; dreimal pro Runde | 4 → 16 Felder | 2 von 3 |
| Leuchtweg | Aufgabe | Felder leuchten nacheinander auf, Weg nachtippen | 3 → 12 Felder auf 3×3 bis 5×5 | fehlerfrei |

Bei den Techniken lernt man in eigenem Tempo (Weiter-Knopf); zu jedem Bild
gibt es einen Verrückt-Tipp ("Lass es explodieren!"). Bei den Aufgaben läuft
die Darbietung von selbst.

## Merkpalast zum Selberbauen

Die Loci-Methode mit eigenen Orten und eigenen Inhalten (Merken →
*Dein Merkpalast*):

- **Route:** Name plus 3 bis 30 Orte, einer je Zeile, in Gehreihenfolge. Für
  den Einstieg gibt es die Vorlage „Wohnung" (zehn Orte, änderbar).
- **Foto-Route** (seit 1.2): Räume fotografieren und die Orte aufs Foto
  tippen (Reihenfolge = Nummer, Antippen entfernt). Lernen und Abfragen zeigen
  das Foto mit pulsierendem Punkt. Ortsnamen entstehen aus dem Raumnamen
  („Küche 1“, „Küche 2“ …).
- **Liste:** Name plus 3 bis 30 Einträge, einer je Zeile. Beliebiger Text,
  auch „dog = Hund". Leere und doppelte Zeilen fallen weg, Zeilen werden auf
  40 Zeichen gekürzt.
- **Üben:** Route und Liste wählen. *Einprägen und abfragen* zeigt Ort für
  Ort mit Verrückt-Tipp, danach wird je Ort der Eintrag aus vier gewählt (ab
  fünf Orten gemischt; die falschen Antworten stammen aus derselben Liste).
  *Nur abfragen* erscheint, sobald diese Liste zuletzt an dieser Route lag,
  und ist für den Test am nächsten Tag gedacht.
- **Lange Listen:** Hat die Liste mehr Einträge als die Route Orte, wird sie
  in Teile von Routenlänge zerlegt (1–10, 11–20, …).
- **Wertung:** keine Stufen. Geschafft nach derselben Regel wie die
  Körper-Route (alle, ab 6 Orten ein Fehler erlaubt); dafür gibt es Sterne
  in Höhe der halben Länge, aufgerundet.

Eine Route merkt sich nur ihre letzte Belegung (`last`), so wie der Kopf
auch: Wer Teil 2 an dieselbe Route legt, überschreibt Teil 1.

Tippen ist nur beim Anlegen nötig; abgefragt wird wie überall per Auswahl.

### Wiederholung

Nach geschafftem Einprägen plant der Zirkus Abfragen nach 1, 3, 7 und 21
Tagen (`reviewNext`). Eine fällige Wiederholung erscheint auf der
Startseite und startet direkt als „Nur abfragen“. Geschafft rückt sie eine
Stufe weiter; nicht geschafft heißt: morgen noch einmal von vorn. Zu früh
abfragen zählt nicht, erneutes Einprägen setzt auf den Anfang. Nach der
vierten Wiederholung gilt die Liste als „sitzt“.

# Bereich Denken

## Rätsel

| Rätsel | Aufgabe | Stufe 1 → 10 | Runde geschafft, wenn |
|---|---|---|---|
| Zahlenreihen | nächste Zahl aus vier wählen | feste Schritte, Abziehen, Malnehmen, zwei Schritte im Wechsel, wachsende Abstände, Summen- und Quadratreihen, ×2/−c im Wechsel, zwei verschachtelte Reihen, ×k+c | 4 von 5 |
| Muster-Lücke | fehlendes Bild in einem 3×3-Feld wählen | Form, Farbe und Anzahl folgen je einer Regel (überall gleich, je Zeile, je Spalte, oder in jeder Zeile und Spalte alle drei); ab Stufe 5 sechs Antworten, ab Stufe 6 Lücke an beliebiger Stelle und neun verschiedene Figuren | 3 von 4 |
| Wer steht wo? | Tiere nach Hinweisen in eine Reihe stellen | 3 → 6 Tiere; Hinweise erst Platz und "direkt links von", dann "neben", "irgendwo links von", ab Stufe 5 Verneinungen, ab 7 "zwischen", ab 8 kein fester Platz mehr | gelöst mit höchstens einem Fehlversuch (nach drei wird aufgelöst) |
| Wer ist größer? | aus einer Kette von Vergleichen schließen | 3 → 6 Kinder; Fragen nach dem Größten/Kleinsten, ab Stufe 4 Paarvergleich, ab 7 "Wie viele sind größer als …?" | 3 von 4 |
| Code knacken | geheimen Farbcode erraten | 3 Stellen/3 Farben → 5 Stellen/7 Farben, 7–8 Versuche; ab Stufe 4 Farben doppelt möglich | innerhalb der Versuche geknackt |
| Mini-Sudoku | Feld ausfüllen | 4×4 mit 10 → 6 Vorgaben (Stufe 1–5), 6×6 mit 22 → 14 Vorgaben (Stufe 6–10) | gelöst mit höchstens einem Fehlversuch (volles Feld mit Fehlern; neu geprüft wird erst, wenn alle roten Felder geändert sind) |
| Stimmt das sicher? | folgt eine Behauptung zwingend aus zwei Sätzen? | 12 Schlussformen mit Quatsch-Wörtern (Blubbs, Zapps …), zuerst mit einer Figur, dann mit ganzen Gruppen | 5 von 6 |

Nach jeder Antwort erscheint die Erklärung (Regel der Reihe, Reihenfolge,
Grund für den Schluss). Kinder von 6–13 bekommen beim 4×4-Sudoku Obst statt
Ziffern.

## Warum die Rätsel stimmen

Jeder Erzeuger ist eine reine Funktion mit eigener Zufallsquelle und wird im
Selbsttest (`?debug=1`) auf allen zehn Stufen je zwölfmal geprüft:

- **Muster:** Von den angebotenen Bildern erfüllt genau eines die Regeln
  (`musterFits`). Jeder Wert kommt unter den Antworten gleich oft vor, die
  richtige lässt sich also nicht am Aussehen der Auswahl erraten.
- **Wer steht wo?:** Alle Anordnungen werden durchprobiert; genau eine
  erfüllt die Hinweise, und kein Hinweis ist überflüssig.
- **Mini-Sudoku:** Ein Löser zählt die Lösungen; es muss genau eine sein.
  Dazu muss `sdLogic` das Feld ohne Raten füllen können.
- **Stimmt das sicher?:** Jede Schlussform wird in allen Welten mit drei
  Dingen durchgerechnet (`formValid`) und muss zur Einstufung passen.
- **Zahlenreihen, Vergleiche, Code:** Antwort gegen die erzeugende Regel
  geprüft, Antwortmöglichkeiten verschieden.

## Alter und Schwierigkeit

- **Altersgruppe** (Kind 6–9, Kind 10–13, ab 14 und Erwachsene) bestimmt
  die Einstiegsstufe je Bereich (Merken 1/2/3, Denken 1/2/4), den
  Zeitfaktor für selbst ablaufende Merkaufgaben (1,4 / 1,15 / 1) und ob die
  Erklärungen in der Kinder- oder Erwachsenenfassung erscheinen.
- **Stufe** je Spiel und Spieler, 1 bis 10: geschafft → eine höher, nicht
  geschafft → eine tiefer. Sterne in Höhe der Stufe für jede geschaffte
  Runde, Merkpalast halbe Listenlänge.

## Einordnung

Die Merktechniken sind gut belegt, wenn man sie anwendet. Merkaufgaben und
Rätsel verbessern vor allem die Leistung in genau diesen Aufgaben; ein
allgemein stärkeres Gedächtnis oder mehr Intelligenz verspricht die App
nicht und sagt das auch.

## Datenmodell (localStorage)

`zirkus.data.v1`: `{schema, cur, profiles: [{id, name, age: 'k1'|'k2'|'e',
levels: {spiel: stufe}, stats: {spiel: {n, ok, best}}, stars,
palaces: [{id, name, stations: [text], last: {list, part, ts, right, n},
  photos?: [{id, name, pts: [{x, y}]}], spots?: [{ph, x, y}]}],
lists: [{id, name, items: [text]}],
reviews: {"route|liste|teil": {step, due}},
daily: {day, games: [spiel], done: [spiel], bonus}}]}`

Spielschlüssel sind über beide Bereiche eindeutig, `stats.palast` zählt die
Merkpalast-Runden. Bei Foto-Routen ist `photos` die Quelle, `stations` und
`spots` (gleich lang) werden daraus abgeleitet; die Bilder selbst liegen in
IndexedDB `zirkus-fotos` (Schlüssel = Foto-id). Der Spielstand liegt nur auf
dem Gerät; Sicherung über HealthLog (AppBackup). Spielstände der alten Apps werden nicht übernommen.

**Version und Migration:** `schema` ist die Version des Datenmodells (`SCHEMA`
im Code, zurzeit 1; ein Stand ohne `schema` gilt als 1). Beim Start baut
`migrateDb` den gespeicherten Text Schritt für Schritt über `MIGRATE[v]`
(v → v+1) auf den aktuellen Stand um; unbekannte Felder bleiben erhalten.
Vorher wird der alte Text unter `zirkus.data.backup.migriert` gesichert.
Ist der Stand nicht lesbar oder scheitert ein Schritt, landet er unter
`zirkus.data.backup.kaputt` und die App beginnt leer; stammt er von einer
neueren App-Version (`schema` > `SCHEMA`, etwa nach Rücksicherung oder
Downgrade), wird nichts gespeichert. In beiden Fällen löscht `phGc` keine
Fotos. Wer das Datenmodell ändert: `SCHEMA` erhöhen, Schritt in `MIGRATE`
eintragen, alte Schritte nie ändern.
