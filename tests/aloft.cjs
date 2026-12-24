// The sky platforms, by input: fly to each from 900 m out, land, step off, stand on something solid, and talk to somebody where anyone lives there.
const path = require('path');
require('./lib.cjs').run(async p => {
  await p.evaluate(() => { const { G } = VB; G.story = 99; G.flags.flown = 1; VB.env.force = 0; VB.spawnAt('halden'); VB.missions.start(); }); await p.addScriptTag({ path: path.join(__dirname, 'pilot.js') });
  for (const id of process.argv[2] ? [process.argv[2]] : ['tether', 'drift', 'skein', 'earshot']) {
    const r = await p.evaluate(async id => {
      const { G, P } = VB, pl = G.places.find(q => q.id === id), pad = pl.pads[0]; if (G.mode === 'fly') VB.spawnAt('halden');
      const v = G.vehicles.find(v => v.owned), a = Math.atan2(pad.x - pl.x, pad.z - pl.z); VB.enter(v); v.parked = false; v.pos.set(pad.x + Math.sin(a) * 900, pad.y + 160, pad.z + Math.cos(a) * 900); v.q.setFromAxisAngle({ x: 0, y: 1, z: 0 }, a); v.vel.set(0, 0, 0); const hull = v.hull;
      const at = v.pos.clone().set(pad.x, pad.y, pad.z); B.mk = () => ({ zone: 'city', pos: at, label: pl.name }); B.obj = () => `Land at ${pl.name}`;
      const run = await (await PILOT).play(0, 60000, 220, () => G.mode === 'foot'), o = { name: pl.name, foot: G.mode === 'foot', secs: Math.round(run.T?.t ?? run.t ?? 0), hull: Math.round(v.hull / hull * 100), now: run.now };
      for (let i = 0; i < 60; i++) VB.step(1 / 30); o.docked = G.api.dockedAt(); o.fell = Math.round(P.pos.y - pl.y); o.links = pl.links.filter(l => l.length).length; o.npcs = pl.npcs.map(n => n.id); VB.draw();
      if (o.npcs.length) { const id0 = o.npcs[0], n = G.npcs[id0], who = n.name || id0[0].toUpperCase() + id0.slice(1), at = () => B.prompt().includes(who); await (await PILOT).walk(() => n.pos, at, 60); o.prompt = B.prompt(); if (at()) { B.tap('KeyE'); VB.step(1 / 30); await new Promise(r => setTimeout(r, 300)); o.talk = VB.ui.isOpen(); for (let i = 0; i < 20 && VB.ui.isOpen(); i++) { const l = [...document.querySelectorAll('button')].find(b => b.offsetParent && /Leave|Not now|Goodbye/.test(b.innerText)); l ? l.click() : B.tap('KeyE'); await new Promise(r => setTimeout(r, 210)); VB.step(1 / 30); } } }
      return o;
    }, id);
    await p.shot('aloft-' + id);
    p.ok(r.foot && r.docked === id && r.fell > -3 && r.fell < 40, `${r.name}: flown to, landed and stood on (${r.fell} m from its base level, hull ${r.hull}%)`); if (!r.foot) console.log(JSON.stringify(r.now));
    p.ok(r.links >= 3, `${r.name}: ${r.links} linked walk nodes`); if (r.npcs.length) p.ok(r.talk, `${r.name}: ${r.npcs[0]} can be reached and talked to (${r.prompt})`);
  }
}).catch(e => { console.log(e); process.exit(1); });
