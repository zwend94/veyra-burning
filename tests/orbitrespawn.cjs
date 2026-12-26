// Orbit checkpoint regression. Shortcuts: start at Long Patience and call the respawn
// handler directly. The campaign job separately checks the assault by player input.
require('./lib.cjs').run(async page => {
  const checkpoints = await page.evaluate(() => {
    const { G, spawnAt } = VB;
    const active = () => G.ents.filter(entity => entity.kind === 'sub' && entity.alive);
    const inspect = () => {
      const parts = active();
      const registered = Object.values(VB.caps).flatMap(cap => cap.subs ?? []).filter(part => part.alive);
      return {
        parts: parts.length,
        turrets: parts.filter(part => part.type === 'turret').length,
        detached: parts.filter(part => !registered.includes(part)).length,
        ship: G.vehicles.filter(vehicle => vehicle.owned && vehicle.zone === 'space').length,
        zone: G.zone,
      };
    };
    spawnAt('patience');
    const result = [inspect()];
    for (let i = 0; i < 2; i++) {
      G.api.respawn();
      result.push(inspect());
    }
    return result;
  });
  const [first, ...after] = checkpoints;
  page.ok(first.turrets > 0 && first.parts > first.turrets, 'orbital facilities have active defensive subsystems');
  page.ok(after.every(state => state.zone === 'space' && state.ship === 1), 'respawn leaves one player ship on the orbital checkpoint');
  page.ok(checkpoints.every(state => state.parts === first.parts && state.turrets === first.turrets && !state.detached),
    'respawning never duplicates capital subsystems or turrets ' + JSON.stringify(checkpoints));
}).catch(error => { console.log(error); process.exit(1); });
