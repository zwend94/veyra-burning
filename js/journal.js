// Journal: codex, statistics, log and achievements. Logic and text only; state lives in G.journal.
import { G } from './core.js';

export const CATEGORIES = { people: 'People', places: 'Places', factions: 'Factions', ships: 'Ships', hush: 'The Hush', creatures: 'Creatures' };

// ids match NPC, DISTRICTS, CAPS and VEH ids wherever one exists
const E = (cat, id, title, text) => ({ id, cat, title, text });
export const CODEX = Object.fromEntries([
  E('people', 'odessa', 'Odessa', 'Shipwright on Halden Terrace. She has rebuilt your Kestrel more often than she cares to discuss, and discusses it often.'),
  E('people', 'brannik', 'Brannik', 'Keeper of the Broken Compass. He hears nothing about your new friends, and he hears it very carefully.'),
  E('people', 'tamsin', 'Tamsin', 'A Kindling organiser on Halden. She prefers small jobs and quiet exits, and regards heroes as a paperwork problem.'),
  E('people', 'varro', 'Commander Varro', 'Commands the Long Patience. She means to lift the Iron Meridian off the sky, and would like her pilots to sleep afterwards.'),
  E('people', 'deke', 'Deke', 'Wing leader of the Kindling pilots. Names his missiles. Ask him and he will say he does not.'),
  E('people', 'marsh', 'Marsh', 'A grower in the Canopy Gardens. Holds that plants are honest, and keeps a list of the boots that trample them.'),
  E('people', 'moth', 'Moth', 'The Sump fixer. Looking is free, looking twice is a consultation.'),
  E('people', 'quill', 'Quill', 'Gunsmith of the Glass Market. She sells to all sides and reports that the charcoal coats\' guns jam. Odd, that.'),
  E('people', 'cassius', 'Cassius', 'Vehicle dealer. Every ship had one careful owner, though he will not say careful about what.'),
  E('people', 'ngozi', 'Ngozi', 'A market trader in the Canopy. Buys low, sells far away and never explains.'),
  E('people', 'sable', 'Sable', 'A medic in the Sump. Her table has no politics, only a steady stream of people who should have dodged.'),
  E('people', 'hale', 'Inspector Hale', 'Dominion liaison at Sovereign Court. He remembers faces and has not yet priced yours.'),
  E('people', 'grist', 'Grist', 'Scrap merchant. Buys broken things without judging how they broke, though he can usually tell.'),
  E('people', 'hob', 'Hob', 'Dockmaster of Cinder Dock. When the Dominion asked for his logs, he sent a recipe.'),
  E('people', 'jinx', 'Jinx', 'Race marshal. Six rings, one winner and a great deal of crying, some of it his.'),
  E('people', 'fennimore', 'Fennimore', 'Runs dice in the Sump. The dice are honest; he checked, and was disappointed.'),
  E('people', 'pim', 'Pim', 'Sells noodles in the Sump, mostly identifiable. Advises eating first and overthrowing after.'),

  E('people', 'oriel', 'Dean Oriel', 'Lectures in the open tiers of the Collegium, partly on principle and partly because the roof fund was cut.'),
  E('people', 'wenna', 'Wenna', 'Archivist of the Long Library. Some shelves are empty by order of the Dominion. She remembers what stood on them.'),
  E('people', 'tobin', 'Tobin', 'A student in his seventh year of a three-year course.'),
  E('people', 'ossel', 'Warden Ossel', 'Runs the Quiet Ward. Proud of the quiet.'),
  E('people', 'rusk', 'Rusk', 'Prisoner in Block A. His door has been open for a month and he has declined to mention it.'),
  E('people', 'mirel', 'Mirel', 'Waits on the bench outside the Ward for a sister who is still being processed.'),
  E('people', 'brisk', 'Auntie Brisk', 'Feeds Keelside from the old promenade deck. Credit is extended to anyone who washes a bowl.'),
  E('people', 'cobb', 'Cobb', 'A breaker who has been taking the liner apart for twenty years, carefully, so that it stays up.'),
  E('people', 'ames', 'Purser Ames', 'The Grand Tamarind\'s purser automaton. Regrets to inform passengers of a short delay.'),

  E('places', 'halden', 'Halden Terrace', 'Home port. Warm brick, loud cantinas and honest grease.'),
  E('places', 'glass', 'Glass Market', 'Awnings in every colour and a price on everything under them. Some things have two.'),
  E('places', 'court', 'Sovereign Court', 'The Dominion garrison. Violet banners, quiet boots and very clean steps that nobody enjoys.'),
  E('places', 'concord', 'Concord of Measures', 'The Assembly, the ministries and the Plaza of the Count. Every vote here is recorded, including the ones nobody was asked to cast.'),
  E('places', 'tacet', 'The Tacet House', 'The upper house of the Listeners, emptied in the Burning. The Dominion opens the great hall as a lesson. The inner doors have no handle on this side.'),
  E('places', 'legation', 'Legation Terraces', 'Envoys, good tea and very clean shop windows. The Tally Walk runs underneath and is where the work gets done.'),
  E('hush', 'tacet_house', 'The Upper House', 'The Listeners kept one house up in the light, where they wrote down water levels and taught the first year. The halls that matter were always below.'),
  E('places', 'canopy', 'Canopy Gardens', 'Terraces, clear water and glass domes for those who can pay. The rest can look up.'),
  E('places', 'sump', 'The Sump', 'Steam, neon and scrap beneath the city. It is where things fall, including people, who then open shops.'),
  E('places', 'anchorage', 'The Anchorage', 'The civil spaceport. Long queues, late departures and honest cargo, mostly.'),
  E('places', 'hollow', 'The Hollow', 'A ruined hall of the Listeners, far below the streets. Nobody comes here. Something still does the listening.'),
  E('places', 'foundry', 'Ember Foundry', 'Where the city melts itself down and starts again. Hard hats advised, not supplied.'),
  E('places', 'pier', 'Lantern Pier', 'Lights, stalls and one very slow wheel. Winnings are not guaranteed, nor is the railing.'),
  E('places', 'collegium', 'Orrery Collegium', 'The university quarter. A brass sky turns over the quad and the library lends to anyone who brings things back.'),
  E('places', 'ward', 'The Quiet Ward', 'Dominion detention on its own platform. One gate, one tower, and doors counted twice a night.'),
  E('places', 'keelside', 'Keelside', 'The liner Grand Tamarind came down and was never towed away. Several thousand people consider this a stroke of luck.'),
  E('places', 'cinder', 'Cinder Dock', 'A free station in orbit. Traders, fuel and gossip, in ascending order of value.'),
  E('places', 'patience', 'Long Patience', 'The Kindling carrier, hiding in plain sight. Named by someone with a sense of how long this would take.'),
  E('places', 'meridian', 'Iron Meridian', 'The Dominion dreadnought that sits over Veyra like a lid. Bring friends.'),
  E('places', 'sorrow', 'Old Sorrow', 'A dead liner, still full of pockets. Something else goes through them too.'),
  E('places', 'belt', 'Karrow Belt', 'Rocks, miners and scrappers. The rocks are the easiest to get on with.'),
  E('places', 'relays', 'The Listening Posts', 'Three Dominion relays far out from Veyra. They hear a great deal and understand very little of it.'),
  E('places', 'wells', 'Verdant Wells', 'Round limewashed houses at the foot of a terraced hill, with a windpump over the square, a flume down from the spring and a steward who counts every drop sold. It is where the east of Kharuun buys its water.'),
  E('places', 'ashwater', 'Ashwater', 'A frontier spaceport on Kharuun, a dry world a skip drive away. Sandstone, striped canopies and a cistern that has not filled in two years.'),

  E('factions', 'kindling', 'The Kindling', 'The rebels: worn cream paint, amber light and more resolve than spare parts. They ask for volunteers and prefer ones that steer.'),
  E('people', 'silencer', 'Silencers', 'They hear the quiet as well as you do. They were taught to hate it. One comes when the ordinary hunt has failed, and it comes alone.'),
  E('factions', 'dominion', 'The Dominion', 'Charcoal coats and violet light. It keeps order, chiefly by deciding what counts as disorder.'),
  E('factions', 'syndicate', 'The Sump Syndicate', 'What governs below, when anything does. Fees are negotiable; paying them is not.'),
  E('factions', 'traders', 'The Free Traders', 'Haulers and stallholders who sell to whoever is standing. They would like everyone to keep standing.'),

  E('ships', 'kestrel', 'Kestrel', 'Twin-boom Kindling starfighter. Old, loud and yours.'),
  E('ships', 'stiletto', 'Stiletto', 'Needle-nosed ring-wing racer. Fast, sharp and thin-skinned, like its usual owner.'),
  E('ships', 'mule', 'Mule', 'Armoured hauler gunship with four swivel pods. Turns when it has finished thinking about it.'),
  E('ships', 'heron', 'Heron', 'Long-legged courier on gull wings. It will get your cargo across the sky, provided there is not much of it.'),
  E('ships', 'lancet', 'Lancet', 'Dominion sickle interceptor. They rarely travel alone, which says something about their confidence.'),
  E('ships', 'halberd', 'Halberd', 'Dominion heavy gunship, well stocked with missiles. Do not sit in front of it to check.'),
  E('ships', 'finch', 'Finch', 'The Kindling wingman dart. Small, brave and assembled on a budget.'),
  E('ships', 'scrapper', 'Scrapper', 'A pirate salvage job. Much of it used to be somebody else.'),
  E('ships', 'barge', 'Ore Barge', 'Slow, huge and civil. It has right of way because nothing can persuade it otherwise.'),

  E('hush', 'hush', 'The Hush', 'The quiet underneath the noise of the world. Those who can hear it can sometimes ask it to move things.'),
  E('hush', 'listeners', 'The Listeners', 'The order that studied the Hush, now lost. They wrote little down, on principle, which everyone since has found inconvenient.'),
  E('hush', 'stillblade', 'The Stillblade', 'A flat ribbon of light strung taut between a grip and a floating keystone. It rings like struck glass and can turn a bolt.'),
  E('hush', 'silencers', 'Silencers', 'The Dominion\'s hunters of adepts, carrying violet blades. They are very good listeners, for the wrong reasons.'),
  E('hush', 'calm', 'Calm', 'The patient path. It mends and quiets, and is much harder than it sounds at about the third insult.'),
  E('hush', 'fury', 'Fury', 'The loud path. It works at once and sends the bill later.'),
].map(e => [e.id, e]));

const DISTRICTS = ['concord', 'tacet', 'legation', 'halden', 'glass', 'court', 'canopy', 'sump', 'anchorage', 'hollow', 'foundry', 'pier', 'collegium', 'ward', 'keelside', 'silt', 'deeps', 'sumpward', 'cross', 'stillwater', 'footings'];
const fresh = () => ({ codex: [], stats: {}, log: [], achieved: [] });
export function journalState() { return G.journal || (G.journal = fresh()); }
export const journalSave = () => JSON.parse(JSON.stringify(journalState()));
export function journalLoad(saved) {
  const o = saved && typeof saved === 'object' ? saved : {}, s = fresh(), list = v => (Array.isArray(v) ? v : []);
  s.codex = [...new Set(list(o.codex).filter(id => Object.hasOwn(CODEX, id)))];
  for (const [k, v] of Object.entries(o.stats || {})) if (Number.isFinite(v)) s.stats[k] = v;
  s.log = list(o.log).filter(l => l && typeof l.text === 'string').slice(-50).map(l => ({ t: Number.isFinite(l.t) ? l.t : 0, text: l.text }));
  s.achieved = [...new Set(list(o.achieved).filter(id => ACHIEVEMENTS.some(a => a.id === id)))];
  return (G.journal = s);
}

// ---------------------------------------------------------------- codex
export function unlock(id) {
  const s = journalState(); if (!Object.hasOwn(CODEX, id) || s.codex.includes(id)) return false;
  s.codex.push(id); return true;
}
export const unlocked = id => journalState().codex.includes(id);
export const entries = category => Object.values(CODEX).filter(e => (!category || e.cat === category) && unlocked(e.id));

// ---------------------------------------------------------------- statistics
const whole = v => Math.floor(v).toLocaleString('en-GB');
const dist = v => (v < 1000 ? `${Math.floor(v)} m` : `${(v / 1000).toFixed(1)} km`);
const span = v => `${Math.floor(v / 3600)}:${String(Math.floor(v / 60) % 60).padStart(2, '0')}`;
const STAT = [
  ['time', 'Time played', span], ['footKills', 'Enemies downed on foot'], ['shipKills', 'Ships destroyed'], ['subsystems', 'Capital subsystems destroyed'],
  ['deflects', 'Bolts deflected'], ['walked', 'Distance on foot', dist], ['flown', 'Distance flown', dist], ['chapters', 'Chapters finished'],
  ['jobs', 'Jobs done'], ['races', 'Races won'], ['earned', 'Credits earned'], ['deaths', 'Deaths'], ['districts', 'Districts visited'],
  ['codex', 'Codex entries'],
  ['echoes', 'Listener echoes found'], ['crates', 'Lost cargo recovered'], ['posts', 'Dominion posts taken'], ['freed', 'Districts freed'], ['homes', 'Rooms bought'], ['silencers', 'Silencers defeated'], ['duels', 'Duels won'],
];
export function bump(key, n = 1) {
  const s = journalState().stats; if (!Number.isFinite(n)) return s[key] || 0;
  return (s[key] = (s[key] || 0) + n);
}
function counts() {
  const j = journalState(), c = Object.fromEntries(STAT.map(([k]) => [k, 0]));
  return Object.assign(c, j.stats, { districts: DISTRICTS.filter(unlocked).length, codex: j.codex.length });
}
export function stats() {
  const c = counts();
  return STAT.map(([key, label, fmt = whole]) => ({ key, label, value: c[key], text: fmt(c[key]) }));
}

// ---------------------------------------------------------------- log
export function note(text) {
  const s = journalState(); s.log.push({ t: Math.floor(s.stats.time || 0), text: String(text) });
  if (s.log.length > 50) s.log.splice(0, s.log.length - 50);
}
export const log = () => journalState().log.map(l => ({ ...l, when: span(l.t) }));

// ---------------------------------------------------------------- achievements
const A = (id, name, desc, test) => ({ id, name, desc, test });
export const ACHIEVEMENTS = [
  A('first_blood', 'It Started It', 'Down your first enemy on foot.', s => s.footKills >= 1),
  A('crowd', 'Crowd Control', 'Down 100 enemies on foot.', s => s.footKills >= 100),
  A('wing', 'Off Their Wings', 'Destroy your first ship.', s => s.shipKills >= 1),
  A('ace', 'Ace of Veyra', 'Destroy 50 ships.', s => s.shipKills >= 50),
  A('saboteur', 'Load-bearing', 'Destroy 10 capital subsystems.', s => s.subsystems >= 10),
  A('turn', 'Not Today', 'Deflect a bolt.', s => s.deflects >= 1),
  A('mirror', 'Return Post', 'Deflect 100 bolts.', s => s.deflects >= 100),
  A('boots', 'Shoe Leather', 'Travel 10 km on foot.', s => s.walked >= 10000),
  A('miles', 'Long Way Round', 'Fly 500 km.', s => s.flown >= 500000),
  A('odd_jobs', 'Odd Jobs', 'Finish 5 jobs.', s => s.jobs >= 5),
  A('reliable', 'Dangerously Reliable', 'Finish 25 jobs.', s => s.jobs >= 25),
  A('story', 'Meridian Falls', 'Finish all eight chapters.', s => s.chapters >= 8),
  A('racer', 'Legal If Unseen', 'Win a race.', s => s.races >= 1),
  A('purse', 'Heavy Pockets', 'Earn 10,000 credits.', s => s.earned >= 10000),
  A('tourist', 'Five Floors', 'Visit five districts.', s => s.districts >= 5),
  A('flag', 'Change of Colours', 'Free a district.', s => s.freed >= 1),
  A('open_city', 'Open City', 'Free all eleven districts.', s => s.freed >= 11),
  A('reader', 'Well Read', 'Unlock 25 codex entries.', s => s.codex >= 25),
  A('survivor', 'Ten Cots Later', 'Die ten times and keep going.', s => s.deaths >= 10),
  A('level5', 'Getting Somewhere', 'Reach level 5.', s => s.level >= 5),
  A('level15', 'Seasoned', 'Reach level 15.', s => s.level >= 15),
  A('level30', 'Nothing Left to Prove', 'Reach level 30.', s => s.level >= 30),
  A('fencer', 'Society Champion', 'Beat every partner in the fencing society.', s => s.duels >= 5),
  A('unsilenced', 'Still Talking', 'Defeat a Silencer.', s => s.silencers >= 1),
  A('home', 'A Door of One\'s Own', 'Buy a safehouse.', s => s.homes >= 1),
  A('calm', 'Still Water', 'Walk the Calm path.', s => s.align >= 30),
  A('fury', 'Short Fuse', 'Walk the Fury path.', s => s.align <= -30),
  A('sworn', 'Sworn In', 'Become sworn to any faction.', s => Math.max(...Object.values(s.standing)) >= 60),
  A('notorious', 'Poster Face', 'Become hostile to any faction.', s => Math.min(...Object.values(s.standing)) <= -50),
  A('maker', 'Made It Myself', 'Craft something.', s => s.crafted >= 1),
  A('relic', 'Older Than Manners', 'Own a relic.', s => s.relics >= 1),
  A('kitted', 'Fully Dressed', 'Fill all six gear slots.', s => s.geared >= 6),
];
export function check() {
  const j = journalState(), r = G.rpg;
  const s = {
    ...counts(), level: r?.level || 1, align: r?.align || 0, standing: { kindling: 0, ...r?.standing }, crafted: r?.stats.crafted || 0,
    relics: r?.inventory.filter(i => i.rarity >= 3).length || 0, geared: Object.values(r?.equipped || {}).filter(u => u != null).length,
  };
  const got = ACHIEVEMENTS.filter(a => !j.achieved.includes(a.id) && a.test(s));
  for (const a of got) j.achieved.push(a.id);
  return got;
}
export const achieved = id => journalState().achieved.includes(id);
