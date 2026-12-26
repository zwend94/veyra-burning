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
const { ui } = await import(root + '/js/ui.js');
const { missions } = await import(root + '/js/missions.js');
const combat = await import(root + '/js/combat.js');
const R = await import(root + '/js/rpg.js');
let me = V3(0, 0, 0), docked = null, pending = null, handles = [], log = [], foot = true;
const ids = new Map(), posFor = id => { if (!ids.has(id)) { const n = ids.size + 1; ids.set(id, V3(n * 700, 100 + (n % 5) * 40, -n * 500)); } return ids.get(id).clone(); };
const near = (a, b, d = 5) => a && b && a.distanceTo(b) < d;
const idAt = p => [...ids].find(([, q]) => near(p, q))?.[0];
const target = (p, faction, o = {}) => ({ pos: V3(p.x, p.y, p.z), alive: true, hull: 50, shield: 0, faction, kind: 'troop', group: null, mission: true, name: o.name });
ui.choose = o => { pending = o; }; ui.isOpen = () => !!pending; ui.toast = t => log.push(String(t)); ui.banner = noop; ui.radio = noop;
const api = { playerPos: () => me, onFoot: () => foot, vehicle: () => (foot ? null : { type: 'kestrel' }), dockedAt: () => docked, save: noop, radio: noop, capital: () => null,
  place: id => ({ pos: posFor(id) }), npcPos: id => posFor('npc:' + id), npcAt: id => posFor('npc:' + id),
  interact: o => { const h = { o, live: true, remove() { h.live = false; } }; handles.push(h); return h; }, removeEnts: combat.removeEnts,
  spawnTroops: (looks, f, pts, o) => { const l = pts.map(p => target(p, f, o)); G.ents.push(...l); return l; },
  spawnShips: (t, f, n, at, o = {}) => { const l = Array.from({ length: n }, () => target(at, f, o)); G.ents.push(...l); return l; } };
G.api = new Proxy(api, { get: (t, k) => (k in t ? t[k] : () => null) });

export function play(kind, { prefer = [], setup = noop, max = 3000, seed = 7 } = {}) {
  G.ents.length = 0; G.vehicles = []; handles = []; log = []; pending = null; docked = null;
  Object.assign(G, { handles: [], npcs: {}, flags: {}, story: 99, zone: 'city', mode: 'foot', credits: 1000, rep: 0, heat: 0, joined: true, cargo: {}, mods: [], fleet: {}, ship: 'kestrel' });
  R.rpgLoad(undefined); setup(G, R);
  const out = { kind, steps: [], err: null, end: null };
  try {
    missions.start(0, { job: { kind, seed, i: 0 } });
    const title = missions.jobTitle(); out.title = title; const c0 = G.credits; let last = '', same = 0;
    for (let t = 0; t < max && missions.jobTitle(); t++) {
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
  out.toasts = log.filter(t => /fail|gone|done|complete|ended|broke|lost/i.test(t)).slice(-4);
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
for (const [end, re, setup] of [['council', /council/], ['command', /Commander Varro/], ['accord', /accord/, trusted]]) {
  const r = play('fac_kin4', { prefer: [re], setup }); done(`fac_kin4 ending ${end}`, r);
  check(`fac_kin4 ending ${end}: recorded`, G.flags.arc?.kin?.end === end, JSON.stringify(G.flags.arc?.kin));
}
{ const r = play('fac_kin4', { prefer: [/accord/] }); check('fac_kin4: the accord is shut without the trust it needs', !r.err && !r.steps.some(s => /chose "An accord/.test(s)) && G.flags.arc?.kin?.end && G.flags.arc.kin.end !== 'accord', JSON.stringify(G.flags.arc?.kin)); }
// damaged arc records (a number or text where a table belongs) neither crash nor stall the jobs that write them
for (const [name, kind, arc, prefer] of [['arc.kin is a number', 'fac_kin1', { kin: 5 }, [/^Pay/]], ['arc.kin.pick is a number', 'fac_kin1', { kin: { at: 0, pick: 1 } }, [/^Pay/]], ['arc.names is text', 'fac_names', { names: 'x' }, []]]) {
  const r = play(kind, { prefer, setup: G => { G.flags.arc = arc; } }); done(`${kind} with ${name}`, r);
}
console.log(bad ? `${bad} failed` : 'all passed');
process.exitCode = bad ? 1 : 0;
