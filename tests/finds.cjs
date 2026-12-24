// Listener echoes and lost cargo (js/finds.js): walk to one of each in Halden with input only, collect, save, reload, check they stay collected.
require('./lib.cjs').run(async p => {
  await p.addScriptTag({ path: require('path').join(__dirname, 'pilot.js') });
  const isFound = id => p.evaluate(async id => (await import('/js/finds.js')).finds().find(f => f.id === id)?.found, id);
  const pick = () => p.evaluate(async () => {
    const F = await import('/js/finds.js'), P = VB.P, all = F.finds().filter(f => !f.found && (f.id.startsWith('echo0') || f.id.startsWith('crate0_')));
    const near = k => all.filter(f => f.kind === k).sort((a, b) => Math.hypot(a.x - P.pos.x, a.z - P.pos.z) - Math.hypot(b.x - P.pos.x, b.z - P.pos.z))[0]?.id;
    return { echo: near('echo'), crate: near('crate') };
  });
  const walkTo = id => p.evaluate(async id => { // the pilot's walk: follows the district's paths, acts through input events only
    const F = await import('/js/finds.js'), it = () => F.finds().find(f => f.id === id), pilot = await PILOT, P = VB.P;
    for (let i = 0; i < 3 && !it().found; i++) await pilot.walk(it, () => it().found, 60);
    const f = it(); return { id, found: f.found, last: { d: Math.round(Math.hypot(f.x - P.pos.x, f.z - P.pos.z)), y: Math.round(P.pos.y - f.y), mode: VB.G.mode } };
  }, id);

  const start = await p.evaluate(() => ({ credits: VB.G.credits, focusMax: VB.P.focusMax, echoes: VB.G.journal?.stats?.echoes || 0, crates: VB.G.journal?.stats?.crates || 0 }));
  const { echo, crate } = await pick();
  p.ok(!!echo && !!crate, `Halden has an echo and a crate to find (${echo}, ${crate})`);
  p.ok((await p.evaluate(() => VB.G.zone === 'city' && VB.G.mode === 'foot')), 'starts on foot in the city');

  const e = await walkTo(echo);
  p.ok(e.found, `walked to and collected echo ${echo} (last ${JSON.stringify(e.last)})`);
  const afterEcho = await p.evaluate(() => ({ focusMax: VB.P.focusMax, echoes: VB.G.journal.stats.echoes, flags: VB.G.flags.finds.slice() }));
  p.ok(afterEcho.focusMax === start.focusMax + 1, `echo raises max focus by one through the stat system (${start.focusMax} -> ${afterEcho.focusMax})`);
  p.ok(afterEcho.echoes === start.echoes + 1, 'journal counts the echo');

  // The echo was a full walk from the start; begin this one on a path node about 40 m away, since the simulation is slow
  await p.evaluate(async id => {
    const F = await import('/js/finds.js'), f = F.finds().find(f => f.id === id), pl = VB.G.api.placeAt(VB.P.pos), far = n => Math.abs(Math.hypot(n[0] - f.x, n[2] - f.z) - 40);
    const n = pl.nodes.filter((n, i) => pl.links[i].length).sort((a, b) => far(a) - far(b))[0]; VB.P.body.p.set(n[0], n[1] + .1, n[2]); B.sim(.3);
  }, crate);
  p.ok(!(await isFound(crate)), 'the crate is not collected from a distance');
  const c = await walkTo(crate);
  p.ok(c.found, `walked to and collected crate ${crate} (last ${JSON.stringify(c.last)})`);
  const afterCrate = await p.evaluate(() => ({ credits: VB.G.credits, crates: VB.G.journal.stats.crates }));
  p.ok(afterCrate.credits > start.credits, `crate pays credits (${start.credits} -> ${afterCrate.credits})`);
  p.ok(afterCrate.crates === start.crates + 1, 'journal counts the crate');

  // standing on a collected find pays nothing more
  await p.evaluate(() => { B.sim(1); });
  const again = await p.evaluate(() => ({ credits: VB.G.credits, echoes: VB.G.journal.stats.echoes, crates: VB.G.journal.stats.crates }));
  p.ok(again.credits === afterCrate.credits && again.echoes === afterEcho.echoes && again.crates === afterCrate.crates, 'nothing is counted twice');

  await p.evaluate(() => VB.G.api.save());
  await p.reload();
  await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.click('text=Continue');
  await p.waitForFunction(() => VB.G.mode === 'foot', null, { polling: 100, timeout: 30000 });
  await p.evaluate(() => { VB.step(.1); });
  const reloaded = await p.evaluate(() => ({ credits: VB.G.credits, focusMax: VB.P.focusMax, echoes: VB.G.journal.stats.echoes, crates: VB.G.journal.stats.crates, flags: VB.G.flags.finds.slice() }));
  p.ok(await isFound(echo), `echo ${echo} still collected after reload`);
  p.ok(await isFound(crate), `crate ${crate} still collected after reload`);
  p.ok(reloaded.credits === afterCrate.credits, `credits kept after reload (${reloaded.credits})`);
  p.ok(reloaded.focusMax === afterEcho.focusMax, `max focus bonus kept after reload (${reloaded.focusMax})`);
  p.ok(reloaded.echoes === afterCrate.echoes && reloaded.crates === afterCrate.crates, 'journal counts kept after reload');
  p.ok(reloaded.flags.includes(echo) && reloaded.flags.includes(crate), 'G.flags.finds holds both ids');
  const hidden = await p.evaluate(async ([a, b]) => { const F = await import('/js/finds.js'); const v = id => F.finds().find(f => f.id === id)?.found; return v(a) && v(b); }, [echo, crate]);
  p.ok(hidden, 'collected finds are not offered again');
});
