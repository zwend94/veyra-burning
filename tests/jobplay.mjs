// Logic run of the faction, tier and arc jobs in Node: node tests/jobplay.mjs (ok or FAIL lines, exits 1 on failure)
// Not a playtest. It drives the real js/missions.js with the page, rendering and engine stubbed: every place gets a made-up
// position, the player is put at each marker, landings, prompts and talks are taken there, targets are set to zero hull,
// heat is cleared and dialogue choices are picked by the rules given per run. It finds crashes, dead ends and missing pay
// in the job logic; it says nothing about how anything plays, looks or feels. Browser play is still needed.
import { register } from 'node:module';
const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: ${JSON.stringify('file://' + root + '/js/vendor/three/build/three.module.min.js')}, shortCircuit: true } : n(s, c); }`));
const noop = () => {}, any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any()), apply: () => any(), construct: () => any(), set: () => true });
Object.assign(globalThis, { document: any(), window: globalThis, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false, addEventListener: noop }), requestAnimationFrame: noop, AudioContext: function () { return any(); }, addEventListener: noop });
const { G, V3 } = await import(root + '/js/core.js');
const { clearOfRocks } = await import(root + '/js/rock-collision.js');
const { ui } = await import(root + '/js/ui.js');
const { missions } = await import(root + '/js/missions.js');
const combat = await import(root + '/js/combat.js');
const R = await import(root + '/js/rpg.js');
const F = await import(root + '/js/factions.js');
const K = await import(root + '/js/kindling.js');
let me = V3(0, 0, 0), docked = null, pending = null, handles = [], log = [], foot = true;
const ids = new Map(), posFor = id => { if (!ids.has(id)) { const n = ids.size + 1; ids.set(id, V3(n * 700, 100 + (n % 5) * 40, -n * 500)); } return ids.get(id).clone(); };
const near = (a, b, d = 5) => a && b && a.distanceTo(b) < d;
const idAt = p => [...ids].find(([, q]) => near(p, q))?.[0];
const target = (p, faction, o = {}) => ({ pos: V3(p.x, p.y, p.z), alive: true, hull: 50, shield: 0, faction, kind: 'troop', group: null, mission: true, name: o.name });
ui.choose = o => { pending = o; }; ui.isOpen = () => !!pending; ui.toast = t => log.push(String(t)); ui.banner = noop; ui.radio = noop;
const api = { clearMark: p => clearOfRocks(p, []), playerPos: () => me, onFoot: () => foot, vehicle: () => (foot ? null : { type: 'kestrel' }), dockedAt: () => docked, save: noop, radio: noop, capital: () => null,
  place: id => ({ pos: posFor(id), spots: new Proxy({}, { get: () => posFor(id) }), nodes: [posFor(id).toArray()], links: [[]] }), npcPos: id => posFor('npc:' + id), npcAt: id => posFor('npc:' + id),
  interact: o => { const h = { o, live: true, remove() { h.live = false; } }; handles.push(h); return h; }, removeEnts: combat.removeEnts,
  spawnTroops: (looks, f, pts, o) => { const l = pts.map(p => target(p, f, o)); G.ents.push(...l); return l; },
  spawnShips: (t, f, n, at, o = {}) => { const l = Array.from({ length: n }, () => target(at, f, o)); G.ents.push(...l); return l; } };
G.api = new Proxy(api, { get: (t, k) => (k in t ? t[k] : () => null) });

export function play(kind, { prefer = [], setup = noop, during = noop, max = 3000, seed = 7, checkpoint = 0, reward } = {}) {
  G.ents.length = 0; G.vehicles = []; handles = []; log = []; pending = null; docked = null;
  Object.assign(G, { handles: [], npcs: {}, flags: {}, story: 99, zone: 'city', mode: 'foot', credits: 1000, rep: 0, heat: 0, joined: true, cargo: {}, mods: [], fleet: {}, ship: 'kestrel' });
  R.rpgLoad(undefined);
  const f = /^fac_kin/.test(kind) ? 'kindling' : (kind.match(/^fac_(dominion|syndicate|traders)/) || [])[1]; // faction work needs the membership
  if (f) G.flags.fac = { in: { [f]: 2 } };
  setup(G, R);
  const out = { kind, steps: [], err: null, end: null };
  try {
    missions.start(0, { job: { kind, seed, i: checkpoint, ...(reward === undefined ? {} : { reward }) } });
    const title = missions.jobTitle(); out.title = title; const c0 = G.credits; let last = '', same = 0;
    for (let t = 0; t < max && missions.jobTitle(); t++) {
      during(t, out);
      const ob = missions.jobObjective(), txt = ob?.text; if (txt !== last) { out.steps.push(txt); last = txt; same = 0; } else same++;
      if (pending) { const p = pending; pending = null; const opts = (p.opts || []).filter(o => !o.off); let o = null;
        for (const re of prefer) { o = opts.find(x => re.test(x.t)); if (o) break; }
        o ||= opts.find(x => !/^(Leave|Not today|Not now|No\b|Walk away)/.test(x.t)) || opts[0]; out.steps.push(`  [${p.name}] chose "${o?.t}" of ${opts.map(x => x.t).join(' | ')}`); o?.f?.(); }
      const m = missions.markers().find(x => x.kind === 'job');
      if (m) { me = m.pos.clone(); G.zone = m.zone; docked = idAt(m.pos) || null; const npc = docked?.startsWith('npc:') && docked.slice(4); if (npc && same === 3) missions.talkTo(npc); if (npc) docked = null; }
      for (const h of handles) if (h.live && near(h.o.pos, me, 8) && same % 4 === 2) { h.o.f(); break; }
      if (same % 5 === 4) for (const e of G.ents) if (e.alive && e.faction !== 'civil' && e.faction !== 'kindling') { e.hull = 0; e.alive = false; }
      G.heat = 0; if (/Board|Take off|in the air|Hover|Fly|Slip|Escape|Shake/.test(txt || '')) foot = false; else foot = true;
      missions.update(0.1);
      if (same > 400) { out.end = `STALLED at "${txt}"`; break; }
    }
    out.paid = G.credits - c0; out.end ||= missions.jobTitle() ? 'still running' : 'finished';
  } catch (e) { out.err = e.stack.split('\n').slice(0, 3).join(' / '); }
  out.toasts = log.filter(t => /fail|gone|done|complete|ended|broke|lost|no longer/i.test(t)).slice(-4);
  return out;
}
let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const done = (name, r) => check(`${name}: finishes and pays`, !r.err && r.end === 'finished' && r.paid > 0, r.err || `${r.end}, paid ${r.paid}`);
const trusted = (G, R) => { R.rpgState().standing.traders = 20; G.flags.rel = { tamsin: { v: 40 } }; };
for (const k of ['fac_kindling1', 'fac_kindling2', 'fac_dominion1', 'fac_dominion2', 'fac_syndicate1', 'fac_syndicate2', 'fac_traders1', 'fac_traders2', 'hz_cull', 'hz_strike', 'el_siege', 'el_tender', 'fac_names']) done(k, play(k));
for (const [k, re, setup] of [['fac_kin1', /^Talk/, trusted], ['fac_kin1', /^Pay/], ['fac_kin1', /force/], ['fac_kin2', /^Burn/], ['fac_kin2', /^Take/], ['fac_kin3', /^They go to Varro/], ['fac_kin3', /Tamsin handle/], ['fac_kin3', /^Turn/, trusted]]) {
  const r = play(k, { prefer: [re], setup }); done(`${k} "${re.source}"`, r);
  check(`${k} "${re.source}": the choice was offered and taken`, r.steps.some(s => s.includes('chose "') && re.test(s.split('chose "')[1])), r.steps.filter(s => s.startsWith('  ')).join(' / '));
}
// Restoring the Quiet Exit Sump checkpoint is the explicit starting fixture for the
// targeted browser continuation; verify real mission logic and the preserved quote here.
{
  const resumed = play('fac_kin1', { checkpoint: 3, reward: 355, setup: G => {
    G.flags.arc = { kin: { at: 0, pick: { quiet: 'fight' } } };
  } });
  check('Quiet Exit Sump checkpoint restores suffix and pays its quote once',
    !resumed.err && resumed.end === 'finished' && resumed.steps[0] === 'Fly the family down to the Sump' &&
    resumed.steps.includes('Tell Tamsin they are out') && resumed.paid === 355 &&
    K.progress().at === 1 && K.progress().pick.quiet === 'fight' && F.serviceOf('kindling') === 1,
    JSON.stringify(resumed));
}
for (const [end, re, setup] of [['council', /council/], ['command', /Commander Varro/], ['accord', /accord/, trusted]]) {
  const r = play('fac_kin4', { prefer: [re], setup }); done(`fac_kin4 ending ${end}`, r);
  check(`fac_kin4 ending ${end}: recorded`, G.flags.arc?.kin?.end === end, JSON.stringify(G.flags.arc?.kin));
}
{ const r = play('fac_kin4', { prefer: [/accord/] }); check('fac_kin4: the accord is shut without the trust it needs', !r.err && !r.steps.some(s => /chose "An accord/.test(s)) && G.flags.arc?.kin?.end && G.flags.arc.kin.end !== 'accord', JSON.stringify(G.flags.arc?.kin)); }
// damaged arc records (a number or text where a table belongs) neither crash nor stall the jobs that write them
for (const [name, kind, arc, prefer] of [['arc.kin is a number', 'fac_kin1', { kin: 5 }, [/^Pay/]], ['arc.kin.pick is a number', 'fac_kin1', { kin: { at: 0, pick: 1 } }, [/^Pay/]], ['arc.names is text', 'fac_names', { names: 'x' }, []]]) {
  const r = play(kind, { prefer, setup: G => { G.flags.arc = arc; } }); done(`${kind} with ${name}`, r);
}

// owner's decision 2026-12-26: a faction's hired help is that faction's, and killing it costs standing with whoever paid
{
  const [hired] = combat.spawnTroops('thug', 'pirate', [{ x: 0, y: 0, z: 0 }]); const s = R.rpgState().standing; const k0 = s.kindling, y0 = s.syndicate;
  hired.sponsor = 'kindling'; hired.hit(9999, G.player, V3(0, 0, 1));
  check('killing Kindling-hired help costs Kindling standing, not Syndicate', !hired.alive && s.kindling < k0 && s.syndicate === y0, JSON.stringify(s));
  const [thug] = combat.spawnTroops('thug', 'pirate', [{ x: 0, y: 0, z: 0 }]); const y1 = s.syndicate; thug.hit(9999, G.player, V3(0, 0, 1));
  check('an ordinary thug still costs Syndicate standing', !thug.alive && s.syndicate < y1);
  G.ents.length = 0; handles = []; pending = null; Object.assign(G, { flags: {}, story: 99, zone: 'city', mode: 'foot', heat: 0, handles: [], npcs: {} }); R.rpgLoad(undefined);
  R.rpgState().standing.traders = -70; missions.start(0); me = posFor('glass'); docked = 'glass'; foot = true; api.footing = () => true;
  for (let i = 0; i < 1700 && !G.ents.length; i++) missions.update(0.1);
  check('an ambush is sent by the faction that wants you hurt, and marked as theirs', G.ents.length > 0 && G.ents.every(e => e.sponsor === 'traders'), JSON.stringify(G.ents.map(e => e.sponsor)));
  delete api.footing; docked = null;
}
// owner's decision 2026-12-26: leaving a faction ends its work in hand, unpaid; a storyline step waits for a rejoining
{
  const r = play('fac_kin1', { prefer: [/^Pay/], during: t => { if (t === 2) F.leave('kindling'); } });
  check('leaving the Kindling mid-storyline drops the job unpaid', r.end === 'finished' && r.paid <= 0 && K.progress().at === 0 && r.toasts.some(t => /no longer with/.test(t)), `${r.end} ${r.paid} ${JSON.stringify(K.progress())} ${JSON.stringify(r.toasts)}`);
  const again = play('fac_kin1', { prefer: [/^Pay/], setup: G => { G.flags.arc = { kin: { at: 0 } }; } });
  check('and the same step can be played again on rejoining', again.end === 'finished' && again.paid > 0 && K.progress().at === 1, `${again.end} ${again.paid} ${JSON.stringify(K.progress())}`);
  const c = play('fac_traders1', { during: t => { if (t === 2) F.leave('traders'); } });
  check('leaving drops a faction contract too', c.paid === 0 && c.toasts.some(t => /no longer with/.test(t)), `${c.end} ${c.paid}`);
  const free = play('thugs'), quit = play('thugs', { setup: G => { G.flags.fac = { in: { traders: 1 } }; }, during: t => { if (t === 2) F.leave('traders'); } });
  check('a free agent from start to finish earns the tenth more', free.paid > 0 && quit.paid > 0 && free.paid > quit.paid, `${free.paid} ${quit.paid}`);
  const joined = play('thugs', { setup: G => { G.flags.fac = { in: { traders: 1 } }; } });
  check('resigning mid-job earns no more than staying a member', quit.paid === joined.paid, `${quit.paid} ${joined.paid}`);
}

// found 2026-12-26: a step with several spots kept its marker on the first one after it was taken
for (const kind of ['mine', 'salvage']) {
  const at = new Set(); const r = play(kind, { during: () => { const m = missions.markers().find(x => x.kind === 'job'); if (m && /of \d/.test(missions.jobObjective()?.sub || '')) at.add(m.pos.toArray().map(Math.round).join()); } });
  done(kind, r); check(`${kind}: the marker moves on to each spot still waiting`, at.size >= 3, `${at.size} places`);
}
// found 2026-12-26: the heist's strongroom guards counted as dealt with when the player left the city
{
  let left = null;
  const r = play('quest_heist', { prefer: [/shooting/], during: () => {
    const txt = missions.jobObjective()?.text || '';
    if (/Undercroft/.test(txt)) G.api.dockedAt = () => 'deeps';
    if (left === null && /strongroom guards/.test(txt) && G.ents.some(e => e.alive)) { combat.clearZone(); G.zone = 'space'; for (let i = 0; i < 5; i++) missions.update(0.1); G.zone = 'city'; for (let i = 0; i < 5; i++) missions.update(0.1); left = { text: missions.jobObjective()?.text, back: G.ents.filter(e => e.alive).length }; }
  } });
  delete api.dockedAt; api.dockedAt = () => docked;
  check('heist: leaving at the strongroom guards does not deal with them', left?.text === 'Deal with the strongroom guards' && left.back === 3, JSON.stringify(left));
  done('quest_heist (loud)', r);
}
console.log(bad ? `${bad} failed` : 'all passed');
process.exitCode = bad ? 1 : 0;
