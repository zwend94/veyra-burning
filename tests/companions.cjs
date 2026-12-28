// Field companions through the real step loop: invite by dialog, walk Halden, pass a patrol, fight, go down and get up,
// fly, land elsewhere, reload, send home. Setup (bond, position, staged enemies) goes through VB.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    const { G, P } = VB, { lineClear, groundAt } = await import('/js/world.js'), Rel = await import('/js/relations.js'), C = await import('/js/companions.js');
    const V = P.pos.constructor, T = window.T = { V, Rel, C, DT: 1 / 60 };
    T.run = (s, each) => { for (let i = 0, n = Math.round(s / T.DT); i < n; i++) { each?.(i); VB.step(T.DT); } };
    T.ent = () => G.ents.find(e => e.crew && e.kind === 'troop');
    T.dist = () => { const e = T.ent(); return e ? Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) : 1e9; };
    T.put = (x, y, z, yaw = 0) => { P.body.p.set(x, y + .05, z); P.body.v.set(0, 0, 0); P.pos.set(x, y + 1.15, z); P.camYaw = yaw; };
    T.real = ms => new Promise(r => setTimeout(r, ms));
    // answer the open dialog by its label, through the real buttons
    T.pick = async label => {
      for (let i = 0; i < 30; i++) {
        await T.real(250); const b = [...document.querySelectorAll('.talk button')].find(b => b.offsetParent && b.innerText.includes(label));
        if (b) { const off = b.disabled || b.classList.contains('off'); b.click(); await T.real(80); T.run(.1); return { off, text: b.innerText }; }
        const n = document.querySelector('.talk .next'); if (n && !n.hidden) n.click();
      }
      return null;
    };
    VB.spawnAt('halden'); VB.missions.start(); G.story = 99; G.joined = true; VB.missions.start(); G.api.clearHeat(); T.run(1);
  });
  // a picture from the side of the pair (and of who they are fighting), so both can be seen
  const photo = async (name, foes) => {
    await p.evaluate(foes => {
      const { P, cam } = VB, e = T.ent(), V = T.V, pts = [P.pos, e.pos, ...(foes ? T.patrol.filter(q => q.alive).map(q => q.pos) : [])], mid = new V();
      for (const q of pts) mid.add(q); mid.divideScalar(pts.length);
      const far = foes ? T.patrol[0].pos : e.pos, dx = far.x - P.pos.x, dz = far.z - P.pos.z, l = Math.hypot(dx, dz) || 1, r = foes ? 6 : 4.5;
      T.run(.05); VB.draw(); cam.position.set(mid.x + dz / l * r - (foes ? dx / l * 5 : 0), mid.y + (foes ? 3.5 : 1.2), mid.z - dx / l * r - (foes ? dz / l * 5 : 0)); cam.lookAt(mid); cam.updateMatrixWorld();
      VB.renderer.render(VB.scene, cam);
    }, !!foes);
    const style = await p.addStyleTag({ content: 'body > :not(canvas) { visibility: hidden !important }' });
    await p.screenshot({ path: require('path').join(__dirname, 'shots', name + '.png') });
    await style.evaluate(el => el.remove());
  };
  const booth = await p.evaluate(async () => { const { G, P } = VB, n = G.npcs.tamsin; T.put(n.pos.x + Math.sin(n.yaw) * 2, n.pos.y, n.pos.z + Math.cos(n.yaw) * 2, n.yaw); T.run(.5); return { zone: n.zone, has: !!n }; });
  p.ok(booth.has, 'Tamsin has a post in Halden');
  const locked = await p.evaluate(async () => { G = VB.G; G.api.talk('tamsin'); const r = await T.pick('Walk with me'); await T.pick('Leave'); return r; });
  p.ok(locked && locked.off && /ally/i.test(locked.text), 'below ally the row is greyed with the reason: ' + JSON.stringify(locked));
  const joined = await p.evaluate(async () => {
    const { G } = VB; T.Rel.nudge('tamsin', 14, 'test'); await T.real(400); VB.ui.close(); T.run(.3); G.api.talk('tamsin'); const r = await T.pick('Walk with me'); T.run(1);
    return { r, who: G.flags.crew?.who, ent: !!T.ent(), twin: G.npcs.tamsin.group.visible, hidden: G.npcs.tamsin.hidden, open: VB.ui.isOpen() };
  });
  p.ok(joined.who === 'tamsin' && joined.ent && !joined.twin && joined.hidden, 'invited by dialog, walking, no twin: ' + JSON.stringify(joined));

  // walk a long way round Halden over the walk graph, steering the player body
  const walk = await p.evaluate(() => {
    const { G, P } = VB, pl = G.places.find(q => q.id === 'halden'), start = P.body.p.clone(); let at = 0, prev = -1;
    pl.nodes.forEach((n, i) => { if (Math.hypot(n[0] - P.pos.x, n[2] - P.pos.z) < Math.hypot(pl.nodes[at][0] - P.pos.x, pl.nodes[at][2] - P.pos.z)) at = i; });
    let worst = 0, far = 0, walked = 0, last = P.body.p.clone(), fell = false; const seen = new Set([at]);
    T.run(45, () => {
      const n = pl.nodes[at]; let dx = n[0] - P.body.p.x, dz = n[2] - P.body.p.z, d = Math.hypot(dx, dz);
      if (d < 1) { const next = pl.links[at].filter(j => !seen.has(j)); const to = next[0] ?? pl.links[at].find(j => j !== prev) ?? pl.links[at][0]; prev = at; at = to; seen.add(at); return; }
      const s = 4.5 / 60; P.body.p.x += dx / d * s; P.body.p.z += dz / d * s; P.camYaw = Math.atan2(-dx, -dz);
      const e = T.ent(); if (e) { const q = T.dist(); if (walked > 8) worst = Math.max(worst, q); if (e.b.p.y < P.body.p.y - 4) fell = true; }
      walked += last.distanceTo(P.body.p); last.copy(P.body.p); far = Math.max(far, start.distanceTo(P.body.p));
    });
    return { worst: +worst.toFixed(1), walked: Math.round(walked), far: Math.round(far), fell, alive: !!T.ent() };
  });
  p.ok(walk.walked > 120 && walk.worst < 12 && walk.alive && !walk.fell, 'stays within 12 m while walking Halden: ' + JSON.stringify(walk));
  await photo('companion-together');

  // an open stretch to stage the patrol and the fight
  const ground = await p.evaluate(async () => {
    const { G, P } = VB, { lineClear, groundAt } = await import('/js/world.js'), pl = G.places.find(q => q.id === 'halden'), V = T.V; let spot = null;
    const n0 = G.npcs.tamsin.pos;
    for (const n of pl.nodes) {
      if (Math.hypot(n[0] - n0.x, n[2] - n0.z) < 45) continue;
      for (let k = 0; k < 16 && !spot; k++) {
        const an = k / 16 * 6.283, x = Math.sin(an), z = Math.cos(an);
        if ([-.6, 0, .6].every(o => lineClear(new V(n[0] + z * o, n[1] + 1.5, n[2] - x * o), new V(n[0] + z * o + x * 16, n[1] + 1.5, n[2] - x * o + z * 16))) && [-4, 4, 8, 12, 15].every(d => Math.abs(groundAt(n[0] + x * d, n[1] + 1, n[2] + z * d) - n[1]) < .3)) spot = { p: n, an, x, z };
      }
      if (spot) break;
    }
    T.spot = spot; if (!spot) return false;
    G.api.removeEnts(G.ents.filter(e => e.kind === 'troop' && !e.crew)); T.put(...spot.p, spot.an + Math.PI); T.run(3); return true;
  });
  p.ok(ground, 'found open ground');
  const patrol = await p.evaluate(() => {
    const { G, P } = VB, s = T.spot; G.api.clearHeat();
    const list = G.api.spawnTroops('trooper', 'dominion', [9, 11].map(d => ({ x: s.p[0] + s.x * d, y: s.p[1], z: s.p[2] + s.z * d })), {}); T.patrol = list;
    let shots = 0; T.run(8);
    return { hurt: list.map(e => e.hullMax - e.hull), angry: list.some(e => e.angry), heat: G.heat, hold: T.ent().crew.hold, hp: T.ent().crew.hp, max: T.ent().crew.max, php: P.hp === P.maxHp };
  });
  p.ok(patrol.hurt.every(h => h === 0) && !patrol.angry && patrol.heat === 0 && patrol.hold && patrol.hp === patrol.max, 'walks past a Dominion patrol without a fight: ' + JSON.stringify(patrol));
  const fight = await p.evaluate(() => {
    const { G, P } = VB; for (const e of T.patrol) { e.angry = e.alert = true; e.hull = e.hullMax = 400; }
    const own = new Set(); T.run(7, () => { P.hp = P.maxHp; const e = T.ent(); if (e && e.tgt) own.add(e.tgt.id); });
    return { dealt: T.patrol.map(e => Math.round(e.hullMax - e.hull)), hold: T.ent().crew.hold, hp: Math.round(T.ent().crew.hp), heat: G.heat, targets: own.size };
  });
  p.ok(fight.dealt.some(d => d > 0) && !fight.hold, 'joins the fight and damages an enemy (the player never fired): ' + JSON.stringify(fight));
  await photo('companion-fight', true);
  const down = await p.evaluate(() => {
    const { G, P } = VB, e = T.ent(); e.hit(1e5, T.patrol[0]); T.run(1, () => { P.hp = P.maxHp; });
    const a = { down: e.crew.down > 0, alive: e.alive && G.ents.includes(e), hold: e.crew.hold, hp: e.crew.hp, label: G.handles.find(h => /Help/.test(h.label))?.label };
    T.run(12.5, () => { P.hp = P.maxHp; }); a.up = !(e.crew.down > 0) && e.crew.hp > 0;
    e.hit(1e5, T.patrol[0]); T.run(.5); if (!(e.crew.down > 0)) { e.crew.hold = false; e.hit(1e5, T.patrol[0]); }
    T.run(.2); G.handles.find(h => /Help|Talk to Tamsin/.test(h.label))?.f(); a.helped = !(e.crew.down > 0);
    G.api.removeEnts(T.patrol); G.api.clearHeat(); T.run(6); return a;
  });
  p.ok(down.down && down.alive && down.hold && down.label && down.up && down.helped, 'goes down not dead, gets up after 12 s or by hand: ' + JSON.stringify(down));

  // board the ship and land somewhere else
  const trip = await p.evaluate(() => {
    const { G, P } = VB; const v = G.vehicles.find(v => v.type === G.ship); G.veh = v; G.mode = 'fly'; v.parked = false; v.pos.y += 250; T.run(1); const gone = !T.ent(); v.parked = true; G.veh = null; G.mode = 'foot';
    VB.spawnAt('glass'); T.run(3);
    const e = T.ent(), g = e && e.b.ground;
    return { gone, back: !!e, ground: g, dist: +T.dist().toFixed(1), dy: e ? +(e.b.p.y - P.body.p.y).toFixed(1) : null };
  });
  p.ok(trip.gone && trip.back && trip.ground && trip.dist < 20 && Math.abs(trip.dy) < 3, 'leaves while the player is aboard and reappears on foot after landing: ' + JSON.stringify(trip));

  const reload = await p.evaluate(async () => {
    const { G } = VB, S = await import('/js/saves.js'); G.api.save(); const before = JSON.stringify(G.flags.crew);
    G.flags = JSON.parse(JSON.stringify(G.flags)); T.run(3);
    return { before, after: JSON.stringify(G.flags.crew), ent: !!T.ent(), n: G.ents.filter(e => e.crew).length, stored: Object.values(localStorage).some(v => v.includes('"crew"')) };
  });
  p.ok(reload.ent && reload.n === 1 && reload.after === reload.before && reload.stored, 'saved, reloaded with them present, one only: ' + JSON.stringify(reload));

  const home = await p.evaluate(async () => {
    const { G, P } = VB; VB.spawnAt('halden'); T.run(3); const e = T.ent(); if (!e) return { ent: false };
    // the ordinary interact key, standing by them and looking at them
    P.camYaw = Math.atan2(-(e.pos.x - P.pos.x), -(e.pos.z - P.pos.z)); T.put(e.b.p.x + Math.sin(P.camYaw) * 1.8, e.b.p.y, e.b.p.z + Math.cos(P.camYaw) * 1.8, P.camYaw); T.run(.1); B.tap('KeyE'); T.run(.1); const r = await T.pick('Head home'); T.run(1);
    return { ent: !!T.ent(), who: G.flags.crew.who, hidden: G.npcs.tamsin.hidden, seen: G.npcs.tamsin.group.visible, handle: G.handles.some(h => /Talk to Tamsin/.test(h.label)), picked: !!r };
  });
  p.ok(home.picked && !home.ent && !home.who && !home.hidden && !home.handle, 'sent home: standing NPC restored: ' + JSON.stringify(home));

  const others = await p.evaluate(async () => {
    const { G, P } = VB, o = {}; T.Rel.nudge('deke', 35, 'test'); G.flags.act1 = { route: 1, sanctuaryStep: 4, sanctuary: 'custody' }; T.Rel.nudge('ilse', 35, 'test');
    for (const id of ['deke', 'ilse']) {
      G.flags.crew = { who: id }; T.run(3); const s = T.spot; T.put(...s.p, s.an + Math.PI); T.run(3);
      const list = G.api.spawnTroops('trooper', 'dominion', [{ x: s.p[0] + s.x * 7, y: s.p[1], z: s.p[2] + s.z * 7 }], { alert: true }); const t = list[0]; t.angry = true; t.hull = t.hullMax = 500; let stag = 0; P.focus = 0;
      T.run(10, () => { P.hp = P.maxHp; stag = Math.max(stag, t.stag || 0); });
      o[id] = { ent: !!T.ent(), dealt: Math.round(500 - t.hull), stag: +stag.toFixed(1), focus: Math.round(P.focus) };
      G.api.removeEnts(list); G.api.clearHeat(); T.run(6);
    }
    return o;
  });
  p.ok(others.deke.ent && others.deke.dealt > 0, 'Deke closes and shoots: ' + JSON.stringify(others.deke));
  p.ok(others.ilse.ent && others.ilse.dealt === 0 && others.ilse.stag > 1 && others.ilse.focus > 0, 'Ilse harms nobody, staggers and gives breath back: ' + JSON.stringify(others.ilse));

  const wing = await p.evaluate(async () => {
    const { G, P } = VB; G.flags.crew = { who: 'deke' }; T.run(1); VB.spawnAt('halden'); T.run(1);
    const v = G.vehicles.find(v => v.type === G.ship); if (!v) return { ship: false };
    G.veh = v; G.mode = 'fly'; v.parked = false; v.pos.y += 250; T.run(3);
    const w = G.ents.find(e => e.crew && e.kind === 'ship'); const a = { ship: !!w, name: w?.name, d: w ? Math.round(w.pos.distanceTo(v.pos)) : null, foot: !!T.ent() };
    G.mode = 'foot'; G.veh = null; VB.spawnAt('halden'); T.run(3); a.after = G.ents.filter(e => e.crew).map(e => e.kind).join(); return a;
  });
  p.ok(wing.ship && !wing.foot && wing.d < 80 && wing.after === 'troop', 'Deke flies wing, then is on foot again: ' + JSON.stringify(wing));

  // the errand's places exist and its ending is a real choice (a second instance, so it runs last)
  const bowl = await p.evaluate(() => {
    const made = [], marks = [], crew = T.C.createCompanions({ step: (text, o) => { made.push(o); return { text, marker: o.marker && (() => o.marker()) }; }, worth: n => n, running: () => null, npcMark: id => ({ pos: VB.G.npcs[id].pos }) });
    const job = crew.jobs.crew_bowl(() => .5), steps = job.steps(); for (const s of steps) marks.push(s.marker().pos);
    return { n: steps.length, placed: marks.every(q => q && q.lengthSq() > 1) };
  });
  p.ok(bowl.n === 3 && bowl.placed, 'The Second Bowl has three steps at real places: ' + JSON.stringify(bowl));
});
