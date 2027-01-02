// The Silt: where it stands, its walk graph and budget, its folk, and the three jobs played through input.
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  await p.evaluate(async () => {
    const { G, P } = VB; window.W = await import('/js/world.js'); const pilot = await PILOT;
    G.story = 99; VB.missions.start(); G.joined = true; G.credits = 500; for (const k of ['met_blade', 'met_hush']) G.flags[k] = 1; VB.spawnAt('silt');
    const wait = ms => new Promise(r => setTimeout(r, ms)), pl = G.api.place('silt'), prompt = () => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '';
    const run = s => { for (let i = 0; i < s * 30; i++) { P.hp = P.maxHp; if (!G.frozen) VB.step(1 / 30); } };
    window.H = { pl, run, prompt,
      // walk to a surface point until the prompt matches, then press E
      async use(at, re, max = 90) {
        // somebody in plain view across a counter: step up to it. The pilot plans at shin height, where the counter is a wall, and would go looking for a way round
        const near = () => re.test(prompt()) && Math.hypot(P.pos.x - at.x, P.pos.z - at.z) < 4;
        if (Math.hypot(P.pos.x - at.x, P.pos.z - at.z) < 8 && W.lineClear(P.pos, { x: at.x, y: at.y + 1.5, z: at.z })) { for (let i = 0; i < 30 && !near(); i++) { B.face(at.x, at.y + 1.4, at.z, .5); B.key('KeyW', true); run(.1); } B.key('KeyW', false); }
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
      // the prompt of this character, not of a passer-by who happens to stand nearer
      talkTo: id => new RegExp(`Talk to ${G.npcs[id].name || id[0].toUpperCase() + id.slice(1)}`),
      // Tallant is indoors and the walk graph's nearest node is behind the back wall: go in, and out, by the door
      async through(...names) { for (const k of names) { const q = pl.spots[k]; await pilot.walk(() => q, () => Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 1.6, 90); } },
      async job(id, ask) { if (id === 'tallant') await H.through('door', 'tally'); if (!(await H.use(H.npc(id), H.talkTo(id)))) return 'no prompt'; if (!(await H.click(ask))) return 'no offer'; if (!(await H.click(/Take the job/))) return 'not taken'; run(.5); return VB.missions.jobTitle(); },
    };
  });

  const world = await p.evaluate(() => {
    const { pl } = H, seen = new Set([pl.links.findIndex(l => l.length)]); for (const i of seen) for (const j of pl.links[i]) seen.add(j);
    const inside = pl.nodes.filter(n => pl.boxes.some(b => n[0] > b.x0 && n[0] < b.x1 && n[2] > b.z0 && n[2] < b.z1 && b.y1 > n[1] + .3 && b.y0 < n[1] + 1.8)).length;
    let tris = 0, meshes = 0, signs = 0; pl.group.traverse(m => { if (!m.isMesh) return; tris += m.geometry.attributes.position.count / 3; m.material.map ? signs++ : meshes++; });
    const floor = Object.entries(pl.spots).filter(([, s]) => Math.abs(W.groundAt(s.x, s.y + .5, s.z) - s.y) > .3).map(([k]) => k);
    return { nodes: pl.nodes.length, reached: seen.size, inside, tris: Math.round(tris), meshes, signs, floor, low: pl.nodes.some(n => n[1] < -850), folk: pl.people.length, pads: pl.pads.length };
  });
  p.ok(await p.evaluate(() => { for (let i = 0; i < 20; i++) VB.step(1 / 30); return VB.G.api.place('silt').group.visible; }), 'the works can be seen by somebody standing in them');
  p.ok(world.nodes >= 25 && world.reached === world.nodes && !world.inside, `the walk graph is in one piece and clear of walls ${JSON.stringify(world)}`);
  p.ok(world.tris < 90000 && world.meshes <= 6 && world.signs < 8, 'within the draw budget'); p.ok(!world.floor.length && !world.low && world.pads >= 1, 'every spot has a floor, none below the deck'); p.ok(world.folk > 15, 'folk are about');
  await p.shot('silt-arrive');

  const sluice = await p.evaluate(async () => {
    const title = await H.job('vessa', /needs turning/), m = /(\w+) goes last\. (\w+) goes before (\w+)\./.exec(VB.missions.jobObjective()?.text || ''); if (!m) return { title };
    const used = []; for (const v of [m[2], m[3], m[1]]) used.push(await H.use(H.pl.spots['valve_' + v.toLowerCase()], new RegExp(`Turn the ${v} valve`, 'i'))); H.run(.5);
    return { title, used, done: !VB.missions.jobTitle(), flag: VB.G.flags.silt?.sluice };
  });
  p.ok(sluice.done && sluice.flag === 1, `the sluices open in the clued order ${JSON.stringify(sluice)}`);

  const sift = await p.evaluate(async () => {
    const title = await H.job('sprat', /cannot reach/), dug = []; for (let i = 1; i <= 4; i++) dug.push(await H.use(H.pl.spots['dig' + i], /Dig out/, 150)); H.run(1);
    const gang = VB.G.ents.filter(e => e.alive && e.kind === 'troop' && e.faction === 'pirate').length, pilot = await PILOT;
    await pilot.walk(() => H.pl.spots.dig4, () => !VB.missions.jobTitle(), 120); H.run(.5);
    return { title, dug, gang, done: !VB.missions.jobTitle(), flag: VB.G.flags.silt?.sift };
  });
  p.ok(sift.gang === 3, `claim jumpers turn up at the last find ${JSON.stringify(sift)}`); p.ok(sift.done && sift.flag === 1, 'and the job ends when they are beaten');
  await p.shot('silt-flats');

  const tag = await p.evaluate(async () => {
    const title = await H.job('tallant', /unclaimed/), asked = [];
    await H.through('tally', 'door');
    for (const id of ['vessa', 'tallant', 'sprat']) { if (id === 'tallant') await H.through('door', 'tally'); asked.push(await H.use(H.npc(id), /Show .* the tag/)); await H.talkOut(); if (id === 'tallant') await H.through('tally', 'door'); }
    const box = await H.use(H.pl.spots.tram, /Reach under/), shown = await H.use(H.npc('sprat'), /Show Sprat the box/), cr = VB.G.credits, gave = await H.click(/Give her the box/); await H.talkOut(); H.run(.5);
    return { title, asked, box, shown, gave, paid: VB.G.credits - cr, done: !VB.missions.jobTitle(), flags: VB.G.flags.silt };
  });
  p.ok(tag.done && tag.flags?.drowned === 1 && tag.paid > 0, `the tag is traced and the box returned ${JSON.stringify(tag)}`);
  const again = await p.evaluate(async () => { await H.through('door', 'tally'); const asked = await H.use(H.npc('tallant'), H.talkTo('tallant')), offered = await H.click(/unclaimed/); await H.click(/Leave/); VB.G.api.save(); return { asked, offered, saved: JSON.parse(localStorage.getItem('veyra-burning-2-slot1') || '{}').flags?.silt }; });
  p.ok(again.asked && !again.offered && again.saved?.drowned === 1, `the tag is traced once only, and the save remembers ${JSON.stringify(again)}`);
  await p.shot('silt-tally');
}).catch(e => { console.log(e); process.exit(1); });
