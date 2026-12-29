# Partyspiele: Anleitung für Claude

Partyspiele ist eine App mit zwei Spielen, **Imposter** und **Fragenspiel**, zum Herumreichen auf einem Handy oder im WLAN-Modus auf mehreren. Alles steckt in einer `index.html`, ohne eigenen Server, Konto oder Framework. Sie läuft als Website, Web-App und Android-App.

Dieses Repository enthält das ganze Projektwissen. Ein früherer Chat ist nicht nötig. Stand: Version 1.13 (`APPV` 32), 29.12.2026.

## Zuerst lesen

| Datei | Wann |
|---|---|
| `wissen/offen.md` | immer: offene Aufträge und unbestätigte Entscheidungen |
| `wissen/vorgaben.md` | vor jeder Änderung an Fragen, Wörtern oder Bedienung |
| `wissen/technik.md` | vor Änderungen am Code und vor dem Ausliefern |
| `wissen/inspiration-ki.txt` | Ideensammlung, für 1.4 bereits ausgewertet |

**Bei jedem Auftrag kurz nach neuen Bewertungen schauen** (Wunsch vom 29.12.2026): `python3 quellen/bewertungen.py <Zeitpunkt>`, der Zeitpunkt steht in `wissen/offen.md`. Gibt es neue, in der Antwort in einem Satz erwähnen. Eingearbeitet werden sie, wenn er darum bittet oder der Auftrag die Fragen betrifft, siehe „Bewertungen“ in `wissen/technik.md`.

`git log` und die beschriebenen Pull Requests zeigen den Verlauf.

## So arbeitet der Auftraggeber (Konto BenGbyte)

- Deutsch, du, kurz und am Handy lesbar, ohne Fachsprache. Ergebnis zuerst, dann was er tun muss, dann was ungetestet ist.
- Er schickt lange Sammelnachrichten. Jeden Punkt abarbeiten und am Ende gegen die Nachricht abhaken.
- „Lass dir was einfallen“ heißt: selbst entscheiden, nicht nachfragen. Auf rein theoretische Fragen nur antworten, nichts ändern.
- Er möchte energie- und zeiteffizientes Arbeiten: gezielt ändern, keine unnötigen Runden.
- Die App soll simpel bleiben. Neue Funktionen nur, wenn sie wirklich fehlen.
- Er hat am 26.12.2026 erlaubt, Updates selbstständig zu veröffentlichen, wenn die Tests klappen.
- Ehrlich sagen, was nur im Browser und nicht auf echten Handys geprüft ist.

## Nie ändern

- Android-Kennung `de.partyspiele.app`, von ihm gewählt. Sonst ist es für Android eine andere App.
- Den Signaturschlüssel. Er liegt nur als Secret `PARTYSPIELE_KEYSTORE` auf GitHub und als Sicherung beim Auftraggeber. Inhalt und Passwort nie ausgeben, speichern oder in Logs schreiben. Den Schlüssel einer anderen App nicht verwenden.
- Den Speicherschlüssel `partyspiele1` und die Bedeutung vorhandener Felder. Neue Felder nur ergänzen und in `load()` absichern. Spielernamen, Punkte und eigene Decks dürfen durch ein Update nie verloren gehen.
- Die Schreibweise `const APPV=32,NATV=1,VN='1.13',BETA=0;`. App und Bauskripte suchen genau danach.
- Die Halte-Animation beim Aufdecken. Sie gefällt ihm.

Das Repository ist öffentlich: keine Zugangsdaten und nichts Persönliches hineinschreiben.

## Ändern und ausliefern

1. Neuesten Stand von `main` holen und auf einem eigenen Branch arbeiten.
2. Nur in `quellen/` ändern. `index.html` und `sw.js` entstehen daraus.
3. In `quellen/geraet.js` `APPV` um 1 erhöhen, `VN` ist die sichtbare Version. Nur bei Änderungen am Android-Teil auch `NATV` und `NAT` erhöhen, siehe `wissen/technik.md`.
4. Prüfen und bauen:
   ```
   python3 quellen/texte.py pruefen
   python3 quellen/build.py
   node tests/spiel.js
   node tests/wlan.js
   ```
5. Pull Request auf `main`, auf den grünen Check „android“ warten, zusammenführen.
6. Prüfen, ob auf `main` „App bauen“ und die Pages-Auslieferung grün sind.

**Ein Stand auf `main` ist sofort live.** Installierte Apps holen ihn sich von selbst, sobald `APPV` höher ist.

Wissen aktuell halten: Neue Vorgaben des Auftraggebers in `wissen/vorgaben.md` ergänzen, Erledigtes aus `wissen/offen.md` streichen.
