// The Court's passage terms and Listener schools, clicked through in the real screens.
require('./lib.cjs').run(async p => {
  // screens ignore clicks for their first 180 ms, so wait as a player would
  const go = async (fn, a) => { await p.waitForTimeout(220); return p.evaluate(fn, a); };
  const texts = () => go(() => { for (let i = 0; i < 8 && !document.querySelector('button.opt'); i++) document.querySelector('button.next')?.click(); return [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent); });
  await go(async () => {
    const { G } = VB; G.story = 99; VB.missions.start(); G.flags.hush = 1; G.flags.courtStudy = { heard: true, accepted: true, record: true, consent: 'public-only', finding: 'hold', introduced: true, anchorage: true, zenith: true, hearing: 'joint' };
    VB.spawnAt('halden'); VB.step(1 / 60);
  });
  const press = label => go(l => { for (let i = 0; i < 8; i++) { const n = [...document.querySelectorAll('button.next')].find(b => b.offsetParent); if (!n || document.querySelector('button.opt')) break; n.click(); } const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.includes(l)); b?.click(); return !!b; }, label);
  await go(async () => { const F = await import('/js/fractured-routes.js'), { ui } = await import('/js/ui.js'); window.T = { F, ui }; ui.choose({ name: 'Keeper Neret', sub: '', text: '', opts: F.keeperOptions(true) }); });
  p.ok((await texts()).some(t => t.includes('Passage between worlds')), 'Neret offers passage once the Court has filed');
  p.ok(await press('Who kept the old pump dial'), 'the two schools are offered'); p.ok(await press('Stand watch'), 'a vow can be taken');
  p.ok(await go(() => VB.G.flags.courtSchool === 'watch'), 'the vow is recorded');
  await go(() => T.ui.close());
  const out = await go(async () => {
    const { G, ui } = { G: VB.G, ui: T.ui }, F = T.F, { merchants } = await import('/js/merchants.js'), { openShop } = await import('/js/shop.js'), seen = [];
    for (const id of F.worlds) {
      const m = merchants().find(m => m.zone === id && m.world === id && m.name === F.ports[id].stop);
      G.zone = id; G.mode = 'foot'; openShop(m.id, 'passage');
      await new Promise(r => setTimeout(r, 220));
      const b = [...document.querySelectorAll('button')].find(b => b.textContent.startsWith('Record · '));
      const box = b && b.getBoundingClientRect(); seen.push(!!b && box.height >= 44); b?.click(); [...document.querySelectorAll('button')].find(b => b.textContent === 'Close')?.click(); ui.close();
    }
    G.zone = 'city'; return { seen, terms: Object.keys(G.flags.fracturedRoutes?.terms || {}).length };
  });
  p.ok(out.seen.every(Boolean) && out.terms === 4, `every port shop records its terms in the Passage tab ${JSON.stringify(out)}`);
  await go(() => T.ui.choose({ name: 'Keeper Neret', sub: '', text: '', opts: T.F.keeperOptions(true) }));
  await press('Passage between worlds'); p.ok(await press('File the four guarantees'), 'the terms can be filed at the Court');
  p.ok(await go(() => VB.G.flags.fracturedRoutes.filed === true), 'filed once');
});
