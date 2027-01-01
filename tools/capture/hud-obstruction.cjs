// How much of the screen the HUD covers. Union of the visible panels and controls, in CSS pixels, against the whole screen and
// against its middle (the centre 60% by 60%, where the pilot looks). Markers over the world, the reticle and
// passing messages are not counted.
//   node tools/capture/hud-obstruction.cjs OUT [wide|tall|desktop]
const { open } = require('../../tests/lib.cjs'), fs = require('fs'), path = require('path');
const [out, shape = 'wide'] = process.argv.slice(2), [w, h, touch] = { wide: [844, 390, true], tall: [390, 844, true], desktop: [1280, 720, false] }[shape];
const PARTS = ['.tl .obj', '.tl .tip', '.objective-restore', '.bl', '.br', '.tr .radar', '.tr .credits', '.tr .heat', '.prompt', '.zone', '.tb', '#tl-thr', '#tl-stick i', '.fleet-panel', '.fleet-chip', '.capital-helm-ui > *', '.helm-ui > *', '.cockpit-strip'];
(async () => {
  fs.mkdirSync(out, { recursive: true }); const [b, p] = await open({ w, h, touch, tap: touch, init: [() => localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }))] });
  const measure = async name => { const r = await p.evaluate(PARTS => { const W = innerWidth, H = innerHeight, grid = new Uint8Array(W * H), each = {}; const seen = e => { for (let q = e; q && q.nodeType === 1; q = q.parentElement) { const s = getComputedStyle(q); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
      for (const sel of PARTS) for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || !seen(e)) continue; const x0 = Math.max(0, r.left | 0), x1 = Math.min(W, Math.ceil(r.right)), y0 = Math.max(0, r.top | 0), y1 = Math.min(H, Math.ceil(r.bottom)); if (x1 <= x0 || y1 <= y0) continue; each[sel + (e.dataset.act ? ':' + e.dataset.act : '')] = [x0, y0, x1 - x0, y1 - y0]; for (let y = y0; y < y1; y++) grid.fill(1, y * W + x0, y * W + x1); }
      let all = 0, mid = 0, n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = grid[y * W + x]; all += v; if (x > W * .2 && x < W * .8 && y > H * .2 && y < H * .8) { n++; mid += v; } } return { all: +(all / (W * H) * 100).toFixed(1), middle: +(mid / n * 100).toFixed(1), each }; }, PARTS); await p.waitForTimeout(1500); await p.evaluate(() => VB.draw()); fs.writeFileSync(path.join(out, `${shape}-${name}.png`), await p.screenshot()); return [name, r]; };
  try {
    await p.startHalden(); await p.addScriptTag({ path: path.join(__dirname, '../../tests/bot.js') }); await p.waitForFunction(() => B.inp); await p.evaluate(() => { VB.G.story = 99; VB.G.flags.orbit = 1; VB.spawnAt('zenith', 'space'); B.sim(.5); const v = VB.G.vehicles.find(v => v.owned && v.zone === 'space'); VB.enter(v); for (let i = 0; i < 80 && VB.G.mode !== 'fly'; i++) B.sim(.25); v.pos.add({ x: 700, y: 120, z: 500 }); B.sim(1); });
    const rows = [await measure('fly')]; await p.evaluate(() => { B.tap('KeyV'); B.sim(.5); }); rows.push(await measure('cockpit')); await p.evaluate(() => { B.tap('KeyV'); B.sim(.3); VB.spawnAt('halden', 'city'); B.sim(1); }); rows.push(await measure('foot'));
    const all = Object.fromEntries(rows); fs.writeFileSync(path.join(out, shape + '.json'), JSON.stringify(all, null, 1)); for (const [n, r] of rows) console.log(shape, n, 'screen', r.all + '%', 'middle', r.middle + '%');
  } finally { await b.close(); }
})().catch(e => { console.log(e.stack); process.exit(1); });
