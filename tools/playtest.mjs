// Spielt alle 14 Spiele headless mit einem Roboter durch, der die Lösung kennt: Stufe 1, 5, 6 und 10
// auf einem kleinen und einem großen Handy-Bildschirm. Jede Runde muss mit "Geschafft!" enden. Dazu
// einige Abläufe, die nur in der Oberfläche vorkommen (Sudoku-Fehlversuche, Löschen, Tageswechsel).
// Exit-Code 1 bei Fehler. Lokal: node tools/playtest.mjs [Ordner für Bildschirmfotos]
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const URL = 'http://localhost:8260/web/';
const SHOTS = process.argv[2];
const SCREENS = [{ width: 360, height: 640 }, { width: 412, height: 915 }];
const LEVELS = [1, 5, 6, 10];

const server = spawn(process.execPath, [path.join(HERE, 'serve.mjs')], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((resolve, reject) => {
  server.stdout.once('data', resolve);
  server.once('exit', code => reject(new Error('Server beendet mit Code ' + code)));
});

const errors = [];
let ok = 0;
const check = (name, cond, info) => { if (cond) ok++; else errors.push(name + (info ? ' -> ' + info : '')); };

// Läuft vor der Seite: Wartezeiten der Spiele auf ein Zwanzigstel verkürzen.
function fastTimers() { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 20, ...a); }

// Läuft in der Seite: Aufgaben mitschneiden und den Roboter bereitstellen.
function installRobot() {
  const C = window.CAP = {};
  const wrap = (fn, key) => (...a) => (C[key] = fn(...a));
  makeRound = wrap(makeRound, 'R'); makePlatz = wrap(makePlatz, 'R'); makeCode = wrap(makeCode, 'R'); makeSudoku = wrap(makeSudoku, 'R');
  const cr = choiceRecall, qz = quiz, or = orderRecall;
  choiceRecall = (qs, d) => { C.qs = qs; cr(qs, d); };
  quiz = (qs, d) => { C.qs = qs; qz(qs, d); };
  orderRecall = (h, tiles, seq, d) => { C.tiles = tiles; C.seq = seq; or(h, tiles, seq, d); };
  const el = s => document.querySelector('#p-body ' + s), nap = ms => new Promise(r => setTimeout(r, ms * 20));
  const wait = async (f, what) => { for (let i = 0; i < 2000; i++) { const v = f(); if (v) return v; await nap(5); } throw new Error('wartet vergeblich auf ' + what); };
  const press = b => b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  // Liegt ein Knopf über einem anderen oder ragt etwas seitlich hinaus?
  window.layoutBad = () => {
    const bs = [...document.querySelectorAll('#p-body button')].map(b => b.getBoundingClientRect()), w = document.documentElement.clientWidth;
    for (let i = 0; i < bs.length; i++) {
      if (bs[i].left < -1 || bs[i].right > w + 1) return 'Knopf ragt seitlich hinaus';
      for (let j = 0; j < i; j++) if (Math.min(bs[i].right, bs[j].right) - Math.max(bs[i].left, bs[j].left) > 1 && Math.min(bs[i].bottom, bs[j].bottom) - Math.max(bs[i].top, bs[j].top) > 1) return 'Knöpfe überlappen';
    }
    return document.getElementById('p-body').scrollWidth > document.getElementById('p-body').clientWidth + 1 ? 'Inhalt zu breit' : '';
  };
  window.robot = {
    wait, nap, press,
    begin: async (g, l) => { prof().levels[g] = l; startGame(g); (await wait(() => document.getElementById('g-go'), 'Los')).click(); },
    learn: async () => { let b; while ((b = document.getElementById('m-next'))) { b.click(); await nap(1); } },
    choices: async () => { for (let i = 0; i < CAP.qs.length; i++) {
      await wait(() => (document.querySelector('#p-body .prog') || {}).textContent?.match(/\d+/)?.[0] === String(i + 1) && el('.opts') && !el('.opts .ok'), 'Frage ' + (i + 1));
      el('[data-k="' + CAP.qs[i].opts.findIndex(o => o.ok) + '"]').click(); const n = document.getElementById('q-next'); if (n) n.click(); } },
    order: async () => { await wait(() => CAP.seq && el('.tiles [data-i]') && document.getElementById('tl-n'), 'Kacheln'); for (const x of CAP.seq) press(el('[data-i="' + CAP.tiles.indexOf(x) + '"]')); },
    solve: async g => {
      const R = CAP.R, r = window.robot;
      if (['kette', 'zahlen', 'route', 'namen'].includes(g)) await r.learn();
      if (g === 'kette' || g === 'rueck') await r.order();
      else if (g === 'zahlen' && !R.quiz) for (const c of R.num) el('.keys [data-k="' + c + '"]').click();
      else if (g === 'anders') for (let k = 0; k < 3; k++) { await wait(() => /neu\?/.test(el('.prog')?.textContent) && !el('.ok') && el('[data-i="' + R.grids[k].pos + '"]').textContent === R.grids[k].neu[0], 'Bild ' + (k + 1)); press(el('[data-i="' + R.grids[k].pos + '"]')); }
      else if (g === 'weg') { await wait(() => /nach/.test(el('.prog')?.textContent), 'Weg'); for (const i of R.path) press(el('[data-i="' + i + '"]')); }
      else if (g === 'platz') { R.sol.forEach((a, s) => { el('[data-a="' + a + '"]').click(); el('[data-s="' + s + '"]').click(); }); document.getElementById('pl-check').click(); }
      else if (g === 'code') { R.code.forEach(c => el('[data-c="' + c + '"]').click()); document.getElementById('cd-ok').click(); }
      else if (g === 'sudoku') R.puz.forEach((v, i) => { if (!v) r.cell(i, R.sol[i]); });
      else await r.choices();
    },
    cell: (i, v) => { el('[data-i="' + i + '"]').click(); el('[data-v="' + v + '"]').click(); },
    result: async () => { await wait(() => document.getElementById('r-done'), 'Ergebnis'); return el('.big').textContent; },
    leave: async () => { history.back(); await wait(() => document.getElementById('play').hidden, 'Startseite'); },
  };
}

const browser = await chromium.launch();
try {
  await Promise.all(SCREENS.map(async viewport => {
    const page = await browser.newPage({ viewport, deviceScaleFactor: SHOTS ? 2 : 1 });
    const size = viewport.width + 'x' + viewport.height;
    page.on('console', m => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
    page.on('pageerror', e => errors.push('Skriptfehler: ' + e.message));
    await page.addInitScript(fastTimers);
    await page.goto(URL, { waitUntil: 'load' });
    await page.click('#h-new'); await page.fill('#f-name', 'Robo'); await page.click('#f-ok');
    await page.evaluate(installRobot);
    for (const g of await page.evaluate(() => ORDER)) for (const l of LEVELS) {
      const name = `${g} Stufe ${l} (${size})`;
      try {
        await page.evaluate(([g, l]) => robot.begin(g, l), [g, l]);
        check(name + ' Layout', !(await page.evaluate(() => layoutBad())), await page.evaluate(() => layoutBad()));
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${size}-${g}-${l}.png`) });
        await page.evaluate(g => robot.solve(g), g);
        const res = await page.evaluate(() => robot.result());
        check(name, res === 'Geschafft!', res);
      } catch (e) { check(name, false, e.message.split('\n')[0]); }
      await page.evaluate(() => robot.leave());
    }

    // Sudoku: zwei vertauschte Felder sind ein Fehlversuch, nicht zwei.
    const sd = await page.evaluate(async () => {
      await robot.begin('sudoku', 6); const R = CAP.R, free = R.puz.map((v, i) => v ? -1 : i).filter(i => i >= 0), a = free[0], b = free.find(i => R.sol[i] !== R.sol[a]);
      for (const i of free) robot.cell(i, i === a ? R.sol[b] : i === b ? R.sol[a] : R.sol[i]);
      robot.cell(a, R.sol[a]); const rot = document.querySelectorAll('#p-body .sd .err').length; robot.cell(b, R.sol[b]);
      const r = (rot === 1 ? '' : rot + ' rote Felder ') + await robot.result() + ' ' + document.querySelector('#p-body .muted').textContent; await robot.leave(); return r;
    });
    check('Sudoku: ein Zahlendreher kostet nur einen Fehlversuch', /^Geschafft! .*1 Fehlversuch$/.test(sd), sd);

    // Zurück aus einem Spiel: die Startseite steht wieder ganz oben.
    await page.evaluate(() => { document.body.style.minHeight = '3000px'; window.scrollTo(0, 400); });
    await page.evaluate(async () => { startGame('kette'); await robot.nap(50); await robot.leave(); await robot.nap(100); });
    const top = await page.evaluate(() => { const y = window.scrollY; document.body.style.minHeight = ''; return y; });
    check('Startseite steht nach dem Zurückgehen oben', top === 0, 'scrollY ' + top);

    // Löschen braucht einen zweiten Tipp.
    const del = await page.evaluate(() => {
      db.profiles.push({ id: 'p2', name: 'Zwei', age: 'e', levels: {}, stats: {}, stars: 0 }); render('home');
      document.getElementById('h-edit').click(); document.getElementById('f-del').click(); const nach1 = db.profiles.length;
      document.getElementById('f-del').click(); return [nach1, db.profiles.length].join();
    });
    check('Spieler löschen erst beim zweiten Tipp', del === '2,1', del);

    // App bleibt über Nacht offen: beim Zurückkehren steht die neue Tagesaufgabe da.
    const day = await page.evaluate(() => {
      render('home'); const now = Date.now, gs = dailyOf(prof(), now() + 864e5).games.join();
      Date.now = () => now() + 864e5; document.dispatchEvent(new Event('visibilitychange'));
      const shown = [...document.querySelectorAll('#daily [data-g]')].map(b => b.dataset.g).join(); Date.now = now;
      return shown === gs ? '' : shown + ' statt ' + gs;
    });
    check('Neuer Tag: Startseite zeigt die neue Tagesaufgabe', !day, day);
    await page.close();
  }));
} catch (e) {
  errors.push('Abbruch: ' + e.message);
} finally {
  await browser.close();
  server.kill();
}
errors.forEach(e => console.log('FAIL  ' + e));
console.log(`Durchspielen: ${ok} OK, ${errors.length} Fehler`);
process.exit(errors.length ? 1 : 0);
