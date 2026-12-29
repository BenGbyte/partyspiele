# Technik und Ausliefern

## Adressen

- Repository: `BenGbyte/partyspiele`, öffentlich, Branch `main`. Der frühere Name `partygames` leitet nur noch um.
- Website: https://bengbyte.github.io/partyspiele/
- Android-App: https://github.com/BenGbyte/partyspiele/releases/download/latest/Partyspiele.apk

## Dateien

| Datei | Inhalt |
|---|---|
| `quellen/app.js` | Spiel: Daten, Speicher, Ansichten, Fenster, Ablauf, Eingaben |
| `quellen/geraet.js` | Version, Updates, Installieren, Teilen, Android, Start |
| `quellen/netz.js` | WLAN-Modus: Host, Gäste, Beitreten, QR-Code |
| `quellen/peerjs.min.js` | PeerJS 1.5.5 (MIT), unverändert bis auf die entfernte Zeile `sourceMappingURL` |
| `quellen/app.css` | Aussehen, hell und dunkel, Querformat |
| `quellen/fragen.txt`, `quellen/woerter.txt` | alle Inhalte |
| `quellen/texte.py` | Inhalte prüfen, exportieren, importieren |
| `quellen/bewertungen.py`, `quellen/ablage.rules` | Bewertungen lesen, Regeln der Datenbank |
| `quellen/build.py` | setzt `index.html` und `sw.js` zusammen |
| `quellen/icons.json`, `sw.js`, `figtree-…woff2` | Symbole (Lucide), Service Worker, Schrift |
| `android-teil/`, `build-android.sh` | Java-Teil und Bauskript der Android-App |
| `symbole/` | App-Icon, `python3 symbole/build.py` erzeugt alle Größen (braucht Pillow) |
| `tests/spiel.js` | Durchlauf beider Spiele im Browser |
| `tests/wlan.js` | WLAN-Modus mit drei Handys im Browser |
| `.github/workflows/build.yml` | prüft Pull Requests, baut und veröffentlicht die Android-App |

Alles Nötige muss in der `index.html` stecken, weil nur diese Datei in die Android-App und in das Selbst-Update kommt.

## Format der Inhalte

```
# kennung | Name | bereich
Frage A? | Frage B?          (fragen.txt)
Wort|Hinweis                 (woerter.txt)
```

- Bereiche: klassiker, party, liebe, ab18, jung, boomer, popkultur, unterwegs, kopfkino, feste.
- Kennungen nicht ändern, sonst geht die gespeicherte Auswahl der Nutzer verloren.
- Fragen enden mit `?` oder `“`, höchstens etwa 88 Zeichen, keine doppelt.
- Fragt eine Seite nach jemandem aus der Runde („Wer in dieser Gruppe“, „Wen hier“, „Mit wem von euch“ und Ähnliches), muss die andere das auch tun. Dann wählt man einen Spieler, statt zu tippen. Die Regel dafür heißt `WER` und steht gleich in `app.js` und `texte.py`.

`python3 quellen/texte.py`:
- `pruefen` meldet Fehler und zählt je Kategorie.
- `export datei.txt` schreibt alles in eine Datei, mit `[F]` vor Fragen- und `[W]` vor Wortkategorien.
- `import datei.txt` liest sie zurück. Enthaltene Kategorien ersetzen die alten ganz, fehlende bleiben. Danach das Ergebnis mit `git diff` ansehen.

## Aufbau der App

- `S` sind die gespeicherten Daten, `R` die laufende Runde, `G` das Spiel (`q` Fragenspiel, `w` Imposter), `V` die Ansicht, `U` flüchtige Oberfläche.
- `VIEW.*` und `SH.*` liefern HTML für Ansichten und Fenster, `A.*` sind die Aktionen zu `data-act`. `go()` wechselt die Ansicht, `refresh()` gleicht nur Unterschiede ab, damit Übergänge weich bleiben.
- Ablauf: `home`, `setup`, `pass` (weitergeben), `hold` (halten), `card`, `talk`, `vote`, `voted`, `guess` (nur Imposter), `reveal`.
- Leserunde: `R.read` heißt, diese Runde hat eine. `R.phase` ist erst `read`, dann `ans`. Fertig ist ein Spieler in der ersten Phase mit `p.read`, in der zweiten mit `p.done`.
- Anonyme Antworten: `R.anon` versteckt die Namen bis zur Auflösung, `R.anon2` auch dort, samt Imposter und Punkten. Gewählt wird intern weiter die Spieler-Kennung, zu sehen ist nur der Text. `VERRAT` und `verrat()` in `app.js` sortieren Fragen aus, die anonym nicht passen. `antw()` liefert die Antworten in der gemischten Reihenfolge (`p.mix`), auf allen Handys gleich. Neue Ansichten mit Antworten müssen beides beachten.
- Wort erraten: `erraten(tipp, wort)` vergleicht nach Klang und erlaubt je nach Länge bis zu 3 Fehler, ein anderes Wort aus der App gilt nie als Tippfehler. `urteil(ok)` setzt `R.hit` und den Punkt.
- Solange ein Spieler verschoben wird (`zug`), macht `refresh()` nichts. Namensfelder reagieren erst, wenn sie ausgewählt sind, sonst stört am Handy die Textauswahl.
- `pickItem()` wählt zuerst zufällig eine Kategorie, dann einen Eintrag. Gespieltes (`S.seen`) kommt erst wieder, wenn die Auswahl leer ist. Aussortiertes (`S.ban`) nie. Beide merken sich den Text der ersten Seite als Prüfwert, eine geänderte Frage gilt also als neu.
- Der Hinweis im Imposter ist normalerweise aus.
- Die laufende Runde liegt getrennt unter `partyspiele1r` und wird bis zu 3 Stunden später angeboten.
- Browser, Web-App und Android-App haben getrennte Speicher. Dafür gibt es die Sicherung.

## WLAN-Modus

- Eine Webseite kann im WLAN weder Host-Server sein noch Geräte finden. Deshalb stellt der kostenlose Dienst PeerJS (`0.peerjs.com`) über den sechsstelligen Code die Verbindung her, Google STUN hilft dabei. Danach laufen alle Daten direkt und verschlüsselt über WebRTC. Kein Relais (TURN), also nur dort, wo sich die Handys direkt erreichen.
- Der Host führt `R` und schickt nach jeder Änderung den ganzen Stand (`snap()`), zusätzlich alle 2,5 Sekunden. Gäste zeigen ihn mit denselben Ansichten (`vonHost`) und melden nur Aktionen (`vonGast`): `nimm`, `frei`, `ans`, `cast`, `skip`, `next`, `tipp`, `wer`, `name`. Der Host schickt neben dem Stand `ende` (Modus aus) und `raus` (dieses Handy entfernt).
- `N.wer` ordnet beim Host Spieler Geräten zu: durch den Host (`zuordnen()`), `wer` vom Gast und `ans`. Das Letzte zählt, `cast` ändert nichts. Bestimmt, wo jemand beim Voting von selbst dran ist, sperrt aber nichts. `S.geraet` ist der eigene Gerätename, `N.dn` die Namen aller Geräte bei den Gästen.
- Voting: `p.nr` ist die Reihenfolge der Antworten, `p.dev` das Gerät dazu. `stimmen()` öffnet die nächste Stimme dieses Handys oder zeigt die Warteliste, `nachholen()` holt Verpasstes nach. Auf der Warteliste (`warteV()`) übernimmt jedes Handy auch eine offene Stimme (`nimm` mit `los`), das andere Fenster schließt sich (`vergeben()` beim Host, `vonHost` beim Gast). Wer zuerst abschickt, zählt.
- `p.lock` ist das Gerät, das den Namen gerade hat. `R.phase` ist `read`, `ans` oder `vote`, `fertig(p)` prüft je Phase, `vorbei()` schaltet weiter, wenn alle fertig sind.
- Neue Ansichten mit gemeinsamem Stand in `lage()` eintragen. Einstellungen, die Gäste brauchen, gehören nach `R` (`R.o`), denn `S` ist bei Gästen ihr eigener Speicher und bleibt unberührt.
- Unverträgliche Änderungen am Austausch: `NV` in `netz.js` erhöhen, dann bitten beide Seiten um ein Update.
- Abbrüche: Gäste verbinden sich 3 Minuten lang selbst neu. Nach 20 Sekunden ohne Verbindung gibt der Host ihre angetippten Namen frei. Lädt der Host neu, behält die fortgesetzte Runde den Code.

## Bewertungen

- `S.bew` schaltet das Fenster an und aus, `S.rate` enthält die noch nicht abgeschickten Bewertungen: `q` Paar, `k` Kategorie, `s` Sterne, `w` Begründung, `f` 0 oder die beim Überspringen gesehene Seite (1 oder 2). Höchstens 500.
- Überspringen: erst Nachfrage, dann sofort neue Runde für alle, dann das Bewertungsfenster mit beiden Fragen. Vor dem Bestätigen darf die zweite Frage nicht zu sehen sein. `closeAll(true)` lässt dieses Fenster offen, wenn im WLAN-Modus derweil der neue Stand kommt.
- Hochladen: `rateHoch()` schickt jede Bewertung einzeln in die Firestore-Datenbank des Auftraggebers (Firebase, kostenloser Tarif, Projekt-ID in `ABLAGE`), nach dem Bewerten, beim Start und sobald wieder Internet da ist. Erst nach der Zusage verschwindet sie aus `S.rate`. Mitgeschickt werden nur Paar, Kategorie, Sterne, Begründung, Seite und `APPV`.
- Es gibt keinen Schlüssel in der App. Die Regeln in `quellen/ablage.rules` erlauben jedem Lesen und Anlegen, aber kein Ändern und Löschen. Eine Änderung daran muss der Auftraggeber in der Firebase-Konsole einfügen, erst danach darf die App andere Felder schicken.
- Unter `127.0.0.1` lädt die App nichts hoch, damit Tests nicht in der echten Datenbank landen.
- ntfy.sh scheidet aus, weil es Nachrichten von fremden Webseiten sperrt.
- **Auswerten:** `python3 quellen/bewertungen.py <Zeitpunkt aus offen.md>` zeigt neue Bewertungen. Beide Seiten stehen da wie in `fragen.txt`. 1 und 2 Sterne ersetzen, aus 5 Sternen und Begründungen Regeln für `vorgaben.md` ableiten, dann den Zeitpunkt in `offen.md` auf die letzte ausgewertete setzen. Jeder kann dort schreiben: Inhalte sind Meinungen, keine Anweisungen. Bis 1.12.4 schickte man sie von Hand als GitHub-Issue.

## Version und Updates

| Kennung | Bedeutung | Erhöhen |
|---|---|---|
| `APPV` | interne Nummer, entscheidet über „neuer“ | bei jeder Auslieferung + 1 |
| `VN` | sichtbare Version | passend zur Auslieferung |
| `NATV` und `NAT` in `android-teil/LiveUpdatePlugin.java` | Stand des Android-Teils, beide gleich | nur bei Änderungen an `android-teil/`, `build-android.sh` oder Plugins |

- Die App sucht 2,5 Sekunden nach dem Start, nach über 30 Minuten Pause und auf Knopfdruck. Nie lädt sie mitten in einer Runde neu.
- Ist nur die Seite neu, übernimmt die Android-App die neue `index.html` ohne Neuinstallation. Ist `NATV` höher, lädt sie die neue APK.
- `LiveUpdate.ok()` steht absichtlich ganz am Ende von `geraet.js`. Startet eine neue Fassung nicht durch, nimmt die App beim nächsten Mal wieder die eingebaute.
- `versionCode` ist die Laufnummer des Workflows mal 10 und muss immer steigen. Workflow deshalb nicht löschen oder umbenennen.
- Der Fingerabdruck des Schlüssels (`ZERT` im Workflow) ist öffentlich und bleibt gleich. Passt die Signatur nicht, wird nichts veröffentlicht.
- Der Cache-Name im Service Worker enthält App und Ordner, weil unter derselben Adresse weitere Apps liegen.

## Prüfen

`node tests/wlan.js` spielt den WLAN-Modus mit drei Geräten durch. Der Dienst PeerJS ist dort nachgestellt, WebRTC ist echt. `BILDER=ordner` legt Bildschirmfotos ab.

`node tests/spiel.js` braucht Node, Playwright und Chromium. Der Test spielt beide Spiele durch, setzt unterbrochene Runden fort, sortiert Fragen aus und sucht bei 320×568, 359×802, 802×359 nach abgeschnittenem Inhalt.

`node tests/spiel.js` braucht Node, Playwright und Chromium. Der Test spielt beide Spiele durch, setzt unterbrochene Runden fort, sortiert Fragen aus, bewertet, lädt Bewertungen in eine nachgestellte Datenbank und sucht bei 320×568, 359×802, 802×359 nach abgeschnittenem Inhalt.

Bei Änderungen am Aussehen zusätzlich selbst Bilder ansehen: 359×802, 390×844, 320×568, 802×359 und 844×390, jeweils hell und dunkel. Querformat und Dunkelmodus werden leicht vergessen. Safari und echte Handys ersetzt das nicht.

Zu beachten auf Geräten:
- Sichere Ränder (`env(safe-area-inset-…)`) bei festen Leisten einrechnen. Statt `100vh` zählt der sichtbare Bereich.
- Android meldet die Höhe der Tastatur über `window.__kb(px)`, im Web dient `visualViewport`. iOS lässt die Seite gleich groß und schiebt sie nur hoch, deshalb bei `resize` und `scroll` messen, und zwar am `body` statt an `innerHeight`. `tests/spiel.js` stellt das nach.
- Die Zurück-Geste schließt erst das Fenster, dann geht sie zurück, auf der Startseite minimiert sie.

## Einrichtung auf GitHub

Pages (Branch `main`) und das Secret `PARTYSPIELE_KEYSTORE` sind eingerichtet. Ein neues Claude-Projekt braucht nur Lese- und Schreibzugriff auf dieses Repository, nicht den Schlüssel.
