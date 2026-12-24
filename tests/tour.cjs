// Pictures of what the player sees, from the player's own camera with the HUD on, and what each view costs. Placing the hero is a shortcut; doors, the
// climb to orbit, aiming and firing go through input. It judges only that every view was reached and nothing threw: look at the pictures.
// node tests/tour.cjs desktop|phone|phone-wide|tablet|tablet-wide [quality 0-2] [view name filter]     images: tests/shots/tour-<size>-q<n>-*.png. VB_DPR=2 for sharp ones
const SIZES = { desktop: [1280, 720], phone: [390, 844], 'phone-wide': [844, 390], tablet: [820, 1180], 'tablet-wide': [1180, 820] }, size = process.argv[2] || 'desktop', [w, h] = SIZES[size], touch = size !== 'desktop', only = process.argv[4] || '';
require('./lib.cjs').run(async p => {
  const q = await p.evaluate(async q => {
    const { G, P } = VB; if (q != null && q !== G.quality) { G.quality = q; VB.remake(); }
    window.I = await import('/js/interiors.js'); window.S = await import('/js/safehouse.js'); G.story = 99; VB.missions.start(); G.joined = true; G.credits = 9000; for (const k of ['met_blade', 'met_hush', 'tripHeard']) G.flags[k] = 1; S.homes().own.push('sump');
    const wait = ms => new Promise(r => setTimeout(r, ms)), run = s => { for (let i = 0; i < s * 30; i++) { P.hp = P.maxHp; if (!G.frozen) VB.step(1 / 30); } };
    const quiet = () => { for (const e of document.querySelectorAll('.toast,.banner,.radio')) e.remove(); };
    window.T = { wait, run, stand(f, out) { const a = out ? Math.atan2(-out[0], -out[1]) : P.yaw; P.body.p.set(f[0], f[1] + .05, f[2]); P.body.v.set(0, 0, 0); P.pos.set(f[0], f[1] + 1.1, f[2]); P.yaw = a; P.camYaw = a + Math.PI; P.camPitch = -.08; run(.6); },
      async door(id, back) { const r = I.roomList().find(k => k.id === id); VB.spawnAt(r.home); run(.3); T.stand(r.door.front, r.door.out); if (back) return true; B.tap('KeyE'); run(.1); await wait(300); if (VB.ui.isOpen()) { for (let i = 0; i < 6; i++) { document.querySelector('.talk button.next')?.click(); await wait(200); } [...document.querySelectorAll('button')].find(b => b.offsetParent && /Go in/.test(b.innerText))?.click(); } await wait(1200); run(.8); return G.api.placeAt(P.pos)?.id === id; },
      async exit() { const r = I.roomById(G.api.placeAt(P.pos).id), home = r.home; T.stand(r.spots.exit.toArray()); B.tap('KeyE'); run(.1); await wait(1200); run(.6); return G.api.placeAt(P.pos)?.id === home; } };
    return G.quality;
  }, process.argv[3] ? +process.argv[3] : null);
  const cost = {};
  const view = async (name, f, arg) => {
    if (only && !name.includes(only)) return; const there = await p.evaluate(f, arg); await p.waitForTimeout(900); await p.shot(`tour-${size}-q${q}-${name}`);
    cost[name] = await p.evaluate(() => { const i = VB.renderer.info; return { draws: i.render.calls, ktris: Math.round(i.render.triangles / 1000), geo: i.memory.geometries, tex: i.memory.textures, heapMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576) }; });
    p.ok(there, `${name.padEnd(16)} ${JSON.stringify(cost[name])}`);
  };
  await view('street', () => { VB.env.t = .1; VB.env.force = 0; VB.spawnAt('halden'); T.run(1); return true; });
  for (const id of ['silt', 'deeps', 'sumpward', 'cross', 'stillwater']) await view(id, id => { VB.spawnAt(id); T.run(1); return VB.G.api.placeAt(VB.P.pos)?.id === id; }, id);
  await view('door-hawser', () => T.door('hawser', true));
  for (const id of ['hawser', 'kettles', 'drip', 'gristshed']) await view(id, id => T.door(id), id);
  const shop = await p.evaluate(() => I.roomList().filter(r => r.kind === 'shop').map(r => r.id).find(id => id !== 'gristshed')); await view('shop-2', id => T.door(id), shop);
  await view('safehouse-door', () => T.door('home_sump', true)); await view('safehouse-in', () => T.door('home_sump')); await view('safehouse-out', () => T.exit());
  await view('garrison', () => T.door('garrison'));
  await view('combat', () => { const { G, P } = VB; if (G.mode !== 'foot') return false; VB.spawnAt('halden'); T.run(.5); const f = P.pos, a = P.camYaw, at = [-3, 0, 3].map((o, i) => ({ x: f.x - Math.sin(a) * (11 + i) + Math.cos(a) * o, y: f.y - 1.1, z: f.z - Math.cos(a) * (11 + i) - Math.sin(a) * o })); const es = G.api.spawnTroops(['trooper', 'bulwark', 'trooper'], 'dominion', at, { alert: true }); for (const e of es) e.angry = true; for (let i = 0; i < 24; i++) { const e = es.find(e => e.alive); if (e) B.face(e.pos.x, e.pos.y + .2, e.pos.z, .5); B.mouse(2, true); B.mouse(0, i > 6); T.run(.1); } return es.length === 3; });
  await view('city-flight', () => { const { G, P } = VB; B.mouse(0, false); B.mouse(2, false); G.api.removeEnts([...G.ents]); G.api.clearHeat(); VB.spawnAt('halden'); VB.env.t = .2; VB.enter(G.vehicles.find(v => v.owned)); const v = G.veh, c = G.api.place('halden').pos; v.pos.set(c.x + 420, c.y + 200, c.z + 500); v.q.setFromAxisAngle(new P.pos.constructor(0, 1, 0), .75); v.thr = .6; T.run(2.5); return G.mode === 'fly'; });
  await view('high-air', () => { const { G, P } = VB, v = G.veh; v.pos.y = 4650; v.q.setFromAxisAngle(new P.pos.constructor(1, 0, 0), .5); B.key('KeyW', true); T.run(1.5); return G.zone === 'city'; });
  await view('orbit', async () => { const { G } = VB; for (let i = 0; i < 80 && G.zone === 'city'; i++) { T.run(.25); await T.wait(30); } await T.wait(900); T.run(2); B.key('KeyW', false); return G.zone === 'space'; });
  require('fs').writeFileSync(require('path').join(__dirname, 'shots', `tour-${size}-q${q}.json`), JSON.stringify(cost, null, 1));
}, { w, h, touch, dpr: +process.env.VB_DPR || 1 }).catch(e => { console.log(e); process.exit(1); });
