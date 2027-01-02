// Dominion posts: where they stand, that guards wait until attacked, clearing and taking one, freeing a district and what that changes, saving, dying.
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  await p.evaluate(async () => {
    const { G, P } = VB; window.L = await import('/js/liberation.js'); window.R = await import('/js/rpg.js'); window.W = await import('/js/world.js');
    G.story = 99; VB.missions.start(); G.joined = true; for (const k of ['met_blade', 'met_hush', 'met_bulwark', 'met_marksman', 'met_wisp', 'met_baton']) G.flags[k] = 1; VB.spawnAt('halden');
    window.H = { run: (s, safe) => { for (let i = 0; i < s * 30; i++) { if (safe) P.hp = P.maxHp; VB.step(1 / 30); } }, get: (t, k) => L.postList().find(q => q.town === t && q.k === k),
      at: q => { P.body.p.set(q.front[0], q.front[1] + .1, q.front[2]); P.body.v.set(0, 0, 0); P.pos.set(q.front[0], q.front[1] + 1.1, q.front[2]); H.run(.6, 1); }, prompt: () => document.querySelector('.prompt')?.textContent || '' };
  });
  const all = await p.evaluate(() => L.postList().map(q => ({ t: q.town, k: q.k, ok: Math.abs(W.groundAt(q.front[0], q.front[1] + .5, q.front[2]) - q.y) < .3 })));
  const towns = [...new Set(all.map(q => q.t))]; p.ok(all.length === 33 && towns.length === 11, `three posts in each of eleven districts (${all.length} in ${towns.length})`); p.ok(all.every(q => q.ok), `every post can be stood in front of ${JSON.stringify(all.filter(q => !q.ok))}`);

  // walk to the checkpoint in Halden with input only
  const walk = await p.evaluate(async () => { const q = H.get('halden', 0), pilot = await PILOT, P = VB.P, near = () => Math.hypot(P.pos.x - q.front[0], P.pos.z - q.front[2]) < 9; await pilot.walk(() => ({ x: q.front[0], y: q.front[1], z: q.front[2] }), near, 90); return { near: near(), hp: P.hp, heat: VB.G.heat, guards: H.get('halden', 0).guards?.length, angry: H.get('halden', 0).guards?.some(e => e.angry) }; });
  p.ok(walk.near && walk.guards === 3, `the checkpoint is reached on foot and guarded ${JSON.stringify(walk)}`); p.ok(!walk.angry && !walk.heat, 'guards leave a stranger alone');
  p.ok(!/barrier/.test(await p.evaluate(() => { H.at(H.get('halden', 0)); return H.prompt(); })), 'a guarded post cannot be taken');

  // leaving and coming back, and dying, bring the guards back; neither counts as beating them
  const back = await p.evaluate(() => { const { G } = VB, q = H.get('halden', 0); G.api.removeEnts(q.guards.slice(0, 2)); H.run(.6, 1); const g = H.get('halden', 0); return { n: g.guards?.filter(e => e.alive).length, took: g.taken, prompt: H.prompt() }; });
  p.ok(back.n === 3 && !back.took, `removed guards are replaced, not counted as beaten ${JSON.stringify(back)}`);

  const take = (t, k) => p.evaluate(([t, k]) => {
    const { G, P } = VB, q = H.get(t, k); H.at(q); const g = H.get(t, k).guards; if (!g) return { t, k, none: 1 };
    for (const e of g) e.hit(9999, P); const heat = G.heat; H.run(.4, 1); H.at(q); const prompt = H.prompt(), cr = G.credits; for (const c of ['keydown', 'keyup']) { dispatchEvent(new KeyboardEvent(c, { code: 'KeyE' })); H.run(1 / 30, 1); } H.run(.3, 1);
    return { t, k, prompt, heat: +heat.toFixed(1), paid: G.credits - cr, taken: H.get(t, k).taken, free: L.isFree(t) };
  }, [t, k]);
  const shelf = () => p.evaluate(async () => (await import('/js/commerce.js')).listing('s_halden').find(r => r.id === 'compass_pie')?.why), poor = await shelf();
  const a = await p.evaluate(() => R.vendorMul('odessa')), one = await take('halden', 0);
  p.ok(one.taken && /barrier/.test(one.prompt) && one.paid === 150 && one.heat > 0 && !one.free, `beating the guards lets the hero take it ${JSON.stringify(one)}`);
  await p.shot('liberation-post'); const two = await take('halden', 1), three = await take('halden', 2);
  p.ok(two.taken && three.taken && three.free, `mast and barracks fall too, and Halden is free ${JSON.stringify([two, three])}`);
  const rich = await shelf();
  p.ok(poor === 'Once this district is free' && rich !== poor && rich !== undefined, `the corner store's new line opens once Halden is free: ${poor} then ${rich || 'on sale'}`);
  const after = await p.evaluate(async () => {
    const { G, P } = VB; H.run(3, 1); const o = { mul: R.vendorMul('odessa'), free: G.freeHere, heat: G.heat, friends: G.ents.filter(e => e.kind === 'troop' && e.faction === 'kindling').length, stats: { ...G.journal.stats } };
    G.heat = 3; H.run(25, 1); o.waves = G.ents.filter(e => e.heatSpawn).length; o.heatAfter = G.heat; G.api.clearHeat(); G.api.save(); o.saved = JSON.parse(localStorage.getItem('veyra-burning-2-slot1') || '{}').flags?.posts; return o;
  });
  p.ok(after.free && after.mul < a * .95, `shops charge less (${a.toFixed(3)} to ${after.mul.toFixed(3)})`); p.ok(after.friends > 0, `Kindling fighters walk the street (${after.friends})`); p.ok(after.stats.posts === 3 && after.stats.freed === 1, 'the journal counts it');
  p.ok(after.waves === 0 && after.heatAfter < 1, `no patrol answers in a free district, and heat fades (${after.waves}, ${after.heatAfter.toFixed(1)})`); p.ok(after.saved?.halden === 7, 'the save holds it');

  const court = await p.evaluate(() => { VB.spawnAt('court'); const q = H.get('court', 0); H.at(q); const o = { shut: !H.get('court', 0).guards, text: L.status('court') }; for (const t of ['glass', 'canopy', 'sump', 'pier']) VB.G.flags.posts[t] = 7; H.run(.6, 1); o.open = !!H.get('court', 0).guards; return o; });
  p.ok(court.shut && /Free 5 other/.test(court.text) && court.open, `the garrison waits for five free districts ${JSON.stringify(court)}`);
  const alone = await p.evaluate(() => { VB.G.joined = false; VB.spawnAt('glass'); H.run(.6); const q = H.get('sump', 0); return { boxes: W.solid(q.x, q.y + 1, q.z, .3).length, marks: L.postMarkers().length }; }); p.ok(!alone.boxes && !alone.marks, 'before joining the Kindling there are no posts');
}).catch(e => { console.log(e); process.exit(1); });
