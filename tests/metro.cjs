// The Dominion Quarter in the running game, through normal inputs: prompts, a lift, the Concord Line,
// the runabout at the Legation bay, the map, and a reload. node tests/metro.cjs (browser required).
const { run } = require('./lib.cjs');
run(async p => {
  const at = (x, y, z, yaw = 0) => p.evaluate(async ([x, y, z, yaw]) => {
    const { placePlayer } = await import('/js/player.js'); placePlayer(x, y, z, yaw); B.sim(.8); return B.prompt();
  }, [x, y, z, yaw]);

  await p.evaluate(() => VB.spawnAt('concord'));
  const arrived = await p.go(() => { B.sim(1.5); const q = VB.G.places.find(k => k.id === 'concord'); return { y: +VB.P.body.p.y.toFixed(2), ground: VB.P.body.ground, people: q.people.length, last: VB.G.last }; });
  p.ok(Math.abs(arrived.y - 180) < .1 && arrived.ground, 'arrives standing on the Concord deck');
  p.ok(arrived.people > 20 && arrived.last === 'concord', 'townsfolk walk there and the game records the district');

  // on foot out of the Court, along its own street, into the quarter
  await at(-1668, 180, -1416, Math.PI / 2);
  const walked = await p.go(() => { B.key('KeyW', true); B.sim(9); B.key('KeyW', false); B.sim(.3); return VB.P.body.p.toArray().map(n => +n.toFixed(1)); });
  p.ok(walked[0] > -1634 && Math.abs(walked[1] - 180) < .1, 'walks from the Court into the quarter ' + walked);

  const lift = await p.go(() => { const h = VB.G.handles.find(h => h.kind === 'lift' && /up to the/.test(h.label) && Math.abs(h.pos.y - 180) < 1 && h.pos.x < -1280 && h.pos.x > -1920); return { at: h.pos.toArray(), to: h.peer.toArray(), label: h.label }; });
  const prompt = await at(...lift.at);
  p.ok(prompt && prompt.includes(lift.label), 'lift prompt: ' + prompt);
  await p.evaluate(() => { B.tap('KeyE'); B.sim(.2); }); await p.waitForTimeout(700);
  const up = await p.go(() => { B.sim(.8); return VB.P.body.p.toArray(); });
  p.ok(Math.hypot(up[0] - lift.to[0], up[2] - lift.to[2]) < 1 && Math.abs(up[1] - lift.to[1]) < .2, 'E takes the lift up and there is a floor at the top');

  // wait on a platform for a car, board it, ride to the next stop, get off
  const stop = await p.evaluate(async () => { const P = await import('/js/metro-plan.js'); const s = P.TRAM_STOPS[0], next = P.TRAM_STOPS[1], r = s.station.platform; return { id: s.id, x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, next: next.id, nextName: next.name }; });
  await at(stop.x, 202, stop.z);
  const label = await p.evaluate(async id => { const P = await import('/js/metro-plan.js');
    for (let i = 0; i < 3000 && P.tramState(VB.G.time).at?.id !== id; i++) VB.step(.1);
    B.sim(.3); const label = B.prompt(); B.tap('KeyE'); B.sim(.3); return label; }, stop.id);
  p.ok(/Board the Concord Line/.test(label), 'boards at the platform: ' + label);
  for (let i = 0; i < 6 && !await p.locator('.talk .opts').isVisible(); i++) { await p.waitForTimeout(180); const next = p.locator('.talk .next'); if (await next.isVisible()) await next.click(); }
  await p.locator('.talk .opts .btn').filter({ hasText: `Ride to ${stop.nextName}` }).click();
  await p.waitForTimeout(200);
  p.ok(await p.evaluate(async () => (await import('/js/metro.js')).riding()), 'destination selection boards the Concord Line');
  const rode = await p.evaluate(async id => { const P = await import('/js/metro-plan.js'), M = await import('/js/metro.js'); const moving = M.riding();
    for (let i = 0; i < 1200 && P.tramState(VB.G.time).at?.id !== id; i++) VB.step(.1);
    B.sim(.8);
    return { moving, riding: M.riding(), y: +VB.P.body.p.y.toFixed(2), ground: VB.P.body.ground }; }, stop.next);
  p.ok(rode.moving, 'carried to the selected stop');
  p.ok(!rode.riding && Math.abs(rode.y - 202) < .1 && rode.ground, 'arrives automatically on the platform');
  await p.shot('metro-platform');

  // library models stand in for placeholders when close, and the street traffic moves and gives way
  await at(-1470, 180, -1120); await p.waitForTimeout(2500);
  const dressed = await p.go(async () => { B.sim(1.5); const M = await import('/js/metro.js'); let copies = 0, sets = 0;
    VB.scene.getObjectByName('dominion-quarter').traverse(o => { if (o.isInstancedMesh && o.visible) { sets++; copies += o.count; } });
    const a = M.trafficState(); B.sim(3); const b = M.trafficState();
    return { sets, copies, cars: b.length, moving: b.filter((c, i) => Math.hypot(c.x - a[i].x, c.z - a[i].z) > 3).length }; });
  p.ok(dressed.sets >= 20, 'library models are standing in: ' + JSON.stringify(dressed));
  p.ok(dressed.cars === 9 && dressed.moving >= 6, 'street traffic is moving');
  await p.shot('metro-legation');

  // claim the runabout at the Legation motor court and drive it
  const bay = await at(-1376, 180, -993.8);
  p.ok(/Claim apron runabout|Recall apron runabout/i.test(bay), 'claim prompt at the Legation bay: ' + bay);
  await p.evaluate(() => { B.tap('KeyE'); B.sim(.4); });
  const claimed = await p.go(() => { const v = VB.G.vehicles.find(v => v.groundOwner?.id === 'apron-runabout'); return v ? v.pos.toArray() : null; });
  p.ok(claimed && Math.hypot(claimed[0] + 1390, claimed[2] + 996) < 1, 'the runabout is in the Legation bay');
  await at(-1387.4, 180, -996, Math.PI / 2);
  const drive = await p.go(() => { B.tap('KeyE'); B.sim(.4); const mode = VB.G.mode, v = VB.G.veh, a = v?.pos.clone();
    B.key('KeyW', true); B.sim(1.6); B.key('KeyW', false); B.sim(1.2);
    return { mode, moved: v ? +v.pos.distanceTo(a).toFixed(1) : 0, y: v ? +v.pos.y.toFixed(2) : 0 }; });
  p.ok(drive.mode === 'drive' && drive.moved > 3 && Math.abs(drive.y - 180.74) < .2, 'boards and drives on the deck: ' + JSON.stringify(drive));
  await p.shot('metro-drive');
  const parked = await p.go(() => { B.tap('KeyE'); B.sim(.5); return { mode: VB.G.mode, park: VB.G.flags.veyra?.ground?.['apron-runabout']?.park }; });
  p.ok(parked.mode === 'foot' && !!parked.park, 'leaving it records where it is parked');

  await p.evaluate(() => { B.tap('KeyM'); VB.step(.03); });
  await p.waitForTimeout(400);
  p.ok(await p.getByText('Concord of Measures', { exact: false }).count() > 0, 'the map opens in the quarter');
  await p.shot('metro-map');

  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: 'Continue', exact: true }).click();
  await p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 100, timeout: 10000 });
  const restored = await p.evaluate(() => { for (let i = 0; i < 20; i++) VB.step(.03); const v = VB.G.vehicles.find(v => v.groundOwner?.id === 'apron-runabout');
    return { last: VB.G.last, y: VB.P.body.p.y, pos: v?.pos.toArray() }; });
  p.ok(['concord', 'legation'].includes(restored.last) && Math.abs(restored.y - 180) < 1.3, 'Continue puts the player back in the quarter: ' + restored.last);
  p.ok(restored.pos?.every((x, i) => Math.abs(x - parked.park.pos[i]) < .05), 'and the runabout where it was parked');
}).catch(e => { console.error(e); process.exitCode = 1; });
