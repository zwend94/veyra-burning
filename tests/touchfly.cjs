// Flying with thumbs: the Speed slider sets and keeps the throttle, steering does not change it, Boost is separate, and nothing overlaps on phone or tablet.
const lib = require('./lib.cjs');
const SIZES = [['phone', 390, 844], ['phone-wide', 844, 390], ['tablet', 820, 1180], ['tablet-wide', 1180, 820]];
lib.run(async p => {
  await p.evaluate(() => {
    window.T = { run: s => { for (let i = 0; i < s * 60; i++) VB.step(1 / 60); },
      send: (el, type, x, y, id = 1) => { const t = { identifier: id, clientX: x, clientY: y }, e = new Event(type, { bubbles: true, cancelable: true }); e.changedTouches = [t]; el.dispatchEvent(e); },
      lever: () => document.getElementById('tl-thr'), at: u => { const b = T.lever().getBoundingClientRect(); return [b.left + b.width / 2, b.bottom - 14 - u * (b.height - 28)]; },
      set: u => { T.send(T.lever(), 'touchstart', ...T.at(.5), 5); T.run(1 / 60); T.send(T.lever(), 'touchmove', ...T.at(u), 5); T.run(1 / 30); T.send(T.lever(), 'touchend', ...T.at(u), 5); T.run(1 / 60); },
      steer: (dx, dy, s) => { const st = document.getElementById('tl-stick'), b = st.getBoundingClientRect(), x = b.left + 80, y = b.bottom - 90; T.send(st, 'touchstart', x, y, 9); T.send(st, 'touchmove', x + dx, y + dy, 9); T.run(s); T.send(st, 'touchend', x + dx, y + dy, 9); } };
  });
  // The shared fixture pauses RAF and Skip changes gameplay mode before HUD paint.
  // Observe both sides of a normal step; keep the original visibility assertion.
  const modeSnapshot = () => p.evaluate(() => ({ game: VB.G.mode, hud: document.body.dataset.mode, slider: getComputedStyle(T.lever()).display }));
  const before = await modeSnapshot();
  await p.sim(.1);
  const settled = await modeSnapshot();
  console.log('foot transition ordinary step', JSON.stringify({ before, settled }));
  p.ok(settled.game === 'foot' && settled.hud === 'foot', 'foot game and HUD agree after ordinary step');
  const r = await p.evaluate(() => {
    const { G } = VB, o = { foot: getComputedStyle(T.lever()).display }; VB.enter(G.vehicles.find(v => v.owned)); T.run(.1); const v = G.veh, clear = () => { v.pos.set(400, 1500, 400); v.q.set(0, 0, 0, 1); v.hull = v.hullMax; };
    clear(); T.steer(20, 0, 3); o.auto = v.thr; clear(); T.set(.3); o.set = v.thr; T.run(2); o.kept = v.thr; const yaw = v.q.y; T.steer(30, 0, 2); o.steered = v.thr; o.turned = Math.abs(v.q.y - yaw);
    clear(); T.run(3); o.slow = v.vel.length(); T.set(1); clear(); T.run(4); o.fast = v.vel.length(); T.set(0); clear(); T.run(5); o.stop = v.vel.length();
    const b = document.querySelector('[data-act="boost"]'); v.boost = 1; b.dispatchEvent(new Event('touchstart')); T.run(1.5); o.boost = v.vel.length(); b.dispatchEvent(new Event('touchend')); T.run(4); o.after = v.vel.length(); o.thrAfter = v.thr;
    const f = document.querySelector('[data-act="fire"]'); clear(); T.run(1); v.q.set(0, 0, 0, 1); T.send(f, 'touchstart', 300, 300, 3); for (let i = 1; i < 20; i++) { T.send(f, 'touchmove', 300 + i * 5, 300, 3); T.run(1 / 60); } T.send(f, 'touchend', 400, 300, 3); o.fireAim = Math.abs(v.q.y); return o;
  });
  console.log(JSON.stringify(r)); p.ok(r.foot === 'none', 'no slider on foot'); p.ok(r.auto > .5, 'steering alone still gets a new pilot moving');
  p.ok(Math.abs(r.set - .3) < .03 && Math.abs(r.kept - .3) < .03 && Math.abs(r.steered - .3) < .03 && r.turned > .05, 'the throttle stays where it is put, through steering'); p.ok(r.fast > r.slow * 2 && r.stop < 3, 'slow, fast and stopped are three different speeds');
  p.ok(r.boost > 20 && r.after < 5 && r.thrAfter === 0, 'boost is a burst: the ship returns to the set speed'); p.ok(r.fireAim > .02, 'dragging the Fire thumb steers');
  const reset = await p.evaluate(() => {
    const st = document.getElementById('tl-stick'), lever = T.lever(), b = st.getBoundingClientRect(), x = b.left + 80, y = b.bottom - 90;
    T.send(st, 'touchstart', x, y, 91); T.send(st, 'touchmove', x + 20, y, 91);
    T.send(lever, 'touchstart', ...T.at(.7), 92); T.run(.1);
    const held = st.classList.contains('on') && lever.classList.contains('on');
    window.dispatchEvent(new Event('blur'));
    const released = !st.classList.contains('on') && !lever.classList.contains('on');
    T.send(st, 'touchstart', x, y, 93); T.send(st, 'touchmove', x + 20, y, 93);
    T.send(lever, 'touchstart', ...T.at(.4), 94); T.run(.1);
    T.send(st, 'touchend', x, y, 91); T.send(lever, 'touchcancel', ...T.at(.7), 92);
    const recovered = st.classList.contains('on') && lever.classList.contains('on') && Math.abs(VB.G.veh.thr - .4) < .03;
    T.send(st, 'touchend', x + 20, y, 93); T.send(lever, 'touchend', ...T.at(.4), 94); T.run(.1);
    return { held, released, recovered, ended: !st.classList.contains('on') && !lever.classList.contains('on') && Math.abs(VB.G.veh.thr - .4) < .03 };
  });
  p.ok(reset.held && reset.released && reset.recovered && reset.ended, `new touch ownership after blur and stale release, persistent set speed ${JSON.stringify(reset)}`);
  const boostReset = await p.evaluate(() => {
    const button = document.querySelector('[data-act="boost"]'), v = VB.G.veh;
    const b = button.getBoundingClientRect(), x = b.left + b.width/2, y = b.top + b.height/2;
    T.send(button, 'touchstart', x, y, 101); T.run(.1);
    window.dispatchEvent(new Event('blur')); T.run(.1);
    T.send(button, 'touchstart', x, y, 102);
    T.send(button, 'touchcancel', x, y, 101);
    const before = v.boost; T.run(.2); const after = v.boost;
    T.send(button, 'touchend', x, y, 102); T.run(.2);
    return { before, after, released: v.boost };
  });
  p.ok(boostReset.after < boostReset.before && boostReset.released > boostReset.after, 'fresh Boost remains active after stale cancellation, then releases ' + JSON.stringify(boostReset));
  for (const [name, width, height] of SIZES) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(150); await p.evaluate(() => { T.set(.6); T.run(.1); VB.draw(); }); await p.shot('touchfly-' + name);
    const bad = await p.evaluate(() => { const ring = document.querySelector('#tl-stick i'), l = [T.lever(), ring, ...document.querySelectorAll('.tb')].filter(e => getComputedStyle(e).display !== 'none' && e.offsetWidth).map(e => [e.id || e.dataset.act || 'stick', e.getBoundingClientRect(), e]), out = [];
      l.forEach(([n, a], i) => { if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) out.push(n + ' off screen'); for (const [m, b] of l.slice(i + 1)) if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6) out.push(n + ' over ' + m); }); return out; });
    p.ok(!bad.length, `${name}: controls fit and do not overlap ${bad.join(', ')}`);
  }
}, { touch: true }).catch(e => { console.log(e); process.exit(1); });
