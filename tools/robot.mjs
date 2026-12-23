// Roboter, der die Lösung jedes Spiels kennt. Benutzt von playtest.mjs (PC, CI) und geraetetest.mjs (Handy).
// Beide Funktionen laufen in der Seite, nicht in Node: keine Zugriffe auf Importe oder Variablen von hier.

// Läuft vor der Seite: Wartezeiten der Spiele auf ein Zwanzigstel verkürzen.
export function fastTimers() { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 20, ...a); }

// Läuft in der Seite: Aufgaben mitschneiden und den Roboter bereitstellen.
export function installRobot() {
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
