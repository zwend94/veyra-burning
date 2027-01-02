// The character screen by keyboard and pointer: every tab, learning, equipping, closing, and no input leaking into the game. Pictures at desktop and phone size.
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => {
    window.R = await import('/js/rpg.js'); const { G } = VB; G.story = 99; VB.missions.start(); G.flags.blade = G.flags.hush = G.flags.met_blade = G.flags.met_hush = 1;
    R.addXp(4000, 'test'); R.give('duel_grip'); R.give('work_coat'); R.give('mirror_key'); R.give('jet_mod'); B.sim(1);
  });
  const isOpen = () => p.evaluate(() => !!document.querySelector('.screen.char')), key = c => p.evaluate(c => B.tap(c), c), tab = t => p.click(`.char [data-k="tab-${t}"]`);
  await key('KeyI'); await p.evaluate(() => VB.step(1 / 60)); p.ok(await isOpen() && await p.evaluate(() => VB.G.frozen), 'I opens the character screen and holds the game');
  const at = () => p.evaluate(() => JSON.stringify([VB.P.pos.toArray().map(v => +v.toFixed(2)), VB.P.weapon, VB.P.hp])), was = await at();
  for (const c of ['KeyW', 'Digit4', 'KeyF', 'KeyQ', 'KeyM']) await key(c); p.ok(await isOpen() && await at() === was && !(await p.evaluate(() => !!document.querySelector('.places'))), 'game keys do nothing while it is open');
  for (const [t, re] of [['hero', /Level \d+/], ['skills', /Keen Ribbon/], ['gear', /Stash: 4 pieces\. Pack \d+\/48/], ['journal', /Codex/]]) { await tab(t); const s = await p.locator('.char .body').innerText(); p.ok(re.test(s), `${t} tab shows its content`); await p.waitForTimeout(200); await p.screenshot({ path: `${__dirname}/shots/char-${t}.png` }); }
  for (const g of ['log', 'achievements', 'record', 'codex']) { await p.click(`.char [data-k="page-${g}"]`); p.ok((await p.locator('.char .body').innerText()).length > 40, `journal page ${g} has text`); }

  await p.evaluate(async () => { const r = await import('/js/relations.js'); r.nudge('tamsin', 12, 'fixture-contact'); r.nudge('habes-dara', 15, 'fixture-contact'); });
  await tab('factions');
  const contacts = await p.locator('.char .body').innerText();
  p.ok(/People across worlds/.test(contacts) && /Tamsin/.test(contacts) && /Dara Vos/.test(contacts) && /Habes/.test(contacts) && !/Envoy Neris Venn/.test(contacts), 'earned local and offworld contacts appear without unearned names');
  await tab('skills'); const before = await p.evaluate(() => ({ pts: R.rpgState().points, dmg: R.stat('bladeDmg', 32) })); await p.click('.char [data-k="learn-keen"]');
  const after = await p.evaluate(() => ({ pts: R.rpgState().points, dmg: R.stat('bladeDmg', 32), rank: R.rank('keen') })); p.ok(after.rank === 1 && after.pts === before.pts - 1 && after.dmg > before.dmg, `learning spends a point and raises blade damage ${before.dmg} to ${after.dmg}`);
  p.ok(await p.evaluate(() => { const b = document.querySelector('.char [data-k="learn-mastery"]'), n = R.rpgState().points; b?.click(); return R.rank('mastery') === 0 && R.rpgState().points === n; }), 'a skill with unmet needs cannot be learned');
  await tab('gear'); const hp = await p.evaluate(() => VB.P.maxHp), uid = await p.evaluate(() => R.rpgState().inventory.find(i => i.id === 'work_coat').uid); await p.click(`.char [data-k="item-${uid}"]`);
  p.ok(await p.evaluate(h => VB.P.maxHp === h + 10 && R.equippedItem('coat')?.id === 'work_coat', hp), 'the Dock Coat goes on and adds 10 health'); await p.click('.char [data-k="off-coat"]'); p.ok(await p.evaluate(h => VB.P.maxHp === h, hp), 'and comes off again');

  // keyboard alone
  await key('Escape'); p.ok(!(await isOpen()) && await p.evaluate(() => !VB.G.frozen), 'Escape closes it and play resumes');
  const p0 = await at(); await p.evaluate(() => B.sim(.5)); p.ok(await at() === p0, 'nothing pressed inside is still held afterwards');
  await key('KeyI'); await p.evaluate(() => VB.step(1 / 60)); await p.waitForTimeout(250); await key('ArrowRight'); const f = await p.evaluate(() => document.activeElement.dataset.k); await key('Enter');
  p.ok(f === 'tab-skills' && /Keen Ribbon/.test(await p.locator('.char .body').innerText()), 'arrow and Enter change tab'); for (let i = 0; i < 80; i++) await key('Tab'); p.ok(await p.evaluate(() => !!document.activeElement.closest('.char')), 'Tab stays inside the screen');

  // small screens: nothing wider than the window, close button reachable
  for (const [w, h] of [[844, 390], [390, 844]]) {
    await p.setViewportSize({ width: w, height: h });
    for (const t of ['hero', 'factions', 'skills', 'gear', 'journal']) { await tab(t); const r = await p.evaluate(() => { const b = document.querySelector('.char .body'), c = document.querySelector('.char [data-k="close"]').getBoundingClientRect(); return { over: b.scrollWidth - b.clientWidth, close: c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight, h: b.clientHeight }; }); p.ok(r.over <= 1 && r.close && r.h > 120, `${t} fits ${w} x ${h} ${JSON.stringify(r)}`); if (t === 'skills') await p.screenshot({ path: `${__dirname}/shots/char-phone-${w}.png` }); }
  }
  await p.click('.char [data-k="close"]'); p.ok(!(await isOpen()), 'Close closes it');
}).catch(e => { console.log(e); process.exit(1); });
