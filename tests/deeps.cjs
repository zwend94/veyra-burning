// The Undercroft: placement, walk graph, floor and ceiling, the shut door, and the three jobs played through input.
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  await p.evaluate(async () => {
    const { G, P } = VB; window.W = await import('/js/world.js'); const pilot = await PILOT;
    G.story = 99; VB.missions.start(); G.joined = true; G.credits = 500; for (const k of ['met_blade', 'met_hush']) G.flags[k] = 1; VB.spawnAt('deeps');
    const wait = ms => new Promise(r => setTimeout(r, ms)), pl = G.api.place('deeps'), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
    const run = s => { for (let i = 0; i < s * 30; i++) { P.hp = P.maxHp; if (!G.frozen) VB.step(1 / 30); } };
    window.H = { pl, run,
      // walk to a floor point until the prompt matches, then press E
      async use(at, re, max = 90) {
        await pilot.walk(() => at, () => re.test(prompt()) && Math.hypot(P.pos.x - at.x, P.pos.z - at.z) < 4, max);
        if (!re.test(prompt())) return false; B.key('KeyW', false); B.tap('KeyE'); run(.1); await wait(250); run(.2); return true;
      },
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
    };
  });

  const world = await p.evaluate(() => {
    const { pl } = H, seen = new Set([0]); for (const i of seen) for (const j of pl.links[i]) seen.add(j);
    const inside = pl.nodes.filter(n => pl.boxes.some(b => n[0] > b.x0 - .4 && n[0] < b.x1 + .4 && n[2] > b.z0 - .4 && n[2] < b.z1 + .4 && b.y1 > n[1] + .3 && b.y0 < n[1] + 1.8)).length;
    let tris = 0, signs = 0; pl.group.traverse(m => { if (!m.isMesh) return; tris += m.geometry.attributes.position.count / 3; if (m.material.map) signs++; });
    const s = pl.spots.spawn, floor = Object.entries(pl.spots).filter(([, q]) => Math.abs(W.groundAt(q.x, q.y + .5, q.z) - q.y) > .3).map(([k]) => k);
    const ceil = W.raycast(VB.P.pos.clone().set(s.x, s.y + 1, s.z), VB.P.pos.clone().set(0, 1, 0), 40), shut = W.solid(pl.x, pl.y + 1, pl.z - 27.5, .2).length;
    return { nodes: pl.nodes.length, reached: seen.size, inside, tris: Math.round(tris), signs, floor, ceil, shut, pads: pl.pads.length, lamps: pl.lamps.length, low: pl.y };
  });
  p.ok(world.nodes >= 25 && world.nodes <= 40 && world.reached === world.nodes && !world.inside, `the walk graph is in one piece and clear of walls ${JSON.stringify(world)}`);
  p.ok(!world.floor.length && world.ceil < 5 && world.low > -860, 'floor under every spot, a roof overhead, above the fall rescue'); p.ok(world.tris < 40000 && world.signs < 8 && world.lamps <= 14, 'within the draw budget'); p.ok(world.shut > 0 && !world.pads, 'the cell door starts shut and there is no pad');
  await p.shot('deeps-arrive');

  const damp = await p.evaluate(async () => {
    const title = await H.job('ferrin', /hand with the pumps/), used = [];
    for (const [k, n] of [['cock3', 'west'], ['cock1', 'east'], ['cock2', 'middle']]) used.push(await H.use(H.pl.spots[k], new RegExp(`Turn the ${n} cock`))); H.run(.5);
    return { title, used, done: !VB.missions.jobTitle(), flag: VB.G.flags.deeps?.damp };
  });
  p.ok(damp.done && damp.flag === 1, `the cocks turn in chalk order ${JSON.stringify(damp)}`);

  const parcel = await p.evaluate(async () => {
    const title = await H.job('lusk', /needs carrying/), lifted = await H.use(H.pl.spots.drop, /Lift the grate/); H.run(1);
    const gang = VB.G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'pirate').length, pilot = await PILOT;
    await pilot.walk(() => H.pl.spots.drop, () => !VB.G.ents.some(e => e.alive && e.kind === 'troop' && e.faction === 'pirate'), 120); H.run(.5);
    const put = await H.use(H.npc('lusk'), /parcel on the counter/), gave = await H.click(/Hand it over sealed/); await H.talkOut(); H.run(.5);
    return { title, lifted, gang, put, gave, done: !VB.missions.jobTitle(), flag: VB.G.flags.deeps?.parcel };
  });
  p.ok(parcel.gang === 3 && parcel.done && parcel.flag === 1, `the parcel is fought for and delivered ${JSON.stringify(parcel)}`);

  const hall = await p.evaluate(async () => {
    const title = await H.job('lusk', /behind that door/), pulled = [];
    for (const [k, n] of [['weight1', 'left'], ['weight3', 'right']]) pulled.push(await H.use(H.pl.spots[k], new RegExp(`the ${n} weight`))); H.run(5);
    const gate = VB.G.flags.deeps?.gate, shut = W.solid(H.pl.x, H.pl.y + 1, H.pl.z - 27.5, .2).length;
    const looked = await H.use(H.pl.spots.plinth, /Look around/), chose = await H.click(/as you found it/); await H.talkOut(); H.run(.5); VB.G.api.save();
    return { title, pulled, gate, shut, looked, chose, done: !VB.missions.jobTitle(), saved: JSON.parse(localStorage.getItem('veyra-burning-2-slot1') || '{}').flags?.deeps };
  });
  p.ok(hall.gate === 1 && !hall.shut, `the carved hands open the door ${JSON.stringify(hall)}`); p.ok(hall.done && hall.saved?.hall === 1, 'the cell is visited and the save remembers');
  await p.shot('deeps-cell');
  // ways in and out: the stair both ways, no taxi, no marker, and a save made here loads with the ship at the Silt
  const ways = await p.evaluate(async () => {
    const { G, P } = VB, wait = ms => new Promise(r => setTimeout(r, ms)), at = () => G.api.placeAt(P.pos)?.id, ride = async (s, re) => { const ok = await H.use(s, re); await wait(700); H.run(.3); return ok; }, o = {};
    o.up = await ride(H.pl.spots.lift, /stair up/); o.silt = at(); o.down = await ride(G.api.place('silt').spots.stair, /stair down/); o.deeps = at();
    B.tap('KeyM'); H.run(.1); await wait(250); o.rows = [...document.querySelectorAll('.places li b')].map(b => b.textContent); o.taxi = [...document.querySelectorAll('.places button')].some(b => /taxi/i.test(b.innerText)); B.tap('KeyM'); await wait(250); H.run(.1);
    VB.spawnAt('deeps'); H.run(.2); const v = G.vehicles.find(v => v.owned); o.ship = at(); o.pad = G.api.place('silt').pads.some(q => Math.hypot(q.x - v.pos.x, q.z - v.pos.z) < 1);
    o.stray = G.handles.filter(h => h.pos && at() === G.api.placeAt(h.pos)?.id).map(h => h.label); VB.env.t = 0; H.run(.2); o.lamps = []; VB.scene.traverse(l => { if (l.isPointLight) o.lamps.push(Math.round(l.intensity)); }); return o;
  });
  p.ok(ways.up && ways.silt === 'silt' && ways.down && ways.deeps === 'deeps', `the stair goes both ways ${JSON.stringify(ways)}`); p.ok(ways.rows.length > 5 && !ways.taxi && !ways.rows.includes('The Undercroft'), `no taxi and no row on the map, which lists ${ways.rows.length} other places`);
  p.ok(ways.ship === 'deeps' && ways.pad, 'waking here puts the ship at the Silt'); p.ok(ways.stray.sort().join() === ['Lift down to the Footings', 'Lift down to the Footings', 'Take the stair up to the Silt'].join(), 'nothing to use inside but the stair and the two Footings lifts: no echoes or crates'); p.ok(ways.lamps.some(n => n > 20), 'lamps are lit at noon');
  // a save made down here is really loaded
  await p.evaluate(() => VB.G.api.save()); await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 }); await p.click('text=Continue'); await p.waitForTimeout(500);
  const woke = await p.evaluate(() => { for (let i = 0; i < 15; i++) VB.step(1 / 30); const { G, P } = VB, v = G.vehicles.find(v => v.owned); return { at: G.api.placeAt(P.pos)?.id, y: Math.round(P.pos.y), hall: G.flags.deeps?.hall, pad: G.api.place('silt').pads.some(q => Math.hypot(q.x - v.pos.x, q.z - v.pos.z) < 1) }; });
  p.ok(woke.at === 'deeps' && woke.hall === 1 && woke.pad, `a save made here loads here ${JSON.stringify(woke)}`);
}).catch(e => { console.log(e); process.exit(1); });
