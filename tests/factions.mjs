// Faction membership, ranks, consequences and their merchant effects, without a browser:
// node tests/factions.mjs (prints ok or FAIL lines, exits 1 on failure)
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G } = await import('../js/core.js');
const R = await import('../js/rpg.js');
const K = await import('../js/merchants.js');
const C = await import('../js/commerce.js');
const F = await import('../js/factions.js');

let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const reset = ({ story = 2, credits = 5000, level = 1 } = {}) => {
  Object.assign(G, { mode: 'foot', flags: {}, cargo: {}, mods: [], credits, story, joined: story >= 2, ship: 'kestrel', fleet: {} });
  delete G.shopPeriod;
  R.rpgLoad(undefined); R.rpgState().bag = []; R.rpgState().level = level;
};
const stand = (f, v) => { R.rpgState().standing[f] = v; };
const standing = f => R.rpgState().standing[f];
const owned = id => R.rpgState().inventory.filter(i => i.id === id).length;

// ---------------------------------------------------------------- the four factions
check('four factions, each complete', F.IDS.join() === 'kindling,dominion,syndicate,traders' && F.IDS.every(f => { const d = F.FACTION[f]; return d.name && d.rep && d.repName && d.place && d.idea && d.divisions && d.ranks.length === 4; }));

// ---------------------------------------------------------------- joining
reset({ story: 0 });
check('a new game has no memberships', F.members().length === 0 && F.IDS.every(f => F.rankOf(f) === 0));
check('reading factions writes nothing to the save', !('fac' in G.flags));
stand('kindling', 20);
check('the Kindling wait for the campaign', !!F.joinBlock('kindling') && !F.join('kindling').ok && F.rankOf('kindling') === 0);
reset();
check('standing short of the terms is refused', !!F.joinBlock('kindling') && !F.join('kindling').ok);
stand('kindling', 10);
check('joining at the terms gives rank 1', F.join('kindling').ok && F.rankOf('kindling') === 1);
check('joining twice is refused', !F.join('kindling').ok);
stand('dominion', 20);
check('Dominion and Kindling exclude each other', !!F.joinBlock('dominion') && !F.join('dominion').ok);
stand('syndicate', 12); stand('traders', 12);
check('a second membership is allowed', F.join('syndicate').ok && F.members().length === 2);
check('a third is refused', !!F.joinBlock('traders') && !F.join('traders').ok);
reset();
stand('dominion', -10);
check('the Dominion takes anyone not yet against it', F.join('dominion').ok);
check('and advances them some standing', standing('dominion') === 5, `${standing('dominion')}`);
F.leave('dominion'); stand('dominion', 30); F.join('dominion');
check('but not twice', standing('dominion') === 30);
reset();
stand('dominion', -11);
check('but not someone who is', !F.join('dominion').ok);

// ---------------------------------------------------------------- ranks and rewards
reset(); stand('kindling', 30); F.join('kindling');
check('promotion needs service', !F.canPromote('kindling') && !F.promote('kindling').ok);
F.serve('kindling'); F.serve('kindling');
check('rank 2 at standing 25 and service 2', F.canPromote('kindling'));
const before = G.credits;
check('promotion pays its reward', F.promote('kindling').ok && F.rankOf('kindling') === 2 && G.credits > before && owned('kin_jacket') === 1);
check('what the next rank needs is listed', F.needs('kindling').some(n => n.key === 'service' && n.need === 5 && n.have === 2 && !n.ok) && F.needs('kindling').some(n => n.key === 'level' && n.need === 6));
stand('kindling', 50); for (let i = 0; i < 3; i++) F.serve('kindling');
check('rank 3 needs level 6', !F.canPromote('kindling'));
R.rpgState().level = 6;
check('rank 3 at level 6', F.promote('kindling').ok && F.rankOf('kindling') === 3);
stand('kindling', 70); R.rpgState().level = 12; for (let i = 0; i < 4; i++) F.serve('kindling');
check('Kindling rank 4 waits for the arc', !F.canPromote('kindling') && F.needs('kindling').some(n => n.key === 'arc' && !n.ok));
G.flags.arc = { kin: { end: 'council' } };
check('rank 4 after the arc', F.promote('kindling').ok && F.rankOf('kindling') === 4 && !F.canPromote('kindling') && F.needs('kindling').length === 0);
reset({ level: 20 }); stand('traders', 80); F.join('traders'); for (let i = 0; i < 9; i++) F.serve('traders');
F.promote('traders'); F.promote('traders'); F.promote('traders');
check('other factions reach rank 4 without an arc', F.rankOf('traders') === 4);
reset(); F.serve('syndicate');
check('service counts only for members', !G.flags.fac?.service?.syndicate);

// ---------------------------------------------------------------- leaving, rejoining, expulsion
reset(); stand('kindling', 60); F.join('kindling'); F.serve('kindling'); F.serve('kindling'); F.promote('kindling');
const paid = G.credits, was = standing('kindling');
check('leaving costs 20 standing and the service', F.leave('kindling').ok && F.rankOf('kindling') === 0 && standing('kindling') === was - 20 && !G.flags.fac.service.kindling);
check('leaving what you never joined is refused', !F.leave('traders').ok);
stand('kindling', 29);
check('a deserter needs standing 30', !F.join('kindling').ok);
stand('kindling', 30);
check('and is taken back at 30', F.join('kindling').ok);
F.serve('kindling'); F.serve('kindling'); F.promote('kindling');
check('a rank reward is paid once only', F.rankOf('kindling') === 2 && G.credits === paid && owned('kin_jacket') === 1);
stand('kindling', -14);
check('a member above -15 stays', F.reconcile().length === 0 && F.rankOf('kindling') === 2);
stand('kindling', -15);
check('at -15 a member is expelled, once', F.reconcile().length === 1 && F.rankOf('kindling') === 0 && F.reconcile().length === 0 && G.flags.fac.out.kindling === 'expelled');

// ---------------------------------------------------------------- hostility and amends
reset({ credits: 2000 }); stand('syndicate', -49);
check('wary is not hostile', !F.hostile('syndicate') && !F.amends('syndicate').ok);
stand('syndicate', -60);
const cost = F.amendsCost('syndicate'), others = standing('kindling');
check('amends cost credits and lift hostility to -40 alone', cost > 0 && F.hostile('syndicate') && F.amends('syndicate').ok && G.credits === 2000 - cost && standing('syndicate') === -40 && standing('kindling') === others);
reset({ credits: 10 }); stand('syndicate', -60);
check('amends are refused when broke, and nothing changes', !F.amends('syndicate').ok && G.credits === 10 && standing('syndicate') === -60);

// ---------------------------------------------------------------- perks and pay
reset({ level: 20 }); stand('kindling', 80); G.flags.arc = { kin: { end: 'council' } };
const regen = R.stat('shipRegen'), rack = R.stat('missileCount');
F.join('kindling');
check('rank 1 has no perk', R.stat('shipRegen') === regen);
F.serve('kindling'); F.serve('kindling'); F.promote('kindling');
check('rank 2 perk', R.stat('shipRegen') > regen && R.stat('missileCount') === rack);
for (let i = 0; i < 3; i++) F.serve('kindling'); F.promote('kindling');
check('rank 3 perk', R.stat('missileCount') === rack + 1);
F.leave('kindling');
check('perks end with membership', R.stat('shipRegen') === regen && R.stat('missileCount') === rack);
reset();
check('a free agent earns a tenth more', F.jobBonus(200) === 20);
stand('traders', 12); F.join('traders');
check('a member does not', F.jobBonus(200) === 0);
reset({ story: 1 });
check('no free agent rate before the factions open', F.jobBonus(200) === 0);

// ---------------------------------------------------------------- greetings
reset();
check('a neutral stranger gets the usual line', F.greet('moth') === null && F.greet('marsh') === null);
for (const [v, key] of [[-60, 'hostile'], [-20, 'wary'], [20, 'trusted'], [70, 'sworn']]) {
  stand('syndicate', v);
  check(`Moth has a ${key} line`, typeof F.greet('moth') === 'string' && F.greet('moth') === F.FACTION.syndicate.lines[key]);
}
stand('syndicate', 20); F.join('syndicate');
check('a member is greeted by rank', F.greet('moth').includes(F.FACTION.syndicate.ranks[0]));

// ---------------------------------------------------------------- merchants
const line = (mid, key) => C.listing(mid).find(e => e.key === key);
reset({ credits: 100000 }); stand('syndicate', -60);
check('a hostile faction\'s shop refuses', line('moth', 'stim')?.ok === false && !C.buy('moth', 'stim').ok && !C.offers('moth').some(o => o.ok));
reset({ credits: 100000 });
const fair = line('sable', 'medkit').price;
stand('syndicate', -60);
const dear = line('sable', 'medkit');
R.rpgState().standing.syndicate = -49;
const wary = line('sable', 'medkit').price;
check('a hostile medic still serves, a quarter dearer', dear.ok && dear.price >= Math.floor(wary * 1.2), `${fair} ${wary} ${dear.price}`);
check('a campaign-essential shop is never shut', ['odessa', 'sable', 'quill', 'grist'].every(id => { for (const f of F.IDS) stand(f, -100); return C.listing(id).some(e => e.ok); }));
reset({ credits: 100000 }); stand('kindling', 30); F.join('kindling');
check('issue stock is for rank 2', line('quartermaster', 'kin_rack')?.ok !== true && !C.buy('quartermaster', 'kin_rack').ok);
F.serve('kindling'); F.serve('kindling'); F.promote('kindling'); R.rpgState().level = 30;
check('and sells to a member who holds it', C.buy('quartermaster', 'kin_rack').ok);
// owner's decision 2026-12-26: gear honestly come by is kept with its own numbers; membership perks and member stock end
{
  const rack = R.rpgState().inventory.find(i => i.id === 'kin_rack'), bare = R.stat('missileCount');
  const worn = R.equip(rack.uid), withRack = R.stat('missileCount'), regenIn = R.stat('shipRegen');
  F.leave('kindling');
  check('leaving keeps faction gear, worn, with its own numbers', !!worn && owned('kin_rack') === 1 && R.equippedItem(worn)?.id === 'kin_rack' && R.stat('missileCount') === withRack && withRack > bare, `${bare} ${withRack} ${R.stat('missileCount')}`);
  check('leaving ends the rank perk on top of it', R.stat('shipRegen') < regenIn, `${regenIn} ${R.stat('shipRegen')}`);
  check('leaving shuts the member stock', line('quartermaster', 'kin_rack')?.ok !== true && !C.buy('quartermaster', 'kin_rack').ok);
  stand('kindling', 40); F.join('kindling'); stand('kindling', -15);
  check('expulsion leaves the gear too', F.reconcile().length === 1 && F.rankOf('kindling') === 0 && owned('kin_rack') === 1 && R.stat('missileCount') === withRack);
}
check('every faction has gear to issue and to sell', F.IDS.every(f => { const d = F.FACTION[f]; return R.ITEMS[d.gear.issue] && R.ITEMS[d.gear.sold] && K.merchant(d.gear.seller).stock.some(e => e[0] === d.gear.sold && e[2]?.member?.[0] === f); }));
reset({ credits: 100000 });
const open = line('brannik', 'compass_pie').price;
stand('traders', 25); const trusted = line('brannik', 'compass_pie').price;
F.join('traders'); F.serve('traders'); F.serve('traders'); F.promote('traders');
check('a Factor pays less', line('brannik', 'compass_pie').price < trusted && trusted <= open, `${open} ${trusted} ${line('brannik', 'compass_pie').price}`);

// ---------------------------------------------------------------- junk in a save
reset();
for (const junk of [5, 'x', [], { in: 7, service: 'a', out: null }, { in: { kindling: 'high', nobody: 3 } }]) {
  G.flags.fac = junk;
  let ok = true;
  try { F.members(); F.rankOf('kindling'); F.greet('tamsin'); F.reconcile(); F.needs('kindling'); R.stat('shipRegen'); F.serve('kindling'); F.jobBonus(100); } catch { ok = false; }
  check(`junk ${JSON.stringify(junk)} is harmless`, ok && F.rankOf('kindling') === 0);
}

// ---------------------------------------------------------------- specialisation and level gates
reset({ level: 30 }); R.rpgState().points = 29;
// owner's decision 2026-12-26: faction text keeps the revelation order (docs/lore/STORY.md, the revelation matrix).
// Words that point at the water authority, the drains, the halls, the taken or the deep city's Floor stay out of player text.
{
  const fs = await import('node:fs');
  const files = ['factions', 'factionlife', 'kindling', 'tamsin', 'tierjobs', 'relations'].map(n => [n, fs.readFileSync(new URL(`../js/${n}.js`, import.meta.url), 'utf8')]);
  const said = src => (src.replace(/Math\.floor/g, '').replace(/^\s*\/\/.*$|\s\/\/ [^'`\n]*$/gm, '').match(/'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g) || []).join(' ');
  const banned = /\b(allocat\w*|meters?|metering|tithe|water authority|drains?|drown\w*|halls?|the taken|aquifer|damper|floor)\b/i;
  for (const [n, src] of files) { const hit = said(src).match(banned); check(`${n}.js player text keeps the revelation order`, !hit, hit?.[0]); }
}
check('no specialisation at the start', R.specialisation().tier === 0 && R.specialisation().hybrid === null);
const cool = R.stat('boostTime');
for (const id of ['frame', 'frame', 'frame', 'screen', 'screen']) R.learn(id);
check('five points are not yet a specialisation', !R.hasSpec('pilot') && R.stat('boostTime') === cool);
R.learn('screen');
check('six points make a specialist, with its perk', R.hasSpec('pilot') && R.specialisation().title === 'Pilot' && R.stat('boostTime') > cool);
for (const id of ['burn', 'burn', 'burn', 'rack', 'rack', 'rack']) R.learn(id);
check('twelve make a master', R.specialisation().tier === 2 && R.specialisation().title === 'Ace pilot');
for (const id of ['grip', 'grip', 'grip', 'sink']) R.learn(id);
check('two started trees make a hybrid', R.specialisation().hybrid?.join() === 'pilot,gunhand' && R.specialisation().title.includes('hybrid'));
check('hazard work opens at 6 and elite at 12', R.TIER_LEVEL.hz === 6 && R.TIER_LEVEL.el === 12);

process.exit(bad ? 1 : 0);
