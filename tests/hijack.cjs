// Hijacking traffic: keyboard, gamepad and touch take a car through the prompt; heat follows who saw it.
const lib = require('./lib.cjs');
// Setup only (not the thing under test): put the player in their ship alongside a traffic car, matching its speed.
const SETUP = `window.H = {
  async load() { this.city = await import('/js/city.js'); },
  ship() { const G = VB.G, v = G.vehicles.find(v => v.owned); if (G.mode !== 'fly') VB.enter(v); return G.veh; },
  // alone: clear every other car nearby so nobody can witness it
  beside(alone, i = 0) {
    const C = this.city, G = VB.G, v = G.veh || this.ship(); B.sim(.1);
    const c = C.traffic.filter(c => !(c.dead > 0) && c.p.y > 90)[i], vel = C.carVel(c, v.vel.clone());
    for (const k of C.traffic) if (k !== c && !(k.dead > 0) && k.p.distanceTo(c.p) < 220) if (alone) k.dead = 8;
    v.q.setFromAxisAngle(v.pos.clone().set(0, 1, 0), Math.atan2(-vel.x, -vel.z)); v.vel.copy(vel); v.thr = vel.length() / v.D.max; v.shield = v.shieldMax; v.hull = v.hullMax;
    v.pos.copy(c.p); v.pos.x += c.ax ? 0 : 14; v.pos.z += c.ax ? 14 : 0; return c;
  },
};`;
const prep = async p => { await p.addScriptTag({ content: SETUP }); await p.evaluate(() => H.load()); };
lib.run(async p => {
  await prep(p);
  const a = await p.go(async () => {
    const G = VB.G, o = {}, own = H.ship(), c = H.beside(true); B.sim(1 / 30);
    const other = H.city.traffic.find(k => k !== c && !(k.dead > 0)), at = other.s, n = H.city.traffic.length;
    o.prompt = B.prompt(); B.tap('KeyE'); B.sim(.1); const v = G.veh;
    o.car = !!v?.car && v.type === 'skycar' && v !== own; o.name = v?.D.name;
    o.gone = c.dead === Infinity && c.m.L.instanceMatrix.array.slice(c.k * 16, c.k * 16 + 16).every(x => x === 0);
    o.others = H.city.traffic.length === n && Math.abs(other.s - at - other.v * other.dir * (.1 + 0)) < other.v * .11;
    o.ownKept = G.vehicles.includes(own) && own.owned && own.parked && own.pos.distanceTo(v.pos) > 100;
    B.sim(7); o.heatUnseen = G.heat; o.stillGone = c.p.y < -9000;
    const x = v.pos.clone(); B.key('KeyW', true); B.key('Space', true); B.sim(1.5); B.key('KeyW', false); B.key('Space', false); o.flew = Math.round(v.pos.distanceTo(x)); o.alive = VB.P.alive;
    return o;
  });
  p.ok(/Hijack the/.test(a.prompt), 'prompt appears beside a traffic car');
  p.ok(a.car && a.flew > 20 && a.alive, 'E takes the car and it flies');
  p.ok(a.gone && a.stillGone && a.others, 'its instance leaves traffic, other cars carry on');
  p.ok(a.ownKept, 'own ship is sent home, not lost');
  p.ok(a.heatUnseen === 0, 'nobody around: no heat');
  await p.shot('hijack');
  const w = await p.go(async () => {
    const G = VB.G, o = {}; G.api.clearHeat(); const old = G.veh, c = H.beside(false, 3);
    // a second driver alongside as the witness
    const k = H.city.traffic.find(k => k !== c && !(k.dead > 0) && k.m !== c.m); Object.assign(k, { ax: c.ax, dir: c.dir, a: c.a, off: c.off + 12, y: c.y, s: c.s, v: c.v });
    B.sim(1 / 30); B.tap('KeyE'); B.sim(.2); o.took = G.veh !== old && !!G.veh?.car; o.oldKept = G.vehicles.includes(old); o.first = G.heat; B.sim(6); o.later = +G.heat.toFixed(2); return o;
  });
  p.ok(w.took && w.oldKept && w.first === 0 && w.later > 0 && w.later <= 1, 'seen by another driver: reported after a delay');
  const d = await p.go(async () => {
    const G = VB.G; G.api.clearHeat(); const c = H.beside(true, 6); G.api.spawnShips('lancet', 'dominion', 1, c.p.clone().add({ x: 0, y: 60, z: 0 }), { spread: 1 }); B.sim(1 / 30); const prompt = B.prompt(); B.tap('KeyE'); B.sim(.1); return { prompt, heat: G.heat };
  });
  p.ok(d.heat >= 2, 'seen by a Dominion patrol: heat at once');
  const l = await p.go(async () => {
    const G = VB.G, P = VB.P, v = G.veh, o = {}; G.api.clearHeat(); const pad = G.api.place('halden').pads[0]; v.pos.set(pad.x, pad.y + 6, pad.z); v.q.set(0, 0, 0, 1); v.vel.set(0, 0, 0); v.thr = 0; B.sim(.1);
    o.prompt = B.prompt(); B.tap('KeyE'); for (let i = 0; i < 40 && G.mode !== 'foot'; i++) B.sim(.1); o.foot = G.mode === 'foot';
    B.sim(.2); B.tap('KeyH'); for (let i = 0; i < 60; i++) B.sim(.1); const s = G.vehicles.find(v => v.owned); o.called = Math.round(s.pos.distanceTo(P.pos)); o.car = G.vehicles.includes(v); return o;
  });
  p.ok(l.foot && l.called < 60 && l.car, 'set the car down, step out and call the own ship back');
  const g = await p.go(async () => {
    const G = VB.G, pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false })) }; navigator.getGamepads = () => [pad];
    G.api.clearHeat(); H.ship(); const c = H.beside(true, 9); B.sim(1 / 30); pad.buttons[2].pressed = true; B.sim(1 / 30); pad.buttons[2].pressed = false; B.sim(.1); return { car: !!G.veh?.car, gone: c.dead === Infinity };
  });
  p.ok(g.car && g.gone, 'gamepad X takes the car');
  const h = await p.go(() => {
    const G = VB.G, P = VB.P; VB.spawnAt('halden'); G.api.clearHeat(); B.sim(.3); const c = H.city.traffic.find(c => !(c.dead > 0) && c.p.y > 90 && c.p.y < 400), v = H.city.carVel(c, P.pos.clone());
    // in mid-air just ahead of an oncoming car, as at the top of a pack jump
    P.body.p.copy(c.p).addScaledVector(v.normalize(), 6); P.body.p.y -= 1; P.body.v.set(0, 0, 0); B.sim(1 / 30); const prompt = B.prompt(); B.tap('KeyE'); B.sim(.1); return { prompt, car: !!G.veh?.car, gone: c.dead === Infinity, own: G.vehicles.some(v => v.owned) };
  });
  p.ok(/Hijack the/.test(h.prompt) && h.car && h.gone && h.own, 'on foot, a car within reach can be taken');
}).then(() => lib.run(async p => {
  await prep(p);
  const r = await p.go(async () => {
    const G = VB.G; H.ship(); const c = H.beside(true); B.sim(1 / 30); const b = document.querySelector('[data-act="act"]'), shown = !!b && getComputedStyle(b).display !== 'none', prompt = B.prompt(), ev = t => b.dispatchEvent(new Event(t, { bubbles: true, cancelable: true }));
    ev('touchstart'); B.sim(1 / 30); ev('touchend'); B.sim(.1); return { shown, prompt, car: !!G.veh?.car, gone: c.dead === Infinity };
  });
  p.ok(r.shown && /Hijack the/.test(r.prompt) && !/^E /.test(r.prompt) && r.car && r.gone, 'touch act button takes the car');
}, { touch: true })).catch(e => { console.log(e); process.exit(1); });
