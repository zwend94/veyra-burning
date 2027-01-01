// Staged late-campaign membership and physical Ngozi approach; all journal,
// chart, dialogue, job acceptance, abandonment and Continue use real inputs.
const { run } = require('./lib.cjs');
const phone = process.argv.includes('phone'), tag = phone ? 'phone' : 'desktop';
run(async p => {
  const press = async locator => {
    const b = typeof locator === 'string' ? p.locator(locator) : locator;
    await b.waitFor({ timeout: 8000 }); await p.waitForTimeout(240);
    if (phone) await b.tap(); else await b.click();
    await p.sim(.16);
  };
  const button = (name, scope = p) => scope.getByRole('button', { name, exact: true });
  const pause = async () => {
    if (phone) await press('.tb[data-act="menu"]'); else { await p.keyboard.press('KeyP'); await p.sim(.18); }
    await button('Missions').waitFor();
  };
  const read = () => p.evaluate(() => {
    const { G, missions } = VB, model = missions.journal();
    return { active: model.active.filter(o => o.id === 'job:fac_traders1').map(o => o.title),
      slate: model.available.filter(o => o.id.startsWith('offer:fac_')).map(o => ({ id: o.id, title: o.title, who: o.giver, busy: !!o.busy, pos: o.pos?.toArray() })),
      done: model.completed.filter(o => /^done:fac_/.test(o.id)), membership: G.flags.fac, credits: G.credits,
      job: missions.jobKind(), flags: JSON.stringify(G.flags) };
  });
  const insist = (c, label) => { p.ok(!!c, label); if (!c) throw Error(label); };
  await p.evaluate(async () => {
    const { G } = VB; G.story = 99; G.joined = true; VB.missions.start();
    // A staged member near the ordinary native giver, not a completed contract.
    G.flags.fac = { in: { traders: 2 }, service: { traders: 2 }, out: {} };
    G.rpg.standing.traders = 35; G.credits = 10000; G.quality = 0;
    await VB.spawnAt('canopy');
  });
  await p.settleScene();
  const approach = await p.evaluate(async () => {
    const { G } = VB, { placePlayer, interaction } = await import('/js/player.js');
    const { groundAt, lineClear } = await import('/js/world.js'), { V3 } = await import('/js/core.js');
    const n = G.npcs.ngozi;
    if (!n) return null;
    for (const distance of [2.5, 2, 3]) for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8, x = n.pos.x + distance * Math.sin(angle), z = n.pos.z + distance * Math.cos(angle);
      const y = groundAt(x, n.pos.y + 2, z);
      if (Math.abs(y - n.pos.y) > .7 || !lineClear(V3(x, y + 1.3, z), n.pos.clone().add(V3(0, 1.3, 0)))) continue;
      // Facing the actual named giver; the subsequent Use is real.
      placePlayer(x, y, z, angle - Math.PI);
      if (interaction()?.t === 'Talk to Ngozi') return [x, y, z];
    }
    return null;
  });
  insist(approach, 'a clear native approach to Ngozi at the real registered giver');
  await p.sim(.18);
  const before = await read();
  insist(before.slate.map(o => o.id).join() === 'offer:fac_traders1,offer:fac_traders2' && before.slate.every(o => o.who === 'ngozi' && !o.busy), 'only the two rank-eligible Trader contracts are offered');
  await pause(); await press(button('Missions'));
  const journal = p.locator('.journal'); await journal.waitFor();
  await press(journal.getByRole('button', { name: /^Available / }));
  await press(button('Side Missions', journal));
  const row = journal.locator('.journal-entry').filter({ hasText: 'The stall round' });
  insist(await row.count() === 1 && /Offered by Ngozi/.test(await row.innerText()) && /repeatable/.test(await row.innerText()), 'ordinary Journal shows actual giver and repeatable status');
  await press(button('Show on map', row));
  const card = p.locator('.map .pick'); await card.waitFor();
  insist(/The stall round/.test(await card.innerText()), 'Show on map selects this exact mission pin');
  await press(button('Set waypoint', card));
  const waypoint = await p.evaluate(() => VB.G.waypoint && { zone: VB.G.waypoint.zone, label: VB.G.waypoint.label, pos: VB.G.waypoint.pos.toArray() });
  insist(waypoint?.zone === 'city' && /stall round/i.test(waypoint.label) && waypoint.pos.every((v, i) => Math.abs(v - before.slate[0].pos[i]) < .01), 'ordinary map action tracks the native giver coordinate');
  const afterRead = await read();
  insist(afterRead.flags === before.flags && afterRead.credits === before.credits && !afterRead.job, 'journal and waypoint do not accept, reward or change membership');
  // The existing giver retains authority to accept the actual faction contract.
  await p.sim(.15);
  insist(await p.evaluate(() => document.querySelector('.prompt')?.innerText.includes('Talk to Ngozi')), 'physical Talk prompt still available');
  if (phone) await press('.tb[data-act="act"]'); else { await p.keyboard.press('KeyE'); await p.sim(.18); }
  const talk = p.locator('.talk');
  const choose = async (name) => {
    const pick = talk.getByRole('button', { name, exact: true });
    for (let i = 0; i < 8 && !await pick.isVisible(); i++) {
      await p.waitForTimeout(300);
      const next = talk.locator('button.next');
      if (await next.isVisible()) await press(next);
    }
    await press(pick);
  };
  await choose('Faction work');
  await choose('The stall round');
  await choose('Take the job');
  const taken = await read();
  insist(taken.job === 'fac_traders1' && taken.active[0] === 'The stall round' && taken.slate.length === 1 && taken.slate[0].busy && taken.slate[0].id === 'offer:fac_traders2', 'real native acceptance removes the matching offer, marks other work busy');
  insist(taken.credits === before.credits && taken.done.length === 0, 'discovery and acceptance do not pay a contract prematurely');
  // Quit saves via the actual game menu, and ordinary Continue recovers the active contract.
  await pause(); const quit = button('Quit to title'); await quit.waitFor(); await p.waitForTimeout(240);
  const reload = p.waitForEvent('framenavigated', { predicate: frame => frame === p.mainFrame() });
  if (phone) await quit.tap(); else await quit.click(); await reload;
  await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await press(button('Continue'));
  if (await p.locator('.slots button').count()) await press(p.locator('.slots button').first());
  await p.waitForFunction(() => VB.G.mode === 'foot' && !VB.ui.isOpen(), null, { polling: 100, timeout: 30000 });
  await p.sim(.4);
  const continued = await read();
  insist(continued.job === 'fac_traders1' && continued.slate.length === 1 && continued.slate[0].busy && continued.membership.in.traders === 2 && continued.credits === taken.credits, 'ordinary Continue restores membership, job, busy discovery, and unchanged credits');
  await pause(); await press(button('Abandon job'));
  const dropped = await read();
  insist(!dropped.job && dropped.slate.length === 2 && dropped.slate.every(o => !o.busy) && dropped.credits === before.credits && dropped.done.length === 0, 'abandon restores repeatable offers without reward or duplicate completion');
  console.log(JSON.stringify({ profile: tag, approach, waypoint, initial: before.slate, accepted: taken.job, continued: continued.job, abandoned: dropped.slate.length }));
}, phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 720, freePointer: true }).catch(e => { console.error(e); process.exitCode = 1; });
