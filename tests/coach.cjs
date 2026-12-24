// One-time tips (js/coach.js): each shows at the moment of need, once, and not again after a reload; chapter rewards arrive as one card.
require('./lib.cjs').run(async p => {
  const tip = () => p.evaluate(() => { const e = document.querySelector('.plate.tip'); return e && !e.hidden ? e.innerText.replace(/\s+/g, ' ') : ''; });
  const sim = async s => { await p.evaluate(s => B.sim(s), s); };
  await sim(1); p.ok(await tip() === '', 'a new game starts with no tip');

  await p.evaluate(() => { VB.P.hp = 30; B.sim(.3); }); p.ok(/medkit/i.test(await tip()), 'low health points at the medkit');
  await p.evaluate(() => { VB.P.hp = 100; B.sim(.3); }); p.ok(await tip() === '', 'and goes once healthy');
  await p.evaluate(() => { VB.P.hp = 30; B.sim(.3); }); p.ok(await tip() === '', 'it is not said twice'); await p.evaluate(() => { VB.P.hp = 100; });

  await p.evaluate(async () => { const { addXp } = await import('/js/rpg.js'); addXp(400, 'job'); B.sim(.5); });
  p.ok(/skill point/i.test(await tip()), 'a first level points at the character screen'); await sim(14); p.ok(await tip() === '', 'a tip times out');

  await p.evaluate(async () => { const { spawnTroops } = await import('/js/combat.js'), q = VB.P.pos; for (const e of spawnTroops('thug', 'pirate', [q.clone().add({ x: 8, y: -1.1, z: 0 })])) window.FOE = e; B.sim(.3); });
  p.ok(/Fire/.test(await tip()) && /Dash/.test(await tip()), 'the first fight teaches fire and dash');
  await p.evaluate(() => { FOE.hit(1e6, VB.P); B.sim(14); });

  await p.evaluate(() => { VB.G.story = 2; B.sim(.3); });
  p.ok(/Ledger/.test(await tip()), 'after chapter 2 the job broker is named');
  p.ok(await p.evaluate(() => VB.G.waypoint?.label === 'Ledger-9' || VB.P.pos.distanceTo(VB.G.npcs.ledger.pos) < 150), 'and marked');
  await sim(14); await p.evaluate(() => { VB.G.story = 4; VB.G.waypoint = null; B.sim(.3); });
  p.ok(/Marsh/.test(await tip()), 'after chapter 4 a side job is named');

  // rewards that land together arrive as one card, and the rest wait their turn
  const t = await p.evaluate(async () => { const { ui } = await import('/js/ui.js'); document.querySelectorAll('.toast').forEach(e => e.remove());
    ui.bundle(() => { ui.toast('one'); ui.toast('two'); ui.toast('three'); }); const n = document.querySelectorAll('.toast').length, first = document.querySelector('.toast')?.textContent;
    for (let i = 0; i < 6; i++) ui.toast('later ' + i); return { n, first, shown: document.querySelectorAll('.toast').length }; });
  p.ok(t.n === 1 && /one[\s\S]*two[\s\S]*three/.test(t.first), 'bundled toasts make one card'); p.ok(t.shown <= 3, `no more than three cards at once (${t.shown})`);

  await p.evaluate(() => { VB.G.story = 0; VB.G.api.save(); });
  await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.click('text=Continue'); await p.waitForTimeout(500); await p.addScriptTag({ path: require('path').join(__dirname, 'bot.js') }); await p.waitForFunction(() => B.inp, null, { polling: 50 });
  await p.evaluate(() => { VB.P.hp = 30; B.sim(.3); }); p.ok(await tip() === '', 'not repeated after a reload');
}).catch(e => { console.log(e); process.exit(1); });
