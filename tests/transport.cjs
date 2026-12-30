// Promoted transport on a real planet: a placed Kenney taxi on Habes becomes drivable, can be hired, driven with
// input, left, handed back, and a purchased speeder persists through a save round trip. Software-rendered browser.
const path = require('path');
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: path.join(__dirname, 'bot.js') });
  await p.evaluate(async () => { await VB.spawnAt('glassmere', 'habes'); });
  await p.settleScene?.();
  const near = await p.evaluate(async ([x, z]) => {
    const { height } = await import('/js/habes-data.js');
    VB.P.body.p.set(x, height(x, z) + 1, z - 8); VB.P.pos.copy(VB.P.body.p); return VB.G.zone;
  }, [45, 90]);
  p.ok(near === 'habes', 'on Habes beside the placed taxi');
  // 1. promotion
  let live = null;
  for (let i = 0; i < 40 && !live; i++) { await p.sim(.25); await p.waitForTimeout(120); live = await p.evaluate(() => VB.G.vehicles.find(v => v.type === 'transport-ground-street-taxi')?.type); }
  p.ok(live, 'placed taxi promoted to a live vehicle');
  const prompt = await p.evaluate(() => VB.G.handles.map(h => h.label).filter(l => /Street taxi/.test(l)));
  p.ok(prompt.length === 1, 'one boarding prompt: ' + prompt.join('|'));
  // 2. hire it through the real menu
  p.ok(await p.evaluate(async () => { const t = (await import('/js/player.js')).interaction()?.t || ''; return !/^Take the/.test(t); }), 'no generic free "Take the" prompt bypasses the access menu');
  await p.evaluate(async () => { VB.G.credits = 5000; const h = VB.G.handles.find(h => /Street taxi/.test(h.label)); VB.P.body.p.copy(VB.G.vehicles.find(v => v.type === 'transport-ground-street-taxi').pos).y += 1; VB.P.pos.copy(VB.P.body.p); h.f(); });
  await p.waitForTimeout(300);
  const reveal = async () => { for (let i = 0; i < 6 && !(await p.locator('.talk .opts').isVisible()); i++) { await p.waitForTimeout(220); const n = p.locator('.talk .next'); if (await n.isVisible()) await n.click(); } };
  await reveal();
  const hire = p.locator('.talk .opts button').filter({ hasText: /Hire for/ });
  await hire.first().waitFor({ timeout: 5000 });
  const before = await p.evaluate(() => VB.G.credits);
  await hire.first().click();
  await p.sim(.3);
  const boarded = await p.evaluate(() => ({ mode: VB.G.mode, cr: VB.G.credits, type: VB.G.veh?.type }));
  p.ok(boarded.mode === 'drive' && boarded.type === 'transport-ground-street-taxi', 'hired taxi boarded');
  p.ok(boarded.cr < before, 'hire charged credits');
  p.ok(await p.evaluate(() => VB.P.rig.visible === false), 'closed cab hides the rider (no figure through the roof)');
  // visual standard (Art Bible section 9): lamps show heading at night, glow follows throttle, palette-safe colours
  await p.evaluate(() => { VB.env.night.value = 1; });
  const lamps = await p.evaluate(async () => { const { LIGHTS } = await import('/js/transport-runtime.js'); VB.G.veh.groundDef.animate(VB.G.veh, 0, .016); const l = VB.G.veh.lights; return { head: l.head.opacity, tail: l.tail.opacity, c: [LIGHTS.head, LIGHTS.engine] }; });
  p.ok(lamps.head > .9 && lamps.c[0] === 0xffd79a && lamps.c[1] === 0x59d8ff, 'night: warm head lamps lit, palette colours only (no violet, no red)');
  await p.settleScene?.(); await p.shot('transport-night-taxi'); await p.evaluate(() => { VB.env.night.value = 0; });
  await p.evaluate(() => { VB.env.night.value = 0; });
  // 3. drive with input
  const start = await p.evaluate(() => VB.G.veh.pos.clone());
  await p.evaluate(() => B.key('KeyW', true));
  await p.sim(3);
  await p.evaluate(() => B.key('KeyW', false));
  const moved = await p.evaluate(s => VB.G.veh.pos.distanceTo(s), start);
  p.ok(moved > 8, 'taxi drives under input (' + moved.toFixed(1) + ' m)');
  // 4. exit, then it stays while hired and returns when the hire ends
  await p.evaluate(() => B.tap('KeyE')); await p.sim(.4);
  const out = await p.evaluate(() => ({ mode: VB.G.mode, still: !!VB.G.vehicles.find(v => v.type === 'transport-ground-street-taxi') }));
  p.ok(out.mode === 'foot' && out.still, 'got out; hired taxi waits');
  await p.evaluate(() => { VB.G.flags.econ = VB.G.flags.econ || {}; VB.G.flags.econ.clock = (VB.G.flags.econ.clock || 0) + 2000; });
  await p.sim(.5);
  p.ok(await p.evaluate(() => !VB.G.vehicles.find(v => v.type === 'transport-ground-street-taxi' && !v.groundOwner)), 'hire expired: vehicle handed back (no leaked entity)');
  // 5. purchase persists: speeder-dart on Habes (399,284), save, reload zone
  await p.evaluate(async () => { const { height } = await import('/js/habes-data.js'); VB.P.body.p.set(399, height(399, 284) + 1, 276); VB.P.pos.copy(VB.P.body.p); });
  let dart = null;
  for (let i = 0; i < 40 && !dart; i++) { await p.sim(.25); await p.waitForTimeout(120); dart = await p.evaluate(() => VB.G.vehicles.find(v => v.type === 'transport-speeder-dart')?.type); }
  p.ok(dart, 'placed dart racer promoted');
  await p.evaluate(() => { VB.G.credits = 20000; VB.G.handles.find(h => /Dart racer/.test(h.label)).f(); });
  await reveal();
  const buy = p.locator('.talk .opts button').filter({ hasText: /Buy for/ });
  await buy.first().waitFor({ timeout: 5000 }); await buy.first().click(); await p.sim(.3);
  const owned = await p.evaluate(() => ({ rec: VB.G.flags.habes?.ground?.['transport-speeder-dart'], mode: VB.G.mode }));
  p.ok(owned.rec?.type === 'transport-speeder-dart' && owned.mode === 'drive', 'dart bought and boarded, ownership recorded');
  await p.evaluate(() => B.tap('KeyE')); await p.sim(.4);
  const parked = await p.evaluate(() => VB.G.flags.habes.ground['transport-speeder-dart'].park);
  p.ok(parked && parked.pos.length === 3, 'parking recorded on exit');
  // 6. persistence: leave the planet and come back; the owned dart is rebuilt at its saved parking
  const pk = parked.pos;
  await p.evaluate(async () => { await VB.spawnAt('halden'); }); await p.sim(.5);
  p.ok(await p.evaluate(() => !VB.G.vehicles.some(v => v.type === 'transport-speeder-dart')), 'leaving Habes released its vehicles');
  await p.evaluate(async () => { await VB.spawnAt('glassmere', 'habes'); });
  let back = null;
  for (let i = 0; i < 40 && !back; i++) { await p.sim(.25); await p.waitForTimeout(120); back = await p.evaluate(() => { const v = VB.G.vehicles.find(v => v.type === 'transport-speeder-dart'); return v && { pos: v.pos.toArray(), owner: !!v.groundOwner }; }); }
  p.ok(back && back.owner && Math.hypot(back.pos[0] - pk[0], back.pos[2] - pk[2]) < 1, 'owned dart restored at its parking after returning');
  p.ok(await p.evaluate(() => VB.G.handles.some(h => /Board your Dart racer/.test(h.label))), 'owned prompt reads "Board your"');
  // 7. a restricted vehicle explains itself instead of staying silently inert
  await p.evaluate(async () => { const r = (await import('/js/craft-places.js')).HABES_CRAFT.find(r => r.id === 'habes-court-barge'); const { height } = await import('/js/habes-data.js'); VB.P.body.p.set(r.at[0], height(...r.at) + 1, r.at[1] - 6); VB.P.pos.copy(VB.P.body.p); });
  let insp = false;
  for (let i = 0; i < 20 && !insp; i++) { await p.sim(.25); insp = await p.evaluate(() => VB.G.handles.some(h => /Inspect the Court barge/.test(h.label))); }
  p.ok(insp, 'court barge offers an explicit access refusal');
  // 8. the other three planets promote their own rows on their own terrain
  for (const [place, zone, id, at] of [['chandra-votive', 'chandra', 'speeder-runabout', [-40, 125]], ['ashwater', 'kharuun', 'speeder-miner', [500, 374]], ['crownwater', 'elyndra', 'speeder-wing', [-48, 40]]]) {
    await p.evaluate(async ([pl, z]) => { VB.G.flags.chandra = VB.G.flags.chandra || { step: 9, response: 'publish', reform: 'review' }; await VB.spawnAt(pl, z); }, [place, zone]);
    await p.evaluate(async ([z, at]) => { const m = z === 'chandra' ? await import('/js/chandra-data.js') : z === 'elyndra' ? await import('/js/elyndra-data.js') : await import('/js/khland.js'), h = m.height || m.groundHeight; VB.P.body.p.set(at[0], h(...at) + 1, at[1] - 8); VB.P.pos.copy(VB.P.body.p); }, [zone, at]);
    let ok = false;
    for (let i = 0; i < 40 && !ok; i++) { await p.sim(.25); await p.waitForTimeout(120); ok = await p.evaluate(([z, id]) => VB.G.zone === z && VB.G.vehicles.some(v => v.type === 'transport-' + id), [zone, id]); }
    p.ok(ok, id + ' promoted on ' + zone);
  }
  // 9. R2: Ashwater's existing authored truck uses its native surface row.
  await p.evaluate(async () => { await VB.spawnAt('ashwater', 'kharuun'); const {height}=await import('/js/khland.js'); VB.P.body.p.set(-24,height(-24,31)+.5,24);VB.P.pos.copy(VB.P.body.p).y+=1.1; });
  let truck = false;
  for (let i=0;i<40&&!truck;i++) { await p.sim(.25); await p.waitForTimeout(120); truck=await p.evaluate(()=>VB.G.vehicles.some(v=>v.type==='transport-ashwater-sand-hauler')); }
  p.ok(truck,'existing Ashwater sand hauler promoted from the native placement');
  await p.evaluate(async () => { const v=VB.G.vehicles.find(v=>v.type==='transport-ashwater-sand-hauler'); const {height}=await import('/js/khland.js'); VB.P.body.p.set(v.pos.x,v.pos.y-v.D.rest+.05,v.pos.z+2.3); VB.P.pos.copy(VB.P.body.p).y+=1.1; VB.G.credits=5000; });
  await p.sim(.15);
  p.ok(await p.evaluate(async()=>/Board the Sand hauler/.test((await import('/js/player.js')).interaction()?.t||'')), 'Ashwater truck has an ordinary reachable boarding prompt');
  await p.evaluate(()=>B.tap('KeyE')); await p.sim(.15); await reveal();
  await p.locator('.talk .opts button').filter({hasText:/Hire for/}).first().click(); await p.sim(.25);
  p.ok(await p.evaluate(()=>VB.G.mode==='drive'&&VB.G.veh.type==='transport-ashwater-sand-hauler'),'Ashwater truck hires and boards');
  // Higher quality must not silently become the Low model on promotion.
  await p.evaluate(()=>{VB.G.quality=2;});
  let high=false;for(let i=0;i<40&&!high;i++){await p.sim(.2);await p.waitForTimeout(100);high=await p.evaluate(()=>VB.G.veh.transportVisual?.id==='ashwater-sand-hauler-high');}
  p.ok(high,'Ashwater truck streams its registered high detail while retaining the same vehicle');
  await p.shot('transport-ashwater-high');
}, { w: 960, h: 540 });
