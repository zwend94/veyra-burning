// Dead Weight: old saves, checkpoints, prompts for each device, failing and starting again.
const { open } = require('./lib.cjs');
(async () => {
  const [b, p] = await open(); let bad = 0; const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
  const boot = () => p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  // a save from the build with the rings step: format 2, chapter 0, and the step number that build stored
  const load = async (step, flags = {}) => {
    await p.evaluate(() => { VB.G.api.save(); }); await p.goto('about:blank').catch(() => {}); await p.goBack().catch(() => {}); await boot();
    await p.evaluate(([step, flags]) => { localStorage.clear(); localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({ v: 2, credits: 612, story: 0, step, joined: false, flags: { flown: 1, ...flags }, upgrades: { laser: 1, shield: 0, engine: 0, blaster: 0, pack: 0, missiles: 0 }, cargo: { scrap: 3 }, owned: ['kestrel'], ship: 'kestrel', paint: 0, rep: 2, last: 'halden', t: .2, at: 5 })); }, [step, flags]);
    await p.reload(); await boot(); await p.waitForTimeout(250); await p.locator('button', { hasText: 'Continue' }).last().click(); await p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 50, timeout: 10000 }); await p.sim(.2);
    return p.evaluate(() => ({ text: VB.missions.objective()?.text, credits: VB.G.credits, scrap: VB.G.cargo.scrap, laser: VB.G.upgrades.laser }));
  };
  try {
    const kept = s => s.credits === 612 && s.scrap === 3 && s.laser === 1;
    let s = await load(1); ok(/Board the Kestrel/.test(s.text) && kept(s), `a save from the old rings step loads at: ${s.text}`);
    s = await p.evaluate(() => { VB.enter(VB.G.vehicles.find(v => v.owned)); for (let i = 0; i < 20; i++) VB.step(1 / 60); return VB.missions.objective().text; }); ok(/hold alongside/.test(s), `and boarding leads into: ${s}`);
    s = await load(3); ok(/Canopy/.test(s.text) && kept(s), `a save from the old Canopy leg loads at: ${s.text}`);
    s = await load(0); ok(/Odessa/.test(s.text) && kept(s), `a save from before the flight loads at: ${s.text}`);
    s = await load(2, { dw: 2 }); ok(/traffic lanes/.test(s.text), `a save in mid-flight loads at: ${s.text}`);
    s = await load(2, { dw: 'x' }); ok(/hold alongside/.test(s.text), 'a damaged progress mark starts the flight again');

    const hints = await p.evaluate(async () => {
      const { inp } = await import('/js/input.js'), o = {}, read = () => { for (let i = 0; i < 6; i++) VB.step(1 / 60); return document.querySelector('.obj .hint').innerText.replace(/\s+/g, ' '); };
      VB.enter(VB.G.vehicles.find(v => v.owned)); VB.G.veh.pos.set(400, 900, 2300); for (let n = 0; n < 4; n++) { VB.G.flags.dw = n; VB.missions.start(2); o[n] = [read()]; inp.dev = 'pad'; o[n].push(read()); inp.touch = true; o[n].push(read()); inp.touch = false; inp.dev = 'keys'; } return o;
    });
    console.log(JSON.stringify(hints)); ok(Object.values(hints).every(l => l.every(Boolean) && new Set(l).size === 3) && /W/.test(hints[0][0]) && /Left stick/.test(hints[0][1]) && /Speed slider/.test(hints[0][2]) && /RT/.test(hints[1][1]) && /Boost/.test(hints[2][2]), 'keyboard, gamepad and touch each get their own prompts');

    const prepareRetry = stage => p.evaluate(stage => {
      const { G, missions } = VB;
      G.flags.dw = stage;
      G.heat = 0; // The preceding patrol hint deliberately raised heat.
      G.veh.pos.set(400, 900, 2300);
      G.veh.vel.set(0, 0, 0);
      missions.start(2);
      if (stage === 1) {
        VB.step(1 / 60);
        G.ents.find(e => e.type === 'clamp').hit(100, G.player);
      }
    }, stage);
    const retryState = () => p.evaluate(() => ({
      stage: VB.G.flags.dw, step: VB.missions.step(), story: VB.G.story,
      credits: VB.G.credits, cargo: VB.G.cargo, upgrades: VB.G.upgrades,
      owned: VB.G.owned, slot: localStorage.getItem('veyra-burning-2-slot1'),
    }));
    const pause = async () => { await p.keyboard.press('KeyP'); await p.sim(.08); };
    const restart = p.getByRole('button', { name: 'Restart flight checkpoint', exact: true });
    await prepareRetry(1);
    await pause();
    const beforeRetry = await retryState();
    let clamps = await p.evaluate(() => VB.G.hulk.clamps.map(c => c.off));
    ok(clamps.filter(Boolean).length === 1, 'one clamp was removed before restart');
    await restart.click();
    const afterRetry = await retryState();
    clamps = await p.evaluate(() => VB.G.hulk.clamps.map(c => c.off));
    ok(clamps.length === 3 && clamps.every(off => !off) && JSON.stringify(beforeRetry) === JSON.stringify(afterRetry), 'ordinary Pause restart restores all three clamps at the current checkpoint and preserves the active save');
    await p.sim(.08);
    ok(await p.evaluate(() => VB.G.ents.filter(e => e.type === 'clamp' && e.alive).length === 3), 'one fresh set of three clamps');
    await prepareRetry(2);
    await pause();
    ok(!await restart.isVisible(), 'patrol combat cannot be manually restarted');
    await p.getByRole('button', { name: 'Resume', exact: true }).click();

    const crash = await p.evaluate(() => { const { G, P } = VB; delete G.flags.dw; G.flags.dw = 1; VB.missions.start(2); const v = G.veh, keep = () => { v.hull = v.hullMax; P.hp = P.maxHp; v.pos.copy(G.hulk.pos).add({ x: 0, y: 90, z: 60 }); v.vel.set(0, 0, 0); VB.step(1 / 30); }; let t = 0, low = 1e9; for (; t < 200; t += 1 / 30) { const z = G.hulk?.pos.z; keep(); if (z != null) { if (G.hulk.pos.z > z + 100) break; low = Math.min(low, z); } } return { t: Math.round(t), low: Math.round(low), again: VB.missions.objective().text, z: Math.round(G.hulk.pos.z) }; });
    ok(crash.t > 60 && crash.t < 200 && /clamps/.test(crash.again) && crash.z > 1700, `doing nothing takes over a minute to fail, then restarts at the checkpoint ${JSON.stringify(crash)}`);
    const gone = await p.evaluate(() => { VB.G.flags.dw = 1; VB.missions.start(2); VB.step(1 / 60); VB.missions.start(3); for (let i = 0; i < 5; i++) VB.step(1 / 60); return { hulk: !!VB.G.hulk, clamps: VB.G.ents.filter(e => e.type === 'clamp').length }; }); ok(!gone.hulk && !gone.clamps, 'leaving the flight leaves nothing behind');
    ok(!p.errs.length, 'no page errors');
  } catch (e) { ok(false, e.message.split('\n').slice(0, 4).join(' ')); } finally { await b.close(); }
  if (bad) process.exitCode = 1;
})().catch(e => { console.log(e); process.exit(1); });
