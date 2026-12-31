// Chandra's working towns: which buildings stand where, who keeps them, who
// walks between them, and the rules of the daily work. Pure data, no three.js.
// World metres on the Chandra surface; x east, z south.
import { W as sevenPoint, BRIDGES } from './chandra-seven-data.js';
import { NORTHERN_SITES } from './chandra-northern-data.js';

export const SHOP = Object.freeze({
  dispensary: 'chandra-clearwater-dispensary', bakery: 'chandra-tallyhouse', supply: 'chandra-ruled-margin',
  press: 'chandra-orchard-press', boathouse: 'chandra-boathouse-tea',
});
export const GARRET = 'chandra-orchard-rooms';

// `face` is the way the door looks: 0 south, 2 north. Widths and depths are
// whole 3.6 m window bays so the drawn upper windows meet the corners.
export const BUILDINGS = Object.freeze([
  { id: 'dispensary', town: 'votive', kind: 'clinic', name: 'Clear Water Dispensary', sign: 'CLEAR WATER\nDISPENSARY', x: -97.2, z: 127.8, w: 14.4, d: 10.8, face: 2, tint: 0x9dbfae },
  { id: 'bakery', town: 'votive', kind: 'food', name: 'The Tallyhouse', sign: 'THE TALLYHOUSE\nBREAD AND TEA', x: -75.6, z: 127.8, w: 14.4, d: 10.8, face: 2, tint: 0xc87a50 },
  { id: 'post', town: 'votive', kind: 'post', name: 'Votive Post', sign: 'VOTIVE POST\nPARCELS', x: -54, z: 127.8, w: 14.4, d: 10.8, face: 2, tint: 0x44617f },
  { id: 'table', town: 'votive', kind: 'hall', name: 'The Common Table', sign: 'THE COMMON TABLE\nSUPPER FOR ANY RESIDENT', x: 43.2, z: 127.8, w: 14.4, d: 10.8, face: 2, tint: 0xdcc081 },
  { id: 'supply', town: 'votive', kind: 'goods', name: 'Ruled Margin Supply', sign: 'RULED MARGIN\nSUPPLY', x: 64.8, z: 127.8, w: 14.4, d: 10.8, face: 2, tint: 0x6e5673 },
  { id: 'reedcourt', town: 'votive', kind: 'home', name: 'Reed Court', sign: 'REED COURT\nRESIDENCES', x: 86.4, z: 127.8, w: 14.4, d: 10.8, face: 2, tint: 0xc99a94 },
  { id: 'press', town: 'orchard', kind: 'food', name: 'Orchard Press', sign: 'ORCHARD PRESS\nFRUIT AND PRESS', x: -295.2, z: 253.8, w: 14.4, d: 10.8, face: 2, tint: 0x6f8f6a },
  { id: 'seeds', town: 'orchard', kind: 'archive', name: 'The Seed Library', sign: 'SEED LIBRARY\nBORROW AND RETURN', x: -356.4, z: 192.6, w: 14.4, d: 10.8, face: 0, tint: 0x9dbfae },
  { id: 'students', town: 'orchard', kind: 'home', name: 'Orchard Study Rooms', sign: 'STUDY ROOMS\nTO LET', x: -313.2, z: 264.6, w: 14.4, d: 10.8, face: 2, tint: 0xdcc081 },
  { id: 'boathouse', town: 'lakecrest', kind: 'food', name: 'Boathouse Tea', sign: 'BOATHOUSE TEA', x: 291.6, z: -225, w: 14.4, d: 10.8, face: 0, tint: 0x3f7d72 },
  { id: 'lakehouse', town: 'lakecrest', kind: 'home', name: 'Ferry Wardens\u2019 House', sign: 'FERRY WARDENS', x: 277.2, z: -203.4, w: 14.4, d: 10.8, face: 0, tint: 0xc99a94 },
]);
export const building = id => BUILDINGS.find(b => b.id === id);
// A point in a building's own frame: a along the front, b out of the door.
export function local(b, a, out) { const s = b.face === 2 ? -1 : 1; return [b.x + s * a, b.z + s * out]; }
export const doorstep = id => { const b = building(id); return local(b, 0, b.d / 2 + 1.8); };
export const inside = id => { const b = building(id); return local(b, 0, 0); };
export const counterFront = id => { const b = building(id); return local(b, 0, -1.3); };
export const keeperSpot = id => { const b = building(id); return local(b, 0, -3.7); };

export const TOWNS = Object.freeze({
  votive: { centre: [-5, 70], load: 210, release: 270 },
  orchard: { centre: [-330, 225], load: 180, release: 240 },
  lakecrest: { centre: [310, -215], load: 180, release: 240 },
});
export const FIELD_RANGE = 90; // marks and lamp posts outside the three towns

export const KEEPERS = Object.freeze({
  dispensary: { name: 'Odile Marrant', role: 'Apothecary', look: 'sable', coat: 0x56797f },
  bakery: { name: 'Bram Tesse', role: 'Baker', look: 'brannik', coat: 0x8a5a3c },
  post: { name: 'Ilan Dovey', role: 'Post clerk', look: 'tobin', coat: 0x44617f },
  table: { name: 'Sefa Oru', role: 'Table host', look: 'odessa', coat: 0x8b7a4c },
  supply: { name: 'Corvin Ashe', role: 'Stationer', look: 'quill', coat: 0x6e5673 },
  press: { name: 'Hollis Ambry', role: 'Presser', look: 'marsh', coat: 0x55705f },
  seeds: { name: 'Nadira Quell', role: 'Seed librarian', look: 'ilse', coat: 0x3f7d72 },
  boathouse: { name: 'Maren Ilves', role: 'Boathouse keeper', look: 'tamsin', coat: 0x2f5f63 },
});

// ------------------------------------------------------------ walking the towns
// Each town is a hand-drawn graph of pavement, doors and benches. Every edge is
// checked against the built collision boxes by tests/chandra-towns.mjs.
const door = id => doorstep(id);
const votiveRow = ['dispensary', 'bakery', 'post', 'table', 'supply', 'reedcourt'];
const vNodes = {}, vEdges = [];
for (const id of votiveRow) { vNodes[id] = inside(id); vNodes[id + ':door'] = door(id); vNodes[id + ':walk'] = [building(id).x, 114]; vEdges.push([id, id + ':door'], [id + ':door', id + ':walk']); }
Object.assign(vNodes, { west: [-90, 114], centreW: [-9, 114], centre: [-9, 100], cross: [0, 84], plaza: [0, 62], civic: [0, 40], east: [30, 114], centreE: [9, 100], gardenW: [-12, 62], forum: [-12, 12], roadW: [-90, 84], roadE: [90, 84], forumW: [-90, 12], steps: [0, 12], assembly: [0, -34] });
const chain = (...ids) => ids.slice(1).forEach((b, i) => vEdges.push([ids[i], b]));
chain('dispensary:walk', 'west', 'bakery:walk', 'post:walk', 'centreW', 'centre', 'cross', 'centreE', 'east', 'table:walk', 'supply:walk', 'reedcourt:walk');
chain('cross', 'plaza', 'civic', 'steps', 'assembly');
chain('cross', 'roadW', 'forumW', 'forum', 'steps');
chain('cross', 'roadE');
chain('plaza', 'gardenW', 'forum');

const oNodes = {}, oEdges = [];
for (const id of ['press', 'seeds', 'students']) { oNodes[id] = inside(id); oNodes[id + ':door'] = door(id); oEdges.push([id, id + ':door']); }
Object.assign(oNodes, { lane: [-295.2, 241], bend: [-316, 244], court: [-330, 240], quad: [-348, 232], north: [-348, 205], beds: [-283, 241], rooms: [-313.2, 248] });
oEdges.push(['press:door', 'lane'], ['lane', 'bend'], ['bend', 'court'], ['court', 'quad'], ['quad', 'north'], ['north', 'seeds:door'], ['lane', 'beds'], ['students:door', 'rooms'], ['rooms', 'bend']);

const lNodes = {}, lEdges = [];
for (const id of ['boathouse', 'lakehouse']) { lNodes[id] = inside(id); lNodes[id + ':door'] = door(id); lEdges.push([id, id + ':door']); }
Object.assign(lNodes, { quay: [291.6, -212], west: [277.2, -189], head: [291.6, -189], landing: [318, -185] });
lEdges.push(['boathouse:door', 'quay'], ['quay', 'head'], ['lakehouse:door', 'west'], ['west', 'head'], ['head', 'landing']);

export const WALKS = Object.freeze({ votive: { nodes: vNodes, edges: vEdges }, orchard: { nodes: oNodes, edges: oEdges }, lakecrest: { nodes: lNodes, edges: lEdges } });

// Shortest path by node count; the graphs are tiny and fixed.
export function route(town, from, to) {
  const g = WALKS[town]; if (!g?.nodes[from] || !g.nodes[to]) return null;
  const next = { [to]: to }, queue = [to];
  for (let i = 0; i < queue.length; i++) for (const [a, b] of g.edges) for (const [p, q] of [[a, b], [b, a]]) if (p === queue[i] && !next[q]) { next[q] = p; queue.push(q); }
  if (!next[from]) return null;
  const path = [from]; while (path.at(-1) !== to) path.push(next[path.at(-1)]);
  return path;
}

// ------------------------------------------------------------ townspeople
// Hours are local: work by morning, a meal at midday, work again, then an
// evening of the town's own culture, then home. `say` answers a greeting.
export const PHASES = Object.freeze([[6, 'morning'], [11.5, 'midday'], [14, 'afternoon'], [18, 'evening'], [22, 'night']]);
export function phaseAt(hour) { const h = ((hour % 24) + 24) % 24; let name = 'night'; for (const [from, p] of PHASES) if (h >= from) name = p; return name; }
// env.t: 0 noon, .25 dusk, .5 midnight, .75 dawn.
export const hourOf = t => ((12 + (Number.isFinite(t) ? t : 0) * 24) % 24 + 24) % 24;

const day = (node, doing, say) => ({ node, doing, say });
export const RESIDENTS = Object.freeze([
  { id: 'aveline', town: 'votive', name: 'Aveline Sarr', role: 'Ledger clerk', look: 'ilse', coat: 0x546b86,
    morning: day('steps', 'walking to the accounts office', 'Every purchase over a hundred gets a second reader. I am the second reader. It is very glamorous.'),
    midday: day('bakery:door', 'buying bread at the Tallyhouse', 'Bram writes the day\u2019s flour price on the door. I trust a baker who publishes.'),
    afternoon: day('forum', 'reading the forum minutes', 'Somebody objected to the new drain grates. In writing. Twice. I love this town.'),
    evening: day('table:door', 'arriving for supper', 'Bring something if you can. Sit down if you cannot.'),
    night: day('reedcourt', 'at home in Reed Court', 'Home hours. The ledger can wait for daylight.') },
  { id: 'joss', town: 'votive', name: 'Joss Penhallow', role: 'Plaza gardener', look: 'pim', coat: 0x587354,
    morning: day('gardenW', 'tending the plaza planting', 'The violet grass wants less water than the old lawn. It took a vote to stop watering the lawn.'),
    midday: day('cross', 'resting by the road', 'Ten quiet minutes, then the planters.'),
    afternoon: day('roadE', 'watering the east planters', 'If you see a planter with a ribbon, a resident adopted it. Mine is the one without.'),
    evening: day('civic', 'listening by the fountain', 'At dusk the pool holds the whole sky. Stand here a moment.'),
    night: day('reedcourt', 'at home in Reed Court', 'Boots off. Ask me about soil tomorrow.') },
  { id: 'wyn', town: 'votive', name: 'Wyn Carrow', role: 'Lamp warden', look: 'deke', coat: 0x8b7a4c,
    morning: day('reedcourt', 'sleeping after the night round', 'I did the lamps until four. Softly, please.'),
    midday: day('dispensary:door', 'waiting at the dispensary', 'Burnt a thumb on a lamp housing. Odile has seen worse, she says, from me.'),
    afternoon: day('post:door', 'collecting lamp parts from the post', 'A lamp costs the ward eight credits a year. It says so on the board. Argue if you like.'),
    evening: day('roadW', 'lighting the avenue lamps', 'Lit on time. The charter says streets, not only important streets.'),
    night: day('cross', 'on the night round', 'All quiet. That goes in the log too, so nobody can say it did not happen.') },
  { id: 'lise', town: 'votive', name: 'Lise Antar', role: 'Records copyist', look: 'sarrow', coat: 0x6e5673,
    morning: day('supply:door', 'buying ink at Ruled Margin', 'Three copies of everything: one to file, one to post, one for whoever disagrees.'),
    midday: day('table:door', 'eating early at the Common Table', 'The soup is public. The bread is Bram\u2019s. The arguments are free.'),
    afternoon: day('assembly', 'copying at the Assembly doors', 'The benches inside are open. People forget that and stand at the door.'),
    evening: day('plaza', 'walking off the day', 'My hand cramps, so I walk. Nobody can file a walk.'),
    night: day('reedcourt', 'at home in Reed Court', 'I copy in my sleep. Ask my household.') },
  { id: 'duvall', town: 'votive', name: 'Duvall Oke', role: 'Former delegate', look: 'varro', coat: 0x4a2f48,
    morning: day('forum', 'holding a morning bench at the forum', 'I served two terms and lost the third. That was the system working, though I said otherwise then.'),
    midday: day('bakery:door', 'having tea at the Tallyhouse', 'A republic is mostly waiting your turn to speak and then using less of it.'),
    afternoon: day('civic', 'feeding an argument by the monument', 'The monument has no name on it. We could not agree on one, and that is the monument.'),
    evening: day('table', 'at the long table', 'Tonight\u2019s question: should the lake have a vote? I say a proxy.'),
    night: day('reedcourt', 'at home in Reed Court', 'Old delegates sleep early and wake with objections.') },
  { id: 'pip', town: 'orchard', name: 'Pip Arden', role: 'Student', look: 'tobin', coat: 0x56797f,
    morning: day('north', 'on the way to the academy', 'First lesson is listening. You may not answer for a whole bell.'),
    midday: day('press:door', 'queueing at the press', 'Hollis lets students pay in picked beds. I am very far in credit.'),
    afternoon: day('seeds:door', 'returning seed packets', 'You borrow twelve and return thirty. That is the only interest we charge.'),
    evening: day('court', 'practising in the court', 'We repeat the other side\u2019s argument until they agree we have it right.'),
    night: day('students', 'in the study rooms', 'Lamp on, book open, asleep.') },
  { id: 'rosa', town: 'orchard', name: 'Rosa Tamm', role: 'Grower', look: 'mara', coat: 0x6f8f6a,
    morning: day('beds', 'checking the raised beds', 'The glass fruit set early. Pick by the stem, not the skin.'),
    midday: day('lane', 'carrying crates to the press', 'Mind your feet. These are somebody\u2019s winter.'),
    afternoon: day('beds', 'thinning the far bed', 'We write down every failed planting. It is the most borrowed book in the seed library.'),
    evening: day('press', 'sharing cider at the press', 'The orchard council meets here. It is the same people with cups.'),
    night: day('students', 'resting upstairs', 'Growers keep growers\u2019 hours.') },
  { id: 'oswin', town: 'lakecrest', name: 'Oswin Dray', role: 'Ferry warden', look: 'grist', coat: 0x44606a,
    morning: day('landing', 'checking the landing', 'The lake is shallow past the second post. No charter will change that.'),
    midday: day('boathouse:door', 'at the boathouse', 'Maren keeps the tide book. There is no tide. Keeps it anyway.'),
    afternoon: day('head', 'mending lines', 'Envoys arrive by air now. The ferry stays because the residents voted for it.'),
    evening: day('quay', 'watching the water', 'Lamps on the far shore. Count them; the wardens do.'),
    night: day('lakehouse', 'off watch', 'Off watch. The other warden has the bell.') },
]);

// ------------------------------------------------------------ Measure marks
// Brass marks set where the republic keeps a promise in public.
export const MARKS = Object.freeze([
  { id: 'assembly', name: 'The Open Bench', at: [-14, -53], text: 'Any resident may sit while the Assembly of Tables works. A seat is not a vote. The Assembly holds that being watched is part of the work.' },
  { id: 'receipts', name: 'The Second Reader', at: [-22, -8], text: 'No public payment leaves on one signature. The second reader is chosen by lot each month and may be anyone on the register, including someone who dislikes the first.' },
  { id: 'platform', name: 'The Arrival Stone', at: [14, 106], text: 'Visitors are under the same posted terms as residents. The stone is at knee height so that it can be read while waiting.' },
  { id: 'orchard', name: 'The Failed Planting', at: [-322, 248], text: 'The first orchard here died. The record of why is older than the academy and is still lent out every spring.' },
  { id: 'lakecrest', name: 'The Downstream Line', at: [306, -184], text: 'Whoever draws from the watershed above must publish the measure to those below. The line is cut at the height of the last dry year.' },
  { id: 'station', name: 'The Seven Committees', at: sevenPoint(-22, -148), text: 'Each bridge of Sevenbridge was built by its own committee. They agreed on the width and on nothing else, and the width has been enough.' },
  { id: 'ward', name: 'The Ninth Chair', at: sevenPoint(34, -28), text: 'When a ward is tied, a chair is lent to someone with nothing to gain. The loan lasts one vote.' },
  { id: 'playhouse', name: 'The Free Gallery', at: sevenPoint(114, -28), text: 'One row in the Halcyon Playhouse is never sold. It is for whoever is nearest the door when the lamps go down.' },
  { id: 'watershed', name: 'The Shared Ledger', at: [NORTHERN_SITES.village[0] - 2, NORTHERN_SITES.village[1] + 8], text: 'The high-country ledger lists paths, springs and who last repaired each. It leaves out what the caretakers agreed should not be advertised.' },
]);
export const ALL_MARKS = (1 << MARKS.length) - 1;
export const MARK_REWARD = 420;

// ------------------------------------------------------------ daily work
export const DROPS = Object.freeze([
  { id: 'press', name: 'Orchard Press', at: local(building('press'), 4.2, -1.3) },
  { id: 'boathouse', name: 'Boathouse Tea', at: local(building('boathouse'), 4.2, -1.3) },
  { id: 'sevenbridge', name: 'the Station Square box, Sevenbridge', at: sevenPoint(16, -136) },
  { id: 'watershed', name: 'the refuge box at Watershed Hamlet', at: [NORTHERN_SITES.village[0] + 8, NORTHERN_SITES.village[1] - 4] },
  { id: 'table', name: 'The Common Table', at: local(building('table'), 2.4, -1.3) },
]);
export const drop = id => DROPS.find(d => d.id === id);
export const PARCEL_PAY = 55, ROUND_BONUS = 60;
export const parcelsFor = (today, run) => [0, 1, 2].map(i => DROPS[(((today + run) % DROPS.length) + i * 2) % DROPS.length].id);
export const BEDS = Object.freeze([[-279, 236], [-279, 244], [-279, 252], [-272, 240], [-272, 248]]);
export const HARVEST_PAY = 130;
export const LAMPS = Object.freeze(BRIDGES.map(b => ({ id: b.id, name: b.name, at: sevenPoint(...b.at) })));
export const ALL_LAMPS = (1 << LAMPS.length) - 1, ALL_BEDS = (1 << BEDS.length) - 1;
export const LAMP_PAY = 180;
export const DOCKET = Object.freeze([
  ['A pump bought twice under two sellers\u2019 names.', 'procurement'], ['Eight barrels of reserve water moved to the lower wards.', 'allocation'], ['A baker says the flour levy was posted a day late.', 'objection'],
  ['Payment for forty lamp housings, with one signature missing.', 'procurement'], ['The orchard\u2019s summer share of the Commonwater channel.', 'allocation'], ['A delegate asks that their losing vote be recorded by name.', 'objection'],
  ['A repair invoice for the lakecrest landing posts.', 'procurement'], ['Winter fuel set aside for the hamlet refuge.', 'allocation'], ['A resident disputes where the new drain grates were set.', 'objection'],
]);
export const REGISTERS = Object.freeze({ procurement: 'Procurement: what was bought', allocation: 'Allocation: who gets what', objection: 'Objections: who disagrees' });
export const docketFor = today => [0, 1, 2].map(i => DOCKET[(((today * 3 + i * 4) % DOCKET.length) + DOCKET.length) % DOCKET.length]);
export const DOCKET_PAY = 30;
export const SEMINARS = Object.freeze([
  ['A measure passes by one vote. What does the losing side keep?', ['A written dissent beside the law', 'A veto for a year', 'Nothing until the next election'], 0, 'The dissent is filed beside the text, so the next Assembly reads both.'],
  ['An emergency lets the council spend without debate. What must it carry?', ['The treasurer\u2019s seal', 'A date on which it ends', 'A larger majority later'], 1, 'An emergency with no end is an ordinary power with a frightening name.'],
  ['Who may inspect a public receipt?', ['The auditor alone', 'Anyone, visitor or resident', 'Delegates on request'], 1, 'If only officials can read it, it is not yet public.'],
  ['Upstream wants to store more water. Who must hear the figures first?', ['Those downstream', 'The builders', 'The Assembly clerk'], 0, 'The people who bear a shortage are told before it is possible.'],
  ['A delegate has a cousin among the bidders. What is asked?', ['Resignation', 'Silence', 'That the tie is declared and they stand aside'], 2, 'A family is not a fault. An undeclared one hides something that others have to weigh.'],
]);
export const seminarFor = today => SEMINARS[((today % SEMINARS.length) + SEMINARS.length) % SEMINARS.length];

// ------------------------------------------------------------ saved state
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), int = (n, max) => (Number.isInteger(n) && n >= 0 && n <= max ? n : 0);
const DAY_MAX = 1e7;
export function cleanTowns(raw) {
  const a = plain(raw) ? raw : {}, p = plain(a.post) ? a.post : {}, h = plain(a.harvest) ? a.harvest : {}, l = plain(a.lamps) ? a.lamps : {};
  // A finished round or lamp walk is cleared the moment it pays, so a record
  // that claims one is still open is damaged: drop it rather than track nothing.
  const validParcels = Array.isArray(p.parcels) && p.parcels.length === 3 && p.parcels.every(drop) && new Set(p.parcels).size === 3;
  const completedPost = validParcels && int(p.done, 7) === 7;
  const parcels = validParcels && !completedPost ? [...p.parcels] : null;
  const walking = l.active === true && int(l.lit, ALL_LAMPS) !== ALL_LAMPS;
  return {
    post: { day: int(p.day, DAY_MAX), runs: Math.max(completedPost ? 1 : 0, int(p.runs, 999)), parcels, done: parcels ? int(p.done, 7) : 0 },
    harvest: { day: int(h.day, DAY_MAX), active: h.active === true, picked: h.active === true ? int(h.picked, ALL_BEDS) : 0 },
    lamps: { day: int(l.day, DAY_MAX), active: walking, lit: walking ? int(l.lit, ALL_LAMPS) : 0 },
    docket: int(a.docket, DAY_MAX), supper: int(a.supper, DAY_MAX), seminar: int(a.seminar, DAY_MAX), clinic: int(a.clinic, DAY_MAX),
    marks: int(a.marks, ALL_MARKS), marksPaid: a.marksPaid === true,
  };
}
// Each rule returns the next state (and what it pays) or null. Nothing is paid
// here; the caller commits the state and grants in the same call.
export function postAccept(raw, today) {
  const s = cleanTowns(raw); if (s.post.parcels) return null;
  const runs = s.post.day === today ? s.post.runs : 0;
  return { ...s, post: { day: today, runs, parcels: parcelsFor(today, runs), done: 0 } };
}
export function postDeliver(raw, id, today) {
  const s = cleanTowns(raw), i = s.post.parcels?.indexOf(id) ?? -1; if (i < 0 || s.post.done >> i & 1) return null;
  const done = s.post.done | 1 << i, last = done === 7, runs = s.post.day === today ? s.post.runs : 0;
  // The first round of a day pays in full; later rounds are pocket money.
  const pay = Math.round((PARCEL_PAY + (last ? ROUND_BONUS : 0)) * (runs ? .3 : 1));
  return { next: { ...s, post: { day: today, runs: last ? Math.min(999, runs + 1) : runs, parcels: last ? null : s.post.parcels, done: last ? 0 : done } }, pay, last };
}
export function postAbandon(raw) {
  const s = cleanTowns(raw), p = s.post;
  if (!p.parcels) return null;
  // Once any delivery has paid, cancelling uses up that day's round rate.
  // Unstarted rounds may still be returned for free; the next day resets pay.
  return { ...s, post: { ...p, runs: Math.min(999, p.runs + (p.done ? 1 : 0)), parcels: null, done: 0 } };
}
export function harvestAccept(raw, today) { const s = cleanTowns(raw); return !s.harvest.active && s.harvest.day !== today ? { ...s, harvest: { day: s.harvest.day, active: true, picked: 0 } } : null; }
export function harvestPick(raw, i) { const s = cleanTowns(raw), h = s.harvest; return h.active && BEDS[i] && !(h.picked >> i & 1) ? { ...s, harvest: { ...h, picked: h.picked | 1 << i } } : null; }
export function harvestHandIn(raw, today) { const s = cleanTowns(raw); return s.harvest.active && s.harvest.picked === ALL_BEDS ? { next: { ...s, harvest: { day: today, active: false, picked: 0 } }, pay: HARVEST_PAY } : null; }
export function lampsAccept(raw, today) { const s = cleanTowns(raw); return !s.lamps.active && s.lamps.day !== today ? { ...s, lamps: { day: s.lamps.day, active: true, lit: 0 } } : null; }
export function lampTrim(raw, i, today) {
  const s = cleanTowns(raw), l = s.lamps; if (!l.active || !LAMPS[i] || l.lit >> i & 1) return null;
  const lit = l.lit | 1 << i;
  return lit === ALL_LAMPS ? { next: { ...s, lamps: { day: today, active: false, lit: 0 } }, pay: LAMP_PAY, last: true } : { next: { ...s, lamps: { ...l, lit } }, pay: 0, last: false };
}
export function readMark(raw, i) {
  const s = cleanTowns(raw); if (!MARKS[i] || s.marks >> i & 1) return null;
  const marks = s.marks | 1 << i, complete = marks === ALL_MARKS && !s.marksPaid;
  return { next: { ...s, marks, marksPaid: s.marksPaid || complete }, pay: complete ? MARK_REWARD : 0 };
}
export const daily = (raw, key, today) => { const s = cleanTowns(raw); return ['docket', 'supper', 'seminar', 'clinic'].includes(key) && s[key] !== today ? { ...s, [key]: today } : null; };
