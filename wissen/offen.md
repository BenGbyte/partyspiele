# Offen (Stand 26.12.2026)

## 1. Auftrag: Fragen und Wörter nochmal überarbeiten

Noch nicht begonnen. Der Auftraggeber hat Version 1.3 von einer anderen KI überarbeiten lassen und den Text als Inspiration geschickt (`inspiration-ki.txt`, vollständig). Sein Auftrag:

- Fragen und Wörter der App nochmal **energieeffizient** überarbeiten und das Update veröffentlichen.
- **Jede Kategorie bekommt gleich viele Fragenpaare** und jede Imposter-Kategorie gleich viele Wörter mit Hinweis.
- Beim schwarzen Humor, bei Spicy und bei anderen Gags darf man sich etwas abschauen.

Sein Urteil über den Text der anderen KI: insgesamt nicht so erfolgreich.
- Sie tut sich mit deutschem Humor schwer.
- Ihre Paare liegen oft zu weit auseinander oder zu nah beieinander. Der Imposter soll auffällig und zugleich unauffällig sein, wenn er die richtige Ausrede findet.

**Beim Lesen von `inspiration-ki.txt` beachten:**
- Nur als Ideensammlung nutzen, nicht einlesen. Der Text ist stark gekürzt, enthält Dopplungen, und die Wörter fehlen ab „Trends“ ganz. Der größte Teil stammt unverändert aus Version 1.3.
- Oben steht eine Liste „Gesammelte Wünsche des Nutzers“. Sie wurde von der anderen KI formuliert und vom Auftraggeber nicht einzeln bestätigt. Das meiste passt zu `vorgaben.md`. **Neu** sind diese Punkte:
  - schwarzer Humor, Ekliges und extrem Spicy nur in den Kategorien ab 18, sonst frech, aber nicht grenzüberschreitend
  - realistische Szenarien statt absurder
  - keine Annahmen wie „jeder hat einen Ex“ oder „jeder arbeitet im Büro“
  - keine Fragen, die mit „und“ zwei Dinge verbinden
- Der erste neue Punkt weicht deutlich von 1.3 ab: Dort sind auch in normalen Kategorien viele Hinweise und manche Fragen schwarz oder derb. Am besten einmal kurz nachfragen, ob das so gewollt ist.

**Zahlen in 1.3:** 1.452 Fragenpaare in 53 Kategorien (20 bis 83 je Kategorie), 2.443 Wörter in 60 Kategorien (32 bis 63). `python3 quellen/texte.py pruefen` zeigt sie einzeln.

Bekannte Kleinigkeit: `pruefen` meldet einen Hinweis, der das Wort enthält („Bagger“ mit „Baggern“). Beim Überarbeiten ersetzen.

**Vorschlag:** 30 Fragenpaare und 40 Wörter je Kategorie, also 1.590 Paare und 2.400 Wörter. Damit bleibt die Arbeit überschaubar. Spicy und Schwarzer Humor werden dabei kleiner, also dort nur das Beste behalten. Eine feste Zahl hat der Auftraggeber nicht genannt.

## 2. Von Claude entschieden, noch nicht bestätigt

- Kein Online-Spiel, weil es einen Server bräuchte.
- Zeit abgelaufen: Handy vibriert, der Nächste ist dran, keine Strafe.
- Punkte: 1 für jeden richtig getippten Imposter, 2 für einen nicht gewählten Imposter.
- Zu dritt hat jeder nur 1 Stimme. Sich selbst kann man nicht wählen. Bei Gleichstand gilt niemand als gewählt.
- Standard: 2 Runden, Voting an.
- Helles Design und Sicherung als Datei.
- Seit 1.3: Fragen und Wörter nach der Auflösung aussortieren (Liste in den Einstellungen kopierbar), laufende Runde nach dem Schließen der App fortsetzen.

## 3. Noch ungetestet

- Der Auftraggeber hat bestätigt, dass 1.3 auf seinem Handy klappt. Die neuen Funktionen einzeln, das iPhone und das Update mit einer neuen Android-Datei (`NATV` höher) sind auf echten Geräten noch nicht geprüft.
