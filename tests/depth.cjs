// The gameplay-depth slices in the running game (docs/design/gameplay-depth): a remembered deed at a counter and in the
// journal, a market crisis handed over at cost, a parcel on the table at home, a friend's request, and a build approach
// played through on the street. Pages are opened by import; every choice is a real click or key press.
require('./lib.cjs').run(async p => {
  await p.mouse.click(480, 200); await p.waitForTimeout(250);
  const text = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const close = () => p.evaluate(() => { document.querySelector('[data-k="close"]')?.click(); VB.ui.close(); VB.G.frozen = false; });
  // a missing control is reported by name, so a hosted run says which screen failed
  const click = async k => {
    const found = await p.evaluate(k => { const b = document.querySelector(`[data-k="${k}"]`); if (b && !b.disabled) { b.click(); return true; } return false; }, k);
    if (!found) p.ok(false, `control ${k} is on screen and enabled; page reads: ${(await text()).slice(0, 300)}`);
    await p.waitForTimeout(150);
  };
  const open = async f => { await p.evaluate(f); await p.waitForTimeout(350); };

  await open(async () => {
    const D = await import('./js/deeds.js'); D.forgetRemarks();
    VB.G.flags.posts = { ...VB.G.flags.posts, halden: 7 };
    VB.G.flags.econ = { ...VB.G.flags.econ, events: [{ id: 'cough', age: 0 }] };
    VB.G.cargo.medgel = 4;
    (await import('./js/shop.js')).openShop('sable');
  });
  p.ok(/No checkpoint between my stock/.test(await text()), 'the counter mentions the district you cleared');
  const before = await p.evaluate(() => VB.G.credits);
  await click('crisis-cough');
  const after = await p.evaluate(() => ({ cr: VB.G.credits, med: VB.G.cargo.medgel || 0, kept: VB.G.flags.deeds?.['crisis.cough'] }));
  p.ok(after.cr === before + 560 && !after.med && after.kept === 'relieved@halden', `medgel handed over once at cost (${after.cr - before}, ${after.kept})`);
  p.ok(!await p.locator('[data-k="crisis-cough"]').count(), 'the request is gone afterwards');
  await close();

  await open(async () => (await import('./js/safehouse.js')).openHouse({ id: 'sump', name: 'Boiler Loft', blurb: 'Warm.', pl: { zone: 'city' } }));
  p.ok(/The bakery/.test(await text()), 'a parcel waits on the table');
  await click('table-table.freed.halden');
  p.ok(!/The bakery/.test(await text()) && await p.evaluate(() => VB.G.flags.granted?.['table.freed.halden'] === 1), 'it is taken once');
  await close();

  await open(async () => {
    const Rel = await import('./js/relations.js'), R = await import('./js/rpg.js');
    Rel.nudge('moth', 32, 'depth-test', VB.G.flags); R.addItem('glass_candy', 3);
    (await import('./js/contacts.js')).openContacts();
  });
  await click('who-moth');
  p.ok(/glass candy/i.test(await text()), 'a friend asks for something');
  await click('call-give');
  p.ok(await p.evaluate(() => VB.G.flags.deeds?.['call.moth.friend'] === 'give'), 'the request is met and remembered');
  await close();

  await open(async () => (await import('./js/rpgui.js')).openCharacter(undefined, { tab: 'journal' }));
  p.ok(/What they say about you/.test(await text()) && /medgel at cost/.test(await text()), 'the journal lists what they say');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250); await close();

  // a gunhand meets a gas leak no differently; a Hush adept is offered a way
  await p.evaluate(async () => {
    const R = await import('./js/rpg.js'), s = R.rpgState(); s.level = 10; s.skills = { well: 3, push: 3 };
    VB.missions.abandonJob(); VB.spawnAt('sump'); B.sim(.3);
    window.__h = new Set(VB.G.handles);
    VB.missions.encounterJump('valves');
  });
  await p.sim(.4);
  const use = () => p.evaluate(() => { const h = VB.G.handles.find(q => q.zone === 'city' && !__h.has(q)); if (!h) return false;
    const own = () => B.prompt().includes(typeof h.label === 'function' ? h.label() : h.label);
    for (let i = 0; i < 8 && !(i && own()); i++) { const a = i * .785; VB.P.body.p.set(h.pos.x + Math.cos(a), h.pos.y + .1, h.pos.z + Math.sin(a)); B.sim(.1); B.face(h.pos.x, h.pos.y + 1, h.pos.z, 1); }
    const q = own(); B.tap('KeyE'); B.sim(.1); return q; });
  p.ok(await use(), 'the encounter has a point to walk up to');
  await p.waitForTimeout(300); await p.keyboard.press('e'); await p.waitForTimeout(200);
  p.ok(/Hold the leak shut with the Hush/.test(await text()), 'the Hush approach is offered');
  await p.keyboard.press('2'); await p.waitForTimeout(200); await p.sim(1);
  p.ok(await p.evaluate(() => VB.G.flags.deeds?.['enc.valves']?.startsWith('held') && !VB.missions.jobObjective()), 'the job ends and the choice is remembered');
});
