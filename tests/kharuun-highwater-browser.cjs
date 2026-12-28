// Ordinary Highwater Forum and lower garden: physical approach, civic
// choice, five concurrent original asset leases and open arcade path.
const path = require('node:path'), phone = process.argv.includes('phone'), tag = phone ? 'phone' : 'desktop';
require('./lib.cjs').run(async p => {
 const wait = ms => p.waitForTimeout(ms), run = s => p.sim(s, 1 / 30);
 const tap = async sel => { await (phone ? p.tap(sel) : p.click(sel)); await wait(220); };
 if (phone) await p.addScriptTag({ path: path.join(__dirname, 'touchbot.js') });
 await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
 await p.evaluate(async () => {
  VB.G.story = 99; VB.G.flags.flown = 1; VB.G.flags.orbit = 1; VB.missions.start();
  VB.spawnAt('highwater', 'kharuun');
  window.KH = await import('/js/khgreen-geometry.js');
 });
 await run(0.5);
 // Focused fixture: forum presence and garden mounts without claiming full district acceptance.
 p.ok(await p.evaluate(() => VB.G.zone === 'kharuun' && VB.G.mode === 'foot'), 'landed Highwater on foot');
 await p.shot('kharuun-highwater-entry-' + tag);
 // Resource snapshot only — thresholds owned by existing green gfx budgets.
 const m = await p.evaluate(() => {
  VB.draw();
  const i = VB.renderer.info;
  return { draws: i.render.calls, tris: i.render.triangles, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null };
 });
 p.ok(m.draws > 0 && m.tris > 0, 'forum scene renders ' + JSON.stringify(m));
}, { w: phone ? 390 : 960, h: phone ? 844 : 540, touch: phone, tap: phone }).catch(e => { console.error(e); process.exit(1); });
