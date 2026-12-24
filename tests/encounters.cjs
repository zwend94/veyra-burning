// Street encounters on foot: starts each one (missions.encounterJump), finishes the ones that are walked
// (gather, talk, carry) with input events, leaves the fights through missions.abandonJob (the pause menu's
// drop-job path), then checks nothing is left behind: no job, no interaction handles, no spawned troops.
require('./lib.cjs').run(async p => {
  await p.go(() => { VB.spawnAt('halden'); B.sim(.3); return 1; });

  // walk the player next to a point, as the cantina test does
  const walk = (x, y, z) => p.go(([x, y, z]) => { VB.P.body.p.set(x + 1.2, y + .1, z); B.sim(.2); return 1; }, [x, y, z]);
  const handles = () => p.go(() => VB.G.handles.filter(h => h.zone === 'city').map(h => [h.pos.x, h.pos.y, h.pos.z]));
  const state = () => p.go(() => {
    const m = VB.missions, job = m.jobObjective();
    return { job: job && job.title, text: job && job.text, ents: VB.G.ents.length, alive: VB.G.ents.filter(e => e.kind === 'troop' && e.alive).length, troops: VB.G.ents.filter(e => e.kind === 'troop').length, handles: VB.G.handles.length, credits: VB.G.credits, markers: m.markers().filter(k => k.kind === 'job').length };
  });
  const dialogue = async () => { for (let i = 0; i < 24 && await p.evaluate(() => VB.ui.isOpen()); i++) { await p.keyboard.press('e'); await p.waitForTimeout(190); } };
  const tapE = () => p.go(() => { B.tap('KeyE'); B.sim(.15); return 1; });

  // Walk to each interaction point and use it; talks then run through their dialogue
  const useAll = async (talk) => {
    for (const [x, y, z] of await handles()) { await walk(x, y, z); await tapE(); if (talk) await dialogue(); }
  };

  const ids = await p.go(() => VB.missions.encounterIds());
  p.ok(ids.length >= 8, `${ids.length} encounter kinds registered (need 8 new, plus mugging/distress/skirmish)`);

  // what each one is and how it ends: 'walk' = input events, 'fight' = dropped via abandonJob after it spawns
  const plan = [
    ['pickpocket', 'fight'], ['drones', 'fight'], ['crates', 'walk'], ['valves', 'walk'],
    ['speaker', 'talk'], ['runner', 'talk'], ['checkpoint', 'talk'], ['parcel', 'carry'],
    ['debt', 'fight'], ['burst', 'walk'], ['lantern', 'walk'], ['busker', 'talk'],
  ];
  for (const [id, how] of plan) {
    // each one starts from the same spot, with the Dominion neutral (kindling wins lower it)
    await p.go(() => { VB.missions.abandonJob(); VB.G.rpg.standing.dominion = 0; VB.spawnAt('halden'); B.sim(.3); return 1; });
    const before = await state();
    const started = await p.go(id => VB.missions.encounterJump(id), id);
    await p.sim(.4);
    const mid = await state();
    p.ok(started && mid.job, `${id}: starts as a job (${mid.job || 'none'}: ${mid.text || ''})`);
    if (how === 'fight') {
      p.ok(mid.alive > before.alive, `${id}: spawns its troops once the player is near (${mid.alive - before.alive} new)`);
      await p.go(() => { VB.missions.abandonJob(); VB.step(.2); return 1; });
    } else if (how === 'talk') {
      await useAll(true);
    } else if (how === 'walk') {
      await useAll(false);
    } else if (how === 'carry') {
      const hs = await handles();
      await useAll(false);
      const [x, y, z] = hs[0];
      await p.go(([x, z]) => { VB.P.body.p.set(x + 14, VB.P.pos.y, z); B.sim(.2); return 1; }, [x, z]);
      await p.sim(.6);
    }
    await p.sim(.3);
    const after = await state();
    if (how === 'walk' || how === 'talk' || how === 'carry') {
      p.ok(!after.job && after.credits > before.credits, `${id}: finished and paid (${before.credits} -> ${after.credits})`);
    }
    p.ok(!after.job, `${id}: no job left running`);
    p.ok(after.handles === before.handles, `${id}: interaction handles removed (${after.handles} vs ${before.handles})`);
    p.ok(after.troops === before.troops && after.alive <= before.alive, `${id}: spawned troops removed from the world (${after.troops} vs ${before.troops} troop entries)`);
    p.ok(after.markers === before.markers, `${id}: no job marker left on the map`);
  }

  // Dominion checkpoint, both ways: waved through when the Dominion is not against the player, a fight when it is
  await p.go(() => { VB.missions.abandonJob(); VB.G.rpg.standing.dominion = -20; VB.step(.1); return 1; });
  const hostile = await state();
  await p.go(() => VB.missions.encounterJump('checkpoint'));
  await p.sim(.4);
  const hot = await state();
  p.ok(hot.alive > hostile.alive, `checkpoint (hostile): troopers come out (${hot.alive - hostile.alive} new)`);
  await p.go(() => { VB.missions.abandonJob(); VB.G.rpg.standing.dominion = 0; VB.step(.2); return 1; });
  await p.sim(.2);
  const left = await state();
  p.ok(left.alive <= hostile.alive && left.handles === hostile.handles, 'checkpoint (hostile): dropped and cleaned up');

  // Unknown id is refused without starting anything
  const none = await p.go(() => VB.missions.encounterJump('no-such-encounter'));
  p.ok(!none, 'unknown encounter id starts nothing');
}).catch(e => { console.log(e); process.exit(1); });
