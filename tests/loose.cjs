// Loose things the Hush lifts and throws, worked through key events: where they lie, pull to lift and set down, push to throw at
// a trooper, a shield bearer and a wall, how one comes back, and that pulling a trooper works as before.
require('./lib.cjs').run(async p => {
  const t = async (fn, text, test) => { const r = await p.evaluate(fn); console.log(JSON.stringify(r)); p.ok(test(r), text); };
  await p.evaluate(async () => {
    const { G, P } = VB, { mats } = await import('/js/core.js'), L = await import('/js/loose.js'), w = await import('/js/world.js'), { inp } = await import('/js/input.js'), V = P.pos.constructor;
    VB.spawnAt('halden'); VB.missions.start(); G.story = 99; VB.missions.start(); G.flags.hush = 1; G.flags.met_hush = G.flags.met_cast = 1;
    const H = window.H = { L, w, V, mats };
    // townsfolk stop a thrown thing like anyone else: floor them for the tests that are not about them
    H.street = () => { for (const q of G.crowdPlace()?.people || []) q.down = G.time; };
    H.run = s => { for (let i = 0, n = Math.max(1, Math.round(s * 30)); i < n; i++) { if (H.safe) P.hp = P.maxHp; inp.cx = inp.cy = 0; VB.step(1 / 30); } };
    // wait out the minute an object is gone, then be far off for a moment (a fall ends back beside it)
    H.back = () => { H.run(61); H.place({ x: H.at.x, y: H.at.y + 300, z: H.at.z, yaw: 0 }); };
    H.tap = code => { if (code === 'KeyF') H.street(); dispatchEvent(new KeyboardEvent('keydown', { code })); H.run(1 / 30); dispatchEvent(new KeyboardEvent('keyup', { code })); };
    H.get = id => L.loose().find(o => o.id === id);
    H.flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    // somewhere to stand d metres from an object, level with it, with a clear open lane past it
    H.stand = (o, d = 5) => {
      const y = o.y - .35;
      for (let k = 0; k < 64; k++) {
        const an = k / 64 * 6.283, x = o.x + Math.sin(an) * d, z = o.z + Math.cos(an) * d, fx = -Math.sin(an), fz = -Math.cos(an);
        const open = [...Array(d + 13).keys()].every(i => Math.abs(w.groundAt(x + fx * i, y + .5, z + fz * i) - y) < .3 && !w.solid(x + fx * i, y + 1.1, z + fz * i, .5, .7).length);
        if (open) return { x, y, z, yaw: an };
      }
    };
    H.place = s => { G.api.removeEnts(G.ents.filter(e => e.kind === 'troop')); G.api.clearHeat(); G.resetPowers(); P.body.p.set(s.x, s.y + .05, s.z); P.body.v.set(0, 0, 0); P.camYaw = s.yaw; P.yaw = s.yaw + Math.PI; P.camPitch = -.1; P.pos.set(s.x, s.y + 1.15, s.z); P.hp = P.maxHp; P.focus = P.focusMax - 1; H.safe = true; H.run(.6); };
    // turn the camera until the crosshair is on a point
    H.aim = to => { for (let i = 0; i < 6; i++) { const d = G.cam.getWorldDirection(new V()), want = new V().copy(to).sub(G.cam.position).normalize(); P.camYaw += Math.atan2(-want.x, -want.z) - Math.atan2(-d.x, -d.z); P.camPitch += Math.asin(want.y) - Math.asin(d.y); H.run(1 / 30); } };
    H.foe = (s, d, look = 'trooper') => { const e = G.api.spawnTroops(look, 'dominion', [{ x: s.x - Math.sin(s.yaw) * d, y: s.y, z: s.z - Math.cos(s.yaw) * d }], { alert: true })[0]; e.angry = true; e.cd = 999; return e; };
    // the first object near the spawn with room around it
    for (const o of L.loose().slice().sort((a, b) => H.flat(a, P.pos) - H.flat(b, P.pos))) { const s = H.stand(o); if (s) { H.id = o.id; H.at = s; H.home = o; break; } }
  });
  p.ok(await p.evaluate(() => !!H.at), 'found a loose object with a clear lane past it');

  await t(() => {
    // surface districts only: `under` places (Undercroft, deep levels, interiors, garrison) are meant to have none (js/loose.js initLoose)
    const { G } = VB, all = H.L.loose(), city = G.places.filter(q => q.zone === 'city' && !q.under && q.nodes?.length), n = city.map((q, i) => all.filter(o => o.id.startsWith(`loose${G.places.indexOf(q)}_`)).length);
    const under = G.places.filter(q => q.under).reduce((s, q) => s + all.filter(o => o.id.startsWith(`loose${G.places.indexOf(q)}_`)).length, 0);
    VB.spawnAt('halden'); const bad = all.filter(o => H.w.solid(o.x, o.y + .15, o.z, .3, .25).length || Math.abs(H.w.groundAt(o.x, o.y, o.z) - (o.y - .35)) > .05).map(o => o.id);
    return { places: n.length, fewest: Math.min(...n), total: all.length, under, bad };
  }, 'about six to a district, on the ground and clear of walls, and none underground', r => r.total >= r.places * 4 && r.fewest >= 3 && !r.under && !r.bad.length);

  await t(() => {
    const { scene, P } = VB, seen = () => { let n = 0; scene.traverse(m => { if (m.isInstancedMesh && m.material === H.mats.lit && m.visible) n += m.count; }); return n; };
    const near = () => H.L.loose().filter(o => Math.hypot(o.x - P.pos.x, o.y - P.pos.y, o.z - P.pos.z) < 180).length;
    H.place(H.at); const a = [seen(), near()]; H.place({ x: H.at.x, y: H.at.y + 900, z: H.at.z, yaw: 0 }); return { a, far: [seen(), near()] };
  }, 'drawn only near at hand', r => r.a[1] > 0 && r.a[0] >= r.a[1] && r.far[1] === 0 && r.far[0] <= r.a[0] - r.a[1]);

  await t(() => {
    const { G, P } = VB, o = {}; H.place(H.at); const f = P.focus; H.tap('KeyR'); o.cost = +(f - P.focus).toFixed(1); o.state = H.get(H.id).state; o.holding = G.holding;
    H.run(1); const q = H.get(H.id); o.up = +(q.y - P.body.p.y).toFixed(2); o.out = +H.flat(q, P.body.p).toFixed(2);
    return o;
  }, 'R lifts it for the pull cost and it hovers at the shoulder', r => r.state === 'held' && r.holding && Math.abs(r.cost - 25) < 1 && Math.abs(r.up - 1.6) < .15 && Math.abs(r.out - 1.2) < .15);
  await p.evaluate(() => { VB.P.camPitch = -.12; H.run(.5); });
  await p.shot('loose-held');

  await t(() => {
    const { G, P } = VB, o = {}; const f = P.focus; H.tap('KeyR'); o.spent = f - P.focus; o.holding = G.holding; o.first = H.get(H.id).y; H.run(.1); o.falling = H.get(H.id).state; H.run(1.5); const q = H.get(H.id); o.state = q.state; o.rest = +(q.y - H.at.y).toFixed(2);
    return o;
  }, 'R again sets it down, free', r => r.spent <= 0 && !r.holding && r.falling === 'air' && r.state === 'home' && Math.abs(r.rest - .35) < .1);

  // the dropped one is fetched again from where it lies
  const lift = `(() => { const q = H.get(H.id); H.place(H.at); VB.P.camYaw = Math.atan2(-(q.x - VB.P.pos.x), -(q.z - VB.P.pos.z)); H.run(.2); H.tap('KeyR'); H.run(1); return H.get(H.id).state; })()`;
  p.ok(await p.evaluate(lift) === 'held', 'lifted again from where it was set down');
  await t(() => {
    const { P } = VB, o = {}, e = H.foe(H.at, 11); H.run(.2); H.aim(e.pos); const h = e.hull, f = P.focus; H.tap('KeyF'); o.cost = +(f - P.focus).toFixed(1); o.state = H.get(H.id).state; H.run(.8); o.lost = Math.round(h - e.hull); o.after = H.get(H.id).state; o.holding = VB.G.holding;
    return o;
  }, 'F throws it: the trooper is hurt and it shatters', r => r.cost > 29 && r.cost < 31 && r.state === 'air' && r.lost >= 45 && r.after === 'gone' && !r.holding);

  await t(() => {
    const o = {}; H.place(H.at); H.run(62); o.near = H.get(H.id).state; H.place({ x: H.at.x, y: H.at.y + 300, z: H.at.z, yaw: 0 }); o.far = H.get(H.id); o.off = +H.flat(o.far, H.home).toFixed(2); o.far = o.far.state;
    return o;
  }, 'back at its spot after a minute, once the hero is away', r => r.near === 'gone' && r.far === 'home' && r.off === 0);

  await t(() => {
    const o = {}; H.place(H.at); H.tap('KeyR'); H.run(1); const e = H.foe(H.at, 11, 'bulwark'); H.run(.4); e.yaw = H.at.yaw; H.aim(e.pos); const h = e.hull, g = e.guard; H.tap('KeyF'); H.run(.8); o.guard = [g, e.guard]; o.lost = Math.round(h - e.hull);
    return o;
  }, 'a thrown thing breaks a shield bearer\'s guard and gets through', r => r.guard[0] > 0 && r.guard[1] === 0 && r.lost >= 45);

  await t(() => {
    const { G, P } = VB, o = {}; H.back(); H.place(H.at); H.tap('KeyR'); H.run(1);
    const q = G.crowdPlace().people[0], at = { x: H.at.x - Math.sin(H.at.yaw) * 9, y: H.at.y, z: H.at.z - Math.cos(H.at.yaw) * 9 }; H.aim(new H.V(at.x, at.y + 1, at.z)); H.street(); Object.assign(q, at, { down: 0, hp: 30 });
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF' })); H.run(1 / 30); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyF' })); H.run(.6); o.floored = !!q.down; o.state = H.get(H.id).state; G.api.clearHeat();
    return o;
  }, 'a bystander in the way is hit', r => r.floored && r.state === 'gone');

  await t(() => {
    const { P } = VB, o = {}; H.back(); H.place(H.at); H.tap('KeyR'); H.run(1);
    // a trooper off to one side, and the aim at the nearest wall that is not toward him (the floor if there is none)
    const e = H.foe({ ...H.at, yaw: H.at.yaw + Math.PI }, 6), from = P.pos.clone(); let to = null;
    for (let k = -20; k <= 20 && !to; k++) { const y = H.at.yaw + k * .1, d = new H.V(-Math.sin(y), 0, -Math.cos(y)), L = H.w.raycast(from, d, 35); if (L > 5 && L < 35 && Math.abs(k) < 16) to = from.clone().addScaledVector(d, L); }
    o.wall = !!to; H.aim(to || new H.V(H.at.x - Math.sin(H.at.yaw) * 8, H.at.y, H.at.z - Math.cos(H.at.yaw) * 8));
    const h = e.hull, hp = P.hp, troops = VB.G.ents.filter(q => q.kind === 'troop').map(q => q.hull).join(); H.tap('KeyF'); H.run(1.2); o.lost = h - e.hull; o.same = troops === VB.G.ents.filter(q => q.kind === 'troop').map(q => q.hull).join(); o.state = H.get(H.id).state; o.heat = VB.G.heat;
    return o;
  }, 'thrown at a wall it shatters and harms nobody', r => r.state === 'gone' && r.lost === 0 && r.same && !r.heat);

  await t(() => {
    const { G, P } = VB, o = {}; H.back();
    H.place(H.at); H.tap('KeyR'); H.run(.5); P.hit(9999, null); H.run(.2); o.death = [G.holding, H.get(H.id).state]; o.alive = P.alive; VB.ui.close(); P.alive = true; P.hp = P.maxHp; H.run(2);
    H.place(H.at); const q = H.get(H.id); P.camYaw = Math.atan2(-(q.x - P.pos.x), -(q.z - P.pos.z)); H.run(.2); H.tap('KeyR'); H.run(.5); o.again = G.holding; VB.setZone('space'); H.run(.1); o.zone = [G.holding, H.get(H.id).state]; VB.spawnAt('halden'); H.run(.1);
    return o;
  }, 'death and leaving the city end the hold', r => !r.death[0] && r.death[1] !== 'held' && r.again && !r.zone[0] && r.zone[1] === 'home');

  await t(() => {
    const { P } = VB, o = {}; VB.spawnAt('halden'); H.back(); const q = H.get(H.id);
    // beyond reach of the object (and of every other): the pull takes the trooper as ever
    const far = H.stand(q, 16) || H.at; H.place(far); o.near = H.L.loose().filter(x => H.flat(x, P.pos) < 14 && x.state === 'home').length;
    let e = H.foe(far, 9); H.run(.2); H.aim(e.pos); let d = H.flat(e.pos, P.pos); H.tap('KeyR'); H.run(.8); o.alone = [+(d - H.flat(e.pos, P.pos)).toFixed(1), VB.G.holding];
    // with both in reach: the one closer to the aim line comes
    H.place(H.at); e = H.foe({ ...H.at, yaw: H.at.yaw + .35 }, 9); H.run(.2); P.camYaw = H.at.yaw; H.run(.1); H.tap('KeyR'); o.object = VB.G.holding;
    H.place(H.at); e = H.foe(H.at, 9); H.run(.2); P.camYaw = Math.atan2(-(e.pos.x - P.pos.x), -(e.pos.z - P.pos.z)); H.get(H.id); H.tap('KeyR'); H.run(.1); o.enemy = [VB.G.holding, e.thrown > 0];
    return o;
  }, 'a pull still takes a trooper, and takes whichever is nearer the aim line', r => r.alone[0] > 3 && !r.alone[1] && r.object && !r.enemy[0]);
});
