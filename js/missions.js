import * as playtestFunding from './playtest-funding.js';
import { awardStartingCredits } from './starting-credits.js';
import { manifestOptions } from './first-watch.js';
import { localCampaignFor } from './universe.js';
import { missionCueOption } from './mission-cues.js';
import { localCrowdProfile } from './planetary-crowd.js';
// Story, side jobs, shops, NPC talk and world events.
import { G, V3, rng, pick, rand, clamp } from './core.js';
import { ui } from './ui.js';
import { audio } from './audio.js';
import { createEncounters } from './encounters.js';
import { createActivities } from './activities.js';
import { createAloft } from './aloftjobs.js';
import { RANKS } from './silencer.js';
import { BLADE_SLOT, swingPose } from './melee.js';
import { zoneRoot } from './world.js';
import { ECHO_ALL, echoCount, echoMask, heardEcho, finishEcho, mountStillbladeReveal } from './stillblade-awakening.js';
import { createFoot } from './footlife.js';
import { createSilt } from './siltlife.js';
import { createDeeps } from './deepslife.js';
import { createDeepLife } from './deeplife.js';
import { createUnderground } from './underground.js';
import { ACT_I_END } from './veyra-campaign-state.js';
import { freshAct1, revisedAct1, act1Label } from './act1-state.js';
import { createAct1 } from './act1-campaign.js';
import { createVeyraCampaign } from './veyra-campaign.js';
import { createVeyraUnderground } from './veyra-underground.js';
import { createQuests } from './quests.js';
import { createTrade } from './trade.js';
import { createTrials, COURSES } from './trials.js';
import { createJourney, open as tripOpen } from './journey.js';
import { createDeadWeight } from './deadweight.js';
import { hint } from './hints.js';
import { RUMOURS, LINES, HUSH_LINES, CHOICES } from './lines.js';
import { VEH } from './ships.js';
import { cassiusVehicleRows, selectCassiusHull } from './vehicle-offer-policy.js';
import * as R from './rpg.js';
import * as Checks from './checks.js';
import { bump, note, journalState } from './journal.js';
import * as commerce from './commerce.js';
import * as factions from './factions.js';
import { createFactionLife } from './factionlife.js';
import { createKindlingArc } from './kindling.js';
import { createTamsin } from './tamsin.js';
import { createOpenRoad } from './open-road.js';
import { createTerritory } from './territory.js';
import { createTierJobs } from './tierjobs.js';
import { createCompanions } from './companions.js';
import { createSpires } from './spires.js';
import { createOrbitBattles } from './orbit-battles.js';
import { createConvergence } from './convergence.js';
import { launchFinchEscort, assignFinchWave, finchSortieStatus, finchSortieOutcome } from './resistance-flight-group.js';
import { createSaga } from './saga.js';
import { classifyJob, classifyStory } from './mission-presentation.js';
const { addXp, XP } = R;

const HERO = 'Carnivorous';
const CITY = ['halden', 'glass', 'court', 'canopy', 'sump'];
const PNAME = { collegium: 'the Collegium', ward: 'the Ward', keelside: 'Keelside', halden: 'Halden', glass: 'the Glass Quarter', court: 'the Court', canopy: 'the Canopy', sump: 'the Sump', cinder: 'Cinder Dock', patience: 'the Long Patience', meridian: 'the Iron Meridian', belt: 'the Karrow Belt', sorrow: 'Old Sorrow' };

// name, title, home, story-stage chat: newcomer, joined, deep in, after the win
const NPC = {
  odessa: ['Odessa', 'Shipwright', 'halden', 'Try not to park it on anything this time. Or anyone.', 'Amber paint under your nails. I saw nothing, loudly.', 'I am stocking parts I cannot pronounce. Bring her back in one piece.', 'Sky looks bigger without that slab in it. Still charging you full price.'],
  marsh: ['Marsh', 'Grower', 'canopy', 'Plants are honest. They die when you neglect them and say nothing smug.', 'The seedlings took. Somebody has to plant things for afterwards.', 'Dominion patrols trample my beds. I have started keeping a list.', 'First fruit of the season. Eat it before you make a speech about it.'],
  anwe: ['Registrar Anwe', 'Assembly registry', 'concord', 'The public gallery is open. The public is advised to be quiet in it.', 'You are not on any list I keep. I find that restful and a little alarming.', 'Attendance is down. Attendance is always recorded as full.', 'There is to be a real vote. I have had to look up how.'],
  sarrow: ['Speaker Sarrow', 'Speaker of the Assembly of Measures', 'concord', 'The chamber hears petitions on the ninth day. Today is not it.', 'Your friends below would be surprised how many of us read the tallies.', 'When the sky is quiet, members remember they have constituents.', 'No lid on the sky, and they look at me as if I should say something.'],
  ilse: ['Keeper Ilse', 'Caretaker of the Tacet House', 'tacet', 'The hall is open. Please do not touch the bowl. Or do. Gently.', 'I sweep. My mother swept. Neither of us was ever asked what we heard.', 'Some nights the inner doors are warm.', 'The hall stays quiet no matter what happens outside.'],
  quellan: ['Envoy Quellan', 'Legation of the dry worlds', 'legation', 'I have an appointment with the Assembly. I have had it for four years.', 'Kharuun sends ore up and receives forms. I carry the forms.', 'The tea on the south side is honest. Start there.', 'For once they are returning my messages. I hardly know what to send.'],
  'ressa-race': ['Ressa Venn','Saltwind charter steward','halden','Kharuun has a circuit cut into the old salt canyon. Five rentals. Take a charter, not your own ship.','Leave politics at the bar. Two laps, clean racing.','Even the Dominion has to slow for the rails.','The frontier is open. Race for the pleasure of it.'],
  brannik: ['Brannik', 'Keeper of the Broken Compass', 'halden', 'Tab is open, patience is not.', 'I hear nothing about your new friends. I hear it very carefully.', 'Troopers asked after you. I told them you tip badly. Kept it believable.', 'Drinks on the house. One. The house is not made of money.'],
  tamsin: ['Tamsin', 'Kindling organiser', 'halden', 'Sit. You look like someone who is about to have an opinion.', 'Small jobs, quiet exits. Heroes are a paperwork problem.', 'Every code we steal is a door we never have to kick in.', 'We won. Now comes the hard part: meetings.'],
  varro: ['Commander Varro', 'Long Patience', 'patience', 'We take volunteers. We prefer ones that steer.', 'My pilots are tired. Make it count so they can sleep.', 'The Meridian sits over this world like a lid. I mean to lift it.', 'I have not had an order to give all morning. It is unbearable. Sit down.'],
  deke: ['Deke', 'Wing leader', 'patience', 'New face. Keep it attached.', 'You fly like you are late for lunch. Works, though.', 'I named my missiles. Do not ask. Fine: Gerald.', 'Retired for eight whole days now. Hated every one.'],
  quartermaster: ['Quartermaster', 'Long Patience stores', 'patience', 'Sign here. And here. War runs on signatures.', 'You may have one of anything, if anything existed.', 'I have twelve left boots and a mission of great importance.', 'Surplus. I never thought I would see surplus. I feel faint.'],
  moth: ['Moth', 'Sump fixer', 'sump', 'Looking is free. Looking twice is a consultation.', 'Kindling credit spends fine down here, provided it is real credit.', 'You bring me Dominion codes like a cat brings birds. I am touched, and worried.', 'Black market is just market now. Terribly dull.'],
  ledger: ['Ledger', 'Job broker', 'halden', 'Work is work. I take no cut you would notice.', 'I have jobs that do not ask who your friends are.', 'Your name raises the price. In both directions.', 'Peacetime work. Fewer explosions, same paperwork.'],
  quill: ['Quill', 'Gunsmith', 'halden', 'A blaster is a promise. Buy a well-made one.', 'I did not sell anything to the Kindling. I sold it to you. Repeatedly.', 'The charcoal coats buy from me too. Theirs jam. Odd, that.', 'Business is slow. How wonderful.'],
  cassius: ['Cassius', 'Vehicle dealer', 'glass', 'One careful owner. I will not say careful about what.', 'Rebel discount? Never heard of it. Ask me again richer.', 'Everything here outruns a lancet. Downhill. With prayer.', 'Celebrity pricing now applies. To you. Upward.'],
  ngozi: ['Ngozi', 'Market trader', 'canopy', 'Buy low, sell far away, never explain.', 'Food goes where soldiers are not. Help it get there.', 'Prices jump whenever a frigate coughs.', 'Trade is open. I might even sleep.'],
  trader: ['Station Trader', 'Cinder Dock exchange', 'cinder', 'Everything is imported. Even the air. Especially the price.', 'I saw no amber lights. My eyes are very expensive to open.', 'Shipping lanes are a lottery. I sell tickets.', 'Lanes are clear. My margins are not.'],
  bar: ['Sallow', 'Cinder Dock bar', 'cinder', 'We serve anyone with hands, and most without.', 'Spacers toast the Kindling under their breath. Loud breath, some of them.', 'Every table has a theory. Table six is nearly right.', 'They cheered for a week. I am still mopping.'],
  pim: ['Pim', 'Noodle cart', 'sump', 'Noodles. Hot. Mostly identifiable.', 'Eat first, overthrow after.', 'You are getting thin. Revolution is bad for the noodle trade.', 'I named a bowl after you. It is large and it complains.'],
  fennimore: ['Fennimore', 'Dice', 'sump', 'Luck is a lady. She has left me several times.', 'Rebels gamble with their lives. I only take money. I am the moral one.', 'The dice are honest. I checked. I was disappointed.', 'Victory! Care to lose your share of it?'],
  sable: ['Sable', 'Medic', 'halden', 'Hold still. Or do not, and bleed artistically.', 'I patch whoever falls on my table. The table has no politics.', 'You come in often. Consider dodging.', 'Quiet week. I have been reduced to treating hangovers.'],
  hale: ['Inspector Hale', 'Dominion liaison', 'court', 'Citizen. I remember faces. Yours is mildly forgettable. Keep it so.', 'You smell of engine coolant and poor choices.', 'I know what you are. I simply have not priced it yet.', 'Inspector is a flexible title. I am now inspecting for the new people.'],
  grist: ['Grist', 'Scrap merchant', 'sump', 'Bring me broken things. I do not judge how they broke.', 'Dominion plating melts nicely. Purely an observation.', 'War is good for scrap. I hate that about it.', 'Biggest wreck in history fell out of the sky. I wept with joy.'],
  hob: ['Hob', 'Dockmaster', 'cinder', 'Berth fee is waived if you do not hit anything. You will pay.', 'Your transponder says "fishing charter". Bold.', 'Dominion asked for my logs. I gave them a recipe.', 'Berth is yours. Permanently. Please still do not hit anything.'],
  contact: ['The Contact', 'Nobody in particular', 'cinder', 'You did not see me. I was never very visible.', 'The Kindling pays in gratitude. I pay in money. Choose.', 'There are pirates with your face on a poster. Flattering likeness.', 'With the Dominion gone I may have to get a name.'],
  oriel: ['Dean Oriel', 'Orrery Collegium', 'collegium', 'Every question is welcome. The ones about the Dominion are welcome quietly.', 'Half my third row has stopped attending. I mark them present.', 'They removed Listener history from the syllabus. I now teach it as astronomy.', 'First lecture in years with the doors open. I forgot my notes.'],
  wenna: ['Wenna', 'Archivist, the Long Library', 'collegium', 'Silence, please. Or interesting noise.', 'A Listener manuscript is just a manuscript if you file it under plumbing.', 'The Dominion sent a list of banned books. Very useful. I had missed two.', 'I am unsealing the lower stacks. Bring a lamp and no soup.'],
  tobin: ['Tobin', 'Student, seventh year', 'collegium', 'If anyone asks, I am at the library.', 'I joined a reading group. We have not read anything. We have painted a lot.', 'My thesis was on Dominion law. It keeps changing. I may never finish. Wonderful.', 'They want my thesis by spring. I preferred the war.'],
  ossel: ['Warden Ossel', 'The Quiet Ward', 'ward', 'State your business, then take it elsewhere.', 'Your face is nearly on one of my forms. Nearly.', 'Intake has doubled. I requested walls. They sent forms.', 'I have been asked to open the doors. I am looking for the correct form.'],
  rusk: ['Rusk', 'Prisoner, Block A', 'ward', 'My door does not lock. Do not tell them. Where would I go?', 'Amber light in the sky again. The whole block pretended to sleep.', 'The guards are frightened. You can tell by how politely they count.', 'They said I could leave. I am finishing my soup first.'],
  mirel: ['Mirel', 'Waiting at the gate', 'ward', 'My sister went in for asking a question. I am careful to have none.', 'If your friends ever come through that gate, she is in Block C.', 'They have stopped saying "soon". I preferred "soon".', 'She came out this morning. I still sit here. Habit.'],
  brisk: ['Auntie Brisk', 'Soup deck, Keelside', 'keelside', 'Sit. Eat. Argue afterwards.', 'Half the bowls here have fed somebody the Dominion is looking for. Which half, I forget.', 'Patrols do not come down. The stairs defeat them.', 'Free soup today. It is the same soup. Do not look like that.'],
  cobb: ['Cobb', 'Breaker', 'keelside', 'Do not lean on that. It is holding up a family.', 'Drive cores are still warm after twenty years. I sleep very close. Lovely.', 'Somebody wants liner plate for a warship. I did not ask which colour flag.', 'Plenty of fresh wreckage lately. I am an old man spoilt.'],
  ames: ['Purser Ames', 'Grand Tamarind', 'keelside', 'Welcome aboard. We regret a short delay of twenty-one years.', 'Passengers are reminded that rebellion is not permitted on the promenade deck.', 'I have logged nine hundred Dominion patrols. None held a ticket.', 'I am told conditions have improved. Departure remains under review.'],
  jinx: ['Jinx', 'Race marshal', 'glass', 'Six rings, one winner, and a great deal of crying.', 'Racing is legal if nobody official can keep up.', 'The patrols bet on you. They lost. Very awkward.', 'Official league now. There are forms. I am devastated.'],
};
const SPACEFOLK = ['varro', 'deke', 'quartermaster', 'hob', 'trader', 'bar', 'contact'];
const stage = () => (G.flags.won ? 3 : G.story >= 5 ? 2 : G.joined ? 1 : 0);

// ---------------------------------------------------------------- world helpers
const copy = p => V3(p.x, p.y, p.z);
const off = (p, x, y, z) => V3(p.x + x, p.y + y, p.z + z);
const posOf = id => { const p = G.api.place(id) || G.api.capital?.(id); return p ? copy(p.pos || p) : V3(); };
const npcAt = id => { const p = G.api.npcPos(id); return p ? copy(p) : posOf(NPC[id][2]); };
const npcMark = (id, label) => ({ zone: SPACEFOLK.includes(id) ? 'space' : 'city', pos: npcAt(id), label: label || NPC[id][0] });
const spot = (name, fallback) => { const p = G.api.spot?.(name) || G.api.place(name)?.pos; return p ? copy(p) : copy(fallback || G.api.playerPos()); };
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const around = (p, n, r) => Array.from({ length: n }, (_, i) => off(p, Math.cos(i / n * 6.283) * r, 0, Math.sin(i / n * 6.283) * r));
const gone = list => list.every(e => !e.alive);
const flying = () => !G.api.onFoot() && !!G.api.vehicle();
const clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const later = f => () => { f?.(); };   // ui closes the dialogue unless f opened another
const leave = { t: 'Leave', f: later() };
const choose = (name, sub, text, opts, wide) => ui.choose({ name, sub, text, opts, wide });
const pay = n => { G.credits += n; audio.sfx('win'); };
const spend = n => { if (G.credits < n) { audio.sfx('deny'); return false; } G.credits -= n; audio.sfx('buy'); return true; };
const toast = (t, k) => ui.toast(t, k);

// Paged conversation; pages: [speaker, line, reply, CHOICES key]
function converse(pages, done, i = 0) {
  const [who, text, reply, key] = pages[i], on = () => (i + 1 < pages.length ? converse(pages, done, i + 1) : done?.());
  const chosen = (G.flags.chose ||= {}), more = key && !chosen[key] ? CHOICES[key] : [];
  choose(who, '', text, [{ t: reply || 'Go on', f: later(on) }, ...more.map(([t, n, cost = 0, need]) => ({
    t: cost ? `${t} (${cost} cr)` : t, note: need ? `[${Checks.tag(need)}]` : n > 0 ? 'Calm' : 'Fury', off: G.credits < cost || !Checks.met(need),
    f: later(() => { chosen[key] = 1; G.credits -= cost; sway(n); note(t); on(); }) }))]);
}

// ---------------------------------------------------------------- alignment and standing
const say = (t, k = 'info') => { if (t) toast(t, k); };
const sway = n => say(R.lean(n, n > 0 ? 'mercy' : 'cruelty'));
const stands = list => { for (const [f, n] of list) say(R.stand(f, n), n > 0 ? 'good' : 'bad'); };
// what finishing each chapter does to the factions' view of the hero
const CHAPTER_STANDING = [[['traders', 4]], [['kindling', 10]], [['kindling', 6]], [['kindling', 8], ['traders', 4]], [['kindling', 8]], [['kindling', 8], ['syndicate', 6]], [['kindling', 10]], [['kindling', 20], ['traders', 8]]];
// side work: [calm or fury, standing...]
const JOB_DEEDS = {
  courier: [1, ['traders', 2]], fare: [1, ['traders', 1]], thugs: [2, ['traders', 3]], scrappers: [0, ['traders', 3]], race: [0, ['traders', 1]],
  smuggle: [0, ['syndicate', 8], ['traders', 3], ['dominion', -3]], relay: [0, ['kindling', 4]], mine: [0, ['traders', 2]], salvage: [0, ['syndicate', 3]],
  convoy: [0, ['kindling', 5]], distress: [6, ['traders', 4]], mugging: [4, ['traders', 2]], skirmish: [2, ['kindling', 3]],
};
function deeds(kind) {
  const [n, ...list] = JOB_DEEDS[kind] || [0];
  if (n) sway(n); stands(list);
}
const spoils = kind => { const got = R.lootJob(kind); if (got) toast(`Salvage: ${got}`, 'good'); };
// one-time keepsakes for chapters and the longer jobs; flags.granted stops a reload or a repeat paying twice
const GIFTS = {
  chapter0: [['repair_kit', 2]], chapter1: [['medkit', 2]], chapter2: [['pilot_visor', 1]], chapter3: [['shield_cell', 3]],
  chapter4: [['duster', 1]], chapter5: [['clean_papers', 2]], chapter6: [['skip_bank', 1]], chapter7: [['aegis_coat', 1]],
  spire_op: [['clean_papers', 2], ['shield_cell', 2]],
  quest_heist: [['founding_coin', 1]], quest_rescue: [['mag_boots', 1]], quest_investigation: [['saint_coil', 1]], quest_escort: [['cargo_net', 1]], quest_rivalry: [['leapers', 1]],
};
function gift(key) { const r = GIFTS[key] && commerce.grant({ items: GIFTS[key] }, key); if (r?.ok && r.got.length) toast(`Received: ${r.got.join(', ')}`, 'good'); }
// changes when a chapter ends or a few more jobs are done; charity and vendor stock renew with it
const period = () => G.story * 100 + Math.floor((journalState().stats.jobs || 0) / 3);
G.shopPeriod = period;

// Everything a step spawns, removed in one call
function bag() {
  let ents = [], things = [];
  return {
    ships(...a) { const l = G.api.spawnShips(...a) || []; ents.push(...l); return l; },
    troops(look, faction, pts, o) { const l = G.api.spawnTroops(look, faction, pts, { alert: true, ...o }) || []; for (const e of l) e.angry = e.missionAngry = e.faction !== 'kindling'; ents.push(...l); return l; },
    mount(t) { if(t)things.push(t); return t; },
    rings(pts) { const r = G.api.ringSet(pts); things.push(r); return r; },
    interact(o) { const h = G.api.interact(o); things.push(h); return h; },
    clear() { if (ents.length) G.api.removeEnts(ents); for (const t of things) t.remove(); ents = []; things = []; },
  };
}

// ---------------------------------------------------------------- step factories
// step = { text, sub?(), marker?(), start(), tick(dt)=>bool, end(), talk?:npcId, onTalk?(), failed?:string, cp?, hot? }
function step(text, o = {}) {
  const b = bag();
  const s = { text, cp: o.cp, hot: o.hot, hint: o.hint, talk: o.talk, marker: o.marker && (() => o.marker(s)), sub: o.sub ? () => o.sub(s) : null };
  s.start = () => { s.done = false; s.failed = null; s.t = 0; s.hits = 0; s.d = {}; o.start?.(s, b); };
  s.tick = dt => { s.t += dt; return !!o.tick?.(s, b, dt) || s.done; };
  s.end = () => b.clear();
  if (o.onTalk) s.onTalk = () => o.onTalk(s);
  return s;
}
const talk = (id, text, pages, o = {}) => step(text, { talk: id, marker: () => npcMark(id), onTalk: s => converse(pages, () => { s.done = true; }), ...o });
const goTo = (text, mark, test, o = {}) => step(text, { marker: mark, tick: test, ...o });
const board = (text, o = {}) => step(text, {
  marker: () => ({ zone: G.zone, pos: copy(G.vehicles.find(v => v.type === G.ship)?.pos || npcAt('odessa')), label: 'Your ship' }),
  tick: flying, ...o,
});
// Several steps kept under one step number, so a chapter can grow without changing what older saves mean.
// How far it got is in G.flags[key]; each part is a checkpoint. o.end(true) runs when all are done, o.end(false) when interrupted
const stages = (list, key, o = {}) => {
  let i = 0; const c = () => list[i], state = o.state || (() => G.flags);
  const s = { cp: true, get talk() { return c().talk; }, onTalk: () => c().onTalk?.(), get tag() { return c().tag; }, get hot() { return c().hot; }, get fight() { return c().fight; }, get text() { return c().text; }, get hint() { return c().hint; }, marker: () => c().marker?.(), sub: () => c().sub?.() };
  s.start = () => { s.failed = null; s.over = false; i = clamp(state()[key] | 0, 0, list.length - 1); c().start(); };
  s.tick = dt => {
    const ok = c().tick(dt); s.failed = c().failed; if (s.failed || !ok) return false;
    if (i === list.length - 1) return (s.over = true);
    c().end(); state()[key] = ++i; c().start(); audio.sfx('ui'); toast(c().text); G.api.save(); return false;
  };
  s.end = () => { c().end(); if (s.over) delete state()[key]; o.end?.(s.over); };
  return s;
};
// Spawn once the player is close, finish when every target is down. Targets taken away unbeaten (leaving the zone clears it) come back on return
const kill = (text, { zone, at, range = 500, spawn, label = 'Hostiles', fail, ...o }) => Object.assign(step(text, {
  marker: () => ({ zone, pos: at(), label }),
  tick: (s, b) => {
    if (!s.d.foes) { if (G.zone === zone && G.api.playerPos().distanceTo(at()) < range) s.d.foes = spawn(b, s); return false; }
    if (s.d.foes.some(e => e.removed)) { b.clear(); s.d.foes = null; return false; }
    const why = fail?.(s); if (why) s.failed = why;
    return gone(s.d.foes);
  },
  sub: s => (s.d.foes ? `${s.d.foes.filter(e => e.alive).length} left` : ''),
  ...o,
}), { fight: true });
// the marker moves on to the next spot still waiting
const interact = (text, { zone, at, label, r = 3, times = 1, ...o }) => step(text, {
  marker: s => { let i = 0; while (i < times - 1 && s.d?.got?.[i]) i++; return { zone, pos: at(i), label }; },
  start: (s, b) => {
    s.d.got = {};
    for (let i = 0; i < times; i++) {
      const h = b.interact({ zone, pos: at(i), label, r, f: () => { h.remove(); s.d.got[i] = true; s.hits++; audio.sfx('pickup'); if (s.hits >= times) s.done = true; } });
    }
    o.start?.(s, b);
  },
  sub: s => (times > 1 ? `${s.hits} of ${times}` : ''),
  cp: o.cp, hot: o.hot,
});
const escape = (text, secs, mark, test, why) => step(text, {
  hot: true, marker: mark,
  tick: s => { if (s.t > secs) s.failed = why; return test(); },
  sub: s => clock(secs - s.t),
});
const loseHeat = (text, o = {}) => step(text, { hot: true, tick: () => G.heat <= 0, sub: () => (G.hidden ? 'Out of sight. Stay hidden' : G.mode === 'foot' ? 'They can see you. Get round a corner' : 'They can see you. Run low, keep towers between you'), ...o });

// ---------------------------------------------------------------- capital helpers
const cap = id => G.api.capital(id);
function subs(id, kind) {
  const all = cap(id)?.subs || [];
  const l = all.filter(e => new RegExp(kind, 'i').test(`${e.type} ${e.sub} ${e.name}`));
  return l.length ? l : all;
}
function open(id) { G.api.unlockCapital(id); cap(id)?.setShield(false); }

// ---------------------------------------------------------------- story
const deadWeight = () => createDeadWeight({ step, stages, off, banner: (a, b) => ui.banner(a, b, 'narrative') });
const terminalPos = () => spot('terminal', posOf('court'));
const reactorPos = () => spot('reactor', posOf('meridian'));
const corePos = () => (cap('meridian')?.subs || []).find(e => /core/i.test(`${e.type} ${e.sub} ${e.name}`))?.pos || posOf('meridian');

const act1 = createAct1({ step, stages, kill, choose, converse, toast, npcMark, uiOpen:()=>ui.isOpen(), callingMarker:()=>calling && cur(calling).marker?.() || {zone:'city',pos:sumpEdge(),label:'Tollo’s calling'}, callingText:()=>calling && cur(calling).text });

const STORY = [
  { title: 'Grease and Gravity', reward: 400, steps: () => [
    talk('odessa', 'Collect your Kestrel from Odessa', [
      ['Odessa', 'She flies again, Carnivorous. Your papers say pilot, and today you’ve got a delivery. I replaced both couplings and the sandwich you left in the intake.', 'Was the sandwich all right?'],
      ['Odessa', 'It was not all right. It had opinions. Your crate for Marsh is aboard: Canopy Gardens, lower beds. He’s growing food where the lamps burned the old beds. Get those seedlings there in one piece. No stunts.', 'No stunts. Then lunch.'],
      ['Odessa', 'Delivery first. Lunch is for people who pay their repair bill on time.', 'Cruel. Fair. Cruel.'],
      ['Odessa', 'And fly low and polite. The Dominion fines anyone who flies as if the sky were theirs. If you want lunch money afterwards, Ledger by the pads has work.', 'Low, polite, on time.']]),
    board('Board the Kestrel', { cp: true }),
    deadWeight(), // stays step 2, and the landing step 3: saves store the number
    step('Fly to the Canopy, set down and find Marsh', { talk: 'marsh', cp: true, hint: 'land', marker: () => npcMark('marsh'),
      onTalk: s => converse([
        ['Marsh', 'That crate is breathing. Good. Seedlings ought to.', 'They rode upfront. I sang.'],
        ['Marsh', 'Then they have suffered enough. Forty sprouts for the lower beds, where the Dominion lamps burned out the old ones.', 'They burned your garden?'],
        ['Marsh', 'They said it grew without a permit. Here is your pay, and a pear. Eat the pear.', 'Best contract I ever signed.', 'marsh']], () => inspector(() => { s.done = true; })) }),
  ], done: () => opened() },
  { title: 'The Broken Compass', reward: 300, steps: () => [
    talk('brannik', 'Find Brannik at Halden’s Broken Compass cantina', [
      ['Brannik', 'Tamsin asked for the pilot who took those seedlings up to the Canopy without losing a crate or a landing permit. She’s waiting in the back booth. Ordered water, paid in advance.', 'What does she want with me?'],
      ['Brannik', 'Ask her. A landing permit costs more than some families eat in a week. She is bringing together pilots who know the city, and the people whose food never reaches it. If you decide to hear her out, keep it at the table.', 'I’ll listen first.']]),
    step('Speak to Tamsin in the back booth about the Kindling’s offer', { talk: 'tamsin', marker: () => npcMark('tamsin'), onTalk: s => pitch(s) }),
    kill('Defend yourself at the cantina entrance when the Dominion patrol interrupts', { cp: true, hot: true, zone: 'city', range: 160, label: 'Dominion squad',
      at: () => spot('cantinaOut', npcAt('brannik')),
      spawn: b => { G.api.radio('Dominion', 'Patrol six. Unlicensed conversation reported. Nobody leaves.'); return b.troops('trooper', 'dominion', around(spot('cantinaOut', npcAt('brannik')), 6, 5), {corpseKey:'broken-compass-patrol'}); } }),
    talk('tamsin', 'Return to Tamsin at the booth for the Long Patience route', [
      ['Tamsin', 'That is what a conversation costs here. Brannik will have to put his door back together; the people at the next table did not ask for any of this. Are you all right?', 'I wish it hadn’t come to that.', 'cantina'],
      ['Tamsin', 'When you’re ready, return to your ship and climb into orbit. Dock at the carrier Long Patience and speak to Commander Varro on her flight deck. Her crews can keep the supply routes open, but she needs someone who knows these streets.', 'How will Varro know you sent me?'],
      ['Tamsin', 'Tell her the water was good. She’ll know. Brannik has enough trouble without putting our names on a receipt.', 'I’ll find the Long Patience.']]),
  ], done: () => { G.joined = true; } },
  { title: 'Break Atmosphere', reward: 500, steps: () => [
    goTo('Take a ship up to orbit', () => ({ zone: 'city', pos: off(posOf('halden'), 0, 1600, 0), label: 'Orbit' }), () => G.zone === 'space'),
    goTo('Dock at the Long Patience', () => ({ zone: 'space', pos: posOf('patience'), label: 'Long Patience' }), () => G.api.dockedAt() === 'patience'),
    step('Report to Commander Varro on the Long Patience', { talk: 'varro', marker: () => npcMark('varro'), onTalk: s => reportVarro(s) }),
  ] },
  { title: 'First Blood', reward: 900, steps: () => [
    talk('deke', 'Join Deke on the flight deck', [
      ['Deke', 'Three civilian haulers are coming up from the Sump lift. Finch Two, Three and Four have volunteered as their escort. Families have been waiting to leave the lower city; Varro has cleared sleeping space on this deck for them.', 'What happens when they arrive?'],
      ['Deke', 'Our berth crews will receive them. When you are ready, launch from the Long Patience and follow the convoy marker. I’ll call the flight from here; keep an eye on the haulers and the Finch count. What matters is who comes back, not a score on a flight recorder.', 'I’ll meet them outside.']]),
    step('Launch and keep the refugee convoy alive', { cp: true, hot: true,
      marker: () => ({ zone: 'space', pos: off(posOf('patience'), 0, 40, -700), label: 'Convoy' }),
      tick: (s, b, dt) => {
        const d = s.d, at = off(posOf('patience'), 0, 40, -700);
        if (!d.convoy) {
          if (G.zone !== 'space' || !flying()) return false;
          d.convoy = b.ships('freighter', 'civil', 3, at, { spread: 90, name: 'Refugee hauler' });
          d.wing = launchFinchEscort(b, off(at, 40, 20, 60), G.flags.watchPublic === true); // existing Sallow relief pledge
          d.wave = 0; d.foes = []; d.gap = 6;
          G.api.radio('Deke', G.flags.watchPublic === true ? 'Finch Two, Three and Four, Relief Finch has checked in from Sallow’s pledge. Three haulers in sight.' : 'Finch Two, Three and Four are on the channel. Three haulers in sight. Stay close.');
          return false;
        }
        const outcome = finchSortieOutcome(d.convoy, d.wing, d.foes);
        if (outcome === 'lost') { s.failed = 'The convoy was lost.'; return false; }
        // Zone teardown retires live mission actors; it is not a casualty.
        // Like other transient encounters, re-enter at the existing wave-one checkpoint.
        if (outcome === 'interrupted') { b.clear(); s.d = {}; return false; }
        if (!gone(d.foes)) { d.gap = 4; return false; }
        if (d.wave === 2) {
          const {haulers,haulersTotal,escorts,escortsTotal}=finchSortieStatus(d.convoy,d.wing);
          G.api.radio('Deke', `Both waves are clear. ${haulers} of ${haulersTotal} haulers and ${escorts} of ${escortsTotal} Finch escorts remain on our instruments. Return to the carrier; the berth crew will verify arrivals.`);
          return true;
        }
        if ((d.gap -= dt) > 0) return false;
        d.wave++;
        d.foes = b.ships('lancet', 'dominion', d.wave === 1 ? 4 : 6, off(at, d.wave === 1 ? 900 : -900, 100, -500), { spread: 120, target: d.convoy.find(e => e.alive) });
        assignFinchWave(d.wing,d.foes);
        G.api.radio('Deke', d.wave === 1 ? 'Violet lights, high and ugly. Here they come.' : 'Second wave. Of course there is a second wave.');
        return false;
      },
      sub: s => {
      if (!s.d.convoy) return '';
      const {haulers,haulersTotal,escorts,escortsTotal}=finchSortieStatus(s.d.convoy,s.d.wing);
      return `Wave ${s.d.wave} of 2. Haulers ${haulers}/${haulersTotal}. Finch escorts ${escorts}/${escortsTotal}`;
    } }),
    talk('deke', 'Return to the Long Patience and talk to Deke', [
      ['Deke', 'The people who made it are settling in the hangar. The berth crew is taking names and finding places to sleep. We won’t claim a safe arrival for anyone we haven’t accounted for.', 'How can I help the arrivals?', 'haulers'],
      ['Deke', 'One of the passengers left a jar of pickles for you. The gift is theirs, not the Kindling’s. I only tested one. Or two.', 'Tell them they’re welcome.']]),
  ] },
  { title: 'Put Out Its Eyes', reward: 1200, steps: () => [
    talk('varro', 'Get your orders from Varro', [
      ['Varro', 'Deke is checking the berth reports from the convoy; Finch Flight is staying with the relief crews. Three relay masts are how the Meridian sees Veyra’s sky. Your next assignment is the relay line; take the three marked dishes offline.', 'And the guards?'],
      ['Varro', 'They will object. Our report is about those three dishes, not the people below them. Bring me a true account of what happened, and leave the rest to the crews tending the arrivals.', 'I’ll report what I see.']]),
    ...[1, 2, 3].map(n => kill(`Destroy the dishes of relay ${n} of 3`, { cp: true, zone: 'space', range: 1400, label: `Relay ${n}`,
      at: () => posOf('relay' + n),
      spawn: b => { open('relay' + n); b.ships('lancet', 'dominion', 1 + n, off(posOf('relay' + n), 0, 120, 0), { spread: 150 }); return subs('relay' + n, 'dish'); } })),
    talk('varro', 'Report to Varro', [
      ['Varro', 'All three relays are down. That is a flight report, not a victory declaration. Deke is still checking which people reached the carrier, and the Meridian is still there.', 'What comes next?'],
      ['Varro', 'The Court terminal has the ship’s access record. Moth asked for its codes; he can tell us what the record actually means. Finch Flight will remain with the relief crews.', 'Where can I find him?'],
      ['Varro', 'In the Sump. Bring him the copied access codes, not a list of the people we mean to protect. We have learned what a careless record can cost.', 'I’ll take the record to Moth.', 'relays']]),
  ] },
  { title: 'Black Cargo', reward: 1400, steps: () => [
    step('Break the Meridian codes out of the Court terminal', { cp: true, hot: true,
      marker: () => ({ zone: 'city', pos: terminalPos(), label: 'Terminal' }),
      start: (s, b) => {
        s.d.h = b.interact({ zone: 'city', pos: terminalPos(), label: 'Copy the access codes', r: 3, f: () => { s.d.h.remove(); audio.sfx('heat'); G.api.addHeat(3); G.api.radio('Dominion', 'Court terminal breach. All units converge.'); s.done = true; } });
      },
      tick: (s, b) => {
        if (!s.d.guards && G.zone === 'city' && G.api.playerPos().distanceTo(terminalPos()) < 220)
          s.d.guards = b.troops('trooper', 'dominion', around(terminalPos(), 4, 9).map((p, i) => spot('g' + (i + 1), p)));
        return false;
      } }),
    loseHeat('Lose the heat'),
    talk('moth', 'Take the codes to Moth in the Sump', [
      ['Moth', 'Dominion access keys, still warm. Varro’s report says three relay dishes are silent. That tells us something about the network, not what is hidden aboard the Meridian.', 'What do these keys tell you?'],
      ['Moth', 'These open the little locks. The shield generators are a separate system. The access record cannot lower them, and it cannot tell us who built the ship’s secrets.', 'And then?'],
      ['Moth', 'Then there is a dock inside the Meridian. Deke and Finch Flight have their own work with the relief crews; they are counting passengers, not certifying our guesses.', 'And the record you have?'],
      ['Moth', 'The access keys are useful. They are not witness testimony. Keep the two things separate; there are people here who depend on that distinction.', 'Understood. I’ll keep the distinction.', 'codes']], { cp: true }),
  ] },
  { title: 'Belly of the Beast', reward: 2500, steps: () => [
    kill('Destroy the four shield generators on the Iron Meridian', { cp: true, hot: true, zone: 'space', range: 2200, label: 'Generators',
      at: () => posOf('meridian'),
      spawn: b => { G.api.unlockCapital('meridian'); b.ships('lancet', 'dominion', 4, off(posOf('meridian'), 0, 300, 0), { spread: 250 }); return subs('meridian', 'gen'); } }),
    goTo('Dock inside the Iron Meridian', () => ({ zone: 'space', pos: posOf('meridian'), label: 'Meridian dock' }), () => G.api.dockedAt() === 'meridian',
      { cp: true, hot: true, start: () => { open('meridian'); toast('Shields down. The dock is open.'); } }),
    step('Fight through to the reactor', { cp: true, hot: true,
      marker: () => ({ zone: 'space', pos: G.api.dockedAt() === 'meridian' ? reactorPos() : posOf('meridian'), label: 'Reactor' }),
      tick: (s, b) => {
        if (!s.d.foes) {
          if (G.api.dockedAt() !== 'meridian') return false;
          const r = reactorPos();
          s.d.foes = b.troops(['trooper', 'trooper', 'bulwark', 'trooper', 'wisp', 'marksman'], 'dominion', around(r, 10, 12).map((p, i) => spot('guard' + (i + 1), p)));
          return false;
        }
        return G.api.playerPos().distanceTo(reactorPos()) < 14;
      } }),
    interact('Plant the charge on the reactor', { hot: true, zone: 'space', label: 'Plant charge', r: 4, at: () => copy(G.api.spot?.('reactorCharge') || off(reactorPos(), 0, 0, 7.5)) }),
    escape('Get back to your ship and put 2500 m between you and the Meridian', 90,
      () => ({ zone: 'space', pos: off(posOf('meridian'), 0, 0, 2700), label: 'Safe distance' }),
      () => flying() && G.api.playerPos().distanceTo(posOf('meridian')) >= 2500,
      'The charge went off with you still too close.'),
  ], done: () => { G.flags.breached = true; G.api.radio('Varro', 'The generators are down and the core is exposed. Come home. We can open a passage for the relief crews; the city still has work waiting.'); } },
  { title: 'Meridian Falls', reward: 10000, steps: () => [
    talk('varro', 'Stand with Varro before the Meridian launch', [
      ['Varro', 'Your charge opened the Meridian and its core is exposed. Deke has the Finch crews on the channel; the carrier is preparing the next flight.', 'What does this flight mean for Veyra?'],
      ['Varro', 'The Meridian has made an orbital passage a privilege. We can claim that passage for the people who need it. We cannot decide the whole city’s future by bringing one ship down.', 'And the people waiting below?'],
      ['Varro', 'The berth crews are still checking arrivals. Marsh has beds to plant and Brannik has a door to repair. Let them judge whether the work we do is useful.', 'We’ll report what happens.'],
      ['Varro', 'Deke will call the flight. Come back when you can. If the quartermaster has bread left, it is ours to share.', 'I’ll return to the carrier.', 'launch']]),
    kill('Break the Dominion screen', { cp: true, hot: true, zone: 'space', range: 2600, label: 'Battle line',
      at: () => off(posOf('meridian'), -400, 250, 2700),
      spawn: b => {
        open('meridian');
        const at = off(posOf('meridian'), -400, 250, 2700);
        b.ships('finch', 'kindling', 8, off(at, 0, 0, 500), { spread: 200, name: 'Finch' });
        G.api.radio('Deke', 'Finch crews, Deke on the channel. The passage is for the people waiting beneath it. Gerald says hello.');
        return [...b.ships('lancet', 'dominion', 8, off(at, -300, 0, 0), { spread: 250 }), ...b.ships('halberd', 'dominion', 3, off(at, 300, 40, 0), { spread: 200 })];
      } }),
    step('Destroy the exposed reactor core', { cp: true, hot: true,
      marker: () => ({ zone: 'space', pos: copy(corePos()), label: 'Reactor core' }),
      start: (s, b) => { open('meridian'); b.ships('finch', 'kindling', 4, off(posOf('meridian'), 0, 300, 800), { spread: 200, name: 'Finch' }); },
      tick: s => {
        const core = (cap('meridian')?.subs || []).filter(e => /core/i.test(`${e.type} ${e.sub} ${e.name}`));
        if (cap('meridian')?.alive && (core.length ? !gone(core) : s.t < 45)) return false;
        cap('meridian')?.destroy(); audio.sfx('bigexplode');
        return true;
      } }),
    talk('varro', 'Return to Varro', [
      ['Varro', 'The Meridian fell. We have opened a passage through Veyra’s orbit. I had a speech prepared, but the people below us still have things to say.', 'What have we earned?'],
      ['Varro', 'A chance to keep the relief routes open. Not a proclamation that every district is free or every passenger accounted for. Deke will keep the flight records; the city will keep asking its own questions.', 'Then what do we do now?'],
      ['Varro', 'The quartermaster found a crate of real bread. Eat with the crews. Tomorrow, Marsh and the people who work these terraces need someone who can carry supplies and listen.', 'Worth it.']]),
  ], done: () => {
    // Keep the original Act I victory/save and access semantics. Its story
    // outcome is one regional opening, not the final liberation of a planet.
    G.flags.won = true;
    choose('The Meridian Passage', 'An opening, not the end', `The Iron Meridian fell above Veyra, and people on the terraces came out on their balconies to watch. Three relays had gone dark. The relief crews had gained a passage; now they had the work of checking arrivals, moving unfamiliar cargo and getting people home. Marsh returned to the lower beds. Brannik opened his cantina. The institutions that had governed the city had not vanished, and the people below were still owed answers. ${HERO} ate an entire loaf, slept for a day, and woke to a list of ordinary jobs. There is a passage open. The rest of Veyra’s story is still ahead.`, [{ t: 'Keep flying', f: later() }], true);
  } },
];

// The first choice: what the player does with the Court's form about Captain Ibb. G.flags.ibbForm keeps it ('torn' or 'signed');
// Marsh, Odessa and Tamsin speak of it after, and the reward differs. Asked once: a save made before it was asked asks it again.
const IBB_TAMSIN = {
  torn: 'Captain Ibb has told the whole Terrace that a pilot tore up a Court form for her. That is why I asked for you. ',
  signed: 'You named a turnip captain to the Court for a hundred and fifty credits. Brannik says you looked sorry about it. I came to see if he is right. ',
};
const IBB_SAYS = {
  odessa: { torn: 'Ibb left a sack of turnips on my pad with your name on it. I am charging you storage.', signed: 'I heard about the form. I will not ask. I will think it, loudly.' },
  marsh: { torn: 'The beds are in. Not one of them has a permit. I have never been happier.', signed: 'The seedlings took. Ibb did not. Do not ask me to be cheerful about both.' },
};
function inspector(done) {
  if (G.flags.ibbForm) return done();
  const decide = (key, page, after) => () => { G.flags.ibbForm = key; note(page); after(); G.api.save(); converse([['Marsh', ...IBB_REPLY[key]]], done); };
  choose('Marsh', 'Canopy Gardens, lower beds', 'One more thing. A Court inspector came by while you were up there. Somebody flew escort for an unlicensed freighter over Halden, and he left this form for any pilot who will name her captain. It pays a hundred and fifty.', [
    { t: 'Tear it up. It was a weather balloon.', note: 'Calm. Ibb keeps flying', f: later(decide('torn', 'Tore up the Court form about Captain Ibb', () => {
      sway(4); stands([['kindling', 5], ['dominion', -3]]); const r = commerce.grant({ items: [['sunfruit', 2]] }, 'ibb_torn'); if (r.ok && r.got.length) toast(`Received: ${r.got.join(', ')}`, 'good');
    })) },
    { t: 'Sign it. A hundred and fifty is a hundred and fifty.', note: 'Fury. +150 cr, the Court is pleased', f: later(decide('signed', 'Named Captain Ibb on the Court form', () => {
      sway(-4); stands([['dominion', 6], ['kindling', -5]]); const r = commerce.grant({ credits: 150 }, 'ibb_signed'); if (r.ok) { audio.sfx('win'); toast('+150 credits from the Court', 'good'); }
    })) },
  ]);
}
const IBB_REPLY = {
  torn: ['Good. I will tell Ibb the balloon sends its regards. Take these sunfruit. They grew without a permit too.', 'Delicious contraband.'],
  signed: ['Then that is between you and the turnips. The inspector is at the Court, if you want to watch them tow her.', 'It was only a form.'],
};
// After the first chapter: what came of the form, and the city opening up
function opened() {
  const f = G.flags.ibbForm;
  if (f === 'torn') G.api.radio('Captain Ibb', 'Marsh told me about the form. The turnips and I are in your debt. Mostly the turnips.');
  else if (f === 'signed') G.api.radio('Dominion patrol', 'Freighter Second Helping impounded at Halden. The informant has been paid.', 'routine');
  setTimeout(() => { if (G.story === 1) ui.banner('The city is open', cv.guides() ? 'Continue your chosen Convergence chapter when ready.' : 'Brannik at the Broken Compass has a contact. Paid jobs and local shops are optional.'); }, 5200);
}

function pitch(s) {
  const ask = () => converse([
    ['Tamsin', 'The Kindling began with dock workers and growers whose goods were impounded. We have pilots, a carrier and a city of people whose lives hang on its supply routes. Before we can defend Veyra, we must keep those routes alive.', 'What would I actually be doing?'],
    ['Tamsin', 'Start with Commander Varro aboard the Long Patience. We are assembling an independent flight group: people who can guide transports, find a way through a closed route and bring one another home. I can’t promise regular pay or a safe life, but you can walk away from an offer.', 'I want to decide for myself.']], menu);
  const trust = () => converse([
    ['Tamsin', 'Don’t take my word for it. You delivered food to the Canopy; you saw how the permit system works. Speak to the people who have been paying for it.', 'And if I disagree with you?'],
    ['Tamsin', 'Then disagree. Being heard is part of what we’re asking for. If you ever find we’ve stopped listening to the people on the ground, tell us.', 'I’ll remember that.']], menu);
  const menu = () => choose('Tamsin', 'Back booth', `${IBB_TAMSIN[G.flags.ibbForm] || ''}The Kindling has people stranded across Veyra while the Dominion decides who is allowed to fly. We are assembling a resistance flight group, not asking you to pledge your life. We need pilots who know the city and its people. Will you hear out Commander Varro?`, [
    { t: 'I am in. I’ll speak to Varro.', f: later(() => { s.done = true; }) },
    { t: 'Tell me more.', f: later(ask) },
    { t: 'Why should I trust the Kindling?', f: later(trust) },
    { t: 'Not yet.', f: later(() => toast('Tamsin will wait in the booth.')) },
  ]);
  menu();
}

// A report at the actual carrier contact is a player conversation, not an
// automatic transition. The original chapter still completes on acceptance.
function reportVarro(s) {
  const flags = G.flags;
  let closed = false;
  const live = () => !closed && !s.done && flags === G.flags;
  const ask = pages => later(() => { if (live()) converse(pages, menu); });
  const menu = () => {
    if (!live()) return;
    choose('Commander Varro', 'Long Patience · Flight deck', 'The water was good? Then Tamsin sent you. This carrier has become a place for people with nowhere safe to go. Deke is arranging the next refugee arrivals with Finch Two, Three and Four; their next flight needs a pilot who knows Veyra.', [
      { t: 'I’ll speak to Deke.', f: later(() => { if (!live()) return; closed = true; s.done = true; }) },
      ...missionCueOption('varro',G,'veyra.act1.02.patience-briefing'),
      { t: 'Who needs the Long Patience?', f: ask([
        ['Varro', 'People from the lower city. A family can have its papers in order and still find a berth closed. We try to keep a place ready even when it costs us.', 'What can a pilot do for them?'],
        ['Varro', 'Ask Deke about the incoming haulers. The people aboard have names, not just a number on a dispatch.', 'I understand.']]) },
      { t: 'Why did Tamsin send me?', f: ask([
        ['Varro', 'She sent someone who knows what it costs to fly from one terrace to another. I spent years moving freight before I took command here. I don’t intend to forget who the freight was for.', 'What will Deke need from me?'],
        ['Varro', 'He will explain the next job himself. You can speak to him when you’re ready, or look around the carrier first.', 'Let me decide.']]) },
      { t: 'Not yet. I want to look around.', f: later(() => { if (!live()) return; closed = true; toast('Commander Varro will wait on the flight deck.'); }) },
    ]);
  };
  menu();
}

// ---------------------------------------------------------------- runner
let parked = false, story = null, job = null, event = null, offers = [], timer = 90;

// `at` resumes from a checkpoint: the nearest step at or before it that has `cp`, as restart() would pick
function run(def, at) {
  const q = { ...def, list: def.steps(), i: 0 };
  if (Number.isInteger(at) && at > 0 && at < q.list.length) { q.i = at; while (q.i > 0 && !q.list[q.i].cp) q.i--; }
  cur(q).start();
  return q;
}
const cur = q => q.list[q.i];
function halt(q) { if (q) cur(q).end(); }
function restart(q) {
  G.resetPowers?.(); cur(q).end();
  while (q.i > 0 && !q.list[q.i].cp) q.i--;
  cur(q).start();
}
function advance(q, dt) {
  const s = cur(q), ok = s.tick(dt);
  if (s.failed) return 'fail';
  if (!ok) return null;
  s.end();
  if (q.i + 1 >= q.list.length) return 'done';
  q.i++; cur(q).start();
  if (q === story) { if (parked) { parked = false; G.api.metricMission?.('start','veyra-main-2'); ui.banner(act1Label(1, q.title, G.flags), 'Chapter 2', 'mission-assigned'); } audio.sfx('ui'); toast(cur(q).text); if (cur(q).cp) G.api.save(); }
  return null;
}
// A consciously chosen, unfinished Convergence chapter can still guide an existing player who has not started Veyra's Chapter 2.
const untouched = () => G.story === 1 && !!story && story.i === 0 && cv.guides();
function beginStory(at, announceStart = true) {
  const def = G.story < ACT_I_END || G.flags.veyraCampaign?.started ? STORY[G.story] : null;
  const local = def && G.story < ACT_I_END && revisedAct1(G.flags) ? {...def,steps:()=>act1.wrap(G.story,def.steps())} : def;
  story = local ? run(local, at) : null;
  if ((parked = untouched())) return; // chapter 2 is open, and says so once the player goes to Brannik
  if (story) { if (announceStart) G.api.metricMission?.('start','veyra-main-'+(G.story+1)); ui.banner(act1Label(G.story,def.title,G.flags), `Chapter ${G.story + 1}`, 'mission-assigned'); toast(cur(story).text); }
}
function finishStory() {
  const q = story; story = null;
  G.api.metricMission?.('complete','veyra-main-'+(G.story+1));
  const previousStory = G.story; pay(q.reward); G.rep += 3;
  let starting = null;
  if (++G.story === 1) starting = awardStartingCredits(G, previousStory, commerce.earn);
  ui.bundle(() => {
    ui.missionNotice(`${q.title} complete. +${q.reward} credits`, 'good', 'mission-completed');
    if (starting !== null) ui.toast(`Starting credits: ${starting.toLocaleString('en-US')} cr`, 'good');
    addXp(XP.chapter, 'chapter'); bump('chapters'); bump('earned', q.reward); spoils('chapter'); gift('chapter' + (G.story - 1)); stands(CHAPTER_STANDING[G.story - 1] || []);
  });
  q.done?.(); G.api.save(); beginStory();
}
function startJob(j) {
  if (job) { toast('Finish or drop your current job first.'); return false; }
  job = run(j, j.from); G.api.metricMission?.('start','side'); job.free = !factions.members().length; event = null; if (j.keep) { G.flags.trip = { at: 0, free: job.free }; j.begin?.(); } G.api.save();
  ui.banner(j.title, `Pays ${j.reward}`, 'mission-assigned'); toast(cur(job).text); if (quests.hail[j.kind]) G.api.radio(...quests.hail[j.kind]);
  return true;
}
function endJob(ok, why) {
  const q = job; if (!q) return;
  if (q.keep && !ok) { toast(why || cur(q).failed || 'Back to the last safe point.', 'bad'); return restart(q); } // the errand is never lost, only set back
  halt(q); job = null;
  if (ok) {
    G.api.metricMission?.('complete','side');
    // the free agent's share needs no membership from taking the job to finishing it, so resigning mid-job earns nothing
    const extra = (q.bonus?.() || 0) + (q.free ? factions.jobBonus(q.reward) : 0), tip = G.flags.tip ? Math.round(q.reward * 0.05) : 0;
    G.flags.tip = 0; G.rep++;
    pay(q.reward + extra + tip); q.win?.();
    { const race = q.title === 'Sky race'; addXp(q.xp ?? (race ? XP.race : XP.job), 'job'); bump('jobs'); if (race) bump('races'); bump('earned', q.reward + extra + tip); }
    ui.missionNotice(`${q.title} done. +${q.reward + extra + tip} credits`, 'good', 'mission-completed'); spoils(q.kind); gift(q.kind); deeds(q.kind); saga.chapterDone(q.kind); G.api.save();
  } else { audio.sfx('deny'); ui.missionNotice(why || `${q.title} failed.`, 'bad', 'mission-failed'); G.api.save(); }
}
function tickJob(dt) {
  if (!job) return;
  const i = job.i, r = advance(job, dt);
  if (job.keep && job.i !== i) { G.flags.trip.at = job.i; audio.sfx('ui'); toast(cur(job).text); G.api.save(); }
  else if (job.i !== i && cur(job).cp) G.api.save();
  if (r === 'fail') endJob(false, cur(job).failed); else if (r === 'done') endJob(true);
}
// Work that can be made again from its kind and seed. Street one-offs have no seed, and the pit is a wager that ends when you leave it
const remade = j => Number.isFinite(j.seed) && Object.hasOwn(JOBS, j.kind) && !j.kind.startsWith('act_pit');
// What a save needs to bring the running job back; null for the kept errand (G.flags.trip holds it) or a job that cannot be remade
function jobState() {
  if (!job || job.keep || !remade(job)) return null;
  let i = job.i; while (i > 0 && !job.list[i].cp) i--;
  return { kind: job.kind, seed: job.seed, i, free: job.free, reward: job.reward, ...(job.at ? { pos: [job.at.x, job.at.y, job.at.z] } : {}) };
}
// Older slots did not record eligibility. Keep their previous resume behavior.
const freeAtResume = saved => (typeof saved.free !== 'boolean' || saved.free) && !factions.members().length;
function forfeitIndependentBonus() {
  if (!job) return;
  job.free = false;
  if (job.keep) G.flags.trip.free = false;
}
function resumeJob(o) {
  if (job || !o || !Object.hasOwn(JOBS, o.kind) || openRoad.spent(o.kind) || cv.spent(o.kind) || saga.spent(o.kind) || turf.spent(o.kind)) return;
  job = run(makeJob(o.kind, Array.isArray(o.pos) ? V3(o.pos[0], o.pos[1], o.pos[2]) : undefined, o.seed), o.i | 0); job.free = freeAtResume(o);
  if (Number.isSafeInteger(o.reward) && o.reward >= 0) job.reward = o.reward;
  toast(`Still on the clock: ${job.title}. ${cur(job).text}`);
}

// ---------------------------------------------------------------- side jobs
const worth = (base, dist) => Math.round((base + Math.min(dist, 6000) * 0.08) * (1 + Math.min(G.rep, 60) / 100) / 5) * 5;
const two = r => { const a = pick(CITY, r); return [a, pick(CITY.filter(c => c !== a), r)]; };
const nearby = (id, x, y, z) => () => off(posOf(id), x, y, z);
const placeMark = (id, zone = 'city') => () => ({ zone, pos: posOf(id), label: PNAME[id] });
const landAt = (id, text, o) => goTo(text, placeMark(id), () => G.api.dockedAt() === id, o);
const pickup = (id, text, label) => goTo(text, placeMark(id),
  (s, b, dt) => { const p = G.api.playerPos(), q = posOf(id); s.d.hold = flying() && flat(p, q) < 60 && Math.abs(p.y - q.y) < 60 ? (s.d.hold || 0) + dt : 0; return s.d.hold > 0.8; },
  { sub: () => label });
const spaceKill = (text, id, off3, type, n, o = {}) => kill(text, { zone: 'space', range: 1100, at: nearby(id, ...off3), spawn: b => b.ships(type, o.faction || 'pirate', n, off(posOf(id), ...off3), { spread: 100 }), ...o });
const scatter = (r, c, i, rad) => off(c, (rng(r + i * 13)() - 0.5) * rad, (rng(r + i * 29)() - 0.5) * rad * 0.3, (rng(r + i * 47)() - 0.5) * rad);

const JOBS = {
  courier(r) {
    const [a, b] = two(r), what = pick(['a sealed cake', 'legal papers', 'one very quiet bird', 'replacement teeth', 'a love letter, heavy'], r);
    return { title: 'Courier run', reward: worth(90, flat(posOf(a), posOf(b))), desc: `Carry ${what} from ${PNAME[a]} to ${PNAME[b]}.`,
      steps: () => [landAt(a, `Collect ${what} in ${PNAME[a]}`), landAt(b, `Deliver it on foot in ${PNAME[b]}`)] };
  },
  fare(r) {
    const [a, b] = two(r), who = pick(['a nervous tax clerk', 'a wedding singer', 'two aunts and a fern', 'a retired wrestler'], r), dist = flat(posOf(a), posOf(b));
    const limit = 45 + dist / 25, j = { title: 'Passenger fare', reward: worth(110, dist), desc: `Fly ${who} from ${PNAME[a]} to ${PNAME[b]}. Tip if quick.` };
    let left = limit;
    j.steps = () => [pickup(a, `Hover at ${PNAME[a]} to pick up ${who}`, 'Hold position'), goTo(`Take your fare to ${PNAME[b]}`, placeMark(b),
      s => { left = limit - s.t; return flying() && flat(G.api.playerPos(), posOf(b)) < 60; }, { sub: s => `Tip window ${clock(limit - s.t)}` })];
    j.bonus = () => (left > 0 ? Math.round(j.reward * 0.25) : 0);
    return j;
  },
  thugs(r) {
    const a = pick(CITY, r), n = 3 + Math.floor(r() * 3);
    return { title: 'Foot bounty', reward: worth(150 + n * 40, 800), desc: `${n} thugs are shaking down stalls in ${PNAME[a]}.`,
      steps: () => [kill(`Deal with the thugs in ${PNAME[a]}`, { zone: 'city', range: 120, at: () => posOf(a), label: 'Thugs', spawn: b => b.troops(['thug', 'thug', 'wisp'], 'pirate', around(posOf(a), n, 8), { mix: true }) })] };
  },
  scrappers(r) {
    const id = pick(['belt', 'sorrow', 'cinder'], r), n = 3 + Math.floor(r() * 3);
    return { title: 'Space bounty', reward: worth(200 + n * 60, 2000), desc: `${n} scrappers prowling near ${PNAME[id]}.`,
      steps: () => [spaceKill(`Clear the scrappers near ${PNAME[id]}`, id, [300, 80, 300], 'scrapper', n)] };
  },
  race(r) {
    const id = pick(CITY, r), key = 'race_' + id, seed = CITY.indexOf(id) * 101 + 7;
    const course = () => { const q = rng(seed), c = posOf(id); return Array.from({ length: 8 }, (_, i) => off(c, Math.cos(i / 8 * 6.283) * (130 + q() * 90), 25 + q() * 70, Math.sin(i / 8 * 6.283) * (130 + q() * 90))); };
    const par = 50, j = { title: 'Sky race', reward: worth(120, 900), desc: `Jinx's ${PNAME[id]} circuit. Beat ${par * 2} s; bonus for a new record.` };
    let time = 0;
    j.steps = () => [step(`Fly to the start line over ${PNAME[id]}`, { marker: () => ({ zone: 'city', pos: course()[0], label: 'Start' }), tick: () => flying() && G.api.playerPos().distanceTo(course()[0]) < 90 }),
      step('Race', { marker: () => ({ zone: 'city', pos: course()[0], label: 'Circuit' }),
        start: (s, b) => { s.d.r = b.rings(course()); },
        tick: s => { time = s.t; if (s.t > par * 2) s.failed = 'Too slow. Jinx is crying on your behalf.'; return s.d.r.done; },
        sub: s => `${s.t.toFixed(1)} s. Best ${G.flags[key] ? G.flags[key].toFixed(1) + ' s' : 'none'}` })];
    j.bonus = () => (!G.flags[key] ? 0 : time < G.flags[key] ? Math.round(j.reward * 0.5) : 0);
    j.win = () => { if (!G.flags[key] || time < G.flags[key]) { G.flags[key] = time; toast(`Record: ${time.toFixed(1)} s`); } };
    return j;
  },
  smuggle(r) {
    const to = pick(CITY, r), dist = flat(posOf('cinder'), posOf('patience'));
    return { title: 'Smuggling run', reward: worth(420, dist), desc: `Take unstamped crates from Cinder Dock down to ${PNAME[to]}. Do not get scanned.`,
      steps: () => [goTo('Collect the crates at Cinder Dock', placeMark('cinder', 'space'), () => G.api.dockedAt() === 'cinder'),
        step('Slip past the Dominion scan patrol', { cp: true, hot: true,
          marker: () => ({ zone: 'space', pos: off(posOf('cinder'), 0, 0, 1400), label: 'Exit lane' }),
          tick: (s, b, dt) => {
            if (!s.d.patrol) {
              if (!flying()) return false;
              s.d.patrol = b.ships('lancet', 'civil', 3, off(posOf('cinder'), 0, 0, 750), { spread: 280, name: 'Scan patrol' });
              s.d.scan = 0;
              G.api.radio('Dominion', 'Routine scan in progress. Hold course and look innocent.');
              return false;
            }
            const p = G.api.playerPos(), close = s.d.patrol.some(e => e.alive && e.pos.distanceTo(p) < 180);
            s.d.scan = Math.max(0, s.d.scan + (close ? 1 : -0.5) * dt);
            if (s.d.scan > 3) { G.api.addHeat(2); s.failed = 'Scanned. The crates are confiscated.'; }
            return flying() && p.distanceTo(posOf('cinder')) > 1350 || G.zone === 'city';
          },
          sub: s => `Scan ${Math.round((s.d.scan || 0) / 3 * 100)}%` }),
        landAt(to, `Unload on foot in ${PNAME[to]}`)] };
  },
  relay(r) {
    const n = 1 + Math.floor(r() * 3), id = 'relay' + n;
    return { title: 'Relay raid', reward: worth(450, 2500), desc: `Wreck the dish on relay ${n} before its guards get bored.`,
      steps: () => [kill(`Raid relay ${n}`, { zone: 'space', range: 1200, at: () => posOf(id), label: `Relay ${n}`, spawn: b => {
        open(id);
        const guards = b.ships('lancet', 'dominion', 3, off(posOf(id), 0, 100, 0), { spread: 120 });
        const dish = subs(id, 'dish').filter(e => e.alive);
        return dish.length ? dish : guards;
      } })] };
  },
  mine(r) {
    const seed = Math.floor(r() * 1e6);
    return { title: 'Belt mining', reward: worth(220, 1800), desc: 'Crack four marked rocks in the Karrow Belt.',
      steps: () => [interact('Crack the marked rocks', { zone: 'space', label: 'Crack rock', r: 40, times: 4, at: i => G.api.clearMark(scatter(seed, posOf('belt'), i, 700)) })] };
  },
  salvage(r) {
    const seed = Math.floor(r() * 1e6);
    return { title: 'Salvage at Old Sorrow', reward: worth(260, 2200), desc: 'Recover three black boxes from the wreck. Something else may want them.',
      steps: () => [interact('Recover the black boxes', { zone: 'space', label: 'Grab black box', r: 40, times: 3, at: i => scatter(seed, posOf('sorrow'), i, 500) }),
        spaceKill('Scrappers want your salvage', 'sorrow', [0, 150, 500], 'scrapper', 2)] };
  },
  convoy(r) {
    const id = pick(['belt', 'sorrow'], r);
    return { title: 'Convoy raid', reward: worth(650, 3000), desc: `A Dominion supply hauler is passing ${PNAME[id]}. Relieve them of it.`,
      steps: () => [kill('Destroy the supply hauler and escorts', { zone: 'space', range: 1200, at: nearby(id, -500, 120, 0), label: 'Supply convoy',
        spawn: b => [...b.ships('freighter', 'dominion', 1, off(posOf(id), -500, 120, 0), { name: 'Supply hauler' }), ...b.ships('halberd', 'dominion', 2, off(posOf(id), -450, 140, 60), { spread: 80 })] })],
      win: () => G.api.addHeat(1) };
  },
  distress(r, at) {
    const c = at || off(posOf(pick(['belt', 'sorrow', 'cinder'], r)), 400, 60, -400);
    return { title: 'Distress call', reward: worth(300, 1800), desc: 'A shuttle is being picked apart by scrappers.',
      steps: () => { const s = kill('Save the shuttle', { zone: 'space', range: 1100, at: () => c, label: 'Distress', spawn: (b, st) => {
        st.d.ward = b.ships('shuttle', 'civil', 1, c, { name: 'Stranded shuttle' });
        return b.ships('scrapper', 'pirate', 3, off(c, 200, 40, 100), { spread: 80, target: st.d.ward[0] });
      }, fail: st => (gone(st.d.ward) ? 'The shuttle did not make it.' : null) }); return [s]; } };
  },
};
// Upper-atmosphere jobs, sky folk and their names (js/aloftjobs.js)
const aloft = createAloft({ step, kill, worth, flying, gone, clock, posOf, off, toast, makeJob }); Object.assign(JOBS, aloft.jobs); Object.assign(JOB_DEEDS, aloft.deeds); Object.assign(NPC, aloft.npc); Object.assign(PNAME, aloft.names);
const silt = createSilt({ step, kill, worth, posOf, toast, converse, choose, sway, stands }); Object.assign(JOBS, silt.jobs); Object.assign(JOB_DEEDS, silt.deeds); Object.assign(NPC, silt.npc); Object.assign(PNAME, silt.names);
const deeps = createDeeps({ step, kill, worth, posOf, toast, converse, choose, sway, stands }); Object.assign(JOBS, deeps.jobs); Object.assign(JOB_DEEDS, deeps.deeds); Object.assign(NPC, deeps.npc); Object.assign(PNAME, deeps.names);
const deeplife = createDeepLife({ step, kill, worth, posOf, toast, converse, choose, sway, stands }); Object.assign(JOBS, deeplife.jobs); Object.assign(JOB_DEEDS, deeplife.deeds); Object.assign(NPC, deeplife.npc); Object.assign(PNAME, deeplife.names);
const foot = createFoot({ step, kill, worth, posOf, converse }); Object.assign(JOBS, foot.jobs); Object.assign(JOB_DEEDS, foot.deeds); Object.assign(NPC, foot.npc); Object.assign(PNAME, foot.names);
// The underground campaign, chapter 1 (js/underground.js, docs/UNDERGROUND_CAMPAIGN.md). npcName reads the table above,
// already merged with the names the Silt and Undercroft modules add.
const ug = createUnderground({ banner: (a, b) => ui.banner(a, b, 'narrative'), step, worth, posOf, toast, converse, choose, sway, stands, npcName: id => NPC[id]?.[0] || id }); Object.assign(JOBS, ug.jobs); Object.assign(JOB_DEEDS, ug.deeds);
const campaignHelpers = { step, kill, choose, converse, toast, sway, stands, banner: (a, b) => ui.banner(a, b, 'narrative'), uiOpen: () => ui.isOpen(), talkNpc: talk,
  talkNpcChoice: (id, text, closed, done, apply) => step(text, { cp: true, talk: id, marker: () => npcMark(id),
    tick: () => !!done(), onTalk: s => {
      if (s.done) return;
      choose(NPC[id][0], text, 'I counted pilots until I could say the number without saying any names. You brought both back.',
        [{ t: 'Keep their confidence and ask for help', f: () => { apply('kept'); s.done = true; closed(); } },
          { t: 'Let Deke decide who hears the roll', f: () => { apply('released'); s.done = true; closed(); } }, leave]);
    } }),
};
const veyra = createVeyraCampaign(campaignHelpers), below = createVeyraUnderground(campaignHelpers);
STORY.push(...veyra.chapters); Object.assign(JOBS, veyra.jobs, below.jobs);
const quests = createQuests({ step, worth, posOf, off, npcMark, flying, gone, clock, converse, choose, sway, stands, land: deeps.land, lasting: (...a) => trade.lasting(...a) }); Object.assign(JOBS, quests.jobs); Object.assign(JOB_DEEDS, quests.deeds);
Object.assign(JOBS, createTrials({ step, flying, worth, clock, toast }).jobs);
const journey = createJourney({ step, talk, kill, flying, off, npcMark, toast, banner: (a, b) => ui.banner(a, b, 'narrative') }); Object.assign(JOBS, journey.jobs); Object.assign(JOB_DEEDS, journey.deeds);
// The Spires of Dominion and later work in the two accessible towers (js/spires.js, docs/TOWERS.md)
const spires = createSpires({ step, converse, toast, sway, stands, npcMark, startJob: k => startJob(makeJob(k)), running: () => job?.kind });
Object.assign(JOBS, spires.jobs); Object.assign(JOB_DEEDS, spires.deeds);
// The fencing society: five partners in order, blades only, first to be beaten back yields. G.flags.duels counts the ones beaten
JOBS.duel = () => {
  const n = Math.min(RANKS.length - 1, G.flags.duels | 0), k = RANKS[n], at = () => { const p = G.api.npcPos('tobin') || posOf('collegium'), q = (G.api.place('collegium')?.nodes || []).filter((_, i, l) => G.api.place('collegium').links[i].length).map(n => [n, Math.hypot(n[0] - p.x, n[2] - p.z)]).filter(([, d]) => d > 7).sort((a, b) => a[1] - b[1])[0]?.[0]; return q ? V3(q[0], q[1], q[2]) : p; };
  let c = null;
  return { title: `Duel: ${k.name}`, reward: k.pay, desc: `Blades only, on the lawn. The first to be beaten back yields. ${k.name} is waiting.`, steps: () => {
    c = at(); return [kill(`Beat ${k.name} with the stillblade`, { hot: true, zone: 'city', range: 40, at: () => c, label: k.name, spawn: b => { G.api.radio('Tobin', 'Salute. No, the other arm. Begin.'); return b.troops('duelist', 'pirate', [c], { rank: n, name: k.name }); },
      fail: () => { const P = G.player; if (P.hp > P.maxHp * .2) return null; G.api.heal(P.maxHp); return 'You yield. Tobin writes it down, kindly.'; } })]; },
    win: () => { if ((G.flags.duels | 0) < RANKS.length) G.flags.duels = n + 1; bump('duels'); G.api.heal(999); } };
};
JOB_DEEDS.duel = [0];
// Bounty warrants and the arena (js/activities.js). Their jobs are named act_*
const activities = createActivities({ step, bag, kill, converse, choose, sway, stands, worth, posOf, toast, later, leave, hero: () => HERO,
  start: kind => startJob(makeJob(kind)), busy: () => !!job }); Object.assign(JOBS, activities.jobs); Object.assign(JOB_DEEDS, activities.deeds);
// Faction representatives, their contracts and their enemies (js/factionlife.js)
// faction and tier fights are not won by leaving: see stay() below
const held = (text, o) => stay(kill(text, o), o.zone);
const facLife = createFactionLife({ step, kill: held, landAt, loseHeat, converse, choose, toast, later, worth, posOf, off, around, gone, makeJob, offerJob: (...a) => offerJob(...a), smuggle: JOBS.smuggle, onJoin: forfeitIndependentBonus, CITY, PNAME });
Object.assign(JOBS, facLife.jobs); Object.assign(JOB_DEEDS, facLife.deeds);
// The Kindling storyline (js/kindling.js)
const arc = createKindlingArc({ step, kill: held, landAt, loseHeat, converse, choose, toast, later, worth, posOf, off, gone, npcMark, makeJob, offerJob: (...a) => offerJob(...a), uiOpen: () => ui.isOpen() });
Object.assign(JOBS, arc.jobs); Object.assign(JOB_DEEDS, arc.deeds);
// Tamsin as a person, and "Three Names" (js/tamsin.js)
const tamsin = createTamsin({ step, landAt, converse, choose, toast, later, worth, posOf, off, npcMark, makeJob, offerJob: (...a) => offerJob(...a), running: () => job?.kind });
Object.assign(JOBS, tamsin.jobs); Object.assign(JOB_DEEDS, tamsin.deeds);
// Friends who come along on foot (js/companions.js), and the battles over the city (js/orbit-battles.js)
const crew = createCompanions({ step, kill: held, landAt, loseHeat, converse, choose, toast, later, worth, posOf, off, gone, npcMark, makeJob, offerJob: (...a) => offerJob(...a), startJob: j => startJob(j), uiOpen: () => ui.isOpen(), running: () => job?.kind });
Object.assign(JOBS, crew.jobs); Object.assign(JOB_DEEDS, crew.deeds);
const sky = createOrbitBattles({ step, kill: held, landAt, loseHeat, converse, choose, toast, later, worth, posOf, off, gone, npcMark, makeJob, offerJob: (...a) => offerJob(...a), startJob: j => startJob(j), uiOpen: () => ui.isOpen(), running: () => job?.kind });
Object.assign(JOBS, sky.jobs); Object.assign(JOB_DEEDS, sky.deeds);
// The first job off Veyra (js/open-road.js)
const openRoad = createOpenRoad({ step, kill: held, landAt, loseHeat, worth, gone, running: () => job?.kind, converse, choose, toast, later, posOf, off, npcMark, makeJob, startJob: j => startJob(j), uiOpen: () => ui.isOpen() });
Object.assign(JOBS, openRoad.jobs); Object.assign(JOB_DEEDS, openRoad.deeds);
// Freed districts that the Dominion tries to take back (js/territory.js)
const turf = createTerritory({ step, kill: held, landAt, converse, choose, toast, later, worth, posOf, off, gone, npcMark, makeJob, startJob: j => startJob(j), uiOpen: () => ui.isOpen(), running: () => job?.kind });
Object.assign(JOBS, turf.jobs); Object.assign(JOB_DEEDS, turf.deeds);
// The Convergence, a later campaign (js/convergence.js, docs/CONVERGENCE.md)
const cv = createConvergence({ step, kill: held, converse, choose, toast, later, off, npcMark, makeJob, startJob: j => startJob(j), uiOpen: () => ui.isOpen(), running: () => job?.kind, free: () => !story || untouched() });
Object.assign(JOBS, cv.jobs); Object.assign(JOB_DEEDS, cv.deeds);
// What follows it, book by book (js/saga.js, docs/GALACTIC_SAGA.md)
const saga = createSaga({ step, kill: held, converse, choose, toast, later, off, npcMark, makeJob, startJob: j => startJob(j), uiOpen: () => ui.isOpen(), running: () => job?.kind });
Object.assign(JOBS, saga.jobs); Object.assign(JOB_DEEDS, saga.deeds);
// Hazard and elite board work, opened by level (js/tierjobs.js)
const tiers = createTierJobs({ kill: held, landAt, worth, posOf, off, around, CITY, PNAME }); Object.assign(JOBS, tiers.jobs);
Object.assign(JOB_DEEDS, { hz_cull: [2, ['traders', 4]], hz_strike: [0, ['traders', 4]], el_siege: [3, ['traders', 6]], el_tender: [0, ['traders', 6], ['syndicate', 3]] });
let tierOffers = {};
function tierRows() {
  return Object.entries(R.TIER_LEVEL).map(([t, level]) => {
    const name = t === 'hz' ? 'Hazard' : 'Elite';
    if (R.rpgState().level < level) return { t: `${name} work: level ${level}`, note: 'Harder jobs, better pay', off: true, f: later() };
    const j = (tierOffers[t] ||= makeJob(pick(tiers.kinds(t))));
    return { t: `${j.title} (${j.reward} cr)`, note: j.desc, off: !!job, f: later(() => { if (startJob(j)) delete tierOffers[t]; }) };
  });
}
// Work the board never offers: it comes from one person, or is not open yet
const offBoard = k => k.startsWith('foot_') || k === 'journey' || k === 'duel' || k.startsWith('trial_') || k.startsWith('quest_') || k.startsWith('act_') || k.startsWith('ug') || k.startsWith('vc_') || k.startsWith('fac_') || k.startsWith('hz_') || k.startsWith('el_') || k.startsWith('crew_') || k.startsWith('sky_') || k.startsWith('road_') || k.startsWith('turf_') || k.startsWith('cv_') || k.startsWith('spire_') || saga.isSagaKind(k) || silt.locked(k) || deeps.locked(k) || deeplife.locked(k);
function makeJob(kind, at, seed) { if (!Number.isFinite(seed)) seed = Math.floor(Math.random() * 1e9); const j = JOBS[kind](rng(seed), at); j.kind = kind; j.seed = seed; j.at = at || null; return j; }
function fillBoard() { while (offers.length < 4) { const k = pick(Object.keys(JOBS).filter(k => !offBoard(k))); if (!offers.some(o => o.kind === k)) offers.push(makeJob(k)); } }

function jobBoard() {
  fillBoard();
  choose('Ledger', 'Job board', job ? `You are on the clock: ${job.title}.` : NPC.ledger[3 + stage()], [
    ...offers.map(j => ({ t: `${j.title} (${j.reward} cr)`, note: j.desc, off: !!job, f: later(() => { if (startJob(j)) offers.splice(offers.indexOf(j), 1); }) })),
    ...sky.services('ledger', !!job), ...tierRows(),
    ...(job ? [{ t: 'Drop the current job', f: later(() => { missions.abandonJob(); jobBoard(); }) }] : [{ t: 'Show me other work', f: later(() => { offers = []; tierOffers = {}; jobBoard(); }) }]),
    { t: 'Daily and weekly contracts', f: later(() => G.api.contracts?.()) },
    { t: 'Bounty warrants and the pit', f: later(() => activities.board()) },
    leave], true);
}
const offerJob = (who, sub, line, j, valid = () => true) => choose(who, sub, `${line} ${j.desc} It pays ${j.reward}.`, [
  { t: 'Take the job', off: !!job, f: later(() => { if (valid()) startJob(j); }) }, { t: 'Not today', f: later() }]);

// ---------------------------------------------------------------- shops
const TIERS = { laser: [800, 1900, 4200], shield: [700, 1700, 3800], engine: [900, 2100, 4500], missile: [600, 1500, 3400], blaster: [600, 1500, 3200], pack: [500, 1300, 2800] };
const UPNAME = { laser: 'Ship laser', shield: 'Shield', engine: 'Engine', missile: 'Missile rack', blaster: 'Blaster', pack: 'Boost pack' };
const cost = (who, n) => Math.ceil(n * R.vendorMul(who));
function upgradeOpt(key, again, who) {
  const lv = G.upgrades[key], price = TIERS[key][lv] === undefined ? undefined : cost(who, TIERS[key][lv]);
  return price === undefined ? { t: `${UPNAME[key]}: tier 3`, note: 'Nothing better exists', off: true }
    : { t: `${UPNAME[key]} tier ${lv + 1} (${price} cr)`, off: G.credits < price, f: later(() => { if (spend(price)) { G.upgrades[key]++; G.api.setShip(G.ship); G.api.save(); } again(); }) };
}
const shipNow = () => (G.veh?.type === G.ship ? G.veh : G.vehicles.find(v => v.type === G.ship));
function odessaShop() {
  const v = shipNow(), max = v?.hullMax || VEH[G.ship]?.hull || 100, hurt = v && v.hull < max ? Math.ceil(max - v.hull) : 0;
  const fix = hurt ? cost('odessa', Math.max(20, Math.ceil(hurt * 1.2))) : 0, paint = cost('odessa', 200);
  choose('Odessa', `Workshop. ${G.credits} cr`, 'Point at what you broke.', [
    ...['laser', 'shield', 'engine', 'missile'].map(k => upgradeOpt(k, odessaShop, 'odessa')),
    { t: fix ? `Repair (${fix} cr)` : 'Repair', note: fix ? '' : 'Not a scratch. Suspicious.', off: !fix || G.credits < fix, f: later(() => { if (spend(fix)) { if (G.api.repair) G.api.repair(); else v.hull = max; G.api.save(); } odessaShop(); }) },
    { t: `Paint job (${paint} cr)`, note: `Scheme ${G.paint + 1} of 5`, off: G.credits < paint, f: later(() => { if (spend(paint)) { G.paint = (G.paint + 1) % 5; G.api.presetPaint?.(G.paint); G.api.setShip(G.ship); G.api.save(); } odessaShop(); }) },
    leave], true);
}
function quillShop() { choose('Quill', `Arms. ${G.credits} cr`, 'Everything is tested. Some of it on purpose.', [upgradeOpt('blaster', quillShop, 'quill'), upgradeOpt('pack', quillShop, 'quill'), leave]); }
function cassiusShop() {
  const quote=k=>cost('cassius',VEH[k].price), rows=cassiusVehicleRows(G,VEH,G.places,quote);
  choose('Cassius', `Vehicles. ${G.credits} cr`, 'Kick the tyres. There are no tyres. Ship contracts and city garages use different counters.', [
    ...rows.map(row=>{
      const k=row.id,v=VEH[k],t=row.garage?`${v.name} (city garage)`:row.owned?`${v.name}${row.current?' (current)':' (switch)'}`:`${v.name} (${row.price} cr)`;
      return {t, note:[v.desc,row.why].filter(Boolean).join(' · '),off:!row.ok,
        f:later(()=>{const result=selectCassiusHull(G,VEH,k,G.places,quote);if(result.ok){if(result.purchased)audio.sfx('buy');G.api.setShip(k);G.api.save();}else{audio.sfx('deny');toast(result.why,'info');}cassiusShop();})};
    }),{t:'Open city garage',f:later(()=>G.api.hangar?.('garage'))},leave],true);
}

const trade = createTrade({ toast, leave,
  choose: (name, sub, text, opts, wide, onClose) => ui.choose({ name, sub, text, opts, wide, onClose }),
  calm: () => !ui.isOpen() && !missions.hot() && !job && G.player.alive && G.mode !== 'auto',
  raid: () => { const c = copy(G.api.playerPos()); startJob({ title: 'Toll dodging', kind: 'raiders', reward: worth(80, 400), steps: () => [kill('See off the raiders', { hot: true, zone: G.zone, range: 1e5, at: () => c, label: 'Raiders', spawn: b => b.ships('scrapper', 'pirate', 3, off(c, 0, 60, -420), { spread: 90, name: 'Raider', skill: .3 }) })] }); } });

// ---------------------------------------------------------------- merchants: goods change hands on one screen (shop.js)
const wares = (who, t, note, tab) => ({ t, note, f: later(() => G.api.shop(G.api.shopOf(who), tab)) });
const craftOpt = who => wares(who, 'Craft something', 'At the bench', 'bench');
// salvage only Grist will pay for; scrap has its own line
const SALVAGE = { ore: 30, plating: 90 };
function salvageOpt(key) {
  const n = G.cargo[key] || 0, pays = Math.floor(n * SALVAGE[key] / Math.max(1, R.vendorMul('grist')));
  return { t: `Sell ${R.MATERIALS[key].toLowerCase()} (${pays} cr)`, note: `${n} units`, off: !n, f: later(() => { delete G.cargo[key]; pay(pays); G.api.save(); }) };
}
// once per period: money for someone else's trouble
function goodTurn(who, t, price, about, f) {
  const key = 'once_' + who, done = G.flags[key] === period(), c = cost(who, price);
  return { t: `${t} (${c} cr)`, note: done ? 'Not again so soon' : about, off: done || G.credits < c, f: later(() => { if (spend(c)) { G.flags[key] = period(); f(); G.api.save(); } }) };
}

const heal = () => { if (G.api.heal) G.api.heal(999); else if (G.player) G.player.hp = G.player.maxHp || 100; };
const cool = () => { if (G.heat > 0) G.api.addHeat(-1); };
const MENU = {
  brannik: [['Black fizz', 12, 'Calms you: one less heat', cool], ['Dockside stout', 18, 'Loosens tongues: a rumour', () => {}], ['Compass pie', 30, 'Patches you up', heal]],
  bar: [['Vacuum gin', 20, 'One less heat', cool], ['Station broth', 28, 'Patches you up', heal], ['Buy the room a round', 90, 'Next job tips 5% more', () => { G.flags.tip = 1; }, true]],
  pim: [['Noodles', 15, 'Patches you up', heal], ['Extra-crispy dumplings', 25, 'Next job tips 5% more', () => { G.flags.tip = 1; }, true], ['Chili broth', 10, 'Sweats off one heat', cool]],
};
function diner(who, said) {
  choose(NPC[who][0], `${NPC[who][1]}. ${G.credits} cr`, said || NPC[who][3 + stage()], [
    ...MENU[who].map(([name, base, note, f, jobTip]) => {
      const price=cost(who,base), pending=jobTip&&!!G.flags.tip;
      return {t:`${name} (${price} cr)`,note:pending?'Already arranged for your next job; cannot stack.':note,off:pending||G.credits<price,
        f:later(()=>{
          if(jobTip&&G.flags.tip)return diner(who,'The next job already carries the extra thanks. Keep your credits until it is done.');
          if(spend(price)){f();G.api.save();}
          diner(who,`${name}, coming up. Heard this? ${pick(RUMOURS)}`);
        })};
    }),
    leave]);
}

function dice(bet, pot, rolls, text) {
  if (!bet) {
    return choose('Fennimore', `Dice. ${G.credits} cr`, text || 'Ante up. Each roll grows the pot by a fifth or so. Roll a one and it is mine. Walk whenever you like.', [
      ...[25, 100, 250].map(n => ({ t: `Bet ${n}`, off: G.credits < n, f: later(() => { if (spend(n)) dice(n, n, 0); }) })), leave]);
  }
  const roll = () => {
    const d = 1 + Math.floor(Math.random() * 6); audio.sfx('dice');
    if (d === 1) { G.api.save(); dice(0, 0, 0, 'A one. My condolences, and my thanks.'); } else dice(bet, pot * 1.18, rolls + 1, `A ${d}. The pot swells.`);
  };
  choose('Fennimore', `Pot ${Math.floor(pot)} cr`, text || 'Your bet is down. Roll.', [
    { t: 'Roll', off: rolls >= 8, f: later(roll) },
    { t: `Take ${Math.floor(pot)}`, off: !rolls, f: later(() => { G.credits += Math.floor(pot); audio.sfx('win'); G.api.save(); dice(0, 0, 0, 'Sensible. I hate sensible.'); }) }]);
}

function services(id) {
  const fee = (t, base, note, f, off) => { const c = cost(id, base); return { t: `${t} (${c} cr)`, note, off: off || G.credits < c, f: later(() => { if (spend(c)) { f(); G.api.save(); } }) }; };
  const cards = (who, skill) => ({ t: 'Play Undertow', note: 'Cards, for credits', f: later(() => G.api.cards(who, { name: NPC[who][0], skill })) });
  const work = (t, kind, line) => ({ t, off: !!job, f: later(() => offerJob(NPC[id][0], NPC[id][1], line, makeJob(kind))) });
  switch (id) {
    case 'odessa': return [...(tripOpen() ? [{ t: 'What has gone dark?', note: 'A longer errand, from here to orbit', off: !!job, f: later(() => converse([
      ['Odessa', 'The guide buoy. Orange lamp, straight up, there since before the Dominion. Nine nights now with no light, and night barges still trying to find it.', 'Who looks after it?'],
      ['Odessa', 'Nobody. That is how things go dark. Vane at the Tether Spire has a lamp for it. You will want a repair kit, and a ship you have actually looked at.', 'I will light it.']], () => startJob(makeJob('journey')))) }] : []), { t: 'Workshop', f: later(odessaShop) }, { t: 'Hangar: ships, paint, modules', f: later(() => G.api.hangar?.()) }, craftOpt(id)];
    case 'quill': return [{ t: 'Browse arms', f: later(quillShop) }, craftOpt(id)];
    case 'cassius': return [{ t: 'See vehicles', f: later(cassiusShop) }, { t: 'Shipyard and hangar', f: later(() => G.api.hangar?.('yard')) }];
    case 'moth': return [cards(id, 2)];
    case 'ressa-race': return [{t:'Race at Saltwind Canyon',note:'Free charter · five racers · two laps',off:G.api.busy()||G.heat>=1,f:later(()=>import('./pod-race-ui.js').then(m=>m.openPodRace()))},{t:'How does it work?',f:later(()=>converse([['Ressa Venn','Choose a rental. Steer, accelerate, brake and use boost. Follow eight gates per lap; rails reduce speed. Finish with at most two contacts for the one-time clean prize. You return here, not to a campaign landing pad.','Got it.']]))}];
    case 'brannik': case 'bar': case 'pim': return [{ t: 'Food and drink', f: later(() => diner(id)) }, ...(id === 'pim' ? [] : [cards(id, id === 'bar' ? 1 : 0)])];
    case 'fennimore': return [{ t: 'Play dice', f: later(() => dice(0)) }, cards(id, 2)];
    case 'sable': return [fee('Patch me up', 60, 'Full health', heal), fee('Lose my record', 100 + Math.ceil(G.heat) * 80, 'Clears heat', () => { G.api.clearHeat(); stands([['syndicate', 2]]); }, G.heat <= 0),
      goodTurn(id, 'Pay for a stranger\'s stitches', 80, 'Calm', () => { sway(4); stands([['syndicate', 2]]); })];
    case 'hale': return [fee('Offer a consideration', 200 + Math.ceil(G.heat) * 150, 'He forgets your face', () => { G.api.clearHeat(); toast('Hale: "What bribe? I see only a generous citizen."'); stands([['dominion', 3]]); }, G.heat <= 0),
      goodTurn(id, 'Pay your landing dues', 150, 'The Dominion notes it', () => { toast('Hale: "Paid in full. How unusual."'); stands([['dominion', 4]]); }),
      { t: 'What do you want?', f: later(() => converse([['Inspector Hale', G.joined ? 'What I want is your carrier. What I will settle for is your lunch money. For now.' : 'Order. Quiet. A citizen who does not ask what I want.', 'Charming.']])) }];
    case 'grist': { const n = G.cargo.scrap || 0, pays = Math.floor(n * 35 / Math.max(1, R.vendorMul(id))); return [{ t: `Sell scrap (${pays} cr)`, note: `${n} units`, off: !n, f: later(() => { delete G.cargo.scrap; pay(pays); G.api.save(); }) }, salvageOpt('ore'), salvageOpt('plating'), craftOpt(id)]; }
    case 'hob': return [work('Any trouble out there?', 'distress', 'Picked up something on the dock band.')];
    case 'contact': return [work('Who needs removing?', 'scrappers', 'Lean close.'), work('Moving anything quiet?', 'smuggle', 'Officially, no.')];
    case 'quartermaster': return [work('Need anything fetched?', 'salvage', 'Since you ask, stores are bare.'), fee('Rearm the ship', 80, 'Full missiles', () => G.api.setShip(G.ship), !G.joined)];
    case 'jinx': return [work('Put me in a race', 'race', 'Warm up your thrusters.'), cards(id, 1), ...COURSES.map(c => work(`Time trial: ${c.name}`, 'trial_' + c.id, 'Clock is ready.'))];
    case 'tobin': { const n = G.flags.duels | 0; return !G.flags.blade ? [] : [work(n < RANKS.length ? `Fencing society: ${RANKS[n].name}` : 'Fencing society: a rematch', 'duel', 'We meet on the lawn. We are not technically allowed to.')]; }
    case 'marsh': return [work('Need a delivery?', 'courier', 'Always.')];
    default: return aloft.services(id, fee, work) || silt.services(id, fee, work) || deeps.services(id, fee, work) || deeplife.services(id, fee, work) || activities.services(id) || foot.services(id, fee, work) || [];
  }
}

// ---------------------------------------------------------------- world events
// Street encounters on foot (js/encounters.js); they wait for no story step marked hot
const encounters = createEncounters({ step, bag, kill, converse, sway, stands, worth, calm: () => !(story && cur(story).hot) });
// The original Canopy delivery checkpoint also contains the revised first
// Hush lesson. Neither needs unasked random street work interrupting it.
const firstDelivery = () => G.story === 0 && story?.i === 3;
function newEvent() {
  const p = G.api.playerPos(); let a = rand(0, 6.283);
  if (G.zone === 'city') {
    { const e = aloft.event(p, a); if (e) { event = e; return; } }
    if (!G.api.onFoot() || !G.api.dockedAt() || G.api.place(G.api.dockedAt()).under) return; // nothing spawns inside walls
    // 24 m off in the first direction with somewhere to stand: not in a wall, not past an edge
    const at = a => off(p, Math.cos(a) * 24, 0, Math.sin(a) * 24); let n = 0; while (n < 16 && !G.api.footing(at(a + n * .3927))) n++; if (n > 15) return; a += n * .3927;
    const enc = encounters.roll(p, a);
    if (enc) { event = { ...enc, street: true }; toast(enc.shout); return; }
    event = { zone: 'city', street: true, pos: at(a), r: 12, ttl: 60, label: 'Mugging', make: c => ({ title: 'Street mugging', kind: 'mugging', reward: worth(90, 300),
      steps: () => [kill('Break up the mugging', { zone: 'city', range: 40, at: () => c, label: 'Muggers', spawn: b => b.troops('thug', 'pirate', around(c, 3, 3), { mix: true }) })] }) };
    toast('A shout nearby: someone is being mugged.');
  } else {
    const pos = off(p, Math.cos(a) * 800, rand(-80, 80), Math.sin(a) * 800);
    if (Math.random() < 0.5) {
      event = { zone: 'space', pos, r: 450, ttl: 90, label: 'Distress call', make: c => makeJob('distress', c) };
      G.api.radio('Shuttle', 'Anyone on this band? They are taking pieces off us.');
    } else {
      event = { zone: 'space', pos, r: 450, ttl: 90, label: 'Skirmish', make: c => ({ title: 'Skirmish', kind: 'skirmish', reward: worth(340, 1500),
        steps: () => [kill('Help the finches', { zone: 'space', range: 900, at: () => c, label: 'Skirmish', spawn: b => {
          b.ships('finch', 'kindling', 2, off(c, 0, 0, 120), { spread: 60, name: 'Finch' });
          return b.ships('lancet', 'dominion', 4, c, { spread: 120 });
        } })] }) };
      G.api.radio('Finch Two', 'Outnumbered and feeling it. Join in if you fancy.');
    }
  }
}
function events(dt) {
  if (event?.street && firstDelivery()) { event = null; return; }
  if (event) {
    event.ttl -= dt;
    if (G.zone !== event.zone || event.ttl <= 0 || (event.guard && !event.guard())) event = null;
    else if (G.api.playerPos().distanceTo(event.pos) < event.r) { const e = event; event = null; startJob(e.make(e.pos)); }
    return;
  }
  if (job || ui.isOpen() || (story && cur(story).hot) || (calling && cur(calling).hot) ||
      (firstDelivery() && G.zone === 'city' && G.api.onFoot())) return;
  if ((timer -= dt) <= 0) { timer = rand(60, 140); newEvent(); }
}

// ---------------------------------------------------------------- the calling ("The Hush"), beside the story
let calling = null, wait = 0, wait2 = 0, hushAt = 0;
const spotIn = (id, name) => { const s = G.api.place(id)?.spots?.[name]; return s ? copy(s) : posOf(id); };
// Walk nodes of a place, as positions
const nodesOf = id => (G.api.place(id)?.nodes || []).map(n => V3(n[0], n[1], n[2]));
// Places never move, so a spot picked from their nodes is worked out once
const once = f => { let v; return () => copy(v ||= f()); };
const sumpEdge = once(() => {
  const c = posOf('sump'), far = p => Math.abs(p.x - c.x) + Math.abs(p.z - c.z);
  return nodesOf('sump').filter(p => Math.abs(p.y - c.y) < 0.5 && Math.max(Math.abs(p.x - c.x), Math.abs(p.z - c.z)) <= 115).sort((a, b) => far(b) - far(a))[0] || c;
});
const courtLocker = once(() => {
  const t = spotIn('court', 'terminal');
  return nodesOf('court').filter(p => Math.abs(p.y - t.y) < 1.5 && flat(p, t) >= 4).sort((a, b) => flat(a, t) - flat(b, t))[0] || t;
});
function customsPosts() {
  const a = spotIn('anchorage', 'ambush'), l = nodesOf('anchorage').sort((p, q) => flat(p, a) - flat(q, a)).slice(0, 5);
  return l.length === 5 ? l : around(a, 5, 8);
}
const dais = (x, z) => off(spotIn('hollow', 'keystone'), x, 0, z);

// An interaction that appears only when the player comes close
const reach = (text, { at, label, mark = label, r = 3, use, ...o }) => step(text, {
  marker: () => ({ zone: 'city', pos: at(), label: mark }),
  tick: (s, b) => {
    if (!s.d.h && G.zone === 'city' && G.api.playerPos().distanceTo(at()) < 30) s.d.h = b.interact({ zone: 'city', pos: at(), label, r, f: () => (G.api.onFoot() ? use(s) : toast('Set down first.')) });
    return false;
  },
  ...o,
});
const talkAt = (s, pages) => { document.exitPointerLock?.(); converse(pages, () => { s.done = true; }); };
const tollo = (text, pages) => reach(text, { cp: true, at: sumpEdge, label: 'Speak to the grate', mark: 'Tollo', use: s => talkAt(s, pages) });
// Leaving the zone removes the targets; that must not count as beating them
function stay(k, zone) { const t = k.tick; k.tick = dt => { if (G.zone !== zone) k.d.foes = null; return t(dt); }; return k; }

// The three memories, heard in any order. Only a completed dialogue records
// an echo. The small optional mask preserves partial progress across Continue;
// the existing calling step remains the authority for legacy hstep4 saves.
function echoStep() {
  const at = i => spotIn('hollow', 'echo' + (i + 1));
  const s = step('Walk the nave and listen at the three echoes', {
    cp: true,
    start: s => { s.d.live=true;s.hits=echoCount(G.flags); },
    tick: (s, b) => {
      if(G.flags.blade)return !ui.isOpen();
      for (let i = 0; i < 3; i++) {
        if (heardEcho(G.flags,i)||s.d[i]||G.zone !== 'city' || G.api.playerPos().distanceTo(at(i)) >= 30) continue;
        const owner=s.d;
        const h = (s.d[i] = b.interact({ zone: 'city', pos: at(i), label: 'Listen', r: 3.5, footOnly:true, f: () => {
          if (!owner.live||s.d!==owner||heardEcho(G.flags,i)||G.prologueActive||G.player?.alive===false||ui.isOpen())return;
          if (!G.api.onFoot()) return toast('Set down first.');
          audio.sfx('pickup'); document.exitPointerLock?.();
          converse(HUSH_LINES.echoes[i],()=>{
            if(!owner.live||s.d!==owner||G.prologueActive||G.zone!=='city'||G.player?.alive===false||G.flags.blade||!finishEcho(G.flags,i))return;
            h.remove();s.hits=echoCount(G.flags);G.api.save();
          });
        } }));
      }
      return echoMask(G.flags)===ECHO_ALL && !ui.isOpen();
    },
    sub: s => `${s.hits} of 3`,
  });
  s.marker = () => { const i = [0, 1, 2].find(k => !heardEcho(G.flags,k)); return i === undefined ? null : { zone: 'city', pos: at(i), label: 'Echo' }; };
  const end=s.end;s.end=()=>{if(s.d)s.d.live=false;end();};
  return s;
}
function takeBlade() {
  const at=()=>spotIn('hollow','keystone');
  const s=step('Take what is on the plinth',{
    cp:true,marker:()=>({zone:'city',pos:at(),label:'The plinth'}),
    start:s=>{s.d.live=true;},
    tick:(s,b,dt)=>{
      // Ownership and the original saved calling-step are the authority.
      // Resuming after pickup advances without respawning or granting twice.
      if(G.flags.blade)return true;
      if(G.prologueActive||G.zone!=='city')return false;
      if(!s.d.reveal){s.d.reveal=b.mount(mountStillbladeReveal(zoneRoot('city'),at()));audio.sfx('bladeOn');}
      if(!s.d.reveal.tick(dt))return false;
      if(!s.d.h&&G.api.playerPos().distanceTo(at())<30){
        const owner=s.d;
        s.d.h=b.interact({zone:'city',pos:at(),label:'Take the stillblade',r:3.5,footOnly:true,f:()=>{
          if(!owner.live||s.d!==owner||G.prologueActive||G.zone!=='city'||G.player?.alive===false||G.flags.blade||!owner.reveal.ready)return;
          if(!G.api.onFoot())return toast('Set down first.');
          G.flags.blade=1;G.flags.hush=1;
          owner.h.remove();owner.reveal.remove();
          if(revisedAct1(G.flags) && !G.flags.act1.commonFrame){
            const old=R.rpgState().inventory.find(i=>i.id==='blade_frame_standard'),frame=old||R.give('blade_frame_standard');
            if(frame){if(!R.equippedItem('frame'))R.equip(frame.uid);G.flags.act1.commonFrame=1;}
            else toast('Your pack is full. The Common Ribbon frame is available at the Sump outfitter.','info');
          }
          audio.sfx('win');ui.banner('The stillblade','A forged edge, awakened');
          for(const t of G.api.touch()?HUSH_LINES.bladeTouch:HUSH_LINES.bladeToasts)toast(t);
          s.done=true;G.api.save();
        }});
      }
      return false;
    }
  });
  const end=s.end;s.end=()=>{if(s.d)s.d.live=false;end();};
  return s;
}
// New games receive a real draw/cut/guard lesson on the same Hollow
// checkpoint. No extra travel, artificial dummy enemy or forced equipment UI.
function firstBladeLesson() {
  const original=takeBlade();
  if(!revisedAct1(G.flags))return original;
  const ready=()=>G.zone==='city'&&G.api.onFoot()&&G.player?.alive&&!ui.isOpen()&&G.api.playerPos().distanceTo(spotIn('hollow','keystone'))<14&&G.player.weapon===BLADE_SLOT&&G.player.bladeK>.9;
  const marker=()=>({zone:'city',pos:spotIn('hollow','keystone'),label:'Stillblade lesson'});
  const cut=step('Draw the ribbon and make one light cut', {cp:true,marker,
    tick:()=>{
      if(G.flags.act1.bladeCut)return true;
      const sw=swingPose();
      if(!ready()||!sw||sw.kind==='heavy'||sw.t<.35)return false;
      G.flags.act1.bladeCut=1;note('The first stillblade cut was practised at the Hollow plinth.');toast('Now hold the guard. Do not rush the next movement.','info');return true;
    }});
  const guard=step('Hold Aim to practise guarding with the stillblade',{cp:true,marker,
    tick:()=>{
      if(G.flags.act1.bladeGuard)return true;
      if(!ready()||!G.player.blocking||G.player.block<.65)return false;
      G.flags.act1.bladeGuard=1;note('Practised the stillblade’s guarded stance. Use Gear to select frames, fittings and ribbon tone.');toast('Gear: frames, fittings, mastery and ribbon tone.','good');return true;
    }});
  return stages([original,cut,guard],'bladeTrialStep',{state:()=>G.flags.act1});
}
function firstBladeReturn() {
  const original=tollo('Return to Tollo at the edge of the Sump',HUSH_LINES.home);
  if(!revisedAct1(G.flags))return original;
  const tone=reach('Ask Tollo about the ribbon’s tone',{cp:true,at:sumpEdge,label:'Ask about the ribbon',mark:'Tollo',use:s=>{
    if(G.flags.act1.bladeTone){s.done=true;return;}
    const set=(id,index)=>{
      if(G.flags.act1.bladeTone)return;if(index){R.grantBladeColor(index);if(!R.selectBladeColor(index))return;}
      G.flags.act1.bladeTone=id;note('Tollo explained that a ribbon’s tone does not declare its bearer’s philosophy.');s.done=true;G.api.save();
    };
    choose('Tollo','The first ribbon','A frame changes how the ribbon answers. Its tone does not make you good or cruel. My old one was teal; the Foundry favours amber. Take either, or keep the emerald you were given.',
      [{t:'Take Foundry amber',f:()=>set('amber','amber')},{t:'Take Listener cyan',f:()=>set('teal','cyan')},{t:'Keep my current tone',f:()=>set('keep',null)},{t:'Not yet'}]);
  }});
  // reach owns its interaction tick; a restored already-selected choice
  // advances the checkpoint without granting anything again.
  const tick=tone.tick;tone.tick=dt=>!!G.flags.act1.bladeTone||tick(dt);
  return stages([original,tone],'bladeToneStep',{state:()=>G.flags.act1});
}
function salvage() {
  const k = stay(kill('A Dominion salvage team followed you down', { cp: true, hot: true, zone: 'city', range: 90, at: () => spotIn('hollow', 'keystone'), label: 'Salvage team', spawn: b => {
    G.api.radio(...HUSH_LINES.salvage);
    return b.troops(['trooper', 'bulwark', 'trooper', 'marksman', 'trooper'], 'dominion', [dais(-7, 22), dais(7, 22), dais(-13, 16), dais(0, 27), dais(13, 16)]);
  } }), 'city');
  const t = k.tick;
  k.tick = dt => { const ok = t(dt); if (ok) { G.api.clearHeat(); G.api.radio(...HUSH_LINES.cleared); } return ok; };
  return k;
}

// the keepsakes of Three Quiet Rooms are pack items until Tollo has them
const KEEPSAKES = ['reed_whistle', 'counting_cord', 'lamp_key'];
function carry(k, id) { const t = k.tick; k.tick = dt => { const ok = t(dt); if (ok) R.addItem(id); return ok; }; return k; }
const HUSH = [
  { title: 'What the Noise Hides', reward: 600, ready: () => (G.story >= 2 || G.story >= 1 && revisedAct1(G.flags)) && !!G.api.place('hollow'),
    hail: () => { G.api.radio(...HUSH_LINES.hail); toast(HUSH_LINES.hailToast); },
    steps: () => [
      goTo('Follow the sound to the edge of the Sump', () => ({ zone: 'city', pos: sumpEdge(), label: 'The sound' }), () => G.api.onFoot() && G.api.playerPos().distanceTo(sumpEdge()) < 14),
      tollo('Find who is speaking', HUSH_LINES.tollo),
      goTo('Take your ship down to the Hollow', () => ({ zone: 'city', pos: posOf('hollow'), label: 'The Hollow' }), () => G.api.dockedAt() === 'hollow', { cp: true }),
      echoStep(),
      firstBladeLesson(),
      salvage(),
      firstBladeReturn(),
    ] },
  { title: 'Three Quiet Rooms', reward: 1200, ready: () => G.story >= 4 && !!G.api.place('anchorage') && !!G.api.place('sorrow'),
    hail: () => { ui.banner('Three Quiet Rooms', 'The Hush'); G.api.radio(...HUSH_LINES.call); toast('Tollo is calling from the edge of the Sump.'); },
    done: () => { G.flags.keepsakes = 3; for (const k of KEEPSAKES) R.takeItem(k); },
    steps: () => [
      tollo('Hear Tollo out at the edge of the Sump', HUSH_LINES.ask),
      reach('Take the reed whistle from the Court evidence locker', { cp: true, at: courtLocker, label: 'Open the evidence locker', mark: 'Evidence locker', use: s => { G.api.radio(...HUSH_LINES.court); G.api.addHeat(2); audio.sfx('pickup'); R.addItem('reed_whistle'); s.done = true; } }),
      stay(kill('Clear the customs squad at the Anchorage', { cp: true, hot: true, zone: 'city', range: 60, at: () => spotIn('anchorage', 'ambush'), label: 'Customs squad', spawn: b => {
        G.api.radio(...HUSH_LINES.customs);
        return b.troops(['trooper', 'trooper', 'officer', 'marksman', 'trooper'], 'dominion', customsPosts());
      } }), 'city'),
      reach('Take the counting cord from the customs crate', { cp: true, at: () => spotIn('anchorage', 'ambush'), label: 'Open the customs crate', mark: 'Customs crate', use: s => { audio.sfx('pickup'); R.addItem('counting_cord'); s.done = true; } }),
      carry(stay(spaceKill('Drive the scrappers off Old Sorrow', 'sorrow', [400, 150, 300], 'lancet', 3, { cp: true, hot: true, label: 'Scrappers' }), 'space'), 'lamp_key'),
      tollo('Bring the keepsakes to Tollo', HUSH_LINES.return),
    ] },
];
const hushOn = () => !!calling && G.flags.hushIn === (G.flags.hushQ || 0) + 1;
function hush(dt) {
  const n = G.flags.hushQ || 0;
  if (!calling) {
    const def = HUSH[n];
    if (!def?.ready()) return;
    if (G.flags.hushHeard !== n + 1) {
      const quiet = CITY.includes(G.api.dockedAt()) && !ui.isOpen() && !(story && cur(story).hot);
      wait = quiet ? wait + dt : 0;
      if (wait < 4) return;
      wait = 0; G.flags.hushHeard = n + 1; def.hail();
    }
    calling = run(def, hushAt); hushAt = 0;
    return;
  }
  const q = calling, i = q.i, r = advance(q, dt);
  if (r === 'fail') { ui.missionNotice(cur(q).failed, 'bad', 'mission-failed'); restart(q); }
  else if (r === 'done') {
    G.api.metricMission?.('complete','side');
    calling = null; pay(q.reward); G.flags.hushQ = n + 1; delete G.flags.hushIn;
    addXp(XP.job, 'hush'); bump('jobs'); bump('earned', q.reward); spoils('hush'); sway(3);
    ui.missionNotice(`${q.title} complete. +${q.reward} credits`, 'good', 'mission-completed'); q.done?.(); G.api.save();
  } else if (q.i !== i) {
    if (!i) { if (G.flags.hushIn !== n + 1) G.api.metricMission?.('start','side'); G.flags.hushIn = n + 1; if (!n) ui.banner(q.title, 'The Hush', 'mission-assigned'); }
    audio.sfx('ui'); toast(cur(q).text); if (cur(q).cp) G.api.save();
  }
}

// ---------------------------------------------------------------- public API
export const missions = {
  start(at, saved) {
    halt(story); halt(job); halt(calling);
    if (!saved && at === 0 && G.story === 0 && !G.flags.act1) G.flags.act1 = freshAct1();
    story = job = event = calling = null; offers = []; timer = rand(60, 140); wait = 0; hushAt = 0;
    if (G.flags.won && cap('meridian')?.alive) cap('meridian').destroy();
    beginStory(at,!saved);
    const t = G.flags.trip; if (t && !t.done) { job = run(makeJob('journey'), t.at); job.free = freeAtResume(t); }
    if (saved) { resumeJob(saved.job); if (untouched()) parked = true; if (G.flags.hushIn && Number.isFinite(saved.hstep)) hushAt = saved.hstep; }
  },
  // Index of the checkpoint the story would rewind to now; this is what a save records
  step() { if (!story) return 0; let i = story.i; while (i > 0 && !story.list[i].cp) i--; return i; },
  openingFlightRetry() {
    const q = story, s = q && cur(q);
    const valid = !job && !calling && s?.openingFlightRetry?.();
    if (!valid) return null;
    return () => {
      if (story !== q || cur(q) !== s || job || calling || ui.isOpen() || !valid()) return false;
      restart(q);
      toast('Second Helping flight checkpoint restarted');
      return true;
    };
  },
  // The same for the running job and the calling chapter; both optional fields of a save
  jobState,
  hushStep() { if (!calling) return hushAt; let i = calling.i; while (i > 0 && !calling.list[i].cp) i--; return i; },
  chapter: i => STORY[i]?.title || null,
  update(dt) {
    if (localCampaignFor(G.zone)) { if (job?.roams) tickJob(dt); cv.update(dt, false); saga.update(dt, false); return; }   // The main campaign waits while a local campaign owns the zone; only a job made to cross worlds goes on.
    trade.update(dt);
    arc.update(missions.hot() || ui.isOpen()); tamsin.update(dt, missions.hot() || ui.isOpen()); crew.update(dt, !!job || missions.hot() || ui.isOpen()); sky.update(dt, !!job || missions.hot() || ui.isOpen()); openRoad.update(dt, !!job || missions.hot() || ui.isOpen()); turf.update(dt, !!job || missions.hot() || ui.isOpen()); facLife.update(dt, !!job || missions.hot() || ui.isOpen()); cv.update(dt, missions.hot()); saga.update(dt, missions.hot());
    if (story) {
      const r = advance(story, dt);
      if (r === 'fail') { ui.missionNotice(cur(story).failed, 'bad', 'mission-failed'); restart(story); } else if (r === 'done') finishStory();
    }
    // faction work ends with the membership: leaving or expulsion drops it unpaid, and a storyline step is offered again on rejoining
    if (job?.faction && !factions.rankOf(job.faction)) endJob(false, `${job.title} is off. You are no longer with ${factions.FACTION[job.faction]?.name || 'them'}.`);
    tickJob(dt);
    hush(dt);
    if (tripOpen() && !cv.unheard() && !G.flags.tripHeard && !job && G.api.dockedAt() === 'halden' && !ui.isOpen() && !missions.hot() && (wait2 += dt) > 6) { G.flags.tripHeard = 1; G.api.radio('Odessa', 'When you have a minute, come by the workshop. Something over the city has gone dark, and I do not like it.'); }
    events(dt);
  },
  onDeath() {
    if (story) restart(story);
    if (calling) restart(calling);
    // going down sets a job back to its last safe point instead of voiding it; the kept errand already works this way
    if (job && !job.keep && remade(job) && !job.kind.startsWith('act_')) { toast(`${job.title}: back to the last safe point.`, 'bad'); restart(job); }
    else if (job) endJob(false); // street one-offs, the pit and warrants end here; the kept errand rewinds inside endJob
    event = null;
  },
  markers() {
    const out = [];
    const quiet = untouched(); // its marker steps back: shown between chapters, below the campaign's own
    for (const [q, kind] of [[quiet ? null : story, 'story'], [job, 'job'], [calling, 'hush']]) { if (kind==='hush' && story && cur(story).tag==='act1-blade-gate') continue; const m = q && cur(q).marker?.(); if (m) out.push({ ...m, kind, cls: kind === 'story' ? 'main' : kind === 'job' ? classifyJob(q.kind) : 'side' }); }
    const next = cv.waiting(); if (next) out.push({ ...next.marker(), kind: 'story', cls: 'convergence' });
    if (quiet && !job) { const m = cur(story).marker?.(); if (m) out.push({ ...m, kind: 'job', cls: 'main' }); }
    if (event) out.push({ zone: event.zone, pos: event.pos, label: event.label, kind: 'job', cls: 'side' });
    const sighted = sky.marker(); if (sighted) out.push({ cls: 'side', ...sighted });
    return out;
  },
  objective() { return story && !untouched() ? { title: act1Label(G.story,story.title,G.flags), text: G.story === 0 && story.i === 3 && G.mode === 'foot' && (!revisedAct1(G.flags) || !G.flags.act1.awakeningStep) ? 'Find Marsh at Canopy Gardens, lower beds' : cur(story).text, sub: cur(story).sub?.() || undefined, hint: G.mode === 'foot' ? null : hint(cur(story).hint) } : cv.waiting(); },
  // Presentation class of what each HUD slot shows (js/mission-presentation.js); never read by progression
  objectiveClass() { return story && !untouched() ? 'main' : classifyStory({ convergenceWaiting: !!cv.waiting() }); },
  jobClass() { return job ? classifyJob(job.kind) : 'side'; },
  jobKind: () => job?.kind || null,
  npcIdentity: id => NPC[id] && { name: NPC[id][0], role: NPC[id][1] },
  jobStep: () => (job ? cur(job) : null),
  // The authoritative read model behind the pause-menu journal and the map's Missions tab. Writes nothing.
  // Each entry: { id, cls, title, text?, sub?, zone?, pos?, place?, giver?, giverName?, step?, steps?, turnIn? }
  journal() {
    const active = [], available = [], completed = [];
    const at = (q, id, cls, o) => {
      const m = q && cur(q).marker?.();
      active.push({ id, cls, title: o.title, text: o.text, sub: o.sub, zone: m?.zone, pos: m?.pos, place: m?.label, step: q.i + 1, steps: q.list.length, turnIn: q.i >= q.list.length - 1 && !!m });
    };
    const offerAt = (id, cls, title, giver, extra = {}) => { const m = npcMark(giver); available.push({ id, cls, title, giver, giverName: NPC[giver]?.[0] || giver, zone: m.zone, pos: m.pos, place: NPC[giver]?.[1], ...extra }); };
    if (G.prologueActive) return { active, available, completed };
    if (story && !untouched()) at(story, 'story', 'main', missions.objective());
    else if (story) { const m = cur(story).marker?.(); available.push({ id: 'story', cls: 'main', title: story.title, giver: null, giverName: m?.label || 'The campaign', zone: m?.zone, pos: m?.pos, place: cur(story).text }); }
    if (job) at(job, 'job:' + job.kind, classifyJob(job.kind), missions.jobObjective());
    const call = missions.callingObjective(); if (call) at(calling, 'hush', 'side', call);
    for (const o of cv.offers()) offerAt('offer:' + o.kind, 'convergence', o.title, 'odessa', { sub: o.act, text: o.hint, busy: !!job });
    for (const o of saga.offers()) offerAt('offer:' + o.kind, 'convergence', o.title, o.giver, { sub: o.act, text: o.hint, busy: !!job });
    for (const o of quests.offers()) if (job?.kind !== o.kind) offerAt('offer:' + o.kind, 'side', o.title, o.who, { busy: !!job });
    // Work the other modules already offer through a named giver; each read is the same test the giver's dialogue makes
    for (const o of openRoad.offers()) if (job?.kind !== o.kind) offerAt('offer:' + o.kind, 'side', o.title, o.who, { text: o.hint, busy: !!job });
    for (const o of facLife.offers()) if (job?.kind !== o.kind) offerAt('offer:' + o.kind, 'side', o.title, o.who, { sub: 'Faction work · repeatable', busy: !!job });
    for (const id of Object.keys(NPC)) for (const k of new Set([below.next(id), veyra.personal(id) ? 'vc_' + id : below.personal(id)])) if (k && Object.hasOwn(JOBS, k) && job?.kind !== k) offerAt('offer:' + k, 'side', JOBS[k](rng(1)).title, id, { sub: below.next(id) === k ? 'The City Beneath' : 'Personal quest', busy: !!job });
    if (veyra.ready() && G.flags.hush) offerAt('offer:veyra', 'main', 'After the Fire', 'odessa', { text: 'Ask Odessa about the dark buoy', busy: !!job });
    for (let i = 0; i < G.story && i < STORY.length; i++) completed.push({ id: 'done:story:' + i, cls: 'main', title: STORY[i].title });
    for (const o of cv.finished()) completed.push({ id: 'done:' + o.kind, cls: 'convergence', title: o.title, sub: o.act });
    for (const o of saga.finished()) completed.push({ id: 'done:' + o.kind, cls: 'convergence', title: o.title, sub: o.act });
    for (const o of quests.finished()) completed.push({ id: 'done:' + o.kind, cls: 'side', title: o.title });
    for (const o of openRoad.finished()) completed.push({ id: 'done:' + o.kind, cls: 'side', title: o.title });
    return { active, available, completed };
  },
  jobObjective() { return job ? { title: job.title, text: cur(job).text, sub: cur(job).sub?.() || undefined } : null; },
  // A job that crosses worlds, seen from a zone whose own campaign has the HUD; same shape as that campaign
  away: () => (job?.roams ? { objective: missions.jobObjective, marker: () => { const m = cur(job).marker?.(); return m?.zone === G.zone ? m : null; } } : null),
  // Null until the player has walked into the current calling chapter, so it does not claim the HUD unasked
  callingObjective() { return hushOn() && !(story && cur(story).tag==='act1-blade-gate') ? { title: `The Hush: ${calling.title}`, text: cur(calling).text, sub: cur(calling).sub?.() || undefined } : null; },
  // Testing: start the street encounter with this id just ahead of the player
  encounterJump(id) { const e = encounters.make(id, G.api.playerPos()); return e ? startJob(e.make(e.pos)) : false; },
  encounterIds: () => encounters.ids(),
  // Testing: roll a street event now and say where it is
  eventJump() { event = null; newEvent(); const e = event; event = null; return e && e.pos; },
  // Testing: start calling chapter n (from 0) at step k
  callingJump(n, k = 0) {
    halt(calling); calling = null; G.flags.hushQ = n; G.flags.hushHeard = n + 1;
    if (k) G.flags.hushIn = n + 1; else delete G.flags.hushIn;
    if (HUSH[n]) calling = run(HUSH[n], k);
  },
  talkTo(id) {
    const n = NPC[id];
    if (!n) return;
    for (const q of [story, job]) if (q && cur(q).talk === id) return cur(q).onTalk(); // side work has conversations too (the errand's)
    if (id === 'ledger') return jobBoard();
    const line = id === 'tamsin' && !G.joined && G.story < 1 ? 'You do not know me yet. You will.' : spires.greet(id) ?? veyra.greeting(id) ?? below.greeting(id) ?? tamsin.greet(id) ?? crew.greet(id) ?? openRoad.greet(id) ?? saga.greet(id) ?? cv.greet(id) ?? turf.greet(id) ?? arc.greet(id) ?? factions.greet(id) ?? (stage() < 2 ? IBB_SAYS[id]?.[G.flags.ibbForm] : null) ?? n[3 + stage()];
    const fundingFlags = G.flags, fundingAmount = playtestFunding.fundingAmount(id);
    const fundingOptions = playtestFunding.claimOffered(id) ? [{
      t: `Claim ${fundingAmount.toLocaleString('en-US')} credits`, note: 'Playtest funding',
      f: later(() => { if (playtestFunding.claim(id, fundingFlags)) ui.toast(`${fundingAmount.toLocaleString('en-US')} credits added`, 'info'); }),
    }] : [];
    const nextBelow = below.next(id), personal = veyra.personal(id) ? 'vc_' + id : below.personal(id);
    const laterCampaign = id === 'odessa' && veyra.ready() ? [{ t: 'After the Fire: ask about the dark buoy', f: later(() => {
      if (!G.flags.hush) return converse([['Odessa', 'Before you go looking for that sound, listen at the old Sump grate. Finish What the Noise Hides. You will need what you hear there.', 'Listen at the Sump.']]);
      if (veyra.start()) { beginStory(); G.api.save(); }
    }) }] : [];
    const namedCampaign = [nextBelow, personal].filter(Boolean).map(k => {
      const j = makeJob(k);
      return { t: j.title, note: nextBelow === k ? 'The City Beneath' : 'Personal quest', off: !!job, f: later(() => offerJob(n[0], n[1], j.desc, j)) };
    });
    choose(n[0], n[1], line, [...cv.services(id, !!job), ...saga.services(id, !!job), ...manifestOptions(id), ...spires.services(id, !!job), ...laterCampaign, ...namedCampaign, ...veyra.options(id).map(o => ({ ...o, f: later(o.f) })), ...(G.api.shopOf(id) ? [wares(id, 'Browse wares', 'Buy and sell')] : []), ...fundingOptions, ...services(id), ...tamsin.services(id, !!job), ...crew.services(id, !!job), ...sky.services(id, !!job), ...openRoad.services(id, !!job), ...turf.services(id, !!job), ...arc.services(id, !!job), ...facLife.services(id, !!job), ...quests.services(id, (t, kind, l) => ({ t, note: 'A longer job', off: !!job, f: later(() => offerJob(n[0], n[1], l, makeJob(kind))) })), ...Checks.options(id, converse, say).map(o => ({ ...o, f: later(o.f) })), { t: 'Heard anything?', f: later(() => converse([[n[0], trade.news(n[2]) || pick([...RUMOURS, ...facLife.talk(n[2]), ...arc.talk(n[2]), ...tamsin.talk(n[2])]), 'Noted.']])) }, ...missionCueOption(id,G), leave]);
  },
  crowdTalk(person) {
    const who = `${person.name}`, sub = `${person.species}, ${person.job}`;
    const w = G.witness;
    if (w && w.q.name === person.name && w.q.x === person.x) {
      const end = (page, n) => () => { w.done(); if (n) sway(n); converse([[who, ...page]]); };
      return choose(who, `${sub}. Saw what you did`, 'I saw it. I saw all of it. I am going to tell someone, and I am going to do it loudly.', [
        { t: 'Here. For the shock (60 cr)', off: G.credits < 60, f: later(() => { if (spend(60)) end(['It was dark. It was raining. I was somewhere else.', 'Very sensible.'])(); }) },
        { t: 'It was an accident. I will see they are looked after', note: `[${Checks.tag({ align: 'calm' })}]`, off: !Checks.met({ align: 'calm' }), f: later(end(['You mean that. All right. All right. But go and do it now.', 'Going now.'], 2)) },
        { t: 'You saw nothing', note: `[${Checks.tag({ skill: ['sway', 1] })}]`, off: !Checks.met({ skill: ['sway', 1] }), f: later(end(['I saw nothing. Odd. I have been standing here a while.', 'Mind how you go.'])) },
        { t: 'Then you will be next', note: 'Fury', f: later(end(['I have children. I saw nothing. Please.', 'Good.'], -5)) },
        { t: 'Go on, then. Tell them', f: later() }]);
    }
    const local=localCrowdProfile(G.zone,person.place,G.flags);
    const pool = local?.lines || [...facLife.talk(person.place), ...arc.talk(person.place), ...tamsin.talk(person.place), ...sky.talk(person.place), ...openRoad.talk(person.place), ...turf.talk(person.place), ...(G.freeHere ? LINES.freed : []), ...(LINES[stage() === 3 ? 'won' : G.heat > 0 ? 'heat' : stage() ? 'joined' : 'any'] || []), ...(LINES[person.species] || []), ...(LINES[person.place] || [])];
    const key = `${person.place}/${person.name}`, met = (G.flags.met ||= {});
    choose(who, sub, person.line || pick(pool), [
      { t: 'What is the talk?', f: later(() => converse([[who, local ? pick(local.lines) : trade.news(G.api.dockedAt()) || pick(RUMOURS), 'Interesting.']])) },
      { t: 'Got any work?', off: !local && !!job, f: later(() => (local ? converse([[who,local.work,'Fair enough.']]) : Math.random() < 0.6 ? offerJob(who, sub, 'As it happens.', makeJob(pick(['courier', 'fare', 'thugs', 'courier', 'scrappers'])))
        : converse([[who, pick(pool) || 'Not today.', 'Fair enough.']]))) },
      { t: 'Here, for your trouble (25 cr)', note: 'Calm', off: !!met[key] || G.credits < 25, f: later(() => { if (spend(25)) { met[key] = 1; sway(2); stands([['traders', .5]]); G.api.save(); converse([[who, local?'For me? That is kind of you. Thank you.':'For me? Nobody hands anything out up here. Thank you.', 'Mind how you go.']]); } }) },
      ...Checks.street(who, key, converse, say).map(o => ({ ...o, f: later(o.f) })),
      { t: 'Hand over your credits', note: 'Fury', off: !!met[key], f: later(() => { met[key] = 1; const n = 15 + Math.floor(Math.random() * 25); G.credits += n; sway(-5); stands([['traders', -2]]); G.api.addHeat(.6); audio.sfx('pickup'); G.api.save(); converse([[who, `Take it. ${n} credits, all of it. Just go.`, 'Pleasure.']]); }) },
      leave]);
  },
  abandonJob() { if (!job) return; const q = job, i = jobState()?.i ?? 0, holder = cv.setAside(q.kind, i) ? 'Odessa' : saga.setAside(q.kind, i); if (holder) { halt(q); job = null; audio.sfx('ui'); toast(`${q.title} set aside. It keeps its place, and ${holder} keeps the file.`); G.api.save(); } else if (q.keep) { halt(q); job = null; q.drop(); audio.sfx('deny'); toast(`${q.title} dropped. Odessa will ask again.`, 'bad'); G.api.save(); } else endJob(false, `${q.title} dropped.`); },
  // Start one named time trial (js/trials.js)
  startTrial: id => startJob(makeJob('trial_' + id)),
  // The native Pell Freight receptionist dispatches existing district courier
  // jobs. One quote may be accepted once, only at its live physical counter;
  // the ordinary start/checkpoint/reward authority stays exactly the same.
  offerCourier(who, sub, near) {
    if (typeof near !== 'function' || !near() || missions.hot()) return false;
    if (job) { choose(who, sub, `You are on the clock: ${job.title}. Finish or drop it before we quote another courier run.`, [leave]); return false; }
    const j=makeJob('courier');let accepted=false;
    offerJob(who,sub,'We dispatch local courier work. Pick up at the named district and deliver at the destination.',j,()=>{
      if(accepted||!near()||job||missions.hot())return false;
      accepted=true;return true;
    });
    return true;
  },
  // A step that must not be disturbed is running
  hot: () => [story, job, calling].some(q => q && cur(q).hot),
  fighting: () => [story, job, calling].some(q => q && cur(q).fight),   // the step under way is a fight that starts over when loaded
  jobTitle() { return job ? job.title : null; },
};
