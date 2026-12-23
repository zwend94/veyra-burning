// Dodge moves, close-flying boost and hiding from patrols, by input.
require('./lib.cjs').run(async p => {
  const r = await p.go(() => { VB.G.vehicles.length; const P = VB.P, o = {}; B.sim(.3); P.camYaw = Math.PI / 2; const a = P.pos.clone(); B.key('KeyW', true); B.sim(.1); B.tap('KeyC'); B.sim(.1); const h = P.hp; P.hit(20, { type: 'test' }); o.dashSafe = P.hp === h; B.sim(.3); o.dash = +P.pos.distanceTo(a).toFixed(1); B.key('KeyW', false); B.sim(.6); P.hit(20, { type: 'test' }); o.hitAfter = P.hp < h; return o; });
  p.ok(r.dashSafe && r.hitAfter && r.dash > 4, 'dash on foot dodges shots only while it lasts');
  const f = await p.go(async () => { const G = VB.G, v = G.vehicles.find(v => v.owned), o = {}; VB.enter(v); v.pos.set(400, 900, 400); v.vel.set(0, 0, -80); v.thr = .8; B.sim(.2); const x = v.pos.x, s = v.shield; B.tap('KeyD'); B.sim(.07); B.tap('KeyD'); B.sim(.1); VB.P.hit(20, { type: 'test' }); o.rollSafe = v.shield === s; B.sim(.7); o.side = Math.round(Math.abs(v.pos.x - x)); VB.P.hit(20, { type: 'test' }); o.hitAfter = v.shield < s; B.sim(1.2); B.tap('KeyD'); B.sim(.6); B.tap('KeyD'); B.sim(.1); o.slowTaps = v.roll > 0; return o; });
  p.ok(f.rollSafe && f.hitAfter && f.side > 15 && !f.slowTaps, 'double tap rolls the ship out of the way, slow taps do not');
  const k = await p.go(async () => { const G = VB.G, v = G.veh, w = await import('/js/world.js'); let q = null; for (let x = 200; x < 1500 && !q; x += 40) for (let z = 200; z < 1500; z += 40) { const b = w.solid(x, 100, z, 30).find(b => b.y1 > 200 && b.z1 - b.z0 > 60); if (b) { q = b; break; } } if (!q) return { none: 1 }; v.pos.set(q.x1 + 14, 120, q.z1 - 5); v.q.set(0, 0, 0, 1); v.vel.set(0, 0, -90); v.thr = .95; v.boost = .2; let on = 0; for (let i = 0; i < 12; i++) { VB.step(1 / 30); on += v.skim ? 1 : 0; } const near = v.boost; v.pos.y = 2500; v.boost = .2; for (let i = 0; i < 12; i++) VB.step(1 / 30); return { on, near: +near.toFixed(3), open: +v.boost.toFixed(3) }; });
  p.ok(k.near > k.open + .05, 'flying close to a tower refills boost faster');
  const c = await p.go(async () => { const G = VB.G, v = G.veh, w = await import('/js/world.js'); G.api.clearHeat(); v.pos.set(400, 600, 400); G.api.addHeat(3); let seen = 0, t = 0; for (; t < 20 && !seen; t += .1) { v.pos.set(400, 600, 400); v.shield = 100; B.sim(.1); await 0; seen = G.ents.some(e => e.heatSpawn); } const e = G.ents.find(e => e.heatSpawn); if (!e) return { none: 1 }; v.pos.copy(e.pos).add({ x: 0, y: 0, z: 300 }); B.sim(.4); const inSight = !G.hidden; let t2 = 0; while (G.heat > 0 && t2 < 60) { v.pos.set(400, -3000, 400); v.pos.x += 9000; v.pos.y = 300; v.shield = 100; v.hull = 100; B.sim(.1); t2 += .1; } return { inSight, lostIn: Math.round(t2) }; });
  p.ok(c.inSight && c.lostIn > 8 && c.lostIn < 40, 'heat holds while seen and fades once out of sight');
  // roll button on a mocked gamepad: D-pad down (13) rolls in flight, default right, then A (keyboard) sets the side
  const d = await p.go(async () => {
    const G = VB.G, P = VB.P, o = {}, pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
    navigator.getGamepads = () => [pad]; const press = on => { pad.buttons[13].pressed = on; };
    if (G.mode !== 'fly') VB.enter(G.vehicles.find(v => v.owned));
    const v = G.veh; v.pos.set(400, 900, 400); v.q.set(0, 0, 0, 1); v.vel.set(0, 0, -80); v.thr = .8; v.rcd = 0; v.roll = 0; v.shield = 100; B.sim(.2);
    const x = v.pos.x, s = v.shield; press(true); B.sim(1 / 30); press(false); B.sim(.1);
    o.rolled = v.rs === 1 && v.roll > 0 && P.dodge > 0; P.hit(20, { type: 'test' }); o.safe = v.shield === s;
    B.sim(.7); o.side = Math.round(Math.abs(v.pos.x - x)); P.hit(20, { type: 'test' }); o.hitAfter = v.shield < s;
    press(true); B.sim(1 / 30); press(false); B.sim(.1); o.cooldown = v.roll === 0;
    B.sim(1.7); B.key('KeyA', true); B.sim(.1); press(true); B.sim(1 / 30); press(false); B.key('KeyA', false); o.left = v.rs === -1 && v.roll > 0;
    return o;
  });
  p.ok(d.rolled && d.safe && d.side > 15 && d.hitAfter && d.cooldown && d.left, 'gamepad D-pad down barrel rolls in flight with the double tap dodge and cooldown');
}).then(() => require('./lib.cjs').run(async p => {
  // touch Roll button: shown in flight only; a touch press rolls like the double tap
  const r = await p.go(async () => {
    const G = VB.G, o = {}, b = document.querySelector('[data-act="roll"]'), shown = () => !!b && getComputedStyle(b).display !== 'none';
    o.foot = shown(); if (G.mode !== 'fly') VB.enter(G.vehicles.find(v => v.owned)); B.sim(.1); o.fly = shown();
    const v = G.veh; v.pos.set(400, 900, 400); v.q.set(0, 0, 0, 1); v.vel.set(0, 0, -80); v.thr = .8; v.rcd = 0; v.roll = 0; v.shield = 100; B.sim(.2);
    const s = v.shield, tap = t => b.dispatchEvent(new Event(t, { bubbles: true, cancelable: true }));
    tap('touchstart'); B.sim(1 / 30); tap('touchend'); B.sim(.1);
    o.exists = !!b; o.rolled = v.rs === 1 && v.roll > 0; VB.P.hit(20, { type: 'test' }); o.safe = v.shield === s;
    return o;
  });
  p.ok(r.exists && !r.foot && r.fly && r.rolled && r.safe, 'touch Roll button shows in flight only and rolls with the dodge');
}, { touch: true })).catch(e => { console.log(e); process.exit(1); });
