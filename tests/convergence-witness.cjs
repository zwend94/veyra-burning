// Bounded narrative witness. Seed an existing Act I checkpoint and position near
// the proper NPC; then complete it only through the actual Use key and visible
// dialogue controls. This is not an unseeded travel/tutorial or hardware test.
const assert = require('node:assert/strict'), { open } = require('./lib.cjs');
const cases = {
  public: ['hearing', 'Wedge’s signed statement can be filed with her name'],
  limited: ['joint', 'I see the seal on her statement'],
  hidden: ['hearing', 'I have three records and no statement'],
};
const witness = process.argv[2] || 'public';
assert.ok(cases[witness], 'use public, limited or hidden');
const [route, expected] = cases[witness];
(async () => {
  const [browser, p] = await open({ w: 1280, h: 720 });
  try {
    await p.startHalden();
    const fixture = await p.evaluate(async ([witness, route]) => {
      const { G, missions } = VB;
      G.story = 1;
      G.flags.convergence = { v: 1, heard: true, first: true, done: [], picks: { witness, route }, resolution: null };
      VB.spawnAt('halden'); await new Promise(r => setTimeout(r, 900));
      missions.start(0, { job: { kind: 'cv_arrivals', seed: 1, i: 6 } });
      for (let n = 0; n < 30; n++) VB.step(1 / 30);
      const m = missions.markers().find(m => m.kind === 'job');
      // The east side of Quellan is a clinic wall. Seed the known clear west
      // standing point, just as the ordinary route approaches through the door.
      const x = m.pos.x + (route === 'joint' ? -1.2 : 1.2);
      const { standable } = await import('/js/metro-plan.js');
      if (!standable(x, m.pos.z, m.pos.y)) throw Error('fixture point is not standable');
      G.api.placeAtPoint(x, m.pos.y + .3, m.pos.z);
      for (let n = 0; n < 20; n++) VB.step(1 / 30);
      VB.draw();
      return { text: missions.jobObjective().text, marker: m.label, mode: G.mode, prompt: document.querySelector('.prompt')?.textContent, point: G.player.pos.toArray() };
    }, [witness, route]);
    console.log('FIXTURE', witness, route, JSON.stringify(fixture));
    assert.equal(fixture.marker, route === 'hearing' ? 'Registrar Anwe' : 'Envoy Quellan');
    assert.ok(fixture.prompt?.includes(fixture.marker), 'fixture is in actual interaction range');
    await p.keyboard.down('KeyE'); await p.sim(.08); await p.keyboard.up('KeyE'); await p.sim(.12);
    let heard = false;
    for (let n = 0; n < 30; n++) {
      await p.waitForTimeout(150);
      const s = await p.evaluate(() => ({ open: VB.ui.isOpen(), text: document.querySelector('.talk')?.innerText, done: VB.G.flags.convergence?.done }));
      if (s.text?.includes(expected)) heard = true;
      if (!s.open && s.done?.includes('cv_arrivals')) break;
      if (!s.open) { await p.sim(.3); continue; }
      const next = p.locator('.talk button.next:visible').first(), opt = p.locator('.talk .opts button:visible:not([disabled])').first();
      if (await next.count()) await next.click(); else if (await opt.count()) await opt.click();
      await p.sim(.2);
    }
    const end = await p.evaluate(() => ({ done: VB.G.flags.convergence.done, picks: VB.G.flags.convergence.picks, job: VB.missions.jobState?.() }));
    assert.ok(heard, 'visible player dialogue must include saved witness treatment');
    assert.ok(end.done.includes('cv_arrivals'), 'ordinary dialogue advances the actual checkpoint');
    assert.equal(end.picks.witness, witness); assert.equal(end.picks.route, route);
    assert.equal(end.job, null, 'the completed investigation clears the job');
    assert.equal(p.errs.length, 0, 'no page errors');
    console.log('PASS', witness, route, 'ordinary E + visible dialogue buttons', JSON.stringify(end));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
