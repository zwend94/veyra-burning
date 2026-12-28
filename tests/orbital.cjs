// The Spindle's market row in a browser: fly up to a stall by input, read the board with E and close it, then see the signs and
// crates follow a price change and the daily display follow the date. The ship is put 260 m out to start; the approach is flown.
// node tests/orbital.cjs          pictures: tests/shots/orbital-*.png
const { run } = require('./lib.cjs');

run(async p => {
  // fly to the point by input until the prompt names what is wanted
  const approach = (who, want) => p.evaluate(async ([who, want]) => {
    const { G } = VB, M = await import('/js/orbitmarket.js'), L = M.layout(), at = who === 'daily' ? L.daily.handle : L.stalls.find(s => s.who === who).handle;
    VB.spawnAt('cinder'); B.sim(.5); const v = G.vehicles.find(v => v.owned && v.zone === 'space'); VB.enter(v); for (let i = 0; i < 80 && G.mode !== 'fly'; i++) B.sim(.25);
    v.pos.copy(at).add({ x: 0, y: 20, z: 260 }); v.q.set(0, 0, 0, 1); v.vel.set(0, 0, 0); B.sim(1.5);
    let i = 0; for (; i < 600 && !want.some(w => B.prompt().includes(w)); i++) { B.flyTo(at, v.pos.distanceTo(at) > 120 ? .3 : .12); B.sim(.1); if (i % 20 === 0) await new Promise(r => setTimeout(r)); }
    B.key('KeyW', false); B.key('KeyS', false);
    return { prompt: B.prompt(), dist: Math.round(v.pos.distanceTo(at)), steps: i };
  }, [who, want]);
  const sheet = () => p.evaluate(() => { const s = document.querySelector('.sheeted'); return s && { title: s.querySelector('h2').textContent, cards: [...s.querySelectorAll('.card')].map(c => c.dataset.who), on: s.querySelector('.card.on')?.dataset.who || null, text: s.innerText.replace(/\s+/g, ' ') }; });
  const market = () => p.evaluate(async () => (await import('/js/orbitmarket.js')).state());

  const a = await approach('cobb', ['Read the Keelside prices']);
  p.ok(a.prompt.includes('Read the Keelside prices'), `flown up to the Keelside stall ${JSON.stringify(a)}`);
  const m = await market();
  p.ok(m.visible && m.signs.length === 7 && m.signs[5][0] === 'Keelside' && m.signs[6][0] === "Today's stock", `seven signs are drawn ${JSON.stringify(m.signs.map(s => s[0]))}`);
  const money = await p.evaluate(() => VB.G.credits);
  await p.evaluate(() => { B.tap('KeyE'); B.sim(.2); }); await p.waitForSelector('.sheeted .card', { timeout: 5000 });
  const s = await sheet();
  p.ok(s && s.title === 'Spindle market board' && s.cards.length === 6 && s.on === 'cobb' && s.cards[0] === 'cobb', `E opens the board on Keelside, all six markets listed ${JSON.stringify(s && { on: s.on, cards: s.cards })}`);
  await p.shot('orbital-board');
  await p.evaluate(() => B.tap('Escape')); await p.waitForTimeout(100);
  const after = await p.evaluate(() => ({ open: !!document.querySelector('.sheeted'), credits: VB.G.credits, frozen: VB.G.frozen, mode: VB.G.mode }));
  p.ok(!after.open && !after.frozen && after.mode === 'fly' && after.credits === money, `closing it goes back to flying, with nothing bought ${JSON.stringify(after)}`);

  const first = (await market()).shown;
  const moved = await p.evaluate(async () => { const E = await import('/js/economy.js'), M = await import('/js/orbitmarket.js'); const was = M.state().signs[5].slice(); for (let i = 0; i < 16; i++) { E.bought(VB.G.flags, 'cobb', 'coolant'); E.bought(VB.G.flags, 'cobb', 'lumen'); } B.sim(1.5); return { was, now: M.state().signs[5], shown: M.state().shown }; });
  p.ok(moved.shown !== first && JSON.stringify(moved.was) !== JSON.stringify(moved.now), `the Keelside sign and crates follow its prices ${JSON.stringify([moved.was, moved.now])}`);

  const b = await approach('daily', ["Read today's market board"]);
  p.ok(b.prompt.includes("Read today's market board"), `flown up to the daily display ${JSON.stringify(b)}`);
  const today = (await market()).signs[6][1];
  const next = await p.evaluate(async () => { const M = await import('/js/orbitmarket.js'), now = Date.now.bind(Date); Date.now = () => now() + 864e5; B.sim(1.5); return M.state().signs[6][1]; });
  p.ok(next && next !== today, `the display changes with the day: ${today}, then ${next}`);

  // pictures, from the player's ship: the whole row, one stall, the display
  for (const [name, off, to] of [['row', [0, 60, 470], [0, 30, 0]], ['stall', [50, 35, 110], [0, 20, 0]], ['display', [30, 30, 105], [0, 18, 0]]]) {
    await p.evaluate(async ([name, off, to]) => {
      const M = await import('/js/orbitmarket.js'), L = M.layout(), { G } = VB, v = G.veh, s = name === 'display' ? L.daily : L.stalls[name === 'stall' ? 5 : 2], x = name === 'row' ? L.daily.x : s.x;
      v.pos.set(x + off[0], s.y + off[1], s.z + off[2]); const eye = v.pos.clone(), look = eye.clone().set(x + to[0], s.y + to[1], s.z + to[2]);
      v.q.setFromRotationMatrix(v.group.matrixWorld.clone().lookAt(eye, look, eye.clone().set(0, 1, 0))); v.vel.set(0, 0, 0); v.thr = 0; B.sim(2);
      for (const e of document.querySelectorAll('.toast,.banner,.radio')) e.style.display = 'none';
    }, [name, off, to]);
    await p.shot('orbital-' + name);
  }
  // the row at the two lower graphics settings, which drop the bloom and the extra passes
  for (const q of [1, 0]) {
    const lit = await p.evaluate(q => {
      VB.G.quality = q; VB.remake(); B.sim(.5); VB.draw();
      const c = document.createElement('canvas'); c.width = 64; c.height = 36; const x = c.getContext('2d'); x.drawImage(VB.renderer.domElement, 0, 0, 64, 36);
      const d = x.getImageData(0, 0, 64, 36).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2]; return Math.round(sum / (64 * 36 * 3));
    }, q);
    p.ok(lit > 8, `quality ${q} draws the display (mean brightness ${lit})`); await p.shot('orbital-quality' + q);
  }
}, { w: 960, h: 540, dpr: 2 });
