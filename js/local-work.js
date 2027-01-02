// Repeatable work with a different shape on each world, and what it leaves behind. Rules only (tests/local-work.mjs):
// the boards, routes and screens are in work-boards.js. State is the optional G.flags.work; anything damaged in it starts afresh.
//   Veyra    the Concord round   a timed delivery through the five neighborhoods, on foot or driving
//   Kharuun  the water round     a load that evaporates, shared out between towns whose tanks run down
//   Elyndra  reef tending        read what each bed is showing and answer it; beds grow over days, and die back
//   Chandra  the open petition   one case a day, judged on who saw it and who only heard
//   Habes    the court season    two houses, one player, and a balance that is worth more than either side of it
import { G, rng, hash2 } from './core.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import { earn, grant, priceHooks } from './commerce.js';
import { dayKey } from './contracts.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
const FRESH = { round: () => ({ day: 0, n: 0, best: 0, will: {} }), water: () => ({ tanks: {}, load: 0, at: 0 }), reef: () => ({ day: 0, beds: {} }), petition: () => ({ day: 0, trust: 0, right: 0 }), court: () => ({ day: 0, aulren: 0, tessivar: 0, given: {}, seals: 0 }) };
export function work(k) {
  const f = G.flags; if (!plain(f.work)) f.work = {};
  const base = FRESH[k](), w = plain(f.work[k]) ? f.work[k] : (f.work[k] = {});
  for (const key in base) if (plain(base[key]) ? !plain(w[key]) : !Number.isFinite(w[key])) w[key] = base[key];
  return w;
}
// Price reads must not create daily records merely because a public screen is visible.
function peekWork(k) {
  const base = FRESH[k](), saved = G.flags.work?.[k];
  for (const key in base) if (plain(base[key]) ? plain(saved?.[key]) : Number.isFinite(saved?.[key])) base[key] = saved[key];
  return base;
}
export const told = () => { work('round'); const w = G.flags.work; if (!plain(w.told)) w.told = {}; return w.told; };
const clock = () => num(G.flags.econ?.clock);
const no = why => ({ ok: false, why });
const know = (id, n, key) => Rel.nudge(id, n, key);

// ---------------------------------------------------------------- Veyra: the Concord round
export const STOPS = ['rows-tally', 'rows-kettle', 'rows-rivet', 'rows-lamp', 'rows-paper'];
export const PAR = [['Gold', 80, 160], ['Silver', 150, 110], ['Bronze', 260, 70]]; // name, seconds, credits
export const FULL_ROUNDS = 3, GOODWILL = 12;
export const goodwill = (id, read = work) => clamp(num(read('round').will[id]), 0, GOODWILL);
export function newRound(from = STOPS[0]) {
  const list = STOPS.indexOf(from) > 2 ? [...STOPS].reverse() : [...STOPS];
  return { left: list, t: 0, hits: 0, over: false };
}
export const tickRound = (r, dt) => { if (!r.over) r.t += Math.max(0, num(dt)); return r.t; };
export const tierOf = t => PAR.find(p => t <= p[1]) || null;
// a door reached; the last one settles the round
export function drop(r, id, day = dayKey()) {
  if (r.over || r.left[0] !== id) return no('Not the next door');
  r.left.shift(); r.hits++;
  if (r.left.length) return { ok: true, next: r.left[0] };
  r.over = true;
  const w = work('round'), tier = tierOf(r.t); if (w.day !== day) { w.day = day; w.n = 0; }
  const full = w.n < FULL_ROUNDS; w.n++;
  if (full) for (const s of STOPS) w.will[s] = clamp(goodwill(s) + (tier ? 2 : 1), 0, GOODWILL);
  const paid = earn(Math.round((tier ? tier[2] : 40) * (full ? 1 : .4)), 'work'), best = !w.best || r.t < w.best; if (best) w.best = Math.round(r.t * 10) / 10;
  if (tier) know('tamsin', 2, 'work:round-' + tier[0].toLowerCase());
  return { ok: true, done: true, tier: tier?.[0] || 'Late', t: r.t, paid, best, full };
}

// ---------------------------------------------------------------- Kharuun: the water round
export const LOAD = 100, SEEP = 8, DRAIN = 75, START = 34;       // litres, seconds a litre on the road, seconds a litre in a tank
export const TOWNS = { redscar: ['Redscar', ['redscar_supply'], 'redscar_witness'], irongrave: ['Irongrave', ['irongrave_supply'], 'glass_clerk'], glass: ['the Glass Flats', ['glass_supply'], 'glass_clerk'], reach: ['the Reach', ['reach_market'], 'redscar_witness'] };
export function tank(id, read = work) {
  const t = read('water').tanks[id], now = clock();
  if (!plain(t) || !Number.isFinite(t.v) || !Number.isFinite(t.at)) return START;
  return clamp(t.v - Math.max(0, now - t.at) / DRAIN, 0, LOAD);
}
export const tankWord = v => (v < 20 ? 'dry' : v < 45 ? 'low' : v < 75 ? 'holding' : 'full');
export const load = () => { const w = work('water'); return Math.floor(clamp(num(w.load) - Math.max(0, clock() - num(w.at)) / SEEP, 0, LOAD)); };
export function fill() { const w = work('water'); if (load() >= LOAD - 5) return no('The tank on your back is full'); w.load = LOAD; w.at = clock(); return { ok: true, litres: LOAD }; }
export function pour(id, litres) {
  const town = TOWNS[id], have = load(); if (!town) return no('Nobody to give it to'); if (have < 1) return no('The tank on your back is empty');
  const was = tank(id), n = Math.min(have, Math.floor(LOAD - was), Math.floor(num(litres))); if (n < 1) return no('Their tank is full');
  const w = work('water'); w.load = have - n; w.at = clock(); w.tanks[id] = { v: was + n, at: clock() };
  const thirsty = Math.min(n, Math.max(0, Math.floor(45 - was))), paid = earn(thirsty * 3 + (n - thirsty), 'work');
  if (was < 20 && n >= 20) know(town[2], 3, 'work:dry-' + id);
  if (Object.keys(TOWNS).every(k => tank(k) >= 45)) know('hadda', 4, 'work:all-wet');
  return { ok: true, litres: n, paid, level: was + n };
}

// ---------------------------------------------------------------- Elyndra: reef tending
// what a bed shows, what it means, what answers it
export const SIGNS = [
  ['Tips bleached white, the water warm to the hand', 'shade', 'It was too warm. Shade cools a bed.'],
  ['Grey silt lying in every cup', 'rinse', 'It was buried. Silt has to be rinsed off.'],
  ['Clean and pale, and nothing swimming near it', 'feed', 'It was hungry. Pale and clean means unfed.'],
  ['Purple star snails in a ring round the base', 'pick', 'It was being eaten. The snails have to be picked off.'],
  ['Good color, slow pulse, small fish in the branches', 'leave', 'It was well. The hardest thing to do for a healthy bed is nothing.'],
];
export const TREAT = { shade: 'Raise the shade cloth', rinse: 'Rinse it by hand', feed: 'Give it feed', pick: 'Pick it over', leave: 'Leave it alone' };
export const BEDS = ['North bed', 'Middle bed', 'Harbor bed'], RIPE = 5;
export const bed = (i, read = work) => { const b = read('reef').beds[i]; return { grow: clamp(Math.round(num(b?.grow, 1)), 0, RIPE), day: num(b?.day) }; };
export const reading = (i, day = dayKey()) => SIGNS[Math.floor(rng(hash2(day, 401 + i * 17))() * SIGNS.length)];
export function tend(i, act, day = dayKey()) {
  if (!BEDS[i] || !TREAT[act]) return no('No such bed'); const b = bed(i), [, right, why] = reading(i, day);
  if (b.day >= day) return no('Tended today. It wants to be left until tomorrow'); // a clock set back tends nothing twice
  const good = act === right, grow = clamp(b.grow + (good ? 1 : -1), 0, RIPE); work('reef').beds[i] = { grow, day };
  const paid = earn(good ? 35 : 10, 'work'); if (good) know('elyndra-tessa', 1, 'work:bed' + i + '-' + grow);
  return { ok: true, good, why, grow, paid };
}
export function harvest(i) {
  const b = bed(i); if (b.grow < RIPE) return no('Not ready to cut');
  const r = grant({ credits: 120, items: [['botanicals', 2], ['knit_gel', 1]] }); if (!r.ok) return r;
  work('reef').beds[i] = { grow: 2, day: b.day }; know('elyndra-tessa', 3, 'work:harvest'); know('elyndra-sere', 2, 'work:harvest');
  return { ok: true, items: r.items };
}
export const reefHealth = (read = work) => BEDS.reduce((a, _, i) => a + bed(i, read).grow, 0);

// ---------------------------------------------------------------- Chandra: the open petition
// [title, question, [claim A, claim B], statements: [who, what they said, which claim it helps (0/1),
//   0 heard it, 1 saw something beside the point, 2 saw the thing itself]]; one 2 to a case, and it settles it
export const CASES = [
  ['The lamp on the lake stair', 'A lamp was broken in the night. Who should pay for it?', ['The ferry crew', 'Nobody: it fell'], [['A baker', 'My cousin says the ferry crew were laughing about it.', 0, 0], ['A sweeper', 'I was under it. The bracket went, and then the lamp. There was no one on the stair.', 1, 2], ['A clerk', 'Everyone knows what that crew is like.', 0, 0]]],
  ['Two owners for one boat', 'Two families claim the same small boat.', ['The Orrins', 'The Vales'], [['A boatwright', 'I cut the Vale mark into the keel myself, eleven years ago, and it is still there.', 1, 2], ['A neighbor', 'The Orrins have always said it was theirs.', 0, 0], ['A child', 'I have seen the Orrin boy sit in it.', 0, 1]]],
  ['The quiet hour', 'A workshop is said to run its saws in the quiet hour.', ['It does', 'It does not'], [['A teacher', 'I wrote down the times from my window: four evenings out of six.', 0, 2], ['The owner', 'My foreman assures me we stop on the bell.', 1, 0], ['A musician', 'People have told me it is dreadful.', 0, 0]]],
  ['Pears over the wall', 'Fruit from a public tree was sold in a private shop.', ['It was', 'It was not'], [['A gardener', 'I tie a blue thread on the public pears. There was no thread on any of hers, and I looked at all of them.', 1, 2], ['A customer', 'They tasted like the public ones.', 0, 1], ['A rival grocer', 'I have it on good authority that she takes them.', 0, 0]]],
  ['A late vote', 'A ballot box may have been closed early.', ['Closed early', 'Closed on time'], [['An usher', 'I was told it was shut by the time the bell rang.', 0, 0], ['A voter', 'I put my paper in as the bell was ringing. The usher was at lunch.', 1, 2], ['A candidate', 'My supporters feel certain of it.', 0, 0]]],
  ['The borrowed bell', 'A votive bell is missing from its hook.', ['Taken by the choir', 'Taken for repair'], [['A chorister', 'Someone in the second row said we had it.', 0, 0], ['The keeper', 'I do not recall sending it anywhere.', 0, 1], ['A smith', 'It is on my bench with a crack in it. I carried it here myself. Would you like it back?', 1, 2]]],
  ['Water in the archive', 'A shelf of records was soaked. Was it the roof or the bath above?', ['The roof', 'The bath'], [['A roofer', 'I was up there that morning: dry slate, and not a tile out.', 1, 2], ['A bather', 'I heard it was raining hard somewhere.', 0, 0], ['An archivist', 'It is always the roof. It was the roof in my predecessor\'s time.', 0, 0]]],
  ['The missing hour', 'A night watch is missing an hour in its log.', ['The watch slept', 'The watch was working'], [['A lamplighter', 'We carried a sick woman down to the boat together. It took the hour.', 1, 2], ['An officer', 'In my experience a blank hour is a nap.', 0, 0], ['A shopkeeper', 'I saw the watch house dark.', 0, 1]]],
];
export const TRUST = 12;
export function petitionOf(day = dayKey()) {
  const r = rng(hash2(day, 733)), [title, ask, claims, say] = CASES[Math.floor(r() * CASES.length)], turn = r() < .5; // either side may be the right one
  const mixed = say.map(s => [r(), turn ? [s[0], s[1], 1 - s[2], s[3]] : s]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  return { title, ask, claims: turn ? [claims[1], claims[0]] : claims, say: mixed };
}
export const verdictOf = c => c.say.find(s => s[3] === 2)[2];
export const heard = () => work('petition').day;
export function rule(side, day = dayKey()) {
  const w = work('petition'); if (w.day >= day) return no('The court has heard today\'s petition'); if (side !== 0 && side !== 1) return no('That is not one of the claims');
  const c = petitionOf(day), good = verdictOf(c) === side; w.day = day; w.trust = clamp(w.trust + (good ? 2 : -2), -TRUST, TRUST); if (good) w.right++;
  const paid = earn(good ? 130 : 45, 'work'); if (good) { know('chandra-mara', 2, 'work:right-' + Math.min(6, w.right)); if (w.trust >= 6) know('chandra-essa', 3, 'work:trusted'); }
  return { ok: true, good, paid, trust: w.trust, key: c.say.find(s => s[3] === 2) };
}
export const trust = (read = work) => clamp(num(read('petition').trust), -TRUST, TRUST);
export const trustWord = n => (n >= 8 ? 'They wait for your day to come round' : n >= 3 ? 'Well thought of' : n > -3 ? 'New to the bench' : 'They would rather have somebody else');

// ---------------------------------------------------------------- Habes: the court season
export const HOUSES = { aulren: ['House Aulren', 'habes-quiet-isle-salon'], tessivar: ['House Tessivar', 'habes-quay-stores'] }, FAVOR_CAP = 12;
export const WANTS = [['food', 'something for the long table'], ['drink', 'something to pour'], ['medical', 'something for the infirmary'], ['component', 'something for the works'], ['valuable', 'something to look at'], ['mechanic', 'something for the launch house']];
export const wants = (day = dayKey()) => { const r = rng(hash2(day, 977)), a = Math.floor(r() * WANTS.length), b = (a + 1 + Math.floor(r() * (WANTS.length - 1))) % WANTS.length; return { aulren: WANTS[a], tessivar: WANTS[b] }; };
export const fits = (id, want) => { const d = R.def(id); return !!d && !d.earned && !d.unique && [d.kind, d.sub, ...(d.tags || [])].includes(want); };
export const suited = (house, day = dayKey()) => { const seen = new Set(); return R.rpgState().bag.filter(e => fits(e.id, wants(day)[house][0]) && !seen.has(e.id) && seen.add(e.id)).map(e => ({ id: e.id, name: R.def(e.id).name, value: R.def(e.id).value, have: R.itemCount(e.id) })).sort((a, b) => a.value - b.value); };
export const favorOf = (house, read = work) => clamp(num(read('court')[house]), 0, FAVOR_CAP);
export const balance = (read = work) => favorOf('aulren', read) - favorOf('tessivar', read);
export function present(house, id, day = dayKey()) {
  if (!HOUSES[house]) return no('No such house'); const w = work('court'); if (w.day > day) return no('The season has moved on');
  if (w.day !== day) { w.day = day; w.given = {}; }
  if (w.given[house]) return no(`${HOUSES[house][0]} has had its gift today`);
  if (!suited(house, day).some(e => e.id === id)) return no('Not what they asked for');
  const d = R.def(id); if (R.takeItem(id, 1) !== 1) return no('You do not have that');
  // the house still waiting takes it badly; the one already seen to is glad of the company
  const rival = house === 'aulren' ? 'tessivar' : 'aulren'; w.given[house] = 1;
  w[house] = clamp(favorOf(house) + 2, 0, FAVOR_CAP); w[rival] = clamp(favorOf(rival) + (w.given[rival] ? 1 : -1), 0, FAVOR_CAP);
  let paid = earn(Math.min(260, Math.round(d.value * 1.25) + 25), 'work'), seal = false;
  if (w.given[rival] && Math.abs(balance()) <= 1) { seal = true; w.seals++; paid += earn(150, 'work'); know('habes-mirren', 2, 'work:seal-' + Math.min(5, w.seals)); know('habes-dara', 1, 'work:seal-' + Math.min(5, w.seals)); }
  return { ok: true, paid, seal, favor: w[house], balance: balance() };
}

// ---------------------------------------------------------------- what it does to the shops
priceHooks.push(m => {
  if (!m || !G.flags) return 1;
  if (STOPS.includes(m.place)) { const v = goodwill(m.place, peekWork); return v >= 8 ? .95 : v >= 4 ? .98 : 1; }
  for (const k in TOWNS) if (TOWNS[k][1].includes(m.id)) { const v = tank(k, peekWork); return v < 20 ? 1.08 : v < 45 ? 1 : v < 75 ? .97 : .94; }
  if (m.id === 'shattered-coast-stores') { const h = reefHealth(peekWork); return h >= 11 ? .94 : h >= 7 ? .97 : h <= 1 ? 1.05 : 1; }
  if (m.id === 'chandra-ceramics' || m.id === 'chandra-garden-store') { const t = trust(peekWork); return t >= 8 ? .94 : t >= 3 ? .97 : t <= -5 ? 1.05 : 1; }
  if (m.id === 'habes-glassmere-stores') return favorOf('aulren', peekWork) >= 6 && favorOf('tessivar', peekWork) >= 6 && Math.abs(balance(peekWork)) <= 2 ? .93 : 1;
  for (const h in HOUSES) if (HOUSES[h][1] === m.id) { const n = favorOf(h, peekWork), b = balance(peekWork) * (h === 'aulren' ? 1 : -1); return n >= 6 ? .95 : n >= 3 ? .98 : b <= -6 ? 1.05 : 1; }
  return 1;
});

// one line each for the notice boards and the contracts screen
export const WORK = [
  { id: 'round', world: 'Veyra', name: 'The Concord round', place: 'rows-tally', where: 'Tally Foot, on the Concord Road', say: () => { const w = work('round'); return w.best ? `Best ${w.best.toFixed(1)} s. ${w.day === dayKey() ? Math.max(0, FULL_ROUNDS - w.n) : FULL_ROUNDS} full-pay rounds left today.` : 'Five doors, against the clock, on foot or driving.'; } },
  { id: 'water', world: 'Kharuun', name: 'The water round', place: 'ashwater', where: 'the pump at Ashwater', say: () => Object.keys(TOWNS).map(k => `${TOWNS[k][0]} ${tankWord(tank(k))}`).join(', ') + '.' },
  { id: 'reef', world: 'Elyndra', name: 'Reef tending', place: 'shattered-coast', where: 'the Shattered Coast', say: () => { const n = BEDS.filter((_, i) => bed(i).day < dayKey()).length, r = BEDS.filter((_, i) => bed(i).grow >= RIPE).length; return `${n ? `${n} beds to read today` : 'All tended today'}${r ? `, ${r} ready to cut` : ''}.`; } },
  { id: 'petition', world: 'Chandra', name: 'The open petition', place: 'chandra-votive', where: 'the Votive court', say: () => (heard() >= dayKey() ? 'Heard today. ' : `Today: ${petitionOf().title.toLowerCase()}. `) + trustWord(trust()) + '.' },
  { id: 'court', world: 'Habes', name: 'The court season', place: 'glassmere', where: 'Glassmere', say: () => { const w = wants(); return work('court').day === dayKey() && work('court').given.aulren && work('court').given.tessivar ? 'Both houses received today.' : `Aulren asks for ${w.aulren[1]}, Tessivar for ${w.tessivar[1]}.`; } },
];
