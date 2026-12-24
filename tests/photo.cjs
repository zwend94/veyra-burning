// Photo mode: the world stays frozen, the camera stays near and out of walls, a PNG downloads, and everything comes back on leaving.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    const { G, P } = VB; window.PH = await import('/js/photo.js'); window.W = await import('/js/world.js'); window.CITY = await import('/js/city.js');
    VB.spawnAt('halden'); for (let i = 0; i < 60; i++) VB.step(1 / 30);
    window.H = { camera: VB.cam, canvas: VB.renderer.domElement, draw: VB.draw };
    window.snap = () => JSON.stringify([VB.cam.position.toArray(), VB.cam.quaternion.toArray(), VB.cam.fov, VB.cam.near, CITY.env.t, H.canvas.style.filter, G.frozen, document.body.className]);
    window.key = (code, secs) => { dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); for (let i = 0; i < secs * 30; i++) window.cur.tick(1 / 30); dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); };
  });
  const before = await p.evaluate(() => snap());
  const start = await p.evaluate(() => { window.done = 0; window.cur = PH.openPhoto(H, () => done++); return { ok: !!cur, frozen: VB.G.frozen, time: VB.G.time, again: !!PH.openPhoto(H), hud: getComputedStyle(document.getElementById('hud')).visibility }; });
  p.ok(start.ok && start.frozen && !start.again && start.hud === 'hidden', `opens once, frozen, HUD hidden ${JSON.stringify(start)}`);
  const far = await p.evaluate(() => { for (const k of ['KeyW', 'KeyD', 'KeyS', 'Space', 'KeyC']) key(k, 8); const c = VB.cam.position; return { d: c.distanceTo(cur.anchor), reach: cur.reach, solid: W.solid(c.x, c.y, c.z, .3).length, time: VB.G.time }; });
  p.ok(far.d <= far.reach + .01, `the camera stays within reach (${far.d.toFixed(1)} of ${far.reach})`); p.ok(!far.solid, 'and out of walls and floors'); p.ok(far.time === start.time, 'the world did not move');
  const set = await p.evaluate(() => { const fov = VB.cam.fov, t = CITY.env.t; key('KeyV', 1); key('KeyY', 1); key('KeyF', 0); return { fov: VB.cam.fov - fov, t: CITY.env.t !== t, filter: H.canvas.style.filter }; });
  p.ok(set.fov > 5 && set.t && set.filter, `field of view, hour and filter change ${JSON.stringify(set)}`);
  await p.shot('photo');
  const [file] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.evaluate(() => cur.save())]);
  const size = require('fs').statSync(await file.path()).size;
  p.ok(/^veyra-.*\.png$/.test(file.suggestedFilename()) && size > 10000, `a PNG downloads (${file.suggestedFilename()}, ${size} bytes)`);
  const after = await p.evaluate(() => { key('Escape', 0); return { s: snap(), done, el: !!document.querySelector('.photo') }; });
  p.ok(after.s === before && after.done === 1 && !after.el, `leaving restores camera, hour, filter and HUD ${after.s} / ${before}`);
}).catch(e => { console.log(e); process.exit(1); });
