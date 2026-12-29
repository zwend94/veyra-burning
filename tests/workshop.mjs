import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const W = await import('../js/workshop.js');
const { G } = await import('../js/core.js');
const F = await import('../js/stillblade-forms.js');
const R = await import('../js/rpg.js');
const check = (name, f) => { f(); console.log('ok  ' + name); };

// ---- generic service, exercised with a non-Stillblade category (armor dye)
const DYE = W.defineCatalog('armor-dye', [
  { id: 'plain', name: 'Plain' },
  { id: 'ochre', name: 'Ochre', fits: { slot: 'coat' }, req: { level: 3 }, cost: { credits: 50, mats: { scrap: 2 } } },
  { id: 'plate', name: 'Plate wash', fits: { slot: 'coat', tags: ['armored'] }, cost: { credits: 80 } },
], { free: 'plain' });
check('generic catalog rejects duplicate ids and an undefined free option', () => {
  assert.throws(() => W.defineCatalog('x', [{ id: 'a' }, { id: 'a' }]));
  assert.throws(() => W.defineCatalog('x', [{ id: 'a' }], { free: 'b' }));
});
check('generic compatibility, requirements and resources are validated without mutation', () => {
  const st = W.normalize(DYE, null), wallet = { credits: 100, cargo: { scrap: 2 } };
  assert.deepEqual(st, { owned: ['plain'], selected: 'plain' });
  assert.equal(W.quote(DYE, st, 'ochre', { wallet, target: { slot: 'visor' }, ctx: { level: 5 } }).why, 'Does not fit this equipment');
  assert.equal(W.quote(DYE, st, 'ochre', { wallet, target: { slot: 'coat' }, ctx: { level: 1 } }).why, 'Level 3');
  assert.equal(W.quote(DYE, st, 'plate', { wallet, target: { slot: 'coat' } }).ok, false);
  assert.equal(W.quote(DYE, st, 'nope', { wallet }).why, 'Unknown option');
  assert.equal(W.quote(DYE, st, 'ochre', { wallet: { credits: 10, cargo: { scrap: 2 } }, target: { slot: 'coat' }, ctx: { level: 3 } }).why, 'Not enough credits');
  assert.equal(W.quote(DYE, st, 'ochre', { wallet: { credits: 100, cargo: {} }, target: { slot: 'coat' }, ctx: { level: 3 } }).why, 'Needs 2 scrap');
  assert.deepEqual(wallet, { credits: 100, cargo: { scrap: 2 } }); assert.deepEqual(st.owned, ['plain']);
});
check('generic purchase is atomic and never charges twice', () => {
  const st = W.normalize(DYE, null), wallet = { credits: 100, cargo: { scrap: 2 } }, o = { wallet, target: { slot: 'coat' }, ctx: { level: 3 } };
  assert.equal(W.purchase(DYE, st, 'ochre', o).ok, true);
  assert.deepEqual(wallet, { credits: 50, cargo: {} }); assert.deepEqual(st.owned, ['plain', 'ochre']);
  assert.equal(W.purchase(DYE, st, 'ochre', o).ok, false); assert.equal(wallet.credits, 50);
  assert.equal(W.grant(DYE, st, 'plate'), true); assert.equal(W.grant(DYE, st, 'plate'), false);
  assert.equal(W.select(DYE, st, 'ochre'), true); assert.equal(W.select(DYE, W.normalize(DYE, null), 'ochre'), false);
});
check('hostile or stale saved tables are repaired', () => {
  for (const t of [undefined, [], 'x', { owned: 7, selected: 3 }, { owned: ['ghost', 'ochre', 4], selected: 'ghost' }]) {
    const n = W.normalize(DYE, t); assert.ok(n.owned.includes('plain') && n.owned.includes(n.selected));
  }
});

{
  const fs = await import('node:fs'), src = fs.readFileSync(new URL('../js/workshop.js', import.meta.url), 'utf8');
  check('js/workshop.js has no import statements (no rendering, campaign or category dependency)', () => assert.ok(!/^\s*import\b|\bimport\s*\(|require\(/m.test(src)));
  check('an option needing materials is refused, not half-charged, when the wallet has no cargo table', () => {
    const st = W.normalize(DYE, null), wallet = { credits: 500 };
    assert.equal(W.purchase(DYE, st, 'ochre', { wallet, target: { slot: 'coat' }, ctx: { level: 9 } }).ok, false); assert.deepEqual(wallet, { credits: 500 }); assert.deepEqual(st.owned, ['plain']);
  });
}

// ---- Stillblade as the first consumer
const fresh = (flags = {}, xp = 0) => { G.flags = { blade: 1, ...flags }; G.credits = 5000; G.cargo = { lumen: 10 }; R.rpgLoad({ xp }); };
check('opening colors: emerald player and crimson Malek, white core is independent of tier', () => {
  assert.equal(F.bladeColor().id, 'emerald'); assert.equal(F.OPENING.player, 0x39ff14); assert.equal(F.OPENING.malek, 0xff2020);
  assert.equal(F.BLADE_COLORS.length, 8);
  assert.deepEqual(F.BLADE_COLORS.map(c => c.id).sort(), ['amber', 'azure', 'crimson', 'cyan', 'emerald', 'silver', 'violet', 'viridian']);
  assert.ok(F.BLADE_COLORS.every(c => !('rarity' in c)));
});
check('new games start with emerald only; selection needs ownership', () => {
  fresh(); assert.equal(R.currentBladeColor().id, 'emerald');
  assert.equal(R.selectBladeColor('crimson'), false); assert.equal(R.selectBladeColor(3), false);
  assert.deepEqual(R.bladePalette().filter(c => c.owned).map(c => c.id), ['emerald']);
});
check('bench recipe buys a hue once, through the shared transaction, and selects it', () => {
  fresh({}, R.xpFor(12)); G.cargo = { lumen: 10 };
  const before = G.credits, c = R.craft('tone_azure');
  assert.equal(c.tone, 'azure'); assert.equal(R.currentBladeColor().id, 'azure'); assert.equal(G.credits, before - 450);
  assert.equal(R.canCraft('tone_azure').why, 'Already in your palette'); assert.equal(R.craft('tone_azure').ok, false); assert.equal(G.credits, before - 450);
  const lumen = G.cargo.lumen; G.credits = 1; assert.equal(R.craft('tone_silver').ok, false); assert.equal(G.cargo.lumen, lumen);
});
check('level gates apply; violet has no merchant recipe but a granted or legacy violet stays valid', () => {
  fresh(); assert.equal(R.canCraft('tone_crimson').ok, false);
  fresh({}, R.xpFor(20)); G.flags.hush = 1; assert.equal(R.canCraft('tone_violet').ok, false); assert.ok(!R.RECIPES.tone_violet);
  assert.equal(R.grantBladeColor('violet'), true); assert.equal(R.grantBladeColor('violet'), false); assert.equal(R.selectBladeColor('violet'), true);
  G.flags = JSON.parse(JSON.stringify(G.flags)); assert.equal(R.currentBladeColor().id, 'violet');
  fresh(); G.flags.stillblade = { colors: ['violet'], color: 'violet' }; assert.equal(R.currentBladeColor().id, 'violet');
});
check('mastery grants viridian exactly once', () => {
  fresh({}, R.xpFor(12)); const f = R.give('blade_frame_standard'); R.equip(f.uid);
  for (let i = 0; i < 400; i++) R.practiceBlade(); assert.equal(R.ownsBladeColor('viridian'), true);
  assert.equal(R.grantBladeColor('viridian'), false);
});
check('ownership and selection survive a save round trip; legacy index saves keep their tone', () => {
  fresh({}, R.xpFor(12)); R.craft('tone_azure');
  const flags = JSON.parse(JSON.stringify(G.flags)); G.flags = flags; assert.equal(R.currentBladeColor().id, 'azure'); assert.equal(R.ownsBladeColor('azure'), true);
  fresh(); R.rpgState().stats['blade.color'] = 1; delete G.flags.stillblade;
  assert.equal(R.currentBladeColor().id, 'cyan'); assert.equal(R.ownsBladeColor('amber'), true);
  fresh(); G.flags.stillblade = { colors: ['azure', 'ghost'], color: 'ghost' }; assert.equal(R.currentBladeColor().id, 'emerald'); assert.equal(R.ownsBladeColor('azure'), true);
});
check('tier names cover I to V and each tier has a frame', () => {
  assert.deepEqual(F.TIER_NAMES, ['Common', 'Uncommon', 'Rare', 'Exceptional', 'Legendary']);
  for (let t = 0; t < 5; t++) assert.ok(F.BLADE_FORMS.some(f => f.rarity === t), 'tier ' + t);
});
console.log('PASS workshop');
