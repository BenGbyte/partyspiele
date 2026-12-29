# Offen (Stand 27.12.2026)

## 1. Aufträge

Keine offen. Stand der Inhalte seit 1.7: 2.650 Fragenpaare (50 je Kategorie, knapp die Hälfte neu geschrieben, die schwächsten gestrichen) und 4.800 Wörter (80 je Kategorie).

Seit 1.9.1 (28.12.2026): alle 2.650 Paare gegen die Prüfliste des Auftraggebers gelesen, 266 ersetzt, etwa 5 je Kategorie. Auf GitHub lag bis dahin noch kein einziges Issue mit Bewertungen. Seit 1.12.2 (29.12.2026): weitere 320 merkwürdige, nicht selbsterklärende Paare ersetzt, gezielt und ohne alle 2.650 neu zu lesen. Wenn ihm noch welche auffallen: Beispiele nennen lassen und gleich die ganze Art ersetzen. Seit 1.12.3: erste Sternebewertungen (im Chat geschickt, nicht als Issue) eingearbeitet, siehe `vorgaben.md`.

Laufend: Bewertungen auswerten, sobald welche auf GitHub liegen, siehe „Bewertungen“ in `technik.md`.

Diese Punkte aus der Wunschliste der anderen KI (`inspiration-ki.txt`) sind nicht einzeln bestätigt: realistische statt absurder Szenarien, keine Fragen, die mit „und“ zwei Dinge verbinden.

## 2. Von Claude entschieden, noch nicht bestätigt

- Seit 1.11: Die Zuordnung von Personen zu Handys bleibt, weil sie bestimmt, wo jemand beim Voting von selbst dran ist. Sie ist freiwillig, sonst zählt, wo jemand antwortet. Entfernt der Host ein Handy, kommen dessen Spieler auf sein eigenes.
- Seit 1.8: Im WLAN-Modus startet nur der Host das Voting, die Auflösung und die nächste Runde. Weitertippen beim Imposter, Überspringen und Worterraten geht an jedem Handy. Der Host kann einen vergebenen Namen wieder freigeben.
- Seit 1.8.8: Im Chaos-Modus kommt eine Runde ganz ohne Imposter so oft vor wie bisher (bei 4 Spielern jede fünfte), sonst ist jede Anzahl bis zur halben Gruppe gleich wahrscheinlich.
- Seit 1.9: Bei freier Wahl (Chaos, oder Zufällig und Benutzerdefiniert ohne angezeigte Anzahl) ist gewählt, wen mehr als die Hälfte der anderen verdächtigt. Jeder falsche Tipp kostet die Crew 1 Punkt. Gibt es keinen Imposter, bringt „Es gibt keinen Imposter“ 1 Punkt. Bei „Zufällig“ muss man mindestens eine Person wählen, weil es dort immer einen Imposter gibt. Punktestände können unter null fallen. Tipps der Imposter zählen nicht.
- Seit 1.9 im WLAN-Modus: Jeder stimmt an dem Handy ab, an dem er geantwortet hat. Zurück beim Abstimmen bricht beim Host das ganze Voting nach Nachfrage ab.
- Seit 1.10.1: Auch bei „Fest“ ist höchstens die halbe Gruppe Imposter. Bei „Benutzerdefiniert“ stehen die Balken darüber anfangs auf null, lassen sich aber hochziehen. Wird die Anzahl angezeigt und gibt es keinen Imposter oder müsste jeder jeden wählen, fällt das Voting aus. Steigt der einzige Imposter aus, gibt es keine Punkte. Zwei gleiche Namen lassen sich nicht starten.
- Seit 1.12, anonyme Antworten: Bleiben die Namen auch nach dem Voting geheim, zeigt die Auflösung nur die Antwort des Imposters, nicht seinen Namen, und es gibt keine Punkte, weil sie ihn verraten würden. Ausgeschlossen sind auch Fragen, deren Antwort den Schreiber verrät (eigener Spitzname, Beruf, Sitznachbar). Schreiben zwei dasselbe, stehen beide Texte einzeln da, dann entscheidet das Glück.
- Zeit pro Wort im Imposter abgelaufen: Handy vibriert, der Nächste ist dran, keine Strafe.
- Punkte: 1 für jeden richtig getippten Imposter, 2 für einen nicht gewählten Imposter.
- Sich selbst kann man nicht wählen. Bei bekannter Anzahl entscheiden bei Gleichstand die Stimmen der Crew (seit 1.10.1), sonst könnten sich die Imposter bei halb und halb immer selbst retten. Hilft auch das nicht, gilt niemand als gewählt.
- Standard: 2 Runden, Voting an.
- Seit 1.6: Wort erraten kommt nach dem Auflösen des Imposters und vor dem Wort, ein Versuch, bei mehreren Impostern gemeinsam, richtig gibt jedem Imposter 1 Punkt. Normalerweise an. Die Runde kann das Urteil der App mit „Doch richtig“ oder „Doch falsch“ umdrehen.
- Seit 1.6: In der Leserunde läuft keine Antwortzeit. Gespeicherte alte Zeiten springen auf die nächste Stufe (15 auf 20, 30 auf 40, 120 auf 90 Sekunden).
- Helles Design und Sicherung als Datei.
- Die Fragen aus 1.7 und die Wörter aus 1.5 hat noch niemand in einer echten Runde gespielt. Schwache fallen am besten über die Sterne auf.
- Seit 1.7: 50 statt 60 Paare je Kategorie, „alte Flamme“ statt „Ex“. Die Bewertung ist normalerweise an, gilt nur im Fragenspiel und nicht für eigene Decks. Abgeschickt wird von Hand als Issue auf GitHub, weil ein automatischer Weg einen eigenen Server oder fremden Dienst bräuchte.
- Seit 1.3: Fragen und Wörter nach der Auflösung aussortieren (Liste in den Einstellungen kopierbar), laufende Runde nach dem Schließen der App fortsetzen.

## 3. Noch ungetestet

- 1.8 und 1.11: WLAN-Modus nur mit drei Browserfenstern geprüft, das Beitreten auch über den echten Dienst PeerJS. Offen: echte Handys, vor allem iPhone mit Android gemischt, und WLANs, die Geräte voneinander trennen (Gäste-WLAN).
- 1.7: „Auf GitHub abschicken“ auf echten Handys, vor allem in der Android-App, als iPhone-Web-App und wenn die GitHub-App installiert ist. Klappt es nicht, bleibt „Kopieren“.
- 1.6: Verschieben der Spieler nur mit nachgestelltem Finger in Chromium geprüft, nicht auf echten Handys, vor allem nicht auf dem iPhone.
- 1.4.1: Eingabefelder über der iPhone-Tastatur. Nur mit nachgestellter Tastatur geprüft, Bestätigung vom echten iPhone steht aus.
- Der Auftraggeber hat bestätigt, dass 1.3 auf seinem Handy klappt. Die neuen Funktionen einzeln, das iPhone und das Update mit einer neuen Android-Datei (`NATV` höher) sind auf echten Geräten noch nicht geprüft.
