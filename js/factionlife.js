// The factions in the game: what their representatives say, their contracts, and the muscle an enemy
// sends round. The rules are in factions.js; missions.js hands in its step factories.
import { G, V3, pick } from './core.js';
import * as F from './factions.js';
import { audio } from './audio.js';
import { CODEX, unlock } from './journal.js';

// what each representative says to someone thinking of signing
const PITCH = {
  kindling: [['We take the lid off, and then somebody has to run what is under it. The Commander thinks that is a soldier\'s job. I have doubts.', 'And you?'],
    ['Me, I count who eats. Sign on and you answer to the cells. Small jobs first, quiet exits, nobody\'s statue.', 'What do I get?']],
  dominion: [['Everything in this city is signed for by somebody. Better it is somebody with a form.', 'And you have one.'],
    ['A registered asset is not an officer. You are a convenience with a licence. Understand me: carry open war against this office and the licence is withdrawn.', 'Understood.']],
  syndicate: [['The Syndicate does not recruit. It notices who keeps turning up.', 'I keep turning up.'],
    ['Run for us and the Hand will think you belong to the Choir, and the Choir the other way about. Enjoy that.', 'Sounds restful.']],
  traders: [['One rule in this market. Everybody\'s money, nobody\'s flag. Two rules: pay me first.', 'Simple enough.'],
    ['Stand with us and you get our prices. Cheat on it and you get everybody else\'s.', 'Fair.']],
};
// what each sends word of when their people come for you
const WARNING = {
  kindling: ['Deke', 'Somebody in the cells has decided you are a problem. I did not send them. I did not stop them.'],
  syndicate: ['Moth', 'Looking is free. Being you, at the moment, is not. Company on the way.'],
  traders: ['Ngozi', 'You owe the market. The market has hired two large gentlemen to discuss it.'],
};

// Places to put something for the player: on the district's main walk graph, and clear of lifts, terminals
// and people, whose prompts would hide it
export function spots(id, r, n) {
  const pl = G.api.place(id), seen = new Set();
  let main = [];
  (pl?.nodes || []).forEach((_, i) => {
    if (seen.has(i)) return;
    const part = [i]; seen.add(i);
    for (let k = 0; k < part.length; k++) for (const j of pl.links[part[k]]) if (!seen.has(j)) { seen.add(j); part.push(j); }
    if (part.length > main.length) main = part;
  });
  const busy = [...G.handles.filter(h => h.zone === 'city').map(h => h.pos), ...Object.values(G.npcs).map(p => p.pos)];
  const free = main.map(i => V3(...pl.nodes[i])).filter(q => busy.every(b => Math.abs(b.y - q.y) > 4 || Math.hypot(b.x - q.x, b.z - q.z) > 6));
  const c = V3().copy(pl?.pos || { x: 0, y: 0, z: 0 });
  return Array.from({ length: n }, (_, i) => (free.length ? free.splice(Math.floor(r() * free.length), 1)[0] : V3(c.x + i * 8 - 8, c.y, c.z + 8)));
}

// Several things to find on foot, in any order. The marker moves on to the next one still waiting
export const visit = (step, text, label, prompt, at, o = {}) => step(text, {
  cp: o.cp, sub: s => `${s.hits} of ${at.length}`,
  marker: s => ({ zone: 'city', pos: at.find((_, i) => !s.d?.[i]) || at[0], label }),
  start: (s, b) => at.forEach((pos, i) => {
    const h = b.interact({ zone: 'city', pos, label: prompt, r: 3, f: () => { h.remove(); s.d[i] = true; audio.sfx('pickup'); if (++s.hits >= at.length) s.done = true; } });
  }),
});

// journal pages that open on signing: what a member is told that a passer-by is not. Public knowledge only
const INSIDE = {
  kindling: ['Inside the cells', 'Two habits of mind share one flag. Commander Varro counts ships and wants the war finished. Tamsin Ruddock counts who eats and wants a city left to run afterwards. Both are right often enough to be a problem.'],
  dominion: ['The liaison office', 'The Court and the offices under it each write as though the others report to them. A liaison asset learns to file in triplicate and believe none of it.'],
  syndicate: ['Hand and Choir', 'The Brass Hand collects. The Gutter Choir remembers. Lusk sells each the other\'s diary and is thanked by both.'],
  traders: ['The market', 'No flag, everybody\'s money. The stallholders carry and the old houses own, and every argument in the market reopens the question of who speaks for whom.'],
};
for (const [f, [title, text]] of Object.entries(INSIDE)) CODEX[`inside_${f}`] = { id: `inside_${f}`, cat: 'factions', title, text };

// what people say in the streets about the company you keep
const STREET = {
  kindling: { member: ['Amber on your sleeve. My sister says your lot paid for her soup. Thank them, would you.', 'You are with the cells. I did not see you, and I will not see you again tomorrow.'], senior: 'Cell lead, is it. Word gets down the stairs faster than you do.', hostile: 'The cells are asking after you. Politely. That is the worrying part.' },
  dominion: { member: ['Licence holder. I have paid this month. I have the stub. Please look at the stub.', 'You work for the office. We were not talking about anything.'], senior: 'A warrant in your pocket. People cross the walkway for that.', hostile: 'Charcoal coats have your description. They have it slightly wrong. Enjoy that.' },
  syndicate: { member: ['You run for the Sump. Tell Moth the lamp on my stair is still out.', 'Syndicate, are you. Then my account is definitely paid.'], senior: 'Keys on your belt, they say. Doors up here have started locking twice.', hostile: 'Two large men asked which lift you use. I said the other one.' },
  traders: { member: ['A fellow trader! What is saltroot going for? Do not tell me. Tell me.', 'You trade under no flag. Very restful. I might try it.'], senior: 'A shipmaster, buying noodles like the rest of us.', hostile: 'Nobody in the market will sell you a button. I am not selling you one either.' },
};
const SEATS = {
  halden: 'Half the Compass is Kindling and the other half buys them drinks.',
  court: 'The liaison office is hiring. It calls it registering. Same queue.',
  sump: 'Moth knows who is owed. Join up or settle up, those are the choices.',
  glass: 'Ngozi takes new members when the market is short of backs, which is always.',
};

// The same native contract names and membership/rank rule drive both the
// representative's repeatable work slate and the pause/map read model.
const WORK_TITLES = {
  kindling: ['Dead drops', 'Break the picket'],
  dominion: ['Unlicensed collectors', 'The revenue barge'],
  syndicate: ['Collections', 'The quiet lane'],
  traders: ['The stall round', 'See the hauler home'],
};
export function factionWorkOffers(f) {
  const d = F.FACTION[f], rank = F.rankOf(f);
  if (!d || !rank) return [];
  return WORK_TITLES[f].slice(0, Math.min(rank, 2)).map((title, i) => ({
    kind: `fac_${f}${i + 1}`, title, who: d.rep, faction: f, rank: i + 1,
  }));
}

export function createFactionLife(H) {
  const { step, kill, landAt, loseHeat, converse, choose, toast, later, worth, posOf, off, around, gone, makeJob, offerJob, smuggle, onJoin, CITY, PNAME } = H;
  const toughs = (b, id, n) => b.troops(['thug', 'thug', 'marksman'], 'pirate', around(posOf(id), n, 9));
  // a ship to be kept alive while raiders work on it
  const guard = (text, id, type, name, n, lost) => {
    const c = off(posOf(id), 380, 60, -420);
    return kill(text, { zone: 'space', range: 1100, at: () => c, label: name, spawn: (b, s) => {
      s.d.ward = b.ships(type, 'civil', 1, c, { name });
      return b.ships('scrapper', 'pirate', n, off(c, 200, 40, 100), { spread: 90, target: s.d.ward[0] });
    }, fail: s => (gone(s.d.ward) ? lost : null) });
  };
  const contract = (f, rank, base, desc, steps) => ({ title: WORK_TITLES[f][rank - 1], reward: worth(base, 1200), desc, steps, win: () => F.serve(f), faction: f, rank });

  const jobs = {
    fac_kindling1(r) {
      const d = pick(CITY, r);
      return contract('kindling', 1, 260, `Three message drops in ${PNAME[d]} need emptying before a patrol does it.`, () => {
        const at = spots(d, r, 3);
        return [landAt(d, `Set down in ${PNAME[d]}`), visit(step, 'Empty the three drops', 'Drop', 'Open the drop', at),
          loseHeat('A patrol saw the last one. Shake them', { start: () => G.api.addHeat(1.5) })];
      });
    },
    fac_kindling2() {
      return contract('kindling', 2, 600, 'A Dominion picket is sitting on the courier lane by the Karrow Belt. Move it.', () => [
        kill('Destroy the picket ships', { zone: 'space', range: 1200, at: () => off(posOf('belt'), -600, 100, 300), label: 'Picket',
          spawn: b => [...b.ships('lancet', 'dominion', 3, off(posOf('belt'), -600, 100, 300), { spread: 120 }), ...b.ships('halberd', 'dominion', 1, off(posOf('belt'), -640, 130, 380))] })]);
    },
    fac_dominion1(r) {
      const d = pick(CITY, r);
      return contract('dominion', 1, 260, `Somebody is collecting fees in ${PNAME[d]} without a licence. The office objects to the competition.`, () => [
        landAt(d, `Set down in ${PNAME[d]}`), kill('Put the collectors out of business', { zone: 'city', range: 120, at: () => posOf(d), label: 'Collectors', spawn: b => toughs(b, d, 4) })]);
    },
    fac_dominion2() {
      return contract('dominion', 2, 600, 'A Dominion revenue barge is limping past Cinder with raiders on it. See it through.', () => [
        guard('Keep the barge alive', 'cinder', 'freighter', 'Revenue barge', 4, 'The barge is gone. So is the revenue.')]);
    },
    fac_syndicate1(r) {
      const d = pick(CITY, r);
      return contract('syndicate', 1, 260, `Two accounts in ${PNAME[d]} are overdue. Someone else may also want them.`, () => {
        const at = spots(d, r, 2);
        return [landAt(d, `Set down in ${PNAME[d]}`), visit(step, 'Call on the two accounts', 'Account', 'Speak to the debtor', at),
          kill('Another collector objects', { zone: 'city', range: 120, at: () => posOf(d), label: 'Rival collectors', spawn: b => toughs(b, d, 4) })];
      });
    },
    fac_syndicate2(r) {
      const run = smuggle(r);
      return contract('syndicate', 2, 650, 'Unstamped crates, Cinder Dock to the city, past the scan patrol.', run.steps);
    },
    fac_traders1(r) {
      const a = pick(CITY, r), b = pick(CITY.filter(c => c !== a), r), c = pick(CITY.filter(c => c !== a && c !== b), r);
      return contract('traders', 1, 280, `Stock for two stalls: load in ${PNAME[a]}, drop at ${PNAME[b]} and ${PNAME[c]}.`, () => [
        landAt(a, `Load on foot in ${PNAME[a]}`), landAt(b, `First drop: ${PNAME[b]}`), landAt(c, `Second drop: ${PNAME[c]}`)]);
    },
    fac_traders2() {
      return contract('traders', 2, 620, 'A market hauler is crawling past Old Sorrow with company.', () => [
        guard('Keep the hauler alive', 'sorrow', 'freighter', 'Market hauler', 4, 'The hauler broke up. Ngozi will remember.')]);
    },
  };
  const deeds = {};
  for (const [f, list] of Object.entries({ kindling: [['kindling', 8]], dominion: [['dominion', 8]], syndicate: [['syndicate', 8], ['dominion', -2]], traders: [['traders', 8]] })) deeds[`fac_${f}1`] = deeds[`fac_${f}2`] = [0, ...list];

  // ---------------------------------------------------------------- the representative
  const say = (d, text, reply = 'Go on') => converse([[d.repName, text, reply]]);
  function sign(f) {
    const d = F.FACTION[f];
    const offer = () => choose(d.repName, d.short, `Ranks: ${d.ranks.join(', ')}. Perks from the second rank: ${d.perkText.join('; ').toLowerCase()}.`, [
      { t: `Sign on as ${d.ranks[0]}`, f: later(() => { const r = F.join(f); if (!r.ok) return toast(r.why, 'bad'); onJoin(); for (const l of r.lines) toast(l, 'good'); unlock(`inside_${f}`); G.api.save(); }) },
      { t: 'Not today', f: later() }]);
    converse(PITCH[f].map(([line, reply]) => [d.repName, line, reply]), offer);
  }
  function report(f) {
    const d = F.FACTION[f];
    if (F.canPromote(f)) { const r = F.promote(f); for (const l of r.lines) toast(l, 'good'); G.api.save(); return say(d, `${d.ranks[F.rankOf(f) - 1]}. You earned that. Try to look surprised.`, 'Thank you.'); }
    const want = F.needs(f);
    if (!want.length) return say(d, 'There is nothing above you but the work.', 'Then the work.');
    say(d, `For ${d.ranks[F.rankOf(f)]}: ${want.map(n => (n.key === 'arc' ? `${n.label} ${n.ok ? 'done' : 'not done'}` : `${n.label.toLowerCase()} ${n.have} of ${n.need}`)).join(', ')}.`, 'I will get there.');
  }
  function work(f) {
    const d = F.FACTION[f];
    const offer = kind => offerJob(d.repName, d.short, 'Faction work.', makeJob(kind));
    const slate = factionWorkOffers(f);
    if (!slate.length) return;
    if (slate.length === 1) return offer(slate[0].kind);
    choose(d.repName, d.short, 'Two things on the slate.', [
      ...slate.map(o => ({ t: o.title, f: later(() => offer(o.kind)) })), { t: 'Not today', f: later() }]);
  }
  const resign = f => choose(F.FACTION[f].repName, F.FACTION[f].short, 'Leaving costs you standing with us, and your service is struck. Certain?', [
    { t: 'Yes, I am done', f: later(() => { const r = F.leave(f); for (const l of r.lines) toast(l, 'bad'); G.api.save(); }) }, { t: 'No', f: later() }]);

  // menu rows for whoever speaks for a faction; extra rows come from the storyline
  function services(id, busy) {
    const f = F.IDS.find(k => F.FACTION[k].rep === id); if (!f) return [];
    const d = F.FACTION[f], out = [];
    if (F.hostile(f)) {
      const cost = F.amendsCost(f);
      out.push({ t: `Make amends (${cost} cr)`, note: 'Buys back some goodwill', off: G.credits < cost, f: later(() => { const r = F.amends(f); toast(r.ok ? r.lines[0] : r.why, r.ok ? 'good' : 'bad'); G.api.save(); }) });
    }
    if (F.rankOf(f)) out.push(
      { t: 'Report in', note: F.canPromote(f) ? 'Promotion waiting' : F.rankName(f), f: later(() => report(f)) },
      { t: 'Faction work', off: busy, f: later(() => work(f)) },
      { t: `Leave the ${d.short}`, f: later(() => resign(f)) });
    else { const why = F.joinBlock(f); out.push({ t: `Join the ${d.short}`, note: why || d.idea, off: !!why, f: later(() => sign(f)) }); }
    return out;
  }

  // ---------------------------------------------------------------- enemies
  let tick = 0, wait = 0, crew = null;
  const AMBUSH = 150; // seconds on foot in the city between visits from a faction that wants you hurt
  function update(dt, quiet) {
    if ((tick += dt) >= 1) { tick = 0; const out = F.reconcile(); for (const l of out) toast(l, 'bad'); if (out.length) G.api.save(); }
    if (crew) {
      const p = G.api.playerPos();
      if (G.zone !== 'city' || !G.player.alive || crew.every(e => !e.alive || e.pos.distanceTo(p) > 250)) { G.api.removeEnts(crew); crew = null; wait = 0; }
      return;
    }
    const foes = Object.keys(WARNING).filter(F.hostile);
    if (!foes.length) { wait = 0; return; }
    if (quiet || G.zone !== 'city' || !G.api.onFoot() || (wait += dt) < AMBUSH) return;
    const here = G.api.dockedAt(); if (!here || G.api.place(here).under) return;
    const p = G.api.playerPos(), at = a => off(p, Math.cos(a) * 22, 0, Math.sin(a) * 22);
    let a = Math.random() * 6.283, n = 0;
    while (n < 16 && !G.api.footing(at(a + n * .3927))) n++;
    if (n > 15) return;
    a += n * .3927; wait = 0;
    const f = pick(foes, Math.random);
    crew = G.api.spawnTroops(['thug', 'thug', 'marksman'], 'pirate', [at(a), at(a + .12), at(a - .12)], { alert: true });
    for (const e of crew) { e.angry = true; e.sponsor = f; } // hired help: what killing them costs falls on whoever paid them
    G.api.radio(...WARNING[f]);
  }

  // lines to add to what a passer-by might say, and to what anyone has heard
  function talk(place) {
    const out = [];
    for (const f of F.IDS) {
      const s = STREET[f];
      if (F.hostile(f)) out.push(s.hostile);
      else if (F.rankOf(f) >= 3) out.push(s.senior, ...s.member);
      else if (F.rankOf(f)) out.push(...s.member);
    }
    if (SEATS[place] && (G.story || 0) >= 2 && !F.members().length) out.push(SEATS[place]);
    return out;
  }

  return { jobs, deeds, services, offers: () => F.IDS.flatMap(factionWorkOffers), update, talk };
}
