// Live displays by ordinary input: walk up to the public board, read it, close it and carry on; then the traffic board over
// an orbital dock shows its own berths.    node tests/live-displays-browser.cjs [phone]
const { run } = require('./lib.cjs'); const phone = process.argv.includes('phone');
run(async p => {
  const at = await p.evaluate(async () => { const S = await import('/js/world-screens.js'), { placePlayer } = await import('/js/player.js'), { G, P } = VB; VB.spawnAt('halden', 'city'); for (let i = 0; i < 60 && !S.publicBoard(); i++) { B.sim(.3); await new Promise(r => setTimeout(r, 20)); } const b = S.publicBoard(); if (!b) return null;
    const s = G.places.find(q => q.id === b.place).spots.spawn, d = Math.hypot(s.x - b.pos.x, s.z - b.pos.z), x = b.pos.x + (s.x - b.pos.x) / d * 1.9, z = b.pos.z + (s.z - b.pos.z) / d * 1.9; placePlayer(x, b.pos.y, z, Math.atan2(b.pos.x - x, b.pos.z - z)); B.sim(.4); return { place: b.place, credits: G.credits, d: Math.hypot(P.pos.x - b.pos.x, P.pos.z - b.pos.z) }; });
  p.ok(at && at.d < 2.6, `a public board stands by the landing place ${JSON.stringify(at)}`); await p.waitForTimeout(500);
  const prompt = await p.evaluate(() => document.body.innerText.match(/Read the public board/i)?.[0]); p.ok(!!prompt, `the prompt names the board: ${prompt}`); await p.shot('live-board-' + (phone ? 'phone' : 'desktop'));
  if (phone) { const b = p.locator('.tb[data-act="act"]'); await b.tap(); } else await p.keyboard.press('KeyE');
  await p.evaluate(() => B.sim(.1)); await p.waitForTimeout(300); const open = await p.evaluate(() => ({ open: VB.ui.isOpen(), frozen: VB.G.frozen, text: document.querySelector('.sheet,.panel,[role=dialog]')?.innerText.slice(0, 80) }));
  p.ok(open.open && open.frozen, `it opens the missions list ${JSON.stringify(open)}`);
  if (phone) await p.getByRole('button', { name: /close|back/i }).first().tap(); else await p.keyboard.press('Escape');
  await p.waitForTimeout(300); const walk = await p.evaluate(() => { const { G, P } = VB, a = P.pos.clone(); B.key('KeyS', true); B.sim(1); B.key('KeyS', false); return { open: VB.ui.isOpen(), frozen: !!G.frozen, moved: P.pos.distanceTo(a) }; });
  p.ok(!walk.open && !walk.frozen && walk.moved > 1, `closing it hands control straight back ${JSON.stringify(walk)}`);
  const dock = await p.evaluate(async () => { const { G } = VB, L = await import('/js/live-displays.js'); G.story = 99; G.flags.orbit = 1; VB.spawnAt('cinder', 'space'); B.sim(1); const d = L.displays('space').find(q => q.id === 'dock:space:cinder'); if (!d) return null; const eye = d.pos.clone().addScaledVector(d.n, 30); for (let i = 0; i < 40; i++) L.updateLiveDisplays(.26, eye); VB.cam.position.copy(eye); VB.cam.position.y -= 6; VB.cam.lookAt(d.pos); VB.cam.updateMatrixWorld(); for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden'; VB.draw(); return { at: d.pos.toArray().map(Math.round), img: VB.renderer.domElement.toDataURL('image/jpeg', .9) }; });
  p.ok(!!dock, `an orbital dock has its traffic board ${JSON.stringify(dock?.at)}`); if (dock && process.env.VB_DOCK_SHOT) require('fs').writeFileSync(process.env.VB_DOCK_SHOT, Buffer.from(dock.img.split(',')[1], 'base64'));
}, phone ? { w: 844, h: 390, touch: true, tap: true } : { w: 1280, h: 720 });
