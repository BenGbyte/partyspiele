// WLAN-Modus mit drei Handys im Browser. Der Vermittlungsdienst (PeerJS) wird hier nachgestellt, die Verbindung selbst ist echtes WebRTC.
// Vorher python3 quellen/build.py ausführen. Aufruf: node tests/wlan.js
const assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');
const HTML = path.join(__dirname, '..', 'index.html'), A = '.screen:not([inert]) ';

(async () => {
  const server = http.createServer((q, a) => q.url.startsWith('/sw.js') ? a.writeHead(404).end() : a.setHeader('Content-Type', 'text/html; charset=utf-8').end(fs.readFileSync(HTML)));
  await new Promise(f => server.listen(0, '127.0.0.1', f));
  const SEITE = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--host-resolver-rules=MAP firestore.googleapis.com ~NOTFOUND'] });
  const fehler = [], dienst = new Map, warte = t => new Promise(f => setTimeout(f, t)), ok = t => console.log('ok  ' + t);
  // Vermittlung: reicht Nachrichten zwischen den Kennungen weiter, wie der echte Dienst
  const vermittle = ws => {
    const id = new URL(ws.url()).searchParams.get('id');
    if (dienst.has(id)) { ws.send(JSON.stringify({ type: 'ID-TAKEN', payload: { msg: 'ID is taken' } })); return ws.close() }
    dienst.set(id, ws); ws.send(JSON.stringify({ type: 'OPEN' }));
    ws.onMessage(t => {
      const m = JSON.parse(t); if (m.type == 'HEARTBEAT') return;
      const z = dienst.get(m.dst); z ? z.send(JSON.stringify({ ...m, src: id })) : ws.send(JSON.stringify({ type: 'EXPIRE', src: m.dst, dst: id }));
    });
    ws.onClose(() => { if (dienst.get(id) == ws) dienst.delete(id); ws.close() });
  };
  const handy = async (name, w = 390, h = 844) => {
    const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    await c.routeWebSocket(/0\.peerjs\.com/, vermittle);
    const p = await c.newPage(); p.on('pageerror', e => fehler.push(name + ': ' + e.message)); await p.goto(SEITE); await warte(600); return p;
  };
  const tippe = async (p, s) => { await p.click(s); await warte(550) };
  const halte = async (p, s) => {
    const b = await p.locator(s).boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height * .7); await p.mouse.down(); await warte(1500); await p.mouse.up(); await warte(800);
  };
  const V = p => p.evaluate(() => V), bis = (p, v) => p.waitForFunction(v => V == v, v, { timeout: 25000 });
  const name = (p, n) => tippe(p, A + `.ps:has-text("${n}")`);
  const antworte = async (p, n) => {
    await name(p, n); await bis(p, 'hold'); await warte(500); await halte(p, '.hold:not([inert])'); await bis(p, 'card');
    if (await p.evaluate(() => G == 'q')) await (await p.evaluate(() => R.who) ? tippe(p, A + '.pick >> nth=0') : p.fill('#ans', 'Antwort ' + n));
    await tippe(p, A + '[data-act=answer]');
  };
  const lese = async (p, n) => { await name(p, n); await bis(p, 'hold'); await warte(500); await halte(p, '.hold:not([inert])'); await bis(p, 'card'); await tippe(p, A + '[data-act=done]') };
  // Beim Voting kommt jeder von selbst dran, an dem Handy, an dem er geantwortet hat
  const waehle = async (p, n) => {
    await p.waitForFunction(n => V == 'vote' && R.players[R.cur].label == n, n, { timeout: 25000 }); await warte(500);
    // Das Fragenspiel läuft hier im Chaos-Modus: freie Wahl von niemandem bis zu allen
    const k = await p.evaluate(n => freiW() ? { Ada: 0, Ben: 1, Cem: 2, Dia: 3 }[n] : picks(), n); for (let i = 0; i < k; i++) await tippe(p, A + `.pick >> nth=${i}`); await tippe(p, A + '[data-act=cast]');
  };
  const bild = (p, n) => process.env.BILDER && p.screenshot({ path: path.join(process.env.BILDER, n + '.png') });

  const host = await handy('Host'), a = await handy('A', 359, 802), b = await handy('B', 320, 568), alle = [host, a, b];
  await host.evaluate(() => { S.players = ['Ada', 'Ben', 'Cem', 'Dia'].map((name, i) => ({ id: 'p' + i, name, hat: i })); S.q.skip = S.q.read = true; S.q.mode = 'chaos'; S.q.anon = S.q.anon2 = true; save() });
  await a.evaluate(() => { S.players[0].name = 'Privat'; save() });
  await bild(a, 'start');
  await tippe(host, A + '[data-game=q]'); await tippe(host, A + '[data-act=netz]'); await host.waitForFunction(() => N.st == 'da');
  await warte(500); await bild(host, 'code');
  const code = await host.evaluate(() => N.code);
  await tippe(a, A + '[data-arg=join]'); await a.fill('#ncode', '999999' == code ? '999998' : '999999'); await tippe(a, A + '[data-act=join]');
  await a.waitForFunction(() => !N.role && document.querySelector('#toast').textContent.includes('läuft gerade keine Runde'));
  ok('Falscher Code wird gemeldet');
  await bild(a, 'beitreten');
  await a.fill('#ncode', code); await a.fill(A + '#gname', 'Ninas Handy'); await tippe(a, A + '[data-act=join]'); await bis(a, 'lobby');
  await b.goto(SEITE + '#r=' + code); await bis(b, 'lobby');
  await host.waitForFunction(() => nDevs() == 2); await warte(400);
  ok('Beitreten mit Code und mit QR-Link');
  await tippe(a, A + '.wer .chip:has-text("Ben")'); await tippe(a, A + '.wer .chip:has-text("Cem")'); await warte(300);
  assert(await b.locator(A + '.wer .chip:has-text("Ben")').isDisabled());
  const geraete = () => host.evaluate(() => Object.fromEntries([...document.querySelectorAll('.sheet .hy')].map(h => [h.querySelector('b').innerText, [...h.querySelectorAll('.chip')].map(c => c.innerText.trim())])));
  assert.deepStrictEqual(await geraete(), { 'Host-Handy': [], 'Ninas Handy': ['Ben', 'Cem'], 'Computer': [], 'Noch keinem Handy zugeordnet': ['Ada', 'Dia'] });
  await b.locator(A + '#gname').pressSequentially('Tims Tablet'); await host.waitForFunction(() => document.querySelector('.sheet').innerText.includes('Tims Tablet'));
  assert.equal(await b.inputValue(A + '#gname'), 'Tims Tablet'); assert.equal(await a.evaluate(() => S.geraet), 'Ninas Handy'); ok('Gerätename beim Beitreten und danach');
  await tippe(host, '.sheet .hy .chip:has-text("Dia")'); await bild(host, 'wohin'); await tippe(host, '.sheet [data-act=wohin]:has-text("Tims Tablet")'); await warte(300);
  assert.deepStrictEqual((await geraete())['Tims Tablet'], ['Dia']); assert.equal(await b.locator(A + '.wer .on').innerText(), 'Dia'); ok('Host ordnet Spieler einem Handy zu');
  await tippe(a, A + '.wer .chip:has-text("Cem")'); await warte(300); assert.deepStrictEqual((await geraete())['Ninas Handy'], ['Ben']);
  await bild(host, 'wer'); await bild(a, 'lobby'); await tippe(host, '.sheet [data-act=close]'); await bild(host, 'einrichten'); await b.evaluate(() => document.activeElement.blur()); ok('Host sieht, wie viele Handys und wer dabei ist');

  for (const spiel of ['q', 'w']) {
    if (spiel == 'w') { await tippe(host, A + '[data-act=back]'); await tippe(host, '.sheet [data-act=rated]'); await tippe(host, A + '[data-act=back]'); await tippe(host, A + '[data-game=w]'); await bis(a, 'lobby') }
    await tippe(host, A + '[data-act=start]'); for (const p of alle) await bis(p, 'pass'); await warte(500);
    // Zwei wollen denselben Namen: nur einer bekommt ihn, bei allen anderen ist er durchgestrichen
    await Promise.all([a, b].map(p => p.evaluate(() => A.turn(R.players.findIndex(x => x.label == 'Ben'))))); await warte(1200);
    assert.deepStrictEqual([await V(a), await V(b)].sort(), ['hold', 'pass']);
    assert.equal(await host.locator(A + '.ps.done:has-text("Ben")').count(), 1);
    await bild(host, 'vergeben-' + spiel);
    const [erster, zweiter] = await V(a) == 'hold' ? [a, b] : [b, a];
    assert.equal(await zweiter.locator(A + '.ps.done:has-text("Ben")').count(), 1);
    await tippe(erster, A + '[data-act=back]'); await warte(400);
    assert.equal(await zweiter.locator(A + '.ps.done').count(), 0);
    if (spiel == 'q') {
      await Promise.all([lese(host, 'Dia'), lese(a, 'Cem'), lese(b, 'Ben')]); await lese(a, 'Ada');
      for (const p of alle) await p.waitForFunction(() => R.phase == 'ans' && V == 'pass'); await warte(700); await bild(a, 'antwortrunde');
      ok('q: Leserunde auf mehreren Handys');
    }
    // Gleichzeitig antworten, ein Handy übernimmt zwei Namen
    await Promise.all([antworte(host, 'Ada'), antworte(a, 'Ben'), antworte(b, 'Cem')]); await warte(300);
    await bild(b, 'warten-' + spiel);
    await antworte(b, 'Dia'); for (const p of alle) await bis(p, 'talk'); await warte(900);
    if (spiel == 'q') assert.equal(await a.locator(A + '.an').count(), 4), assert(await a.evaluate(() => R.players.every(p => p.ans.startsWith('Antwort'))));
    if (spiel == 'q') {
      const l = await Promise.all(alle.map(p => p.locator(A + '.an').allInnerTexts())); assert.deepStrictEqual(l[1], l[0]); assert.deepStrictEqual(l[2], l[0]);
      assert.equal(await a.locator(A + '.an small, ' + A + '.an .hat').count(), 0); ok('q: anonyme Antworten, auf allen Handys gleich gemischt');
    }
    ok(spiel + ': gleichzeitig antworten, alle landen zusammen in der Auswertung'); await bild(a, 'diskussion-' + spiel);
    if (spiel == 'w') {
      await tippe(a, A + 'h1'); assert.deepStrictEqual(await Promise.all(alle.map(p => p.evaluate(() => R.t))), [1, 1, 1]);
      ok('w: jedes Handy kann weitertippen');
    }
    await tippe(host, A + '[data-act=toVote]'); for (const p of alle) await bis(p, 'vote');
    if (spiel == 'q') { await Promise.all([waehle(host, 'Ada'), waehle(a, 'Ben'), waehle(b, 'Cem')]); await waehle(b, 'Dia') }
    else {
      const waehlt = (p, n) => p.waitForFunction(n => V == 'vote' && R.players[R.cur].label == n, n, { timeout: 25000 }), zeile = (p, n) => p.locator(A + `.ps:has-text("${n}") small`).innerText();
      await waehle(a, 'Ben'); await bis(a, 'pass'); await warte(500); await bild(a, 'voting-warten');
      assert.deepStrictEqual(await a.locator(A + '.ps').count(), 3); assert.equal(await zeile(a, 'Cem'), 'Stimmt gerade ab: Tims Tablet'); assert.equal(await zeile(a, 'Dia'), 'Kommt noch dran: Tims Tablet'); ok('w: Wartebildschirm zeigt, wer noch fehlt');
      // Gast übernimmt eine offene Stimme vom Host und gibt sie ohne abzustimmen zurück
      await name(a, 'Ada'); await waehlt(a, 'Ada'); await bis(host, 'pass'); await warte(500); await bild(a, 'voting-fremd');
      assert.equal(await zeile(host, 'Ada'), 'Stimmt gerade ab: Ninas Handy'); await tippe(a, A + '.txt[data-act=back]'); await bis(a, 'pass'); await waehlt(host, 'Ada');
      // Gast übernimmt von Gast, der andere macht mit dem Nächsten weiter und holt sich die Stimme danach zurück
      await name(a, 'Cem'); await waehlt(a, 'Cem'); await waehle(b, 'Dia'); await bis(b, 'pass'); await warte(500);
      await name(b, 'Cem'); await waehlt(b, 'Cem'); await bis(a, 'pass'); ok('w: Stimme übernehmen, zurückgeben und zurückholen');
      // Host übernimmt vom Gast, der Host ordnet mitten im Voting neu zu
      await waehle(host, 'Ada'); await bis(host, 'pass'); await warte(500); await name(host, 'Cem'); await waehlt(host, 'Cem'); await bis(b, 'pass'); await tippe(host, A + '.txt[data-act=back]'); await waehlt(b, 'Cem');
      await tippe(host, A + '[data-arg=net]'); await tippe(host, '.sheet .hy .chip:has-text("Cem")'); await tippe(host, '.sheet [data-act=wohin]:has-text("Ninas Handy")'); await waehlt(a, 'Cem'); await bis(b, 'pass'); await tippe(host, '.sheet [data-act=close]');
      await waehle(a, 'Cem'); ok('w: Host übernimmt und ordnet mitten im Voting neu zu');
    }
    for (const p of alle) await bis(p, 'voted'); await warte(700);
    if (spiel == 'q') assert.deepStrictEqual(await host.evaluate(() => R.players.map(p => R.votes[p.id].length)), [0, 1, 2, 3]), ok('q: freie Wahl im Chaos-Modus auf mehreren Handys');
    await halte(host, A + '.red');
    if (spiel == 'w') {
      for (const p of alle) await bis(p, 'guess'); await warte(700); await bild(b, 'erraten');
      await b.fill('#tipp', await host.evaluate(() => R.crew.toLowerCase())); await tippe(b, A + '[data-act=guess]');
      assert(await host.evaluate(() => R.hit)); ok('w: Imposter errät das Wort auf dem eigenen Handy');
    }
    for (const p of alle) await bis(p, 'reveal'); await warte(900); await bild(a, 'aufloesung-' + spiel);
    const texte = await Promise.all(alle.map(p => p.evaluate(() => document.querySelector('.screen:not([inert]) .main').innerText.replace(/Doch (falsch|richtig)/, '').replace(/\s+/g, ' ')))); assert(texte[0] == texte[1] && texte[1] == texte[2]);
    if (spiel == 'q') assert(!/Ada|Ben|Cem|Dia/.test((await a.locator(A + '.main').innerText()).replace(/Antwort \w+/g, '')));
    ok(spiel + ': Voting und Auflösung auf allen Handys gleich');
    // Wer geantwortet hat, steht beim richtigen Handy, auch ohne Antippen in der Lobby
    assert(await host.evaluate(() => S.players.every(p => N.wer[p.id])));
    if (spiel == 'q') {
      await tippe(a, A + '[data-act=gastBew]'); await tippe(a, '.sheet [data-arg="5"]'); await tippe(a, '.sheet [data-act=rated]');
      assert.deepStrictEqual(await Promise.all([a, host].map(p => p.evaluate(() => S.rate.length))), [1, 0]);
      assert.equal(await a.locator(A + '[data-act=gastBew]').count(), 0); ok('q: Gast bewertet die Frage auf dem eigenen Handy');
    }
  }
  // Spieler während der Runde dazu und weg
  await host.evaluate(() => { S.q.read = false; save() });
  await tippe(host, A + '[data-act=start]'); for (const p of alle) await bis(p, 'pass'); await warte(500);
  // Gast überspringt im Fragenspiel: nach dem Bestätigen bekommen alle die neue Frage, sein Bewertungsfenster bleibt offen
  await host.evaluate(() => { G = 'q'; document.body.dataset.game = G; deal(); go('pass') }); await a.waitForFunction(() => G == 'q' && V == 'pass'); await warte(500);
  const vorher = await host.evaluate(() => R.rid);
  await name(a, 'Cem'); await bis(a, 'hold'); await warte(500); await halte(a, '.hold:not([inert])'); await tippe(a, A + '[data-act=skip]');
  await warte(300); assert.equal(await host.evaluate(() => R.rid), vorher);
  await tippe(a, '.sheet [data-act=yes]'); for (const p of alle) await p.waitForFunction(x => R.rid != x && V == 'pass', vorher); await warte(500); await warte(3000);
  assert.deepStrictEqual(await Promise.all(alle.map(p => p.evaluate(() => sheets.map(x => x.n).join()))), ['', 'rate', '']);
  await tippe(a, '.sheet [data-arg="2"]'); await tippe(a, '.sheet:not([inert]) [data-act=rated]'); assert.deepStrictEqual(await a.evaluate(() => [S.rate.length, S.rate[1].s, sheets.length, V]), [2, 2, 0, 'pass']); ok('q: Gast überspringt eine Frage und bewertet sie danach');
  await tippe(host, A + '[data-arg=net]'); await host.fill('#nadd', 'Eva'); await tippe(host, '.sheet [data-act=mitRein]'); await warte(300); await bild(host, 'mitspieler');
  assert.equal(await a.locator(A + '.ps').count(), 5);
  await tippe(host, '.sheet .item:has-text("Ada") [data-act=mitRaus]'); await warte(300);
  assert.deepStrictEqual(await a.evaluate(() => R.players.map(p => p.label)), ['Ben', 'Cem', 'Dia', 'Eva']);
  await tippe(host, '.sheet [data-act=close]'); ok('Host nimmt Spieler dazu und entfernt sie, auch während der Runde');

  // Verbindung bricht ab: Gast lädt neu, Host lädt neu
  await name(a, 'Ben'); await bis(a, 'hold'); await a.reload(); await warte(900); await tippe(a, '.sheet [data-act=yes]'); await bis(a, 'pass');
  await antworte(a, 'Ben'); await host.waitForFunction(() => R.players[0].done); ok('Gast steigt nach Neustart wieder ein');
  await host.reload(); await warte(900); await tippe(host, '.sheet [data-act=yes]');
  await a.waitForFunction(() => N.st == 'weg', null, { timeout: 25000 }).catch(() => {}); await bild(a, 'weg');
  await host.waitForFunction(() => nDevs() == 2, null, { timeout: 40000 }); await a.waitForFunction(() => N.st == 'da');
  assert.equal(await host.evaluate(() => N.code), code);
  for (const [p, n] of [[a, 'Cem'], [b, 'Dia'], [host, 'Eva']]) await antworte(p, n);
  for (const p of alle) await bis(p, 'talk'); ok('Runde geht weiter, nachdem der Host neu gestartet hat');

  // Host entfernt ein Handy mitten im Voting, dessen Spieler kommen beim Host dran
  await tippe(host, A + '[data-act=toVote]'); await bis(b, 'vote'); await bis(host, 'vote');
  await tippe(host, A + '[data-arg=net]'); await tippe(host, '.sheet [data-act=geraetWeg][aria-label^="Tims Tablet"]'); await tippe(host, '.sheet:last-of-type [data-act=yes]'); await bis(b, 'home');
  assert.equal(await b.evaluate(() => N.role + localStorage.getItem(NKEY)), 'null'); assert.equal(await host.evaluate(() => R.players.find(p => p.label == 'Dia').dev + nDevs()), 'h1'); await tippe(host, '.sheet [data-act=close]');
  await tippe(host, A + '[data-act=back]'); await bis(host, 'talk'); ok('Host entfernt ein Handy');
  await b.goto(SEITE + '#r=' + code); await b.reload(); await warte(900); if (await b.evaluate(() => !N.role)) { await b.goto(SEITE + '?x#r=' + code) } await bis(b, 'talk');

  // Gast geht, Host beendet
  await tippe(b, A + '[data-act=back]'); await tippe(b, '.sheet [data-act=yes]'); assert.equal(await V(b), 'home'); await host.waitForFunction(() => nDevs() == 1);
  await tippe(host, A + '[data-arg=net]'); await tippe(host, '.sheet [data-act=netEnde]'); await tippe(host, '.sheet:last-of-type [data-act=yes]'); await bis(a, 'home');
  assert.equal(await V(host), 'talk'); assert.equal(await a.evaluate(() => S.players[0].name + N.role), 'Privat');
  ok('Verlassen und Beenden, eigene Daten der Gäste bleiben unberührt');
  assert.deepStrictEqual(fehler, []);
  await browser.close(); server.close(); console.log('Alles bestanden');
})().catch(e => { console.error('FEHLER', e.stack); process.exit(1) });
