// Dialogue checks: locked without the skill, alignment or standing, open with it, paid once and written in the journal
require('./lib.cjs').run(async p => {
  await p.evaluate(async () => { window.R = await import('/js/rpg.js'); window.J = await import('/js/journal.js'); window.K = await import('/js/checks.js'); VB.G.story = 99; VB.missions.start(); VB.spawnAt('halden'); });
  const list = async () => { for (let i = 0; i < 5; i++) { const l = await p.evaluate(() => { const o = document.querySelector('.talk .opts'); return !o ? [] : o.hidden || !o.children.length ? null : [...o.querySelectorAll('.opt')].map(b => ({ t: b.textContent, off: b.disabled })); }); if (l) return l; await p.waitForTimeout(260); await p.keyboard.press('e'); } return []; };
  const menu = async id => { await p.evaluate(id => { VB.ui.close(); VB.G.api.talk(id); }, id); return list(); };
  const press = async re => { await list(); await p.waitForTimeout(260); await p.evaluate(re => [...document.querySelectorAll('.talk .opt')].find(b => new RegExp(re).test(b.textContent))?.click(), re); await p.waitForTimeout(60); };
  const find = (l, re) => l.find(o => re.test(o.t));
  for (const [id, re, unlock] of [
    ['hale', /wrong pilot.*\[Mind Sway\]/, () => { R.rpgState().skills.sway = 1; VB.G.heat = 2; }],
    ['brannik', /owes you money.*\[Fury 30\]/, () => { R.rpgState().align = -40; }],
    ['contact', /friends in common.*\[Syndicate 25\]/, () => { R.rpgState().standing.syndicate = 30; }]]) {
    const a = find(await menu(id), re); p.ok(a && a.off, `${id}: the check is shown and locked (${a?.t})`);
    await p.evaluate(unlock); const b = find(await menu(id), re); p.ok(b && !b.off, `${id}: it opens once the need is met`);
    const cr = await p.evaluate(() => [VB.G.credits, R.itemCount('filament'), J.log().length]);
    await press(re.source.split('.*')[0]); await press('.'); await p.waitForTimeout(60);
    const af = await p.evaluate(() => [VB.G.credits, R.itemCount('filament'), J.log().length, VB.G.heat]);
    p.ok((af[0] > cr[0] || af[1] > cr[1]) && af[2] > cr[2], `${id}: it pays and the journal remembers (${cr} to ${af})`); if (id === 'hale') p.ok(af[3] === 0, 'hale: the heat is gone');
    p.ok(!find(await menu(id), re), `${id}: it is offered once`);
  }
  p.ok(await p.evaluate(() => Object.values(K.CHECKS).flat().every(c => K.tag(c.need) && c.pages.length && c.log && (!c.need.skill || R.skill(c.need.skill[0])) && (!c.win.item || R.def(c.win.item)))), 'every check names a real skill and item');
}).catch(e => { console.log(e); process.exit(1); });
