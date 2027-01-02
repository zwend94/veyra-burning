// The deep levels: the three places, the walk from the Undercroft through the culvert, the two jobs, a fence and a table,
// the Listener hall (push, pull, push, leap, echo) and the three lifts, played through input. Written, not yet run.
// Aiming at the hall's door, weight and stone sets the camera yaw directly; everything else goes through keys and clicks.
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  await p.evaluate(async () => {
    const { G, P } = VB; window.W = await import('/js/world.js'); window.D = await import('/js/deeplevels.js'); const pilot = await PILOT; pilot.T.careful = true; // no health refill: fights are survived by dash, distance and medkits
    G.story = 99; VB.missions.start(); G.joined = true; G.credits = 2000; for (const k of ['met_blade', 'met_hush', 'met_lift']) G.flags[k] = 1; VB.spawnAt('cross');
    const wait = ms => new Promise(r => setTimeout(r, ms)), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
    const run = s => { for (let i = 0; i < s * 30; i++) { if (!G.frozen) VB.step(1 / 30); } };
    const tile = id => G.api.place(id), at = (id, x, z) => { const t = tile(id); return { x: t.x + x, y: t.y, z: t.z + z }; };
    window.H = { run, prompt, tile, at, pilot, wait, here: () => G.api.placeAt(P.pos)?.id,
      async use(to, re, max = 120) {
        await pilot.walk(() => to, () => re.test(prompt()) && Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 4, max);
        if (!re.test(prompt())) return false; B.key('KeyW', false); B.key('ShiftLeft', false); B.tap('KeyE'); run(.1); await wait(250); run(.2); return true;
      },
      async go(to, max = 120) { await pilot.walk(() => to, () => Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 1.2, max); B.key('KeyW', false); B.key('ShiftLeft', false); run(.3); },
      // options appear only after the speech is typed out, which needs animation frames: press Next to the end first
      async click(re) {
        for (let i = 0; i < 12; i++) {
          await wait(250);
          const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && re.test(b.innerText)); if (b) { b.click(); await wait(250); run(.2); return true; }
          const n = document.querySelector('.talk button.next'); if (!n || !n.offsetParent) return false; n.click();
        }
        return false;
      },
      async talkOut() { for (let i = 0; i < 12 && VB.ui.isOpen(); i++) { B.tap('KeyE'); await wait(250); run(.1); } },
      npc: id => { const n = G.npcs[id]; return { x: n.pos.x, y: n.pos.y, z: n.pos.z }; },
      async job(id, ask) { if (!(await H.use(H.npc(id), /Talk to/))) return 'no prompt'; if (!(await H.click(ask))) return 'no offer'; if (!(await H.click(/Take the job/))) return 'not taken'; run(.5); return VB.missions.jobTitle(); },
      async fightOff(to, max = 120) { await pilot.walk(() => to, () => !G.ents.some(e => e.alive && e.kind === 'troop' && e.faction === 'pirate'), max); run(.5); },
      // turn the camera toward a point (sets the yaw: aiming is not what this test judges)
      async face(pt) { for (let i = 0; i < 20; i++) { const want = Math.atan2(-(pt.x - P.pos.x), -(pt.z - P.pos.z)); let d = want - P.camYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .03) break; P.camYaw += d; run(.05); } },
    };
  });

  const world = await p.evaluate(() => D.DEEP_IDS.map(id => {
    const pl = H.tile(id), seen = new Set([0]); for (const i of seen) for (const j of pl.links[i]) seen.add(j);
    let tris = 0, meshes = 0, signs = 0; pl.group.traverse(m => { if (!m.isMesh) return; tris += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3; m.material.map ? signs++ : meshes++; });
    return { id, nodes: pl.nodes.length, reached: seen.size, tris: Math.round(tris), meshes, signs, lamps: pl.lamps.length, folk: pl.people.length, low: Math.min(...pl.boxes.map(b => b.y0)), high: Math.max(...pl.boxes.map(b => b.y1)) };
  }));
  for (const w of world) {
    p.ok(w.reached === w.nodes && w.folk > 5, `${w.id}: walk graph in one piece, folk about ${JSON.stringify(w)}`);
    p.ok(w.tris < 40000 && w.meshes <= 16 && w.signs <= 8 && w.lamps <= 14 && w.low >= -860 && w.high <= -830, `${w.id}: within the draw budget and between -860 and -830`);
  }
  await p.shot('deep-cross');

  // from the Undercroft's lift hall, out through the gap in its south wall and down the culvert to the hub
  const culvert = await p.evaluate(async () => {
    VB.spawnAt('deeps'); H.run(.3); const u = H.tile('deeps'), o = { from: H.here() };
    await H.go({ x: u.x - 6, y: u.y, z: u.z + 45 }); await H.go({ x: u.x - 6, y: u.y, z: u.z + 56 }); o.out = H.here();
    await H.go(H.at('cross', 0, -19), 90); o.hub = H.here(); return o;
  });
  p.ok(culvert.from === 'deeps' && culvert.hub === 'cross', `the culvert joins the Undercroft to Culvert Cross ${JSON.stringify(culvert)}`);

  // the Drowned Gallery: crank the pumps in the order the clue gives, see off any drain rats, report back
  const flood = await p.evaluate(async () => {
    const { G } = VB, title = await H.job('yarrow', /hand at the pumps/);
    const j = VB.missions.jobTitle(), clue = (VB.missions.jobObjective()?.text || '').match(/(\w+) goes last\. (\w+) goes before (\w+)\./), used = [];
    if (clue) { const [, c, a, b] = clue.map(s => s?.toLowerCase()); const spot = { copper: 'pump1', slate: 'pump2', green: 'pump3' }; for (const band of [a, b, c]) used.push(await H.use(H.tile('cross').spots[spot[band]], new RegExp(`Crank the ${band} pump`))); }
    H.run(1); await H.fightOff(H.tile('cross').spots.pump2); await H.use(H.npc('yarrow'), /Report to Yarrow/); await H.talkOut(); H.run(2);
    return { title, j, clue: !!clue, used, done: !VB.missions.jobTitle(), water: D.deepState().water, flags: G.flags.deepl };
  });
  p.ok(flood.clue && flood.used.every(Boolean) && flood.done && flood.flags?.drained >= 1 && flood.water < .3, `the gallery drains ${JSON.stringify(flood)}`);

  // a debt for the Brass Hand: find the debtor, lean on them, beat their friends, settle with Tarrow
  const debt = await p.evaluate(async () => {
    const { G } = VB; await H.go(H.at('stillwater', -125, -19), 200); const title = await H.job('tarrow', /owe you money/), key = G.flags.deepl?.debtor, s = key && D.DEEP_IDS.map(H.tile).find(t => t.spots[key])?.spots[key];
    const talked = s && await H.use(s, /Talk to/, 240), leaned = await H.click(/Lean on them/); await H.talkOut(); H.run(1);
    const crew = G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'pirate').length; await H.fightOff(s);
    const settled = await H.use(H.npc('tarrow'), /Settle up/, 240); await H.talkOut(); H.run(1);
    return { title, key, talked, leaned, crew, settled, done: !VB.missions.jobTitle(), debts: G.flags.deepl?.debts };
  });
  p.ok(debt.crew === 3 && debt.done && debt.debts >= 1, `the debt is collected the hard way ${JSON.stringify(debt)}`);
  p.ok(await p.evaluate(() => VB.P.alive && !VB.G.journal?.stats.deaths), 'the player lived through both jobs without a health refill');

  // the fence buys, the card table opens
  const den = await p.evaluate(async () => {
    const o = {}; o.fence = await H.use(H.npc('tibbet'), /Talk to/); o.sells = await H.click(/Browse wares/); await H.wait(400); o.pack = /The Brass Hand/.test(document.querySelector('.sheeted h2')?.textContent || '');
    { const R = await import('/js/rpg.js'); R.addItem('medkit', 1); const n = R.itemCount('medkit'), cr = VB.G.credits, key = k => document.querySelector(`.sheeted [data-k="${k}"]`); key('tab-sell')?.click(); await H.wait(150); key('row-medkit')?.click(); await H.wait(150); key('do-sell')?.click(); await H.wait(150); o.gone = n - R.itemCount('medkit'); o.paid = VB.G.credits - cr; key('close')?.click(); } await H.wait(300); H.run(.2);
    o.host = await H.use(H.npc('tarrow'), /Talk to/); o.cards = await H.click(/Play Undertow/); await H.wait(600); o.table = document.querySelector('.sheeted')?.getAttribute('aria-label') === 'Undertow'; B.tap('Escape'); await H.wait(300); H.run(.2); return o;
  });
  p.ok(den.sells && den.pack && den.gone === 1 && den.paid > 0 && den.cards && den.table, `Tibbet buys from the pack and Tarrow deals Undertow ${JSON.stringify(den)}`);

  // the Hall of Still Water, with the Hush: push the door, pull the weight, push the stone home, leap the last gap, take the echo
  const hall = await p.evaluate(async () => {
    const { G, P } = VB, E = H.tile('stillwater'), L = (x, z) => H.at('stillwater', x, z), o = {};
    G.flags.hush = 1; P.focus = P.focusMax;
    await H.go(L(-24, -19)); await H.face(L(-19.5, -19)); B.tap('KeyF'); H.run(3); o.door = G.flags.deepl?.door;
    await H.go(L(14, -19)); await H.face(L(54, -28.8)); P.focus = P.focusMax; B.tap('KeyR'); H.run(8); o.bridge = G.flags.deepl?.bridge;
    await H.go(L(70, -19)); for (let i = 0; i < 3 && !G.flags.deepl?.stone; i++) { const z = G.flags.deepl?.sz ?? -12; await H.go(L(78, z + 9)); await H.face(L(78, z)); P.focus = P.focusMax; B.tap('KeyF'); H.run(2.5); }
    o.stone = G.flags.deepl?.stone; H.run(5);
    await H.go(L(116, -19)); await H.face(L(140, -19)); P.focus = P.focusMax;
    B.key('KeyW', true); B.key('ShiftLeft', true); H.run(.45); B.tap('Space'); H.run(.18); B.tap('Space'); H.run(2.2); B.key('KeyW', false); B.key('ShiftLeft', false); H.run(.5);
    o.across = P.pos.x - E.x > 133.5 && Math.abs(P.pos.y - (E.y + 1.1)) < .3;
    H.run(.5); o.echo = G.flags.deepl?.echo; o.focus = P.focusMax; H.run(6); // the landing is within reach of the echo; the pilot's graph route would cut the corner into the pit
    await H.face(L(100, -19)); B.key('KeyW', true); B.key('ShiftLeft', true); H.run(3.5); B.key('KeyW', false); B.key('ShiftLeft', false); H.run(.5); o.back = P.pos.x - E.x < 120 && P.pos.y > E.y; return o; // by keys along the deck, as a player would
  });
  p.ok(hall.door && hall.bridge && hall.stone, `push opens the door, pull raises the bridge, three pushes seat the stone ${JSON.stringify(hall)}`);
  p.ok(hall.across && hall.echo && hall.focus > 100 && hall.back, 'a leap crosses the last gap, the echo raises focus, and a way back rises');
  await p.shot('deep-hall');

  // the lifts: up and down each, with the arrivals named
  const lifts = await p.evaluate(async () => {
    const { G } = VB, o = [];
    for (const [did, tid, key, up, down] of D.DEEP_LIFTS) {
      VB.spawnAt(tid); H.run(.3); const t = H.tile(tid);
      const a = await H.use(t.spots[key], new RegExp(up.replace(/ /g, '\\s+'))); await H.wait(900); H.run(.3); const top = H.here();
      const b = await H.use(t.spots['top_' + did], new RegExp(down.replace(/ /g, '\\s+'))); await H.wait(900); H.run(.3);
      o.push({ did, a, top, b, bottom: H.here() });
    }
    return o;
  });
  for (const l of lifts) p.ok(l.a && l.top === l.did && l.b && ['sumpward', 'stillwater'].includes(l.bottom), `the ${l.did} lift goes both ways ${JSON.stringify(l)}`);
}).catch(e => { console.log(e); process.exit(1); });
