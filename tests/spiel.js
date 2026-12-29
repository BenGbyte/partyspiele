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
  const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP firestore.googleapis.com ~NOTFOUND'] });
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
    if (!localStorage.partyspiele1) localStorage.partyspiele1 = JSON.stringify({ v: 2, players: ['Ada', 'Ben', 'Cem', 'Dia'].map((name, i) => ({ id: 'p' + i, name, hat: i })), scores: { p0: 3 }, turn: 120, timer: 3, own: [{ id: 'own:abc', type: 'q', name: 'Mein Deck', items: [['A?', 'B?']] }] });
  });
  await page.goto(SEITE); await warte(700);
  assert.deepStrictEqual(await page.evaluate(() => [S.players.map(p => p.name).join(), S.scores.p0, S.own[0].name, S.turn, S.timer]), ['Ada,Ben,Cem,Dia', 3, 'Mein Deck', 90, 3]);
  ok('Alter Spielstand bleibt');

  // Zufall und Chaos: nie mehr als die halbe Gruppe Imposter, im Chaos auch mal niemand
  const anzahl = await page.evaluate(() => {
    const alt = S.players, g = G, r = [];
    for (G of ['q', 'w']) for (const m of ['zufall', 'chaos']) for (const n of [3, 4, 5, 8, 9]) {
      const modus = C().mode; C().mode = m; S.players = Array.from({ length: n }, (_, i) => ({ id: 'x' + i, name: '', hat: 0 }));
      const l = Array.from({ length: 2000 }, howMany); r.push([m, n, Math.min(...l), Math.max(...l)]); C().mode = modus;
    }
    S.players = alt; G = g; return r;
  });
  for (const [m, n, min, max] of anzahl) assert.deepStrictEqual([min, max], [m == 'chaos' ? 0 : 1, Math.floor(n / 2)], `${m} mit ${n} Spielern`);
  ok('Höchstens die halbe Gruppe Imposter');

  // Chaos-Modus: freie Wahl, Minuspunkte, Mehrheit der anderen
  const chaos = await page.evaluate(() => {
    const sp = S.players, sc = S.scores, g = G, mo = S.q.mode, r = []; G = 'q'; S.q.mode = 'chaos';
    S.players = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ id, name: id, hat: i }));
    for (const [imp, votes] of [[['a', 'b'], { a: ['c'], b: [], c: ['a', 'b'], d: ['a', 'e'], e: ['a', 'c', 'd'] }], [[], { a: [], b: ['a'], c: ['a', 'b'], d: [], e: [] }]]) {
      S.scores = {}; deal(); R.players.forEach(p => p.imp = imp.includes(p.id)); R.votes = votes; settle(); r.push([R.vote.out.join(), R.vote.res, S.scores]);
    }
    S.players = sp; S.scores = sc; S.q.mode = mo; G = g; R = null; save(); return r;
  });
  assert.deepStrictEqual(chaos, [['a', '1 von 2 enttarnt', { b: 2, c: 2, e: -1 }], ['', 'Gut erkannt', { a: 1, b: -1, c: -2, d: 1, e: 1 }]]);
  await page.evaluate(() => { G = 'q'; S.q.mode = 'chaos'; deal(); R.players.forEach(p => p.imp = false); R.phase = 'vote'; R.cur = 0; U.sel = []; go('vote') }); await warte(600);
  assert.equal(await page.textContent(A + '[data-act=cast]'), 'Es gibt keinen Imposter');
  if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/chaos-leer.png' });
  for (const i of [0, 1, 2]) await tippe(A + `.pick >> nth=${i}`);
  assert.equal(await page.evaluate(() => U.sel.length), 3); assert.equal(await page.textContent(A + '[data-act=cast]'), 'Stimme abgeben');
  if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/chaos-drei.png' });
  for (const i of [0, 1, 2]) await tippe(A + `.pick >> nth=${i}`);
  await tippe(A + '[data-act=cast]'); assert.equal(await page.evaluate(() => R.votes[R.players[0].id].length), 0);
  await page.evaluate(() => { R.players.forEach((p, i) => R.votes[p.id] = i ? [] : [R.players[1].id, R.players[2].id, R.players[3].id]); go('voted') }); await warte(600);
  if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/chaos-wahl.png' });
  await page.evaluate(() => { const s = { ...S.scores }; settle(); S.scores = s; go('reveal') }); await warte(900);
  if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/chaos-ende.png', fullPage: true });
  await page.evaluate(() => { S.q.mode = 'fest'; R = null; localStorage.removeItem('partyspiele1r'); save(); go('home', 'back') }); await warte(600);
  ok('Freie Wahl im Chaos-Modus');
  // So viele Stimmen, wie es Imposter gibt. Ohne angezeigte Anzahl beliebig viele, bei „Zufällig“ mindestens eine
  assert.deepStrictEqual(await page.evaluate(() => {
    const r = []; G = 'q'; deal();
    for (const [mode, show, n] of [['fest', false, 1], ['fest', false, 3], ['zufall', true, 2], ['zufall', false, 2], ['eigen', true, 0], ['eigen', false, 0]]) {
      R.mode = mode; R.show = show; R.players.forEach((p, i) => p.imp = i < n); r.push([0, 1, 2, 3].filter(k => wahlOk(Array(k).fill('x'))).join(''));
    }
    R = null; return r;
  }), ['1', '3', '2', '123', '0', '0123']);
  ok('Anzahl der Stimmen passt zum Modus');

  // Jede wählbare Einstellung muss für die Crew gewinnbar sein, auch wenn die Imposter gemeinsam auf die Crew tippen
  const regeln = await page.evaluate(() => {
    const sp = S.players, sc = S.scores, gr = S.groups, g = G, q = { ...S.q }, w = { ...S.w }, rounds = S.rounds, timer = S.timer, turn = S.turn, o = {};
    const leute = n => S.players = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'N' + i, hat: i })), text = s => document.querySelector('.screen:not([inert]) ' + s)?.textContent.trim();
    G = 'q'; S.q.mode = 'fest'; S.q.show = false; o.fest = []; o.max = [];
    for (let n = 3; n <= 9; n++) for (let k = 1; k < n; k++) {
      leute(n); S.q.n = k; deal(); const im = R.players.filter(p => p.imp).map(p => p.id), cr = R.players.filter(p => !p.imp).map(p => p.id);
      for (const p of R.players) R.votes[p.id] = (p.imp ? [...cr, ...im] : [...im, ...cr]).filter(x => x != p.id).slice(0, picks());
      settle(); o.fest.push(R.vote.res); if (k == n - 1) o.max.push(im.length);
    }
    // Steigt der einzige Imposter aus, kostet das niemanden Punkte
    leute(4); S.q.mode = 'zufall'; S.scores = {}; deal(); R.players.forEach((p, i) => p.imp = !i); mitRaus('p0'); R.votes = { p1: ['p2'], p2: ['p1'], p3: ['p1'] }; settle(); o.weg = [R.vote.res, S.scores];
    // Wissen alle, dass es keinen Imposter gibt, gibt es kein Voting
    leute(4); S.q.mode = 'eigen'; S.q.show = true; S.q.w = { 0: 1, 1: 0, 2: 0 }; deal(); o.null = abst(); S.q.w = {}; o.eigen = pct().map(x => +x.toFixed(2));
    // Zurück aus dem Voting: keine „Runde 3 von 2“. Die Diskussionszeit gilt nur im Fragenspiel
    G = 'w'; leute(3); S.w.mode = 'fest'; S.rounds = 2; S.turn = 0; S.timer = 3; deal(); R.players.forEach((p, i) => { p.done = true; p.nr = i }); vorbei(); o.zeit = !!R.end;
    for (let i = 0; i < 6; i++) { R.lt = 0; A.next() } o.voting = V; back(); o.zurueck = text('.rn');
    // Doppelte Namen
    S.players[0].name = 'Ben'; S.groups = [{ id: 'g', players: ['Ben', 'Ben', 'Cem'] }]; A.loadGroup('g'); o.ids = new Set(S.players.map(p => p.id)).size; go('setup'); A.start(); o.doppelt = V;
    S.players = sp; S.scores = sc; S.groups = gr; G = g; Object.assign(S.q, q); Object.assign(S.w, w); S.rounds = rounds; S.timer = timer; S.turn = turn; R = null; save(); go('home', 'back'); return o;
  });
  assert(regeln.fest.every(x => x == 'Enttarnt'), regeln.fest.join()); delete regeln.fest;
  assert.deepStrictEqual(regeln, { max: [1, 2, 2, 3, 3, 4, 4], weg: ['', {}], null: false, eigen: [.33, .33, .33, 0, 0], zeit: false, voting: 'vote', zurueck: 'Alle Runden gespielt', ids: 3, doppelt: 'setup' });
  await warte(600);
  ok('Regeln sind in jeder Einstellung spielbar');

  // Anonyme Antworten: Namen erst nach dem Voting, mit der zweiten Einstellung gar nicht. Die gibt es nur, wenn die erste an ist
  await page.evaluate(() => { G = 'q'; go('setup') }); await warte(600);
  await tippe(A + '[data-act=sheet][data-arg=extra]');
  const zwei = '.sheet [data-act=tog][data-arg=anon2]'; assert.equal(await page.locator(zwei).count(), 0);
  await tippe('.sheet [data-act=tog][data-arg=anon]'); await tippe(zwei);
  assert.deepStrictEqual(await page.evaluate(() => [S.q.anon, S.q.anon2]), [true, true]);
  if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/anonym-regeln.png' });
  await tippe('.sheet [data-act=close]');
  for (const geheim of [false, true]) {
    await page.evaluate(g => { S.q.anon2 = g; deal(); R.who = false; R.players.forEach((p, i) => { p.done = true; p.ans = 'Antwort ' + i; p.imp = !i }); go('talk') }, geheim); await warte(600);
    const text = () => page.locator(A + '.main').innerText(), hatNamen = t => ['Ada', 'Ben', 'Cem', 'Dia'].filter(n => t.includes(n)).length;
    let t = await text(); assert.equal(hatNamen(t), 0); assert.equal(t.match(/Antwort \d/g).length, 4);
    assert.equal(await page.locator(A + '.an .hat').count(), 0);
    if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/anonym-auswertung.png' });
    // Gewählt werden Texte in derselben Reihenfolge, ohne Namen und ohne den eigenen
    const reihe = t.match(/Antwort \d/g);
    await tippe(A + '[data-act=toVote]'); const eigene = await page.evaluate(() => R.players[R.cur].ans);
    assert.deepStrictEqual((await page.locator(A + '.pick').allInnerTexts()).map(x => x.trim()), reihe.filter(x => x != eigene));
    if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/anonym-voting.png' });
    await page.evaluate(() => { R.players.forEach((p, i) => R.votes[p.id] = [R.players[i ? 0 : 1].id]); go('voted') }); await warte(600);
    t = await text(); assert.equal(hatNamen(t), 0); assert(t.includes('Antwort 0') && t.includes('3 Stimmen'));
    if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/anonym-wahl.png' });
    const gleich = await page.evaluate(() => { const s = { ...S.scores }; settle(); const g = JSON.stringify(s) == JSON.stringify(S.scores); S.scores = s; go('reveal'); return g }); await warte(900);
    // Ganz anonym gibt es keine Punkte und keinen einzigen Namen, nur die Antwort des Imposters ist markiert
    assert.equal(gleich, geheim); assert.equal(hatNamen(await text()), geheim ? 0 : 4);
    const zeilen = await page.locator(A + '.rw:not(.pt)').allInnerTexts(); assert.equal(zeilen.length, 4);
    assert.equal(zeilen.filter(hatNamen).length, geheim ? 0 : 4); assert.equal(await page.locator(A + '.rw.im').count(), 1);
    assert((await page.textContent(A + '.res')).includes(geheim ? '„Antwort 0“' : 'Ada'));
    if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + `/anonym-ende-${geheim ? 'geheim' : 'namen'}.png` });
  }
  // Fragen nach Mitspielern und solche, die den Schreiber verraten, kommen anonym nie dran
  assert.deepStrictEqual(await page.evaluate(() => {
    const d = S.q.decks, se = S.seen, raus = []; S.seen = {}; S.q.anon = true;
    for (const x of DECKS.q) { S.q.decks = [x.id]; for (let i = 0; i < 60; i++) { const y = pickItem(); if (y ? y[1].some(verrat) : x.id != 'q:wervonuns') raus.push(x.id) } }
    S.q.decks = d; S.seen = se; return raus;
  }), []);
  assert.deepStrictEqual(await page.evaluate(() => ['Welchen Spitznamen hattest du als Kind?', 'Welcher Pornotitel passt zu deinem Beruf?', 'Wie heißt dein WLAN?', 'Wie alt bist du?', 'Welchen Fetisch dichtest du der Person links von dir an?', 'Wen hier magst du?'].filter(x => !verrat(x))), []);
  assert.deepStrictEqual(await page.evaluate(() => ['Welchen Spitznamen hättest du gern?', 'Wie alt warst du bei deinem ersten Kuss?', 'Für wie viel Euro würdest du deinen Vornamen ändern?', 'Was sagst du, wenn jemand Schönes neben dir im Aufzug steht?'].filter(verrat)), []);
  // Lange Antworten stehen im Voting ganz da, mit und ohne Namen, auch auf kleinen Handys
  for (const anon of [false, true]) for (const [width, height] of [[320, 568], [359, 802]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(an => { S.q.anon = an; deal(); R.who = false; R.players.forEach((p, i) => p.ans = i % 2 ? 'Donaudampfschifffahrtsgesellschaftskapitänsmützenhalter und noch viel mehr Text, damit es bis zu den 140 Zeichen reicht, die man eintippen kann.'.slice(0, 140) : 'Kurz'); R.phase = 'vote'; R.cur = 0; go('vote') }, anon); await warte(600);
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.screen:not([inert]) .pick')].filter(b => { const e = b.querySelector('small,b'), r = e.getBoundingClientRect(), q = b.getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 || r.top < q.top || r.bottom > q.bottom || r.right > q.right }).length), 0);
    if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + `/lang-${anon}-${width}.png` });
  }
  await page.evaluate(() => { S.q.anon = S.q.anon2 = false; R = null; localStorage.removeItem('partyspiele1r'); save(); go('home', 'back') }); await warte(600);
  ok('Anonyme Antworten');

  for (const spiel of ['q', 'w']) {
    await tippe(A + `[data-act=game][data-arg=${spiel}]`);
    if (spiel == 'q') await page.evaluate(() => { S.q.read = true });
    await tippe(A + '[data-act=start]');
    if (spiel == 'q') {
      for (let i = 0; i < 4; i++) {
        assert.equal(await page.evaluate(() => R.phase), 'read');
        await tippe(A + '.ps:not(.done) >> nth=0');
        await halte('.hold:not([inert])');
        assert.equal(await page.locator(A + '#ans, ' + A + '.pick').count(), 0);
        await tippe(A + '[data-act=done]');
      }
      assert.deepStrictEqual(await page.evaluate(() => [V, R.phase, R.players.some(p => p.done)]), ['pass', 'ans', false]);
      ok('Leserunde vor der Antwortrunde');
    }
    const folge = [];
    for (let i = 0; i < 4; i++) {
      // Reihenfolge egal: von hinten nach vorn
      await tippe(A + '.ps:not(.done) >> nth=-1');
      await halte('.hold:not([inert])'); folge.push(await page.evaluate(() => R.players[R.cur].label));
      if (spiel == 'q') await (await page.evaluate(() => R.who) ? tippe(A + '.pick >> nth=0') : page.fill('#ans', 'Antwort ' + i));
      await tippe(A + '[data-act=answer]');
    }
    assert.equal(await ansicht(), 'talk');
    await tippe(A + '[data-act=toVote]');
    // Ohne Namensliste und ohne Halten, in der Reihenfolge der Antworten. Bei einem Imposter genau eine Person
    for (const n of folge) {
      assert.deepStrictEqual(await page.evaluate(() => [V, R.players[R.cur].label, picks()]), ['vote', n, 1]);
      await tippe(A + '.pick >> nth=0'); await tippe(A + '.pick >> nth=1');
      assert.equal(await page.evaluate(() => U.sel.length), 1); await tippe(A + '[data-act=cast]');
    }
    // Erst wenn der Übergang ganz fertig ist, liegt der Knopf frei
    assert.equal(await ansicht(), 'voted'); await warte(300);
    await halte(A + '.red');
    if (spiel == 'w') {
      assert.equal(await ansicht(), 'guess');
      const vorher = await page.evaluate(() => { const p = R.players.find(p => p.imp); return S.scores[p.id] || 0 });
      await page.fill('#tipp', await page.evaluate(() => ' ' + R.crew.toUpperCase() + ' ')); await tippe(A + '[data-act=guess]');
      const stand = () => page.evaluate(() => { const p = R.players.find(p => p.imp); return [R.hit, S.scores[p.id] || 0] });
      assert.deepStrictEqual(await stand(), [true, vorher + 1]);
      await tippe(A + '[data-act=judge]'); assert.deepStrictEqual(await stand(), [false, vorher]);
      ok('Imposter errät das Wort');
    }
    assert.equal(await ansicht(), 'reveal');
    ok((spiel == 'q' ? 'Fragenspiel' : 'Imposter') + ' von Start bis Auflösung');

    await tippe(A + '[data-act=ban]');
    assert.equal(await page.evaluate(() => { const id = R.id; for (let i = 0; i < 300; i++) if (G + hash(pickItem()[1][0]) == id) return 'kommt wieder'; return S.ban[id] ? 'weg' : 'fehlt' }), 'weg');
    ok('Aussortiertes kommt nicht wieder');
    await tippe(A + '[data-act=back]');
    if (spiel == 'q') {
      // Bewerten: erst Sterne, dann freiwillig eine Begründung, danach geht es weiter
      assert.equal(await page.locator('.sheet .stars .on').count(), 0);
      await tippe('.sheet [data-act=star][data-arg="4"]');
      await page.fill('#why', ' Wir lagen <b>unterm</b> Tisch '); await tippe('.sheet [data-act=rated]');
      assert.equal(await ansicht(), 'setup');
      const [r] = await page.evaluate(() => S.rate);
      assert.deepStrictEqual([r.s, r.w, r.f, r.q.includes(' | ')], [4, 'Wir lagen <b>unterm</b> Tisch', 0, true]);
      ok('Frage bewerten');
      // Überspringen: erst nachfragen, ohne die andere Seite zu verraten, danach beide Fragen zum Bewerten zeigen
      for (const s of [1, 0]) {
        await tippe(A + '[data-act=start]'); await tippe(A + '.ps >> nth=0'); await halte('.hold:not([inert])');
        const [id, crew, imp, ich] = await page.evaluate(() => [R.id, R.crew, R.imp, R.players[R.cur].imp]);
        await tippe(A + '[data-act=skip]');
        assert(!(await page.locator('.sheet').innerText()).includes(ich ? crew : imp));
        await tippe('.sheet [data-act=close]'); assert.deepStrictEqual(await page.evaluate(() => [R.id, V, sheets.length]), [id, 'card', 0]);
        await tippe(A + '[data-act=skip]'); await tippe('.sheet [data-act=yes]');
        const zeigt = await page.locator('.sheet:not([inert])').innerText(); assert(zeigt.includes(crew) && zeigt.includes(imp));
        assert.equal(await ansicht(), 'pass'); if (process.env.BILDER && s) await page.screenshot({ path: path.join(process.env.BILDER, 'uebersprungen.png') });
        if (s) await tippe(`.sheet [data-act=star][data-arg="${s}"]`);
        await tippe('.sheet [data-act=rated]');
        const [neu, l] = await page.evaluate(() => [R.id, S.rate]);
        assert.notEqual(neu, id); assert.equal(l.length, 2);
        if (s) assert.equal(l[1].q.split(' | ')[l[1].f - 1], ich ? imp : crew);
        await page.evaluate(() => finish()); await warte(600);
      }
      ok('Übersprungene Frage bewerten');
      // Hochladen: was abgelehnt wird, bleibt liegen, bei gestörtem Dienst bleibt der ganze Rest
      const da = []; let sperre = 0;
      await page.route('https://firestore.googleapis.com/**', r => {
        if (r.request().method() != 'POST') return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } });
        const f = r.request().postDataJSON().fields, status = sperre || (f.s.integerValue == '1' ? 400 : 200); if (status == 200) da.push(f);
        r.fulfill({ status, headers: { 'Access-Control-Allow-Origin': '*' }, json: {} });
      });
      const hoch = () => page.evaluate(async () => { await rateHoch(); return S.rate.map(x => x.s) });
      await page.evaluate(() => { S.rate = [3, 1, 5].map(s => ({ q: 'A? | B?', k: 'Test', s, w: 'Größe & Übermut', f: 2 })); ABLAGE = ''; go('settings') });
      assert.deepStrictEqual(await hoch(), [3, 1, 5]);
      sperre = 503; await page.evaluate(() => { ABLAGE = 'test' }); assert.deepStrictEqual(await hoch(), [3, 1, 5]);
      sperre = 0; assert.deepStrictEqual(await hoch(), [1]);
      assert.deepStrictEqual(da[0], { q: { stringValue: 'A? | B?' }, k: { stringValue: 'Test' }, s: { integerValue: '3' }, w: { stringValue: 'Größe & Übermut' }, f: { integerValue: '2' }, v: { integerValue: String(await page.evaluate(() => APPV)) } });
      await warte(600); await tippe(A + '[data-act=sheet][data-arg=rates]'); await tippe('.sheet [data-act=unrate]'); assert.equal(await page.evaluate(() => S.rate.length), 0);
      await page.evaluate(() => { S.rate = [{ q: 5 }, null, { q: 'A? | B?', s: 9 }, { q: 'A? | B?', s: 2 }]; save() }); await neuLaden();
      assert.deepStrictEqual(await page.evaluate(() => S.rate), [{ q: 'A? | B?', k: '', s: 2, w: '', f: 0 }]);
      ok('Bewertungen hochladen');
    } else await tippe(A + '[data-act=back]');
  }

  // Tippfehler gelten, andere Wörter nicht
  assert.deepStrictEqual(await page.evaluate(() => [['döner', 'Döner'], ['Doener', 'Döner'], ['fux', 'Fuchs'], ['t shirt', 'T-Shirt'], ['Weinachts-makt', 'Weihnachtsmarkt'], ['Ritmus', 'Rhythmus'], ['Pizza', 'Döner'], ['Butter', 'Mutter'], ['Koffer', 'Käfer']].map(x => erraten(...x))), [true, true, true, true, true, true, false, false, false]);
  ok('Worterraten verzeiht Schreibfehler');

  // Fragen nach Mitspielern bekommen immer die Namensauswahl, andere nie, und beide Seiten eines Paars passen zusammen
  assert.deepStrictEqual(await page.evaluate(() => ['Wer in dieser Gruppe lügt?', 'Wer von euch lügt?', 'Wer hier lügt?', 'Wen hier würdest du klonen?', 'Mit wem hier würdest du tauschen?', 'Hinter wem von uns stehst du?', 'Wessen Hand hier hältst du?', 'wer aus der Runde lügt?', 'Welcher Mitspieler lügt?', 'Welche von euch lügt?'].filter(x => !isWho(x))), []);
  assert.deepStrictEqual(await page.evaluate(() => ['Wer oder was ruiniert jede Party?', 'Wen ruft man betrunken an?', 'Wer dürfte euch beim Sex nicht erwischen?', 'Wie viele Leute hier sind Aliens?', 'Worin bist du besser als alle hier?', 'Welche Mitspieler-Nachricht hat dich verletzt?'].filter(isWho)), []);
  assert.deepStrictEqual(await page.evaluate(() => DECKS.q.flatMap(d => d.items).filter(x => isWho(x[0]) != isWho(x[1]))), []);
  for (const [paar, wahl] of [[['Wen hier magst du?', 'Mit wem von euch streitest du?'], 1], [['Wen hier magst du?', 'Wen ruft man betrunken an?'], 0]]) {
    await page.evaluate(paar => { G = 'q'; S.own = [{ id: 'own:t', type: 'q', name: 'T', items: [paar] }]; const d = S.q.decks; S.q.decks = ['own:t']; S.q.skip = S.q.read = false; deal(); S.q.decks = d; S.own = []; go('card') }, paar); await warte(600);
    assert.deepStrictEqual([await page.locator(A + '.pick').count(), await page.locator(A + '#ans').count()], wahl ? [4, 0] : [0, 1]);
  }
  ok('Namensauswahl bei Fragen nach Mitspielern');

  // Antwortzeit um: einmal Bescheid sagen, die Frage bleibt offen und die Antwort zählt
  await page.evaluate(() => { window.__t = 0; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.className == 'flash') window.__t++ }))).observe(document.body, { childList: true }); R.aend = Date.now() + 700; U.ans = ''; go('card') });
  await warte(1800);
  assert.deepStrictEqual(await page.evaluate(() => [V, R.players[R.cur].done, window.__t, $('#clk').textContent, $('.clock').classList.contains('low')]), ['card', false, 1, 'Zeit ist um', true]);
  if (process.env.BILDER) await page.screenshot({ path: process.env.BILDER + '/zeit.png' });
  await page.fill('#ans', 'Doch noch'); await tippe(A + '[data-act=answer]');
  assert.deepStrictEqual(await page.evaluate(() => [V, R.players[0].done, R.players[0].ans, R.aend]), ['pass', true, 'Doch noch', 0]);
  await page.evaluate(() => { R = null; go('home') }); await warte(600);
  ok('Abgelaufene Antwortzeit schließt niemanden aus');

  // Spieler verschieben: Finger liegen lassen, dann ziehen. Kurzes Tippen wählt weiter das Namensfeld aus
  await tippe(A + '[data-act=game][data-arg=q]');
  const cdp = await page.context().newCDPSession(page), finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type == 'touchEnd' ? [] : [{ x, y }] });
  const mitte = async i => { const b = await page.locator(A + '.pl').nth(i).boundingBox(); return [b.x + b.width * .35, b.y + b.height / 2] };
  const namen = () => page.evaluate(() => S.players.map(p => p.name).join());
  const zieh = async (von, nach, warten) => {
    const [x, y] = await mitte(von), [u, v] = await mitte(nach);
    await finger('touchStart', x, y); await warte(warten);
    for (let i = 1; i <= 8; i++) { await finger('touchMove', x + (u - x) * i / 8, y + (v - y) * i / 8); await warte(30) }
    await finger('touchEnd'); await warte(600);
  };
  await zieh(0, 3, 600); assert.equal(await namen(), 'Ben,Cem,Dia,Ada');
  await zieh(3, 1, 600); assert.equal(await namen(), 'Ben,Ada,Cem,Dia');
  await zieh(0, 3, 60); assert.equal(await namen(), 'Ben,Ada,Cem,Dia');
  assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.screen:not([inert]) .pl input')].map(i => i.value).join()), 'Ben,Ada,Cem,Dia');
  await page.touchscreen.tap(...await mitte(2)); await warte(500);
  assert.equal(await page.evaluate(() => document.activeElement.value), 'Cem');
  await tippe(A + '[data-act=back]');
  ok('Spieler lassen sich verschieben');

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
      for (const v of ['home', 'join', 'lobby', 'settings', 'setup', 'decks']) { go(v); await ruhe(); if (document.querySelector('.screen:not([inert])').scrollWidth > innerWidth + 1) o.push(v) }
      deal(); const lang = DECKS.q.flatMap(d => d.items).sort((a, b) => b[0].length - a[0].length)[0]; [R.crew, R.imp] = lang; R.who = false;
      for (const v of ['pass', 'card', 'talk', 'guess', 'reveal']) { go(v); await ruhe(); if (document.querySelector('.screen:not([inert])').scrollWidth > innerWidth + 1) o.push(v) }
      R = null; go('home'); return o;
    }, theme);
    assert.deepStrictEqual(raus, [], `${width}x${height} ${theme}`);
  }
  ok('Nichts ragt seitlich heraus');

  // iPhone-Tastatur nachgestellt: Die Seite bleibt gleich groß, iOS schiebt nur den sichtbaren Bereich hoch
  for (const [width, height, taste] of [[390, 844, 336], [320, 568, 253]]) {
    const ios = await (await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage();
    ios.on('pageerror', e => fehler.push(e.message));
    await ios.addInitScript(taste => {
      const vv = new EventTarget; vv.scale = 1; vv.offsetTop = 0; vv.height = innerHeight;
      Object.defineProperty(window, 'visualViewport', { value: vv });
      window.scrollTo = () => { if (vv.offsetTop) { vv.offsetTop = 0; setTimeout(() => vv.dispatchEvent(new Event('scroll'))) } };
      window.tastatur = (auf, schub) => { vv.height = innerHeight - (auf ? taste : 0); vv.offsetTop = auf ? schub : 0; vv.dispatchEvent(new Event('resize')) };
    }, taste);
    await ios.goto(SEITE); await ios.waitForTimeout(700);
    const stellen = {
      ans: () => { G = 'q'; deal(); R.who = false; R.cur = 0; go('card') },
      tipp: () => { G = 'w'; deal(); go('guess') },
      add: () => { S.players = Array.from({ length: 9 }, (_, i) => ({ id: 'x' + i, name: 'Spieler ' + i, hat: i })); go('setup') },
      f1: () => { S.own = [{ id: 'own:t', type: 'q', name: 'Test', items: [] }]; U.own = S.own[0]; go('own') },
      ncode: () => { U.jc = ''; go('join') },
      code: () => open('code'),
      why: () => { G = 'q'; deal(); U.rate = { q: R.txt, k: '', s: 3, w: '', f: 0 }; open('rate') },
    };
    for (const [id, hin] of Object.entries(stellen)) for (const schub of [0, taste - 40, taste]) {
      await ios.evaluate(hin); await ios.waitForTimeout(700);
      const [oben, unten] = await ios.evaluate(async ([id, schub]) => {
        const e = document.querySelector(`.screen:not([inert]) #${id}, .sheet #${id}`); e.focus({ preventScroll: true }); tastatur(true, schub);
        await new Promise(r => setTimeout(r, 1300)); const b = e.getBoundingClientRect(); return [b.top, b.bottom];
      }, [id, schub]);
      assert(oben >= 0 && unten <= height - taste, `Feld ${id} verdeckt: ${oben} bis ${unten}, frei bis ${height - taste} (${width}x${height}, Schub ${schub})`);
      await ios.evaluate(() => { document.activeElement.blur(); tastatur(false) }); await ios.waitForTimeout(900);
      assert.equal(await ios.evaluate(() => document.documentElement.style.getPropertyValue('--kb')), '0px');
      if (id == 'code' || id == 'why') await ios.evaluate(() => close()), await ios.waitForTimeout(500);
    }
  }
  ok('Eingabefelder bleiben über der iPhone-Tastatur');

  assert.deepStrictEqual(fehler, []);
  await browser.close(); server.close();
  console.log('Alles bestanden');
})().catch(e => { console.error('FEHLER', e.message); process.exit(1) });
