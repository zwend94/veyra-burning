// The ring mini game (mini/): loads, starts each course without errors and leaves real saves alone. It does not fly them to the finish.
// node tests/minirun.cjs
const fs = require('fs'), path = require('path'), { open } = require('./lib.cjs');
(async () => {
  const [b, p] = await open(); let bad = 0;
  const ok = (v, what) => { console.log((v ? 'ok    ' : 'FAIL  ') + what); if (!v) bad++; };
  const home = p.url();
  await p.evaluate(() => localStorage.setItem('sentinel', 'untouched'));
  const before = await p.evaluate(() => JSON.stringify(Object.entries({ ...localStorage })));
  await p.goto(home + 'mini/index.html'); await p.waitForSelector('#run button', { timeout: 90000, polling: 200 });
  for (const id of ['halden', 'city', 'orbit']) {
    await p.click(`#run button[data-id=${id}]`);
    const r = await p.evaluate(async () => {
      for (let i = 0; i < 45; i++) { VB.step(1 / 30); await new Promise(r => setTimeout(r, 0)); }
      VB.draw(); return RING.run && { rings: RING.run.rings.m.length, mode: VB.G.mode, zone: VB.G.zone };
    });
    ok(!!r && r.rings > 3 && r.mode === (id === 'halden' ? 'foot' : 'fly'), `${id} course starts: ${JSON.stringify(r)}`);
    fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true }); await p.screenshot({ path: path.join(__dirname, 'shots', `mini-${id}.png`) });
    await p.evaluate(() => { RING.run?.rings.remove(); document.getElementById('run').hidden = false; document.getElementById('run').innerHTML = '<button data-id="city">City run</button><button data-id="orbit">Orbit run</button>'; });
  }
  ok(await p.evaluate(() => JSON.stringify(Object.entries(ringStore))) === before, 'real saves and settings are unchanged');
  ok(!p.errs.length, 'no page errors');
  await b.close(); if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
