// Gerätetest: was playtest.mjs am PC nicht prüfen kann. Läuft in der Testversion (eigene Daten, eigenes Paket).
//   .\build.ps1                                           # Debug-APK nach ..\apk-builder\out
//   node ..\apk-builder\tools\pixel.mjs test <Zirkus-debug-....apk> tools\geraetetest.mjs --shots <Ordner>
// Ablauf selbst ohne Handy ausprobieren (tools/serve.mjs muss laufen):
//   node ..\apk-builder\tools\pixel.mjs pc http://localhost:8260/web/ tools\geraetetest.mjs
import { fastTimers, installRobot } from './robot.mjs';

const LEVELS = [1, 10];

export default async p => {
  const da = await p.step('Spieler anlegen, Tastatur', async () => {
    await p.tap('#h-new'); await p.tap('#f-name');
    if (p.device) {
      let top = null;
      for (let i = 0; i < 15 && !top; i++) top = await p.keyboardTop();
      p.check('Tastatur geht auf', top);
      // Android schiebt die Seite erst nach dem Aufgehen hoch: bis zu 2 s darauf warten, dann urteilen.
      const messen = () => p.evaluate(() => ['f-name', 'f-ok'].map(id => { const r = document.getElementById(id).getBoundingClientRect(), o = visualViewport.offsetTop; return { mitte: (r.top + r.bottom) / 2 - o, unten: r.bottom - o }; }));
      let [feld, knopf] = await messen();
      for (let i = 0; top && i < 20 && knopf.mitte >= top; i++) { await new Promise(r => setTimeout(r, 100)); [feld, knopf] = await messen(); }
      if (top) {
        p.check('Namensfeld liegt über der Tastatur', feld.unten <= top + 1, `Unterkante ${Math.round(feld.unten)}, Tastatur ab ${Math.round(top)}`);
        p.check('Speichern ist trotz Tastatur antippbar', knopf.mitte < top, `Mitte ${Math.round(knopf.mitte)}, Tastatur ab ${Math.round(top)}`);
        if (knopf.unten > top + 1) console.log(`          Hinweis: Tastatur verdeckt ${Math.round(knopf.unten - top)} px von Speichern`);
      }
      await p.shot('tastatur');
    }
    await p.type('Robo'); await p.tap('#f-ok');
    await p.waitFor(() => prof()?.name === 'Robo' && document.getElementById('modal').hidden, undefined, { was: 'Startseite mit Spieler' });
    await p.shot('start');
  });
  if (!da) return; // ohne Spieler geht nichts weiter

  if (p.device) await p.step('Statusleiste', async () => {
    const s = await p.evaluate(() => ({ sat: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')), kopf: document.getElementById('title').getBoundingClientRect().top, schrift: getComputedStyle(document.body).fontSize, breite: innerWidth }));
    p.check('Überschrift liegt unter der Statusleiste', s.sat > 0 && s.kopf >= s.sat, JSON.stringify(s));
    console.log(`          Schrift ${s.schrift}, Breite ${s.breite} px`);
  });

  // Mit echten Berührungen: ein verdecktes Feld fällt hier auf.
  await p.step('Sudoku mit dem Finger', async () => {
    await p.evaluate(installRobot);
    await p.evaluate(() => robot.begin('sudoku', 10));
    const zug = await p.evaluate(() => { const R = CAP.R, frei = R.puz.map((v, i) => v ? -1 : i).filter(i => i >= 0); return [frei[0], frei.at(-1)].map(i => [i, R.sol[i]]); });
    for (const [i, v] of zug) {
      await p.tap(`#p-body [data-i="${i}"]`); await p.tap(`#p-body [data-v="${v}"]`);
      p.check(`Feld ${i} zeigt ${v}`, (await p.text(`#p-body [data-i="${i}"]`))?.trim() === String(v));
    }
    await p.shot('sudoku');
  });

  await p.step('Zurück aus dem Spiel', async () => {
    if (p.device) await p.back(); else await p.evaluate(() => history.back());
    await p.waitFor(() => document.getElementById('play').hidden && !document.getElementById('view').hidden, undefined, { was: 'Startseite nach Zurück' });
    if (p.device) await p.inFront();
  });

  await p.step('Alle Spiele', async () => {
    await p.addInit(fastTimers); await p.evaluate(installRobot);
    for (const g of await p.evaluate(() => ORDER)) for (const l of LEVELS) {
      const name = `${g} Stufe ${l}`;
      try {
        await p.evaluate(([g, l]) => robot.begin(g, l), [g, l]);
        const bad = await p.evaluate(() => layoutBad()); p.check(name + ' Layout', !bad, bad);
        if (bad || (g === 'muster' && l === 10)) await p.shot(name);
        await p.evaluate(g => robot.solve(g), g);
        const res = await p.evaluate(() => robot.result()); p.check(name, res === 'Geschafft!', res);
      } catch (e) { p.check(name, false, e.message); await p.shot('fehler-' + name); }
      await p.evaluate(() => robot.leave());
    }
  });

  if (p.device) await p.step('Neustart behält den Spielstand', async () => {
    const stand = () => p.evaluate(() => JSON.stringify([db.profiles.map(x => [x.name, x.stars, x.levels]), db.cur]));
    const vorher = await stand(); await p.restart(); const nachher = await stand();
    p.check('Spielstand nach Neustart gleich', vorher === nachher, `${vorher} -> ${nachher}`);
  });
};
