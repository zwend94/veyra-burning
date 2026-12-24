require('./lib.cjs').run(async p => { // named characters can be talked to: stand beside them, press E, a dialog opens with their name
const cast = [['collegium', 'oriel', 'Dean Oriel'], ['keelside', 'brisk', 'Auntie Brisk'], ['keelside', 'ames', 'Purser Ames']];
for (const [place, id, name] of cast) {
  await p.go(pl => VB.spawnAt(pl), place);
  await p.sim(.6); // let the crowd build the district and the player land
  const at = await p.go(id => {
    const n = VB.G.npcs[id];
    if (!n) return null;
    VB.P.body.p.set(n.pos.x + Math.sin(n.yaw) * 1.2, n.pos.y + .1, n.pos.z + Math.cos(n.yaw) * 1.2);
    return { x: n.pos.x, z: n.pos.z, zone: n.zone, here: VB.G.zone === n.zone };
  }, id);
  if (!at) { p.ok(false, `${id} is in the ${place} district`); continue; }
  p.ok(at.here, `${id} is in the zone the player is in (${place})`);
  await p.sim(.3);
  const prompt = await p.evaluate(() => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') || '');
  p.ok(prompt.includes(`Talk to ${name}`), `near ${id}, the prompt reads "Talk to ${name}" (got "${prompt}")`);
  for (let i = 0; i < 4; i++) { await p.keyboard.press('e'); await p.sim(.2); if (await p.evaluate(() => VB.ui.isOpen())) break; }
  await p.sim(.3);
  const dlg = await p.evaluate(() => ({ open: VB.ui.isOpen(), h2: document.querySelector('.talk h2')?.textContent || '' }));
  p.ok(dlg.open && dlg.h2 === name, `pressing E talks to ${id}: dialog open with "${dlg.h2}"`);
  await p.evaluate(() => VB.ui.close());
  await p.sim(.5);
}
}).catch(e => { console.log(e); process.exit(1); });
