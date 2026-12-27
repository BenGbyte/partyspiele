# Setzt aus den Dateien in diesem Ordner die fertige index.html und sw.js im Hauptordner zusammen.
# Aufruf: python3 quellen/build.py
import base64, json, pathlib, re
Q = pathlib.Path(__file__).resolve().parent
ROOT = Q.parent
r = lambda f: (Q / f).read_text(encoding='utf8')
text = lambda f: json.dumps(r(f), ensure_ascii=False)
js = r('app.js').replace('%%ICONS%%', r('icons.json')).replace('%%FRAGEN%%', text('fragen.txt')).replace('%%WOERTER%%', text('woerter.txt')) + r('netz.js') + r('geraet.js')
peer = r('peerjs.min.js')
assert '</script' not in (js + peer).lower()
css = r('app.css').replace('%%FONT%%', base64.b64encode((Q / 'figtree-latin-wght-normal.woff2').read_bytes()).decode())
appv = re.search(r'const APPV=(\d+),NATV=(\d+),', js)
assert re.search(r'NAT = %s;' % appv[2], (ROOT / 'android-teil/LiveUpdatePlugin.java').read_text(encoding='utf8')), 'NATV und NAT müssen gleich sein'
(ROOT / 'index.html').write_text(f'''<!DOCTYPE html>
<html lang="de" data-look="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<meta name="theme-color" content="#0d0b19">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Partyspiele">
<meta name="description" content="Imposter und Fragenspiel zum Herumreichen auf einem Handy.">
<title>Partyspiele</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<!-- Schrift: Figtree (SIL Open Font License 1.1). Symbole: Lucide (ISC). -->
<style>
{css}</style>
</head>
<body>
<canvas id="fx"></canvas>
<div id="stage"></div>
<div id="toast" role="status"></div>
<!-- PeerJS 1.5.5 (MIT), Copyright (c) 2015 Michelle Bu and Eric Zhang, http://peerjs.com -->
<script>
{peer}</script>
<script>
{js}</script>
</body>
</html>
''', encoding='utf8')
(ROOT / 'sw.js').write_text(r('sw.js').replace('%%APPV%%', appv[1]), encoding='utf8')
print('index.html und sw.js fertig, APPV', appv[1])
