// Spielt alle 14 Spiele headless mit einem Roboter durch, der die Lösung kennt: Stufe 1, 5, 6 und 10
// auf einem kleinen und einem großen Handy-Bildschirm. Jede Runde muss mit "Geschafft!" enden. Dazu
// einige Abläufe, die nur in der Oberfläche vorkommen (Sudoku-Fehlversuche, Löschen, Tageswechsel).
// Exit-Code 1 bei Fehler. Lokal: node tools/playtest.mjs [Ordner für Bildschirmfotos]
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fastTimers, installRobot } from './robot.mjs';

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
