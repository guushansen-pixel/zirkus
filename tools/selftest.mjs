// Fuehrt die eingebauten Selbsttests (mzTests, dzTests, ztTests) headless in Chromium aus.
// Startet tools/serve.mjs, oeffnet /web/?debug=1 und liest window.Z_TEST.
// Exit-Code 1, wenn ein Test fehlschlaegt oder die Seite Konsolen- bzw. Skriptfehler wirft.
// Lokal: node tools/selftest.mjs   (braucht Playwright mit Chromium)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const URL = 'http://localhost:8260/web/?debug=1';
const EXPECT = { mz: 'Merken (mzTests)', dz: 'Denken (dzTests)', zt: 'Zirkus (ztTests)' };

const server = spawn(process.execPath, [path.join(HERE, 'serve.mjs')], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((resolve, reject) => {
  server.stdout.once('data', resolve);
  server.once('exit', code => reject(new Error('Server beendet mit Code ' + code)));
});

let failed = false;
const errors = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
  page.on('pageerror', e => errors.push('Skriptfehler: ' + e.message));
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => window.Z_TEST, null, { timeout: 60000 });
  const res = await page.evaluate(() => window.Z_TEST);
  for (const [k, name] of Object.entries(EXPECT)) {
    const r = res[k];
    if (!r || typeof r.ok !== 'number' || typeof r.fail !== 'number') { console.log(`FEHLT ${name}: kein Ergebnis`); failed = true; continue; }
    console.log(`${r.fail === 0 ? 'OK   ' : 'FAIL '} ${name}: ${r.ok}/${r.ok + r.fail}, ${r.fail} Fehler`);
    if (r.fail !== 0 || r.ok === 0) failed = true;
  }
  await page.waitForTimeout(500); // spaete Fehler (Timer, Rendering) noch einsammeln
} catch (e) {
  console.log('Abbruch: ' + e.message);
  failed = true;
} finally {
  await browser.close();
  server.kill();
}

if (errors.length) {
  failed = true;
  console.log(`\n${errors.length} Fehler in der Konsole:`);
  errors.forEach(e => console.log('  ' + e));
} else console.log('Konsole fehlerfrei.');
console.log(failed ? '\nSelbsttests FEHLGESCHLAGEN' : '\nAlle Selbsttests gruen');
process.exit(failed ? 1 : 0);
