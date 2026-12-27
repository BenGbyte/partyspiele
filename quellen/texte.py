# Fragen und Wörter prüfen, exportieren und importieren.
# Aufruf: python3 quellen/texte.py pruefen | export datei.txt | import datei.txt
import pathlib, re, sys
Q = pathlib.Path(__file__).resolve().parent
DATEI = {'F': Q / 'fragen.txt', 'W': Q / 'woerter.txt'}
TRENNER = {'F': ' | ', 'W': '|'}
BEREICHE = {'klassiker', 'party', 'liebe', 'ab18', 'jung', 'boomer', 'popkultur', 'unterwegs', 'kopfkino', 'feste'}
# Fragt nach jemandem aus der Runde, dann wählt man einen Namen. Dieselbe Regel steht in app.js (WER)
WER = re.compile(r'''^(?:(?:an|auf|bei|für|gegen|hinter|mit|nach|neben|über|um|von|vor|zu)\s+)?(?:(?:wer|wen|wem|wessen)(?!\s+oder\s+was)\s.*?(?:\bhier\b|\b(?:von|unter)\s+(?:euch|uns)\b|\b(?:dieser|der|eurer|unserer)\s+(?:gruppe|runde)\b|\bam\s+tisch\b|\bim\s+raum\b)|welche[rmns]?\s+(?:von\s+(?:euch|uns)|mitspieler(?:in|n)?\s|(?:gegner|person)\s+(?:hier|von\s+euch|in\s+dieser)))''', re.I)
JE = {'F': 50, 'W': 80}  # Einträge je Kategorie, Vorgabe: überall gleich viele
teile = lambda z: [s.strip() for s in z.split('|')]


def laden(art):
    """Kategorien einer Datei: {kennung: (kopf, [zeilen])} in ihrer Reihenfolge."""
    d = {}
    for z in DATEI[art].read_text(encoding='utf8').splitlines():
        if z.startswith('#'):
            kopf = teile(z[1:])
            d[kopf[0]] = (kopf, [])
        elif z.strip():
            d[kopf[0]][1].append(teile(z))
    return d


def pruefen():
    fehler = []
    for art in 'FW':
        d, gesehen = laden(art), {}
        for k, (kopf, zeilen) in d.items():
            if len(kopf) != 3 or kopf[2] not in BEREICHE:
                fehler.append(f'[{art}] {k}: Kopfzeile oder Bereich stimmt nicht')
            if len(zeilen) != JE[art]:
                fehler.append(f'[{art}] {k}: {len(zeilen)} statt {JE[art]} Einträge')
            for t in zeilen:
                wo = f'[{art}] {k}: {" | ".join(t)}'
                if len(t) != 2 or not all(t):
                    fehler.append(wo + '  (braucht genau zwei Teile)')
                    continue
                if art == 'F':
                    if bool(WER.match(t[0].strip())) != bool(WER.match(t[1].strip())):
                        fehler.append(wo + f'  (nur eine Seite fragt nach jemandem aus der Runde)')
                    for s in t:
                        if not s.endswith(('?', '“')):
                            fehler.append(wo + '  (Fragezeichen fehlt)')
                        if len(s) > 88:
                            fehler.append(wo + f'  ({len(s)} Zeichen)')
                        if s.lower() in gesehen:
                            fehler.append(wo + f'  (Frage gibt es schon in {gesehen[s.lower()]})')
                        gesehen[s.lower()] = k
                else:
                    if (k, t[0].lower()) in gesehen:
                        fehler.append(wo + '  (Wort doppelt)')
                    gesehen[k, t[0].lower()] = 1
                    if t[0].lower() in t[1].lower():
                        fehler.append(wo + '  (Hinweis enthält das Wort)')
                    if len(t[1]) > 30:
                        fehler.append(wo + f'  (Hinweis hat {len(t[1])} Zeichen)')
        n = [len(z) for _, z in d.values()]
        print({'F': 'Fragenpaare', 'W': 'Wörter'}[art], sum(n), 'in', len(n), 'Kategorien, je', min(n), 'bis', max(n))
        print('  ' + ', '.join(f'{k} {len(z)}' for k, (_, z) in d.items()))
    print('\n'.join(fehler) or 'Keine Fehler')
    return not fehler


def export(ziel):
    s = ['[%s] %s\n%s\n' % (art, ' | '.join(kopf), '\n'.join(' | '.join(t) for t in zeilen))
         for art in 'FW' for kopf, zeilen in laden(art).values()]
    pathlib.Path(ziel).write_text('\n'.join(s), encoding='utf8')


def importieren(quelle):
    neu, ziel = {'F': {}, 'W': {}}, None
    for z in pathlib.Path(quelle).read_text(encoding='utf-8-sig').splitlines():
        m = re.match(r'\s*\[([FW])\]\s*(.+)', z)
        kopf = teile(m[2]) if m else []
        if len(kopf) == 3 and kopf[2] in BEREICHE:
            ziel = neu[m[1]].setdefault(kopf[0], (kopf, []))[1]
        elif ziel is not None and z.count('|') == 1:
            ziel.append(teile(z))
        elif z.strip() and ziel is not None:
            print('Übergangen:', z.strip()[:90])
    for art, d in neu.items():
        alt = laden(art)
        for k, (_, zeilen) in d.items():
            print(f'[{art}] {k}: {len(alt[k][1]) if k in alt else 0} -> {len(zeilen)}')
        alt.update({k: v for k, v in d.items() if v[1]})
        DATEI[art].write_text(''.join('# %s\n%s\n' % (' | '.join(kopf), '\n'.join(TRENNER[art].join(t) for t in zeilen))
                                      for kopf, zeilen in alt.values()), encoding='utf8')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['pruefen']:
        sys.exit(not pruefen())
    elif len(a) == 2 and a[0] == 'export':
        export(a[1])
    elif len(a) == 2 and a[0] == 'import':
        importieren(a[1])
        sys.exit(not pruefen())
    else:
        sys.exit('Aufruf: python3 quellen/texte.py pruefen | export datei.txt | import datei.txt')
