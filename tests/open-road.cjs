// "Water Under Seal" in the real game: offered by Ngozi, fetched, slept on, flown to Kharuun and delivered, across a save and reload.
require('./lib.cjs').run(async p => {
  const boot = () => p.evaluate(() => { window.W = {
    wait: ms => new Promise(r => setTimeout(r, ms)), run(s) { for (let i = 0; i < s * 30; i++) if (!VB.G.frozen) VB.step(1 / 30); },
    async click(re) { for (let i = 0; i < 16; i++) { const b = [...document.querySelectorAll('.talk button.opt')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await W.wait(120); W.run(.1); return b.innerText.replace(/\s+/g, ' '); } const next = [...document.querySelectorAll('.talk button.next')].find(b => b.offsetParent), all = [...document.querySelectorAll('.talk button.opt')].filter(b => b.offsetParent); (next || (all.length === 1 && all[0]))?.click?.(); await W.wait(100); } return null; },
    use(re) { const h = VB.G.handles.find(h => re.test(typeof h.label === 'function' ? h.label() : h.label || '')); if (h) h.f(); return !!h; },
    obj: () => { const q = VB.missions.jobObjective(); return q && `${q.title}: ${q.text}${q.sub ? ' [' + q.sub + ']' : ''}`; } }; });
  await boot();
  const got = await p.evaluate(async () => {
    const { G, missions } = VB, o = {}; G.story = 2; G.joined = true; G.credits = 3000; G.flags.homes = { own: ['sump'] }; VB.spawnAt('glass'); missions.start(); W.run(.5);
    missions.talkTo('ngozi'); await W.wait(200); o.ask = await W.click(/off-world/); o.way = await W.click(/New papers/); o.obj1 = W.obj();
    VB.spawnAt('sump'); W.run(.3); missions.talkTo('moth'); await W.wait(200); o.paid = await W.click(/^\W*\d?\W*Pay/); W.run(.3); o.obj2 = W.obj(); o.mark = missions.markers().find(m => m.kind === 'job')?.label;
    o.lift = W.use(/Lift the seal/); W.run(2); await W.wait(200); o.room = await W.click(/own room/); W.run(.3); o.obj3 = W.obj(); o.credits = G.credits; G.api.save(); return o;
  });
  p.ok(/Moth/.test(got.obj1) && /Collect/.test(got.obj2) && got.mark === 'Seal crates' && got.lift && got.room && /cutter/i.test(got.obj3) && got.credits === 2750, `offered, forged, lifted and hidden ${JSON.stringify(got)}`);
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500); await boot();
  const kept = await p.evaluate(() => { W.run(.3); return { obj: W.obj(), road: VB.G.flags.road }; });
  p.ok(/cutter/i.test(kept.obj) && kept.road.kept === 'room' && kept.road.way === 'papers', `a reload keeps the job and its choices ${JSON.stringify(kept)}`);
  const up = await p.evaluate(async () => {
    const { G, P } = VB, o = {}; VB.spawnAt('halden'); W.run(.2); VB.enter(G.vehicles.find(v => v.type === G.ship)); W.run(.1); o.mode = G.mode;
    VB.setZone('space'); G.veh.pos.set(500, -850, 1400); G.veh.vel.set(0, 0, 0); G.veh.thr = 0; W.run(.2); const m = VB.missions.markers().find(m => m.kind === 'job'); o.label = m?.label;
    const ship = G.ents.find(e => e.name === 'Court cutter'); o.ship = !!ship; for (let i = 0; i < 90 && /cutter/i.test(W.obj()); i++) { G.veh.pos.copy(ship.pos).add({ x: 0, y: 30, z: 120 }); G.veh.vel.set(0, 0, 0); W.run(.1); }
    o.obj = W.obj(); o.chart = VB.missions.markers().find(m => m.kind === 'job')?.label; return o;
  });
  p.ok(up.mode === 'fly' && up.ship && /Kharuun/.test(up.obj) && /chart/.test(up.chart), `the cutter reads the papers and lets the ship go ${JSON.stringify(up)}`);
  await p.shot('open-road-orbit');
  const down = await p.evaluate(async () => {
    const { G, P } = VB, o = {}; VB.setZone('kharuun-orbit'); W.run(.2); o.orbit = W.obj(); VB.spawnAt('ashwater'); await W.wait(800); W.run(1); o.zone = G.zone; o.obj = W.obj();
    P.pos.set(1.5, P.pos.y, 6.5); W.run(.4); o.hud = document.body.innerText.toLowerCase().includes('water under seal'); return o;
  });
  p.ok(down.zone === 'kharuun' && /well at Ashwater/.test(down.obj) && down.hud, `on Kharuun the delivery holds the HUD ${JSON.stringify(down)}`);
  await p.shot('open-road-well');
  const end = await p.evaluate(async () => {
    const { G } = VB, o = { was: G.credits }; o.set = W.use(/Set down the seals/); await W.wait(200); o.pick = await W.click(/all forty/); W.run(.5); o.got = G.credits - o.was; o.title = VB.missions.jobTitle(); o.road = G.flags.road;
    W.run(.5); o.hud = !document.body.innerText.includes('Carry the seals'); G.api.save(); return o;
  });
  p.ok(end.set && end.got >= 900 && !end.title && end.road.end === 'well' && end.hud, `delivered, paid, and the planet has its own HUD back ${JSON.stringify(end)}`);
}).catch(e => { console.log(e); process.exit(1); });
