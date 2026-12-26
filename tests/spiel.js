// Spielt die fertige index.html im Browser durch. Vorher python3 quellen/build.py ausführen.
// Aufruf: node tests/spiel.js (braucht Playwright mit Chromium)
const assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');
const HTML = path.join(__dirname, '..', 'index.html'), A = '.screen:not([inert]) ';

(async () => {
  // Über http statt als Datei: Bei file:// verliert Chromium beim Neuladen manchmal den Speicher
  const server = http.createServer((q, a) => q.url.startsWith('/sw.js') ? a.writeHead(404).end() : a.setHeader('Content-Type', 'text/html; charset=utf-8').end(fs.readFileSync(HTML)));
  await new Promise(f => server.listen(0, '127.0.0.1', f));
  const SEITE = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 359, height: 802 }, hasTouch: true, isMobile: true })).newPage();
  const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  const warte = t => page.waitForTimeout(t), ansicht = () => page.evaluate(() => V);
  const tippe = async s => { await page.click(s); await warte(550) };
  const halte = async s => {
    const b = await page.locator(s).boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height * .7);
    await page.mouse.down(); await warte(1500); await page.mouse.up(); await warte(800);
  };
  const neuLaden = async () => { await page.reload(); await warte(800) };
  const ok = t => console.log('ok  ' + t);

  // Ein alter Spielstand muss jedes Update überstehen
  await page.addInitScript(() => {
    if (!localStorage.partyspiele1) localStorage.partyspiele1 = JSON.stringify({ v: 2, players: ['Ada', 'Ben', 'Cem', 'Dia'].map((name, i) => ({ id: 'p' + i, name, hat: i })), scores: { p0: 3 }, own: [{ id: 'own:abc', type: 'q', name: 'Mein Deck', items: [['A?', 'B?']] }] });
  });
  await page.goto(SEITE); await warte(700);
  assert.deepStrictEqual(await page.evaluate(() => [S.players.map(p => p.name).join(), S.scores.p0, S.own[0].name]), ['Ada,Ben,Cem,Dia', 3, 'Mein Deck']);
  ok('Alter Spielstand bleibt');

  for (const spiel of ['q', 'w']) {
    await tippe(A + `[data-act=game][data-arg=${spiel}]`);
    await tippe(A + '[data-act=start]');
    for (let i = 0; i < 4; i++) {
      await tippe(A + '.ps:not(.done) >> nth=0');
      await halte('.hold:not([inert])');
      if (spiel == 'q') await (await page.evaluate(() => R.who) ? tippe(A + '.pick >> nth=0') : page.fill('#ans', 'Antwort ' + i));
      await tippe(A + '[data-act=answer]');
    }
    assert.equal(await ansicht(), 'talk');
    await tippe(A + '[data-act=toVote]');
    for (let i = 0; i < 4; i++) {
      await tippe(A + '.pick >> nth=0'); await tippe(A + '.pick >> nth=1'); await tippe(A + '[data-act=cast]');
    }
    assert.equal(await ansicht(), 'voted');
    await halte(A + '.red');
    assert.equal(await ansicht(), 'reveal');
    ok((spiel == 'q' ? 'Fragenspiel' : 'Imposter') + ' von Start bis Auflösung');

    await tippe(A + '[data-act=ban]');
    assert.equal(await page.evaluate(() => { const id = R.id; for (let i = 0; i < 300; i++) if (G + hash(pickItem()[1][0]) == id) return 'kommt wieder'; return S.ban[id] ? 'weg' : 'fehlt' }), 'weg');
    ok('Aussortiertes kommt nicht wieder');
    await tippe(A + '[data-act=back]'); await tippe(A + '[data-act=back]');
  }

  // Runde fortsetzen: mitten beim Weitergeben, in der Diskussion und im Voting
  for (const [von, nach] of [['card', 'pass'], ['talk', 'talk'], ['vote', 'vote']]) {
    await page.evaluate(v => { G = 'q'; deal(); R.players[0].done = true; R.players[0].ans = 'X'; R.cur = 1; go(v) }, von);
    await neuLaden(); await tippe('.sheet [data-act=yes]');
    assert.deepStrictEqual(await page.evaluate(() => [V, R.players[0].ans]), [nach, 'X']);
  }
  await page.evaluate(() => finish()); await neuLaden();
  assert.equal(await page.locator('.sheet').count(), 0);
  ok('Unterbrochene Runde geht weiter');

  // Kein Eintrag wiederholt sich, bevor alle dran waren
  assert.equal(await page.evaluate(() => { G = 'w'; S.w.decks = ['w:essen', 'w:tiere']; S.seen = {}; S.ban = {}; const alle = chosen().flatMap(d => d.items).length, s = new Set; for (let i = 0; i < alle; i++) s.add(pickItem()[1][0]); return alle - s.size }), 0);
  ok('Keine frühe Wiederholung');

  // Nichts darf seitlich herausragen
  for (const [width, height] of [[320, 568], [359, 802], [802, 359]]) for (const theme of ['dark', 'light']) {
    await page.setViewportSize({ width, height });
    const raus = await page.evaluate(async t => {
      S.theme = t; theme(); const o = [], ruhe = () => new Promise(r => setTimeout(r, 700));
      G = 'q'; S.q.decks = ['q:schwarz'];
      for (const v of ['home', 'settings', 'setup', 'decks']) { go(v); await ruhe(); if (document.querySelector('.screen:not([inert])').scrollWidth > innerWidth + 1) o.push(v) }
      deal(); const lang = DECKS.q.flatMap(d => d.items).sort((a, b) => b[0].length - a[0].length)[0]; [R.crew, R.imp] = lang; R.who = false;
      for (const v of ['pass', 'card', 'talk', 'reveal']) { go(v); await ruhe(); if (document.querySelector('.screen:not([inert])').scrollWidth > innerWidth + 1) o.push(v) }
      R = null; go('home'); return o;
    }, theme);
    assert.deepStrictEqual(raus, [], `${width}x${height} ${theme}`);
  }
  ok('Nichts ragt seitlich heraus');

  assert.deepStrictEqual(fehler, []);
  await browser.close(); server.close();
  console.log('Alles bestanden');
})().catch(e => { console.error('FEHLER', e.message); process.exit(1) });
