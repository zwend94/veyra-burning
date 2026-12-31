// Node check for the fleet logic (no browser): fittings and the numbers they give, save cleaning and migration, custom paint builds.
// node tests/fleet.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { return s === 'three' ? { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true } : next(s, c); }`));
const F = await import(new URL('js/fleet.js', root));
const { VEH, PAINT, buildShip } = await import(new URL('js/ships.js', root));
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const near = (a, b) => Math.abs(a - b) < 1e-9;

// stock: same numbers the flight code used before fleets
const k0 = F.spec(VEH.kestrel, null), k1 = F.spec(VEH.kestrel, F.blank());
ok(k0.max === 95 && k0.hull === 120 && k0.gun.cd === .105 && k0.gun.n === 1 && k0.boostTime === 6.5 && k0.regen === .11 && k0.patch === .5, 'stock kestrel matches the old hard-coded numbers');
ok(JSON.stringify(k0) === JSON.stringify(k1), 'stock fitting changes nothing');
ok(F.spec(VEH.mule, null).gun.n === 2 && F.spec(VEH.stiletto, null).gun.n === 1, 'mule still fires two bolts per shot');
const r0 = F.rating(k0, { laser: 0, engine: 0, shield: 0, missile: 0 });
ok(r0.dps === Math.round(11 / .105) && r0.hold === 12 && r0.range === 1400, 'stock rating: dps, hold, reach');
ok(F.rating(k0, { laser: 1, engine: 1, shield: 1, missile: 1 }).hull === Math.round(120 * 1.2), 'workshop tiers fold into the rating');

// every module changes the numbers it says it does
const fit = mods => ({ ...F.blank(), mods: { ...F.STOCK, ...mods } });
for (const [id, m] of Object.entries(F.MODS)) {
  const s = F.spec(VEH.kestrel, fit({ [m.slot]: id }));
  if (!m.price) { ok(JSON.stringify(s) === JSON.stringify(k0), `${id} is stock`); continue; }
  const keys = [...Object.keys(m.mul), ...Object.keys(m.add)];
  ok(keys.every(k => near(s[k], m.mul[k] ? k0[k] * m.mul[k] : k0[k] + m.add[k])) && (!m.gun || s.gun.cd === m.gun.cd), `${id} applies ${[...keys, ...(m.gun ? ['gun'] : [])].join(', ')}`);
}
ok(F.spec(VEH.mule, fit({ weapon: 'flak' })).gun.n === 6, 'flak on the twin-gun mule fires six pellets');
ok(F.spec(VEH.mule, null).hold === 6 && F.rating(F.spec(VEH.mule, fit({ utility: 'cargo' }))).hold === 26, 'mule hold 18, 26 with a cargo pod');
const two = F.spec(VEH.kestrel, fit({ engine: 'sprint', armour: 'plating' }));
ok(near(two.accel, 2.2 * 1.12 * .9) && near(two.max, 95 * 1.08) && near(two.hull, 180), 'modules in different slots stack');
for (const id of ['needle', 'lance', 'flak']) { const r = F.rating(F.spec(VEH.kestrel, fit({ weapon: id }))); ok(r.dps > 85 && r.dps < 130, `${id} damage per second ${r.dps} stays near stock ${r0.dps}`); }

// cleaning: bad fittings fall back to stock, never throw
const c = F.cleanShip({ preset: 3, pattern: 99, colors: [1, 2], mods: { weapon: 'lance', engine: 'pulse', armour: 'nope', utility: 'cargo' }, wear: 4 }, ['cargo']);
ok(c.preset === 3 && c.pattern === 0 && c.colors === null && c.mods.weapon === 'pulse' && c.mods.engine === 'drive' && c.mods.armour === 'guard' && c.mods.utility === 'cargo' && !('wear' in c), 'cleanShip drops locked, wrong-slot and unknown values');
ok(F.cleanShip(null).mods.weapon === 'pulse' && F.cleanShip([1, 2]).preset === 0 && F.cleanShip('x', [], 2).preset === 2, 'cleanShip survives junk');
ok(JSON.stringify(F.cleanMods(['lance', 'lance', 'pulse', 7, 'zzz', 'cargo'])) === '["lance","cargo"]', 'cleanMods keeps known bought modules once');
ok(JSON.stringify(F.cleanMods('x')) === '[]', 'cleanMods survives junk');

// save upgrade: the same function the game loads slots with
const { upgrade: up2 } = await import(new URL('js/saves.js', root));
const upgrade = o => up2(o, VEH);
const old = { v: 2, story: 3, step: 1, credits: 5000, owned: ['kestrel', 'mule'], ship: 'mule', paint: 2, upgrades: { laser: 1 }, flags: {}, cargo: {} };
const up = upgrade(old);
ok(up && up.fleet.kestrel.preset === 2 && up.fleet.mule.preset === 2 && up.fleet.mule.mods.weapon === 'pulse' && Array.isArray(up.mods) && !up.mods.length, 'a pre-fleet save keeps its paint on every owned ship, stock modules');
ok(upgrade({ story: 0 })?.fleet.kestrel?.preset === 0, 'a format 1 save gets a kestrel fitting');
const now = { ...old, mods: ['lance', 'bogus'], fleet: { mule: { preset: 1, pattern: 2, colors: [0xe8dcc0, 0x2b6e73, 0xe0622d], mods: { weapon: 'lance', utility: 'rack' } }, lancet: { preset: 4 } } };
const u2 = upgrade(JSON.parse(JSON.stringify(now)));
ok(u2.fleet.mule.mods.weapon === 'lance' && u2.fleet.mule.mods.utility === 'bay' && u2.fleet.mule.colors[1] === 0x2b6e73 && u2.fleet.mule.pattern === 2, 'a fleet save round-trips; a module never bought is not fitted');
ok(!u2.fleet.lancet && u2.fleet.kestrel.preset === 2 && JSON.stringify(u2.mods) === '["lance"]', 'fittings for unowned ships dropped, owned ones filled in');
ok(upgrade({ ...old, owned: ['nope'] }) === null && upgrade({ ...old, fleet: 'junk' })?.fleet.mule, 'bad owned list still rejects; a junk fleet is rebuilt');
const g = { paint: 3 }; const f1 = F.fitOf(g, 'stiletto');
ok(f1.preset === 3 && g.fleet.stiletto === f1 && Array.isArray(g.mods) && F.fitOf(g, 'stiletto') === f1, 'fitOf makes a fitting on first use from the current paint');

// paint: presets build exactly as before, custom schemes are cached and bounded
const a = buildShip('kestrel', { paint: 2 }), b = buildShip('kestrel', F.look(F.blank(2)));
ok(a.children[0].geometry === b.children[0].geometry, 'preset paint reuses the old cached geometry');
const lk = { paint: 0, colors: [0x8e2a2e, 0xe6e4dc, 0xd9a441], pattern: 3 }, c1 = buildShip('stiletto', lk), c2 = buildShip('stiletto', lk);
ok(c1.children[0].geometry === c2.children[0].geometry && c1.children[0].geometry !== buildShip('stiletto', { paint: 0 }).children[0].geometry, 'custom scheme cached and distinct from the preset');
const col = c1.children[0].geometry.attributes.color.array; let red = 0; for (let i = 0; i < col.length; i += 3) if (col[i] > col[i + 1] * 2 && col[i] > .1) red++;
ok(red > 20, 'custom primary colour reaches the hull');
let disposed = 0; c1.children[0].geometry.addEventListener('dispose', () => disposed++);
for (let i = 0; i < 20; i++) buildShip('wasp', { colors: [i * 4000, 0x2b6e73, 0xe0622d] });
ok(disposed === 1, 'old custom schemes are dropped past the cache limit');
for (const p of F.PATTERNS) ok(p[1].length === 4 && p[1].every(i => i >= 0 && i < 4), `pattern ${p[0]} maps four roles`);
ok(PAINT.length === 5, 'five factory schemes');
for (const t of ['kestrel', 'stiletto', 'mule', 'heron']) {
  const m = buildShip(t, { paint: 1 }), l = m.children[0].geometry, tris = (l.attributes.position.count + m.children[1].geometry.attributes.position.count) / 3; l.computeBoundingBox();
  ok(tris < 6000 && Math.abs(l.boundingBox.min.y + VEH[t].rest) < .05 && l.boundingBox.min.y >= -VEH[t].r * .55 - .01, `${t}: ${tris} triangles, rests on its skids`);
}
ok(VEH.heron.price > 0 && VEH.heron.space && VEH.heron.guns.length === 2, 'heron is for sale and armed');
// No new actual hull is introduced: a disposable catalogue entry exercises
// the future faction offer using the same acquisition path as the live hangar.
const defs = { ...VEH, fixture: { ...VEH.heron, price: 500,
  sale: { facilities: ['test-orbit/station'], access: { faction: 'traders', minRank: 2, minStanding: 15 } } } };
const who = { credits: 1000, owned: ['kestrel'], ship: 'kestrel', paint: 2,
  flags: { fac: { in: { traders: 1 } } }, rpg: { standing: { traders: 20 } } };
const facility = { zone: 'test-orbit', id: 'station' };
ok(!F.shipOffer(who, defs, 'fixture', { ...facility, zone: 'other' }).listed &&
  !F.buyHull(who, defs, 'fixture', facility).ok && who.credits === 1000 && !who.fleet,
  'wrong orbit and insufficient faction rank cannot charge or grant a hull');
who.flags.fac.in.traders = 2; who.rpg.standing.traders = 14;
ok(!F.buyHull(who, defs, 'fixture', facility).ok && who.credits === 1000, 'standing gate denies purchase without side effects');
who.rpg.standing.traders = 15;
ok(!F.buyHull(who, defs, 'fixture', facility, () => NaN).ok && who.credits === 1000, 'bad price cannot charge');
const bought = F.buyHull(who, defs, 'fixture', facility, () => 550);
ok(bought.ok && who.credits === 450 && who.fleet.fixture.preset === 2 && who.ship === 'kestrel',
  'qualified purchase charges exact quote once, creates fitting, and leaves active ship on pad');
ok(!F.buyHull(who, defs, 'fixture', facility, () => 1).ok && who.credits === 450 &&
  who.owned.filter(k => k === 'fixture').length === 1, 'repeat purchase cannot debit or duplicate ownership');
ok(F.shipOffer({ credits: 1e6, owned: [] }, defs, 'heron', null).ok,
  'existing public hull remains available to independent pilots');

// the expanded catalogue: every category filled, every fitting does something, hull limits hold
const paid = Object.entries(F.MODS).filter(([, m]) => m.price);
ok(paid.length >= 32 && Object.keys(F.SLOTS).every(k => paid.filter(([, m]) => m.slot === k).length >= (k === 'shield' ? 2 : 6)), `${paid.length} purchasable fittings across ${Object.keys(F.SLOTS).length} categories`);
ok(new Set(Object.values(F.MODS).map(m => m.name)).size === Object.keys(F.MODS).length, 'fitting names are unique');
const hullFor = m => ['kestrel', 'stiletto', 'mule', 'heron'].find(t => F.fitsHull(m, t));
const idle = paid.filter(([id, m]) => { const t = hullFor(m), a = F.rating(F.spec(VEH[t], null)), b = F.rating(F.spec(VEH[t], fit({ [m.slot]: id }))); return JSON.stringify(a) === JSON.stringify(b); });
ok(!idle.length, 'every purchasable fitting changes a number a pilot can see ' + idle.map(([id]) => id).join());
ok(paid.every(([, m]) => Object.keys({ ...m.mul, ...m.add }).every(k => Number.isFinite(k0[k]))), 'no fitting writes a number the flight model does not have');
const guns = paid.filter(([, m]) => m.gun).map(([id]) => [id, F.rating(F.spec(VEH.kestrel, fit({ weapon: id }))).dps]);
ok(guns.every(([, d]) => d >= 80 && d <= 135), 'gun damage per second stays in one band ' + JSON.stringify(guns));
ok(F.cleanShip({ mods: { armour: 'bulwark' } }, ['bulwark'], 0, 'stiletto').mods.armour === 'guard' && F.cleanShip({ mods: { armour: 'bulwark' } }, ['bulwark'], 0, 'mule').mods.armour === 'bulwark', 'a fitting that does not mount on a hull falls back to stock');
ok(F.cleanShip({ mods: { weapon: 'lance' } }, ['lance']).mods.shield === 'barrier', 'an old four-slot fitting fills the new slots with stock');

ok(F.yardTypes(VEH).every(t => F.YARDS[F.HULL_YARD[t]]), 'every hull on sale names its building yard');
ok(F.plumeColor('mule') !== F.plumeColor('kestrel') && F.plumeColor('kestrel', 'sprint') !== F.plumeColor('kestrel') && F.plumeColor('kestrel', 'drive') === F.plumeColor('kestrel'), 'flame colour follows the yard and the fitted engine');
// fitted parts are visible: every gun has its own art, stock stays the stock model, and the budget holds
const { GUN_ART } = await import(new URL('js/ship-fittings-art.js', root));
ok(paid.filter(([, m]) => m.gun).every(([id]) => GUN_ART.includes(id)), 'every purchasable gun has a model');
ok(buildShip('kestrel', F.look(F.blank())).children[0].geometry === buildShip('kestrel').children[0].geometry, 'a stock fitting draws the stock model');
for (const t of ['kestrel', 'stiletto', 'mule', 'heron']) {
  const stock = buildShip(t).children[0].geometry;
  const worst = paid.filter(([, m]) => m.gun).map(([id]) => { const s = buildShip(t, { mods: { weapon: id, armour: 'ramprow', shield: 'deepwell', sensors: 'farscan' } }), g = s.children[0].geometry; g.computeBoundingBox();
    return { grew: g.attributes.position.count > stock.attributes.position.count, tris: (g.attributes.position.count + s.children[1].geometry.attributes.position.count) / 3, low: g.boundingBox.min.y }; });
  ok(worst.every(w => w.grew && w.tris < 7500 && w.low > -VEH[t].rest - .05), `${t}: fitted parts show, at most ${Math.max(...worst.map(w => w.tris))} triangles, nothing below the skids`);
}
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
