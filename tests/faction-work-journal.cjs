// Staged late-campaign membership and physical Ngozi approach; all journal,
// chart, dialogue, job acceptance, abandonment and Continue use real inputs.
const { run } = require('./lib.cjs');
const phone = process.argv.includes('phone'), tag = phone ? 'phone' : 'desktop';
run(async p => {
  // lib.p.sim deliberately exposes raw VB.step(), which bypasses the actual
  // frame loop's pause check. A real player does not advance economy during menus.
  const ordinaryStep = seconds => p.evaluate(seconds => {
    const dt = 1 / 60, n = Math.round(seconds / dt);
    let steps = 0;
    for (let i = 0; i < n && !VB.G.frozen; i++) { VB.step(dt); steps++; }
    return steps;
  }, seconds);
  const press = async locator => {
    const b = typeof locator === 'string' ? p.locator(locator) : locator;
    await b.waitFor({ timeout: 8000 }); await p.waitForTimeout(240);
    if (phone) await b.tap(); else await b.click();
    await ordinaryStep(.16);
  };
  const button = (name, scope = p) => scope.getByRole('button', { name, exact: true });
  const pause = async () => {
    if (phone) await press('.tb[data-act="menu"]'); else { await p.keyboard.press('KeyP'); await ordinaryStep(.18); }
    await button('Missions').waitFor();
  };
  const read = () => p.evaluate(() => {
    const { G, missions } = VB, prior = JSON.stringify(G.flags), model = missions.journal();
    if (JSON.stringify(G.flags) !== prior) throw Error('Synchronous journal read mutated saved flags');
    return { active: model.active.filter(o => o.id === 'job:fac_traders1').map(o => o.title),
      slate: model.available.filter(o => o.id.startsWith('offer:fac_')).map(o => ({ id: o.id, title: o.title, who: o.giver, busy: !!o.busy, pos: o.pos?.toArray() })),
      done: model.completed.filter(o => /^done:fac_/.test(o.id)), membership: G.flags.fac, credits: G.credits,
      job: missions.jobKind(), flags: JSON.stringify(G.flags),
      progression: JSON.stringify({ story: G.story, rep: G.rep, xp: G.rpg.xp, level: G.rpg.level,
        standing: G.rpg.standing, inventory: G.rpg.inventory, cargo: G.cargo }) };
  });
  const insist = (c, label) => { p.ok(!!c, label); if (!c) throw Error(label); };
  await p.evaluate(async () => {
    const { G } = VB; G.story = 99; G.joined = true; VB.missions.start();
    // A staged member near the ordinary native giver, not a completed contract.
    G.flags.fac = { in: { traders: 2 }, service: { traders: 2 }, out: {} };
    G.rpg.standing.traders = 35; G.credits = 10000; G.quality = 0;
    // Ngozi's live registered shop is Glass Market, not the older static Canopy label.
    if (G.npcs.ngozi?.place !== 'glass') throw Error('Ngozi is not mounted at the canonical Glass Market counter');
    await VB.spawnAt(G.npcs.ngozi.place, 'city');
  });
  await p.settleScene();
  if (phone) {
    await p.addScriptTag({ path: require('node:path').join(__dirname, 'touchbot.js') });
  }
  const approach = await p.evaluate(async () => {
    const { G } = VB, { placePlayer } = await import('/js/player.js');
    const { groundAt, lineClear, solid } = await import('/js/world.js'), { V3 } = await import('/js/core.js');
    const n = G.npcs.ngozi;
    if (!n || n.place !== 'glass' || n.zone !== G.zone) return null;
    // Same full-body sweep as the native local-counter fixture, from a short
    // recovery approach outside interaction range to a real 2.3 m endpoint.
    for (const d of [7, 5]) for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, dx = Math.cos(a), dz = Math.sin(a);
      const x = n.pos.x + dx * d, z = n.pos.z + dz * d, y = groundAt(x, n.pos.y + 1, z);
      if (!Number.isFinite(y) || Math.abs(y - n.pos.y) > 1.6) continue;
      let clear = true;
      for (let r = d; r >= 2.3 && clear; r -= .24) {
        const xx = n.pos.x + dx * r, zz = n.pos.z + dz * r, yy = groundAt(xx, n.pos.y + 1, zz);
        if (!Number.isFinite(yy) || Math.abs(yy - y) > .4 || solid(xx, yy + .92, zz, .44, .82).length) clear = false;
      }
      if (!clear || !lineClear(V3(x, y + .7, z), n.pos.clone().add(V3(0, .7, 0)))) continue;
      // placePlayer's camera faces yaw + PI. Face the actual native counter.
      placePlayer(x, y, z, Math.atan2(dx, dz) - Math.PI);
      return { start: [x, y, z], target: n.pos.toArray(), distance: d, place: n.place };
    }
    return null;
  });
  insist(approach, 'a clear native approach to Ngozi at the real registered giver');
  await ordinaryStep(.18);
  const before = await read();
  insist(before.slate.map(o => o.id).join() === 'offer:fac_traders1,offer:fac_traders2' && before.slate.every(o => o.who === 'ngozi' && !o.busy && o.pos.every((v, i) => Math.abs(v - approach.target[i]) < .01)), 'only the two rank-eligible Trader contracts at the actual native giver are offered');
  await pause(); await press(button('Missions'));
  const journal = p.locator('.journal'); await journal.waitFor();
  await press(journal.getByRole('button', { name: /^Available / }));
  await press(button('Side Missions', journal));
  const row = journal.locator('.journal-entry').filter({ hasText: 'The stall round' });
  insist(await row.count() === 1 && /Offered by Ngozi/.test(await row.innerText()) && /repeatable/.test(await row.innerText()), 'ordinary Journal shows actual giver and repeatable status');
  await press(button('Show on map', row));
  const card = p.locator('.map .pick'); await card.waitFor();
  insist(/The stall round/.test(await card.innerText()), 'Show on map selects this exact mission pin');
  // The compact selection gives the card priority, and Clear restores the
  // ordinary mission list. Reselect the exact offer through the actual chart.
  if (phone) {
    const missionList = p.locator('.map .panel-list [role="group"][aria-label="Chart missions"]');
    const clear = button('Clear', card);
    await clear.scrollIntoViewIfNeeded();
    insist(await clear.evaluate(b => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), 'compact Clear control is physically hittable');
    await press(clear);
    // Native touch can deliver its compatibility click after the tap result.
    // Wait for the actual card state and list layout, not a forced click.
    const compactState = () => p.evaluate(() => {
      const panel = document.querySelector('.map .panel-list'), card = panel?.querySelector('.pick'),
        list = panel?.querySelector('[aria-label="Chart missions"]'), stage = panel?.closest('.stage');
      const rect = e => { if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { x: r.x, y: r.y, w: r.width, h: r.height, display: c.display, visibility: c.visibility, hidden: e.hidden }; };
      return { selected: panel?.dataset.selectedMission, missionListMode: panel?.dataset.missionList, panel: rect(panel), card: rect(card),
        missionList: rect(list), stage: rect(stage), children: panel ? [...panel.children].map(e => ({ name: e.className, ...rect(e) })) : [] };
    });
    try {
      await p.waitForFunction(() => {
        const panel = document.querySelector('.map .panel-list');
        return panel?.dataset.selectedMission === 'false' && panel.dataset.missionList === 'true' && panel.querySelector('.pick')?.hidden;
      }, null, { polling: 50, timeout: 4000 });
      await missionList.waitFor({ state: 'visible', timeout: 4000 });
    } catch (e) { console.log(JSON.stringify({ compactClearFailure: await compactState() })); throw e; }
    console.log(JSON.stringify({ compactClear: await compactState() }));
    insist(await missionList.isVisible(), 'Clear restores the actual mission list');
    const missionTab = p.locator('.map .filters button[data-tab="missions"]');
    await press(missionTab);
    await p.waitForFunction(() => document.querySelector('.map .panel-list')?.dataset.missionList === 'false', null, { polling: 50, timeout: 4000 });
    insist(await p.locator('.map .destination-search').isVisible() && !await missionList.isVisible(), 'turning Missions off restores ordinary destination search');
    await press(missionTab);
    await p.waitForFunction(() => document.querySelector('.map .panel-list')?.dataset.missionList === 'true', null, { polling: 50, timeout: 4000 });
    await missionList.waitFor({ state: 'visible', timeout: 4000 });
    const offer = missionList.getByRole('button', { name: 'Mission available: The stall round · Ngozi', exact: true });
    await offer.scrollIntoViewIfNeeded();
    insist(await offer.evaluate(b => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), 'restored mission list control is physically hittable');
    await press(offer);
    await card.waitFor({ state: 'visible', timeout: 4000 });
    insist(/The stall round/.test(await card.innerText()), 'the restored list can select the same mission again');
  }
  // The ordinary marker is automatically cleared by the HUD when we are
  // already inside its arrival radius. Read the real click/tap result before
  // stepping the paused harness, then verify the normal arrival lifecycle.
  const setWay = button('Set waypoint', card);
  await setWay.waitFor({ timeout: 8000 }); await p.waitForTimeout(240);
  await setWay.scrollIntoViewIfNeeded();
  insist(await setWay.evaluate(b => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), 'the waypoint control is visible and physically hittable');
  if (phone) await setWay.tap(); else await setWay.click();
  const waypoint = await p.evaluate(() => VB.G.waypoint && { zone: VB.G.waypoint.zone, label: VB.G.waypoint.label, pos: VB.G.waypoint.pos.toArray() });
  console.log(JSON.stringify({ waypoint, expectedGiver: before.slate[0].pos, actualGiver: approach.target }));
  insist(waypoint?.zone === 'city' && /stall round/i.test(waypoint.label) && waypoint.pos.every((v, i) => Math.abs(v - before.slate[0].pos[i]) < .01), 'ordinary map action tracks the native giver coordinate');
  const immediately = await read();
  // Actual map opening records its separate onboarding acknowledgement.
  // Before any resumed frame all other flags must be byte-identical.
  const priorFlags = JSON.parse(before.flags), immediateFlags = JSON.parse(immediately.flags);
  for (const f of [priorFlags, immediateFlags]) if (f.tips) { delete f.tips.map; if (!Object.keys(f.tips).length) delete f.tips; }
  const stateDiff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => ({ key: k, before: a[k], after: b[k] }));
  const sameContract = a => a.credits === before.credits && !a.job && a.progression === before.progression &&
    JSON.stringify(a.membership) === JSON.stringify(before.membership) &&
    JSON.stringify(a.slate) === JSON.stringify(before.slate) &&
    JSON.stringify(a.done) === JSON.stringify(before.done) &&
    JSON.stringify(a.active) === JSON.stringify(before.active);
  const pausedDiff = stateDiff(priorFlags, immediateFlags);
  if (pausedDiff.length) console.log(JSON.stringify({ pausedDiff }));
  insist(!pausedDiff.length && sameContract(immediately), 'journal and waypoint do not accept, reward or change membership');
  insist(await p.evaluate(() => { const prior = JSON.stringify(VB.G.flags); for (let i = 0; i < 5; i++) VB.missions.journal(); return prior === JSON.stringify(VB.G.flags); }), 'repeated journal reads change no saved flag');
  const resumedSteps = await ordinaryStep(.16);
  insist(resumedSteps > 0 && await p.evaluate(() => !VB.G.waypoint), 'nearby ordinary waypoint clears on arrival after the next frame');
  const afterRead = await read();
  // The only normal time-dependent save change during these few gameplay
  // frames is the existing market tick. Replay that exact public function on
  // a clone; no game mutation, no random events excused, no broad whitelist.
  const predicted = await p.evaluate(async ({ flags, steps }) => {
    const E = await import('/js/economy.js'), copy = JSON.parse(flags);
    for (let i = 0; i < steps; i++) E.tick(copy, 1 / 60, () => { throw Error('unexpected market event crossed this short fixture'); });
    return copy;
  }, { flags: immediately.flags, steps: resumedSteps });
  const resumedDiff = stateDiff(predicted, JSON.parse(afterRead.flags));
  if (resumedDiff.length) console.log(JSON.stringify({ resumedDiff }));
  insist(!resumedDiff.length && sameContract(afterRead), 'resuming advances only the exact normal market clock, not faction/economic/progression rewards');
  // The existing giver retains authority. Use the exact ordinary local-counter
  // walk/interaction helper, with live steering corrections and native touch
  // hit-testing. No position reset after the initial swept approach.
  await p.addScriptTag({ path: require('node:path').join(__dirname, 'pilot.js') });
  await p.addScriptTag({ path: require('node:path').join(__dirname, 'talkkit.js') });
  await p.waitForFunction(() => !!window.H, null, { polling: 50 });
  const walked = await p.evaluate(async ({ start }) => {
    const { G, P } = VB, n = G.npcs.ngozi;
    const found = await H.use({ x: n.pos.x, y: n.pos.y, z: n.pos.z }, /Talk to Ngozi/i, 20);
    return { found, distance: Math.hypot(P.pos.x - start[0], P.pos.z - start[2]),
      from: start, pos: P.pos.toArray(), target: n.pos.toArray(), touchStick: !!B.used?.stick, touchAct: !!B.used?.act,
      blocked: B.blocked || {}, prompt: B.prompt(), dialog: !!document.querySelector('.talk'),
      frozen: G.frozen, mode: G.mode, facing: P.camYaw };
  }, approach);
  console.log(JSON.stringify({ walked }));
  insist(walked.found && walked.distance > 1 && walked.dialog && (!phone || walked.touchStick && walked.touchAct), 'ordinary walk reaches the real physical Talk prompt and activates the existing giver');
  const talk = p.locator('.talk');
  const choose = async (name) => {
    // ui.choose adds a visible numbered <kbd> prefix to the first nine
    // native options, so the whole button's accessible name isn't just its
    // option label. Select the exact authored .tx label on a real button.
    const pick = talk.locator('button.opt').filter({ has: p.locator('.tx').filter({ hasText: new RegExp('^' + name + '$') }) });
    for (let i = 0; i < 8 && !await pick.isVisible(); i++) {
      await p.waitForTimeout(300);
      const next = talk.locator('button.next');
      if (await next.isVisible()) await press(next);
    }
    const options = await talk.locator('button.opt').evaluateAll(bs => bs.map(b => ({ text: b.querySelector('.tx')?.textContent, number: b.querySelector('kbd')?.textContent, disabled: b.disabled, inner: b.innerText })));
    console.log(JSON.stringify({ choosing: name, options }));
    insist(await pick.count() === 1 && await pick.isVisible() && await pick.isEnabled() && await pick.locator('.tx').textContent() === name, 'actual native dialogue offers enabled ' + name);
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
  await ordinaryStep(.4);
  const continued = await read();
  insist(continued.job === 'fac_traders1' && continued.slate.length === 1 && continued.slate[0].busy && continued.membership.in.traders === 2 && continued.credits === taken.credits, 'ordinary Continue restores membership, job, busy discovery, and unchanged credits');
  await pause(); await press(button('Abandon job'));
  const dropped = await read();
  insist(!dropped.job && dropped.slate.length === 2 && dropped.slate.every(o => !o.busy) && dropped.credits === before.credits && dropped.done.length === 0, 'abandon restores repeatable offers without reward or duplicate completion');
  console.log(JSON.stringify({ profile: tag, approach, waypoint, initial: before.slate, accepted: taken.job, continued: continued.job, abandoned: dropped.slate.length }));
}, phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 720, freePointer: true }).catch(e => { console.error(e); process.exitCode = 1; });
