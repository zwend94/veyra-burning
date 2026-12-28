// The four factions: membership, ranks, what standing does and what it costs. Logic and words only,
// so it runs under Node (tests/factions.mjs). Reputation is rpg.js standing; membership is G.flags.fac.
import { G, clamp } from './core.js';
import * as R from './rpg.js';
import { grant, spend } from './commerce.js';

export const IDS = R.FACTIONS;
export const MAXMEMBER = 2, REJOIN = 30, EXPEL = -15, HOSTILE = -50, AMENDS_TO = -40;
const EXCLUDES = { kindling: 'dominion', dominion: 'kindling' };
// what ranks 2, 3 and 4 ask, beyond the joining terms
const STEPS = [null, { stand: 25, service: 2 }, { stand: 45, service: 5, level: 6 }, { stand: 65, service: 9, level: 12 }];
const PAY = [0, 0, 200, 600, 1500];

export const FACTION = {
  kindling: {
    name: 'The Kindling', short: 'Kindling', rep: 'tamsin', repName: 'Tamsin', place: 'halden', seat: 'Halden and the Long Patience',
    idea: 'Take the lid off the world, then argue about who governs what is under it.',
    divisions: 'Commander Varro\'s war against Tamsin Ruddock\'s city.',
    ranks: ['Volunteer', 'Cell hand', 'Cell lead', 'Lamplighter'],
    join: { stand: 10, story: 2 },
    perks: { 2: { shipRegen: .2 }, 3: { missileCount: 1 } }, perkText: ['Shield regeneration', 'One more missile'],
    gear: { issue: 'kin_jacket', sold: 'kin_rack', seller: 'quartermaster' },
    lines: {
      hostile: 'You have nerve, standing here. Say what you want and keep your hands out.',
      wary: 'We are being careful around you. You know why.',
      trusted: 'You have done right by us. I noticed, which is unusual.',
      sworn: 'People say your name in the cells as if it settles things. Try to deserve that.',
      member: 'Good. One of ours.',
    },
  },
  dominion: {
    name: 'The Dominion liaison office', short: 'Dominion', rep: 'hale', repName: 'Inspector Hale', place: 'court', seat: 'The Court',
    idea: 'Order is paperwork done properly. Someone has to do it.',
    divisions: 'The Court and the offices under it, each sure the others report to it.',
    ranks: ['Registered asset', 'Licensed contractor', 'Warranted agent', 'Liaison'],
    join: { stand: -10, advance: 15 },
    perks: { 2: { shipShield: .1 }, 3: { dmgTaken: -.08 } }, perkText: ['Stronger ship shields', 'You take less from every hit'],
    gear: { issue: 'dom_visor', sold: 'dom_coat', seller: 's_ward' },
    lines: {
      hostile: 'There is a form with your face on it. I have not filed it yet. Consider why.',
      wary: 'Your name came up this week. Twice. Keep your visit short.',
      trusted: 'A useful citizen. We keep a short list of those. It is very short.',
      sworn: 'Sit. People of your standing are not made to queue.',
      member: 'Licence in order. How pleasant.',
    },
  },
  syndicate: {
    name: 'The Sump Syndicate', short: 'Syndicate', rep: 'moth', repName: 'Moth', place: 'sump', seat: 'Moth\'s Exchange, the Sump',
    idea: 'Whoever keeps the city supplied may tax it.',
    divisions: 'The Brass Hand and the Gutter Choir, with Lusk selling to both.',
    ranks: ['Runner', 'Earner', 'Keyholder', 'Table seat'],
    join: { stand: 10 },
    perks: { 2: { lootMul: .15 }, 3: { pulseCharges: 1 } }, perkText: ['More salvage and materials', 'One more pulse charge'],
    gear: { issue: 'syn_satchel', sold: 'syn_grip', seller: 'moth' },
    lines: {
      hostile: 'Several people would like a word with you. I am the polite one.',
      wary: 'Looking still costs nothing. Everything else just went up.',
      trusted: 'Ah, a customer with a memory. I kept something back for you.',
      sworn: 'For you the door is open. The other door. Do not mention it.',
      member: 'Family rate. Which is to say, you owe us.',
    },
  },
  traders: {
    name: 'The Free Traders', short: 'Traders', rep: 'ngozi', repName: 'Ngozi', place: 'glass', seat: 'Glass Market',
    idea: 'Trade with anyone and owe no one.',
    divisions: 'Carraway\'s old money against the stallholders who do the carrying.',
    ranks: ['Stallholder', 'Factor', 'Shipmaster', 'Seat holder'],
    join: { stand: 10 },
    perks: { 2: { holdCap: 4 }, 3: { holdCap: 4 } }, perkText: ['Four more units of hold, and lower prices', 'Four more again, and lower still'],
    gear: { issue: 'tra_rig', sold: 'tra_charm', seller: 'ngozi' },
    lines: {
      hostile: 'Nobody in this market will extend you so much as a bag.',
      wary: 'Cash only. Counted twice. Nothing personal; it is entirely personal.',
      trusted: 'Your word is good here. Do not spend it all at once.',
      sworn: 'Keep your money a moment. First tell me what you have heard.',
      member: 'Fellow trader. Buy something anyway.',
    },
  },
};
// whose people are whose, for greetings
export const PEOPLE = {
  tamsin: 'kindling', varro: 'kindling', deke: 'kindling', quartermaster: 'kindling',
  hale: 'dominion', ossel: 'dominion',
  moth: 'syndicate', sable: 'syndicate', grist: 'syndicate', fennimore: 'syndicate', pim: 'syndicate',
  ngozi: 'traders', hob: 'traders', cassius: 'traders',
};

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const part = k => (plain(G.flags?.fac) && plain(G.flags.fac[k]) ? G.flags.fac[k] : {});
// the record, made only when something is about to be written into it
const write = () => {
  if (!plain(G.flags.fac)) G.flags.fac = {};
  for (const k of ['in', 'service', 'out']) if (!plain(G.flags.fac[k])) G.flags.fac[k] = {};
  return G.flags.fac;
};
export const rankOf = f => { const n = part('in')[f]; return Number.isInteger(n) && n > 0 ? Math.min(n, 4) : 0; };
export const members = () => IDS.filter(rankOf);
export const serviceOf = f => (Number.isFinite(part('service')[f]) ? part('service')[f] : 0);
export const rankName = f => (rankOf(f) ? FACTION[f].ranks[rankOf(f) - 1] : '');
export const standing = f => R.rpgState().standing[f] || 0;
export const hostile = f => standing(f) <= HOSTILE;
const open = () => (G.story || 0) >= 2; // factions start asking once the campaign has introduced them

const yes = (lines = []) => ({ ok: true, lines });
const no = why => ({ ok: false, why, lines: [] });

// Explicit-state eligibility shared by normal faction dialogue and isolated test fixtures.
export function joinBlockFor(f,state) {
  const d = FACTION[f]; if (!d) return 'No such faction';
  const fac=plain(state.flags?.fac)?state.flags.fac:{};
  const rank=k=>{const n=fac.in?.[k];return Number.isInteger(n)&&n>0?Math.min(4,n):0;};
  if(rank(f))return 'Already a member';
  const other=EXCLUDES[f]; if(other&&rank(other))return `Not while you belong to the ${FACTION[other].short}`;
  if(IDS.filter(rank).length>=MAXMEMBER)return 'Two allegiances is all anyone can keep';
  if(d.join.story&&(state.story||0)<d.join.story)return 'Not yet. The war has to know your face first';
  const need=fac.out?.[f]?REJOIN:d.join.stand;
  if((state.rpg?.standing?.[f]||0)<need)return `Needs standing ${need} with the ${d.short}`;
  return '';
}
export function joinBlock(f) {return joinBlockFor(f,{flags:G.flags,story:G.story,rpg:R.rpgState()});}
export function join(f) {
  const why = joinBlock(f); if (why) return no(why);
  const s = write(), d = FACTION[f];
  if (d.join.advance && !s.out[f]) R.addStanding(f, d.join.advance); // the first signing only, so leaving and rejoining gains nothing
  s.in[f] = 1; delete s.out[f]; s.service[f] = 0;
  return yes([`You joined the ${FACTION[f].short}: ${FACTION[f].ranks[0]}.`]);
}
export function serve(f, n = 1) { if (rankOf(f)) write().service[f] = serviceOf(f) + n; }

// what the next rank asks, one line each; empty at the top or outside the faction
export function needs(f) {
  const rank = rankOf(f), step = rank && STEPS[rank]; if (!step) return [];
  const out = [{ key: 'stand', label: 'Standing', have: Math.round(standing(f)), need: step.stand }, { key: 'service', label: 'Service', have: serviceOf(f), need: step.service }];
  if (step.level) out.push({ key: 'level', label: 'Level', have: R.rpgState().level, need: step.level });
  if (rank === 3 && f === 'kindling') out.push({ key: 'arc', label: 'After the Lid', have: ['council', 'command', 'accord'].includes(G.flags.arc?.kin?.end) ? 1 : 0, need: 1 }); // kindling.js ENDS
  return out.map(n => ({ ...n, ok: n.have >= n.need }));
}
export const canPromote = f => { const n = needs(f); return n.length > 0 && n.every(q => q.ok); };
export function promote(f) {
  if (!canPromote(f)) return no('Not yet');
  const rank = rankOf(f) + 1, d = FACTION[f];
  write().in[f] = rank;
  const lines = [`${d.short}: you are now ${d.ranks[rank - 1]}.`];
  // grant() remembers the key, so leaving and climbing again pays nothing twice
  const got = grant({ credits: PAY[rank], items: rank === 2 ? [[d.gear.issue, 1]] : [] }, `fac:${f}:${rank}`);
  if (got.ok) lines.push(`${rank === 2 ? `Issued: ${got.got.join(', ')}. ` : ''}+${PAY[rank]} credits`);
  return yes(lines);
}
export function leave(f) {
  if (!rankOf(f)) return no('You are not a member');
  const s = write();
  delete s.in[f]; delete s.service[f]; s.out[f] = 'left';
  R.addStanding(f, -20);
  return yes([`You left the ${FACTION[f].short}.`]);
}
// members who have fallen too far are put out; returns what to tell the player
export function reconcile() {
  return members().filter(f => standing(f) <= EXPEL).map(f => {
    const s = write();
    delete s.in[f]; delete s.service[f]; s.out[f] = 'expelled';
    return `The ${FACTION[f].short} have put you out.`;
  });
}

export const amendsCost = f => (hostile(f) ? Math.round(300 + (HOSTILE - standing(f)) * 20) : 0);
export function amends(f) {
  if (!hostile(f)) return no('There is nothing to mend');
  const cost = amendsCost(f);
  if (!spend(cost)) return no(`Amends cost ${cost} credits`);
  R.rpgState().standing[f] = clamp(AMENDS_TO, -100, 100); // only this faction forgives, so nothing else moves
  return yes([`Amends made to the ${FACTION[f].short}. -${cost} credits`]);
}

export const jobBonus = reward => (open() && !members().length ? Math.round(reward * .1) : 0);

R.extraBonus.push(key => members().reduce((sum, f) => {
  const d = FACTION[f], r = rankOf(f);
  return sum + (r >= 2 ? d.perks[2][key] || 0 : 0) + (r >= 3 ? d.perks[3][key] || 0 : 0);
}, 0));

// what someone says instead of their usual line, or null
export function greet(npc) {
  const f = PEOPLE[npc]; if (!f) return null;
  const d = FACTION[f], v = standing(f);
  if (rankOf(f) && v > -15) return `${d.lines.member} ${rankName(f)}.`;
  if (v <= HOSTILE) return d.lines.hostile;
  if (v <= -15) return d.lines.wary;
  if (v >= 60) return d.lines.sworn;
  if (v >= 15) return d.lines.trusted;
  return null;
}
