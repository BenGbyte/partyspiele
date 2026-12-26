# Partyspiele

Imposter und Fragenspiel zum Herumreichen auf einem Handy. Alles steckt in einer `index.html`, ohne Server und ohne Konto.

- Website und Web-App: https://bengbyte.github.io/partyspiele/
- Android-App: https://github.com/BenGbyte/partyspiele/releases/download/latest/Partyspiele.apk

## Ändern und ausliefern

1. Nur in `quellen/` ändern. `index.html` und `sw.js` entstehen daraus.
2. In `quellen/geraet.js` `APPV` um 1 erhöhen. `VN` ist die sichtbare Version.
3. Bei Änderungen am Android-Teil (`android-teil/`, `build-android.sh`) zusätzlich `NATV` in `quellen/geraet.js` und `NAT` in `android-teil/LiveUpdatePlugin.java` um 1 erhöhen.
4. `python3 quellen/texte.py pruefen`, `python3 quellen/build.py` und `node tests/spiel.js` ausführen, dann alles hochladen.

Ein Stand auf `main` ist sofort live, installierte Apps holen ihn sich von selbst.

**Nie ändern:** Kennung `de.partyspiele.app`, Signaturschlüssel, Speicherschlüssel `partyspiele1`.

Das ganze Projektwissen steht in `CLAUDE.md` und im Ordner `wissen/`.
