// Step factories shared by every authored campaign: the Convergence (convergence.js) and the books of the Long Lane (saga.js).
// A factory returns one ordinary mission step (missions.js), so checkpoints, death, saving and the HUD need nothing new here.
// The owner supplies `fits` (does a line belong in this playthrough), `settle` (record an answer) and `chosen` (read one back).
import * as THREE from 'three';
import { G, V3, angDelta } from './core.js';
import { audio } from './audio.js';
import { groundAt, solid, zoneRoot } from './world.js';
import { surfaceFor, orbitFor, destinationsFrom } from './universe.js';
import { createPerformer } from './anim-player.js';
import { makePerson, animatePerson, disposeHeroBlade, LOOKS } from './people.js';
import { stand as standing, sky as openSky } from './saga-places.js';

// Notices share their shapes and materials for the whole session; nothing here is made twice
const kept = {};
export const keep = (k, make) => (kept[k] ||= make());
export const slab = (w, h, d, mat, y, tilt = 0) => { const m = new THREE.Mesh(keep(`g${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), mat); m.position.y = y; m.rotation.x = tilt; return m; };
export const wood = () => keep('wood', () => new THREE.MeshStandardMaterial({ color: 0x4a3a30, roughness: .75, metalness: .1 }));
export const page = () => keep('page', () => new THREE.MeshStandardMaterial({ color: 0xe8dcc0, emissive: 0x6a4a20, emissiveIntensity: .35, roughness: .8 }));
// a reading stand, waist high, with one sheet on it
export const stand = () => { const g = new THREE.Group(); g.add(slab(.1, 1.02, .1, wood(), .51), slab(.5, .06, .4, wood(), .03), slab(.72, .05, .52, wood(), 1.06, .5), slab(.58, .02, .42, page(), 1.095, .5)); return g; };

// Campaign cast can be rebuilt on every step, departure or retry. Keep the shared
// figure templates, but release the same actor-owned resources as the prologue.
export function releaseCampaignActor(g) {
  if (g.userData.campaignReleased) return;
  g.userData.campaignReleased = true;
  g.removeFromParent();
  disposeHeroBlade(g);
  if (g.userData.cloth) g.userData.j?.hips?.children[0]?.geometry?.dispose();
}

export function createCampaignKit(H, { fits, settle, chosen, firm = () => false }) {
  const { step, kill, converse, choose, later, off, npcMark, uiOpen } = H;
  const flying = () => G.mode === 'fly' && !G.skip && !!G.veh;
  const free = () => document.exitPointerLock?.();
  const say = l => { if (l) G.api.radio(...l); };
  let speaker = '';
  // Pages of [speaker, line, reply, when]. A reply is one button, or several [words, their answer, what closes it], each answered in its own way
  function speak(pages, done, i = 0, list = pages.filter(p => fits(p[3]))) {
    if (i >= list.length) return done?.();
    const [who, line, reply] = list[i], on = () => speak(pages, done, i + 1, list);
    speaker = who;
    if (!Array.isArray(reply)) return converse([[who, line, reply]], on);
    choose(who, '', line, reply.map(([t, answer, close]) => ({ t, f: later(() => (answer ? converse([[who, answer, close || 'Go on.']], on) : on())) })), document.body.classList.contains('touch')); // on a phone, side by side
  }
  // What a person, a paper or an arrival does: a function of `next`, or simply pages to hear
  const does = run => (typeof run === 'function' ? run : next => speak(run || [], next));

  // ---------------------------------------------------------------- finding the way between worlds
  const planetOf = zone => surfaceFor(zone) || destinationsFrom(zone)[0];
  // The marker for a spot in any zone, seen from the zone the player is in now. main.js already points home to Veyra
  const way = (zone, pos, label) => {
    const p = planetOf(zone), here = G.zone;
    if (here === zone || zone === 'city' || zone === 'space' || !orbitFor(here)) return { zone, pos, label };
    return { zone: here, pos: V3().copy(p.celestial.position), label: here === p.orbit ? p.name : `${p.name}: open the chart` };
  };
  const route = zone => {
    const p = planetOf(zone), here = G.zone;
    if (here === zone) return '';
    if (!orbitFor(here)) return 'Take your ship up to orbit';
    if (here === p.orbit) return `Fly at ${p.name} to descend`;
    return `In orbit, open the chart, pick ${p.name} and skip`;
  };
  const reachZone = (text, zone) => step(text, { cp: true, marker: () => way(zone, V3().copy(planetOf(zone).celestial.position), planetOf(zone).name), sub: () => route(zone), tick: () => G.zone === zone });
  const land = (zone, x, z) => { const h = surfaceFor(zone)?.terrain?.(x, z) ?? 0; return V3(x, G.zone === zone ? Math.max(h, groundAt(x, h + 3, z)) : h, z); };
  const ground = (zone, x, z) => () => land(zone, x, z);
  // A surveyed standing point (saga-places.js), read again from the ground once the player is there
  const at = (zone, place, i = 0, dx = 0, dz = 0) => () => { const [x, y, z] = standing(zone, place, i); const p = V3(x + dx, y, z + dz); if (G.zone === zone) { const g = groundAt(p.x, y + 1.4, p.z); if (Math.abs(g - y) < 3) p.y = g; } return p; };
  const sky = (zone, i = 0, dx = 0, dy = 0, dz = 0) => () => { const [x, y, z] = openSky(zone, i); return V3(x + dx, y + dy, z + dz); };
  // n points round a centre where a body has room to stand; the centre itself when the place is too tight
  const around = (c, n, r0 = 7) => {
    const out = [];
    for (let k = 0; k < 48 && out.length < n; k++) {
      const a = k * 2.399, r = r0 + (k % 6) * 1.7, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = groundAt(x, c.y + 1.4, z);
      if (Math.abs(y - c.y) < 1.6 && !solid(x, y + 1, z, .55, .7).length && !out.some(p => Math.hypot(p.x - x, p.z - z) < 2.2)) out.push(V3(x, y, z));
    }
    while (out.length < n) out.push(V3().copy(c));
    return out;
  };

  // ---------------------------------------------------------------- people and papers, there only while the player is in their zone
  function actor(b, zone, pos, look, coat, name) {
    const g = makePerson({ ...LOOKS[look], coat }); g.position.copy(pos); zoneRoot(zone).add(g);
    if (name) {
      g.userData.sceneSpeaker = name;
      g.userData.perform = createPerformer('watch', (Math.abs(pos.x) + Math.abs(pos.z)) % 29);
    }
    b.mount({ remove() { releaseCampaignActor(g); } });
    return g;
  }
  const faceHero = (g, dt, talking) => {
    const p = G.player.pos;
    if (p.distanceTo(g.position) > 60) return;
    const to = Math.atan2(p.x - g.position.x, p.z - g.position.z);
    const turn = angDelta(g.rotation.y, to);
    g.rotation.y += turn * Math.min(1, dt * 5);
    animatePerson(g, { talk: talking && speaker === g.userData.sceneSpeaker, lookYaw: turn }, dt);
  };
  const paperAt = (b, zone, pos, face = 0) => { const m = stand(); m.position.copy(pos); m.rotation.y = face; zoneRoot(zone).add(m); b.mount({ remove() { m.removeFromParent(); } }); };
  // One or more things to use in one zone, in any order. use(i, next) calls next once it has been dealt with.
  // `extra` people only stand there. Leaving the zone puts everything away; coming back sets it out again
  function gather(text, zone, items, o = {}) {
    const left = s => items.findIndex((_, i) => !s.d?.got?.[i]);
    return step(text, {
      cp: true, marker: s => { const i = Math.max(0, left(s)); return way(zone, items[i].at(), items[i].label); },
      sub: s => route(zone) || (items.length > 1 ? `${Object.keys(s.d?.got || {}).length} of ${items.length}` : ''),
      start: s => { s.d.got = {}; speaker = ''; say(o.radio); },
      tick: (s, b, dt) => {
        const d = s.d;
        if (G.zone !== zone) { if (d.on) { b.clear(); d.on = null; } return false; }
        if (!d.on) {
          d.on = [];
          items.forEach((it, i) => {
            const pos = it.at();
            if (it.look) d.on.push(actor(b, zone, pos, it.look, it.coat, it.name)); else if (it.paper) paperAt(b, zone, pos, it.face);
            if (d.got[i]) return;
            const h = b.interact({ zone, pos, r: 3.6, first: true, label: it.use, footOnly: true, f: () => {
              if (uiOpen() || G.mode !== 'foot') return;
              free();
              it.run(() => { d.got[i] = true; h.remove(); audio.sfx('pickup'); if (left(s) < 0) s.done = true; });
            } });
          });
          o.set?.(b);
          for (const e of o.extra || []) {
            const at = e.at(); d.on.push(actor(b, zone, at, e.look, e.coat, e.name));
            // somebody with something to say, whom nobody has to talk to
            if (e.pages) b.interact({ zone, pos: at, r: 3.2, label: `Talk to ${e.name}`, footOnly: true, f: () => { if (uiOpen() || G.mode !== 'foot') return; free(); speak(e.pages); } });
          }
        }
        const talking = uiOpen();
        if (!talking) speaker = '';
        for (const g of d.on) faceHero(g, dt, talking);
        return false;
      }, ...o.step,
    });
  }
  const person = (name, at, look, coat, run) => ({ label: name, name, use: `Talk to ${name}`, at, look, coat, run: does(run) });
  const doc = (label, at, pages) => ({ label, use: `Read: ${label}`, at, paper: true, run: next => speak(pages, next) });
  // Something handled in place: a valve, a lamp, a hatch. `verb` is the whole prompt
  const thing = (verb, label, at, run) => ({ label, use: verb, at, paper: true, run: does(run) });
  // A scripted choice [speaker, question, [[value, words, note, pages, when]]]: writes the pick, then plays its answer
  const decide = (key, [who, text, list], next) => {
    // A firm decision saves before showing its aftermath. A resumed checkpoint
    // must finish that response, not change the choice after its relationship event.
    const fixed = firm(key), flags = G.flags;
    const recorded = () => fixed && list.find(([value]) => chosen(key) === value);
    let finished = false;
    const after = pages => speak(pages || [], fixed ? () => {
      if (finished || flags !== G.flags) return;
      finished = true; next?.();
    } : next);
    const prior = recorded();
    if (prior) return after(prior[3]);
    speaker = who;
    return choose(who, 'Your answer stays with this campaign', text, [
      ...list.filter(o => fits(o[4])).map(([value, t, n, pages]) => ({ t, note: n, f: later(() => {
        if (fixed && (flags !== G.flags || recorded())) return;
        if (!settle(key, value)) return;
        G.api.save(); after(pages);
      }) })),
      { t: 'Not yet', f: later() }]);
  };
  // Pages, then a decision, then what follows from either answer
  const weigh = (pages, key, choice, after) => next => speak(pages, () => decide(key, choice, () => speak(after || [], next)));
  const talkCity = (id, text, run) => step(text, { cp: true, talk: id, marker: () => npcMark(id), onTalk: s => does(run)(() => { s.done = true; }) });

  // ---------------------------------------------------------------- in the air
  // Fly to a spot, stay near it a moment, then something is said
  const flyTo = (text, zone, at, o) => step(text, {
    cp: true, start: () => say(o.radio), marker: () => way(zone, at(), o.label), sub: s => route(zone) || (s.d?.hold > 0 ? `${Math.min(100, Math.round(s.d.hold / o.hold * 100))}%` : `Within ${o.r} m`),
    tick: (s, b, dt) => {
      if (G.zone !== zone) { if (s.d.on) { b.clear(); s.d.on = null; } s.d.hold = 0; return false; }
      if (!s.d.on) { s.d.on = true; o.scene?.(b); }
      if (s.d.said || !flying() || uiOpen()) { if (uiOpen()) s.d.idle = 0; else if (s.d.said && (s.d.idle = (s.d.idle || 0) + dt) > 1.5) { s.d.said = false; s.d.hold = 0; } return false; }
      const near = G.player.pos.distanceTo(at()) < o.r;
      s.d.hold = near ? (s.d.hold || 0) + dt : 0;
      if (s.d.hold < o.hold) return false;
      if (!o.pages) return true;
      s.d.said = true; free(); does(typeof o.pages === 'function' && !o.pages.length ? o.pages() : o.pages)(() => { s.done = true; });
      return false;
    } });
  // A dialogue closed half way is asked again, so an ordinary Escape never strands a chapter
  const ask = (text, f, marker) => step(text, { cp: true, marker, tick: (s, b, dt) => {
    if (uiOpen()) { s.d.w = 0; return false; }
    if ((s.d.w = (s.d.w || 0) + dt) > 1.2) { s.d.w = -3; free(); does(f)(() => { s.done = true; }); }
    return false;
  } });
  const still = (b, type, at, name, o = {}) => { const [e] = b.ships(type, 'civil', 1, at, { spread: 0, name, passive: true, dest: V3().copy(at), ...o }); return e; };
  const tough = (e, hull, shield) => { e.hull = e.hullMax = hull; e.shield = e.shieldMax = shield; };
  // the ship ai takes its speed from how far off the destination looks
  const steer = (e, goal, speed) => { const v = V3().copy(goal).sub(e.pos), d = v.length(); (e.dest ||= V3()).copy(e.pos).addScaledVector(v.normalize(), Math.min(d, speed / .12)); return d; };
  // One step whose content is picked when it starts, so the number of steps, which a save counts, never changes
  function fork(make) {
    let c = null; const now = () => (c ||= make());
    return { cp: true, get text() { return now().text; }, get talk() { return now().talk; }, get hot() { return now().hot; }, get fight() { return now().fight; }, get verb() { return now().verb; }, get foot() { return now().foot; }, get d() { return now().d; }, failed: null,
      sub: () => now().sub?.() || '', marker: () => now().marker?.(), onTalk: () => now().onTalk?.(),
      start() { this.failed = null; c = make(); c.start(); }, tick(dt) { const ok = now().tick(dt); this.failed = c.failed; return ok; }, end() { c?.end(); } };
  }

  // ---------------------------------------------------------------- verbs built from the parts above
  const lowOnly = n => (G.quality === 0 ? Math.max(1, n - 1) : n);
  const crowd = list => list.reduce((n, [, k = 1]) => n + k, 0);
  // Foes on foot: list is [[look, how many, name]]
  const muster = (b, zone, c, list, faction, o = {}) => { const pts = around(c, crowd(list), o.r0); let i = 0; return list.flatMap(([look, n = 1, name]) => b.troops(look, faction, pts.slice(i, i += n), { name, ...o.troop }).map(e => (name && (e.name = name), e))); };
  const wing = (b, c, list, faction, o = {}) => list.flatMap(([type, n = 1, name]) => b.ships(type, faction, faction === 'pirate' ? lowOnly(n) : n, c, { spread: 90, skill: o.skill ?? .28, name, face: o.face }));
  // Beat everyone at a place on foot. o: { zone, at, label, foes, allies, radio, radioWon, range }
  const fight = (text, o) => tidy(kill(text, { cp: true, hot: true, zone: o.zone, range: o.range || 70, at: o.at, label: o.label, marker: () => way(o.zone, o.at(), o.label),
    spawn: b => { say(o.radio); if (o.allies) muster(b, o.zone, o.at(), o.allies, 'kindling', { r0: 3.5 }); return muster(b, o.zone, o.at(), o.foes, 'pirate'); } }), () => say(o.radioWon));
  // Beat everyone at a place in the sky. o.guard { type, name, hull } is a ship that has to live; losing it sets the fight up again
  const dogfight = (text, o) => {
    const s = step(text, { cp: true, hot: true, marker: () => way(o.zone, o.at(), o.label), sub: () => route(o.zone) || [s.d?.foes ? `${s.d.foes.filter(e => e.alive).length} left` : '', s.d?.ward ? `${o.guard.name} ${Math.max(0, Math.round(s.d.ward.hull / s.d.ward.hullMax * 100))}%` : ''].filter(Boolean).join(' · '),
      tick: (_, b, dt) => {
        const d = s.d, again = () => { b.clear(); s.d = { rest: 5 }; return false; };
        if ((d.rest = (d.rest || 0) - dt) > 0) return false;
        if (G.zone !== o.zone) return d.foes ? again() : false;
        const c = o.at();
        if (!d.foes) {
          if (!flying() || G.player.pos.distanceTo(c) > (o.range || 1200)) return false;
          if (o.guard) { d.ward = still(b, o.guard.type, c, o.guard.name, { faction: 'civil' }); if (d.ward) tough(d.ward, o.guard.hull || 700, o.guard.shield || 150); }
          if (o.allies) wing(b, off(c, -180, 40, 160), o.allies, 'kindling', { face: c });
          d.foes = wing(b, off(c, 420, 90, -380), o.foes, 'pirate', { skill: o.skill, face: c });
          if (d.ward) for (let i = 0; i < d.foes.length; i += 2) d.foes[i].target = d.ward;
          say(o.radio); return false;
        }
        if (d.ward && !d.ward.alive) { say(o.radioLost || [o.guard.name, 'We are gone. Come round and try it again.']); return again(); }
        if (d.foes.some(e => e.removed)) return again();
        if (d.foes.some(e => e.alive)) return false;
        say(o.radioWon); return true;
      } });
    s.fight = true; return s;
  };
  // Marks to fly through in order
  const course = (text, zone, marks, o = {}) => step(text, { cp: true, start: () => say(o.radio), sub: s => route(zone) || `${s.d?.r?.next || 0} of ${marks.length}`,
    marker: s => way(zone, marks[Math.min(marks.length - 1, s.d?.r?.next || 0)](), o.label || 'Next mark'),
    tick: (s, b) => {
      if (G.zone !== zone) { if (s.d.r) { b.clear(); s.d.r = null; } return false; }
      s.d.r ||= b.rings(marks.map(m => m()));
      return s.d.r.done;
    } });
  // Bring a ship from one point to another. o: { zone, from, to, ship: { type, name, hull, shield, scale }, speed, allies,
  // waves: [[part of the way, [[type, n, name]], radio]], radio: { start, hurt, lost, won }, meet, label }
  const escort = (text, o) => {
    const meet = o.meet || `Join the ${o.ship.name}`;
    const s = step(meet, { cp: true, hot: true, marker: () => way(o.zone, s.d?.m?.alive ? s.d.m.pos : o.from(), o.ship.name),
      sub: () => { const m = s.d?.m; return route(o.zone) || (m ? `Hull ${Math.max(0, Math.round(m.hull / m.hullMax * 100))}% · ${Math.round(m.pos.distanceTo(o.to()))} m to go` : ''); },
      tick: (_, b, dt) => {
        const d = s.d, r = o.radio || {}, reset = () => { b.clear(); s.d = { rest: 6 }; s.text = meet; return false; };
        if ((d.rest = (d.rest || 0) - dt) > 0) return false;
        if (G.zone !== o.zone) return d.m ? reset() : false;
        const from = o.from(), goal = o.to();
        if (!d.m) {
          if (!flying() || G.player.pos.distanceTo(from) > 900) return false;
          d.m = still(b, o.ship.type, from, o.ship.name, { face: goal }); if (!d.m) return false;
          if (o.ship.scale) d.m.group.scale.setScalar(o.ship.scale); tough(d.m, o.ship.hull || 1100, o.ship.shield || 250); d.m.faction = 'kindling';
          (o.allies || []).forEach(([type, n, name], i) => b.ships(type, 'kindling', n || 1, off(from, (i % 2 ? 1 : -1) * (130 + 40 * i), 40, 60 * i - 80), { spread: 12, name, skill: .3 }));
          d.foes = []; d.wave = 0; d.full = d.m.pos.distanceTo(goal); s.text = text; say(r.start); return false;
        }
        if (d.m.removed) return reset();
        if (!d.m.alive) { say(r.lost || [o.ship.name, 'That is the end of us. Come back to the mark.']); return reset(); }
        const left = steer(d.m, goal, o.speed || 26), gone = 1 - left / d.full, wave = (o.waves || [])[d.wave];
        if (wave && gone > wave[0]) {
          const p = off(d.m.pos, d.wave % 2 ? 520 : -480, 110, -420); d.wave++; say(wave[2]);
          const list = wing(b, p, wave[1], 'pirate', { face: d.m.pos }); d.foes.push(...list); for (let i = 0; i < list.length; i += 2) list[i].target = d.m;
        }
        if (!d.hurt && d.m.hull < d.m.hullMax * .5) { d.hurt = true; say(r.hurt); }
        if (left > 130 || d.wave < (o.waves || []).length) return false;
        if (d.foes.every(e => !e.alive)) { say(r.won); return true; }
        s.text = 'She is in. Clear the last of them'; return false;
      } });
    s.fight = true; return s;
  };
  // Stand your ground on foot for a while. The clock runs only while you are inside the mark. waves: [[second, [[look, n, name]], radio]]
  const hold = (text, o) => {
    const r = o.r || 16;
    const s = step(text, { cp: true, hot: true, marker: () => way(o.zone, o.at(), o.label),
      sub: () => route(o.zone) || (s.d?.on ? `${Math.max(0, Math.ceil(o.secs - s.d.clock))} s · ${s.d.foes.filter(e => e.alive).length} near you` : `Stand within ${r} m`),
      tick: (_, b, dt) => {
        const d = s.d, c = o.at();
        if (G.zone !== o.zone) { if (d.on) { b.clear(); s.d = {}; } return false; }
        const inside = G.mode === 'foot' && G.player.pos.distanceTo(c) < r;
        if (!d.on) { if (!inside) return false; Object.assign(d, { on: true, clock: 0, wave: 0, foes: [] }); if (o.allies) muster(b, o.zone, c, o.allies, 'kindling', { r0: 3.5 }); say(o.radio); }
        if (d.foes.some(e => e.removed)) { b.clear(); s.d = {}; return false; }
        if (inside) d.clock += dt;
        const w = (o.waves || [])[d.wave];
        if (w && d.clock >= w[0]) { d.wave++; say(w[2]); d.foes.push(...muster(b, o.zone, c, w[1], 'pirate', { r0: 11 })); }
        if (d.clock < o.secs || d.wave < (o.waves || []).length || d.foes.some(e => e.alive)) return false;
        say(o.radioWon); return true;
      } });
    s.fight = true; return s;
  };
  // One named opponent, who yields. o.foe: { name, look | ship, hull, shield, yield }; o.pages is heard once they do
  const duel = (text, o) => {
    const f = o.foe, air = !!f.ship;
    const s = step(text, { cp: true, hot: true, marker: () => way(o.zone, s.d?.e?.alive ? s.d.e.pos : o.at(), f.name),
      sub: () => route(o.zone) || (s.d?.e?.alive && !s.d.yield ? 'Break their guard. They will know when they are beaten' : ''),
      tick: (_, b) => {
        const d = s.d, e = d.e;
        if (G.zone !== o.zone) { if (e) { b.clear(); s.d = {}; } return false; }
        if (!e) {
          const c = o.at(); if ((air ? !flying() : G.mode !== 'foot') || G.player.pos.distanceTo(c) > (o.range || (air ? 1000 : 26))) return false;
          d.e = air ? b.ships(f.ship, 'pirate', 1, off(c, 0, 80, -260), { spread: 10, skill: f.skill ?? .35, name: f.name })[0] : muster(b, o.zone, c, [[f.look || 'duelist', 1, f.name]], 'pirate', { r0: 5 })[0];
          if (d.e) { tough(d.e, f.hull || (air ? 230 : 170), air ? f.shield ?? 90 : 0); say(o.radio); }
          return false;
        }
        if (d.yield) {
          if (!uiOpen() && G.time > d.wait) { d.wait = G.time + 3; free(); does(o.pages)(() => { s.done = true; }); }
          return false;
        }
        if (e.removed) { b.clear(); s.d = {}; return false; }
        // struck down outright counts as beaten: they get up again to say so, off the field
        if (!e.alive || e.hull < e.hullMax * (f.yield ?? .35)) {
          d.yield = true; d.wait = G.time + 1.5; say(o.radioLow);
          if (e.alive) { e.faction = 'civil'; e.passive = true; e.target = null; e.angry = e.missionAngry = false; if (air) e.dest = V3().copy(e.pos); else e.hull = e.hullMax; }
        }
        return false;
      } });
    s.fight = true; return s;
  };
  // Beat a clock from one point to another; missing it only sends you back to the start line
  const dash = (text, o) => {
    const s = step(text, { cp: true, hot: true, marker: () => { const on = s.d?.on; return way(o.zone, (on ? o.to : o.from)(), on ? o.label : o.start || 'Start here'); },
      sub: () => route(o.zone) || (s.d?.on ? `${Math.ceil(Math.max(0, o.secs - s.d.t))} s` : 'The clock starts when you reach the mark'),
      tick: (_, b, dt) => {
        const d = s.d, foot = !!o.foot, ok = foot ? G.mode === 'foot' : flying(), r = o.r || (foot ? 6 : 140), near = p => G.player.pos.distanceTo(p()) < r;
        if (G.zone !== o.zone) { s.d = {}; return false; }
        if (!d.on) { if (ok && near(o.from)) { d.on = true; d.t = 0; say(o.radio); audio.sfx('ui'); } return false; }
        d.t += dt; if (ok && near(o.to)) { say(o.radioWon); return true; }
        if (d.t > o.secs) { say(o.radioLost || ['', 'Too slow. Back to the mark.']); s.d = {}; }
        return false;
      } });
    return s;
  };
  // Nothing moves and nothing sounds: progress counts only while you are inside the mark and not moving
  const quiet = (text, o) => {
    const s = step(text, { cp: true, start: () => say(o.radio), marker: () => way(o.zone, o.at(), o.label), sub: () => route(o.zone) || (s.d?.near ? (s.d.calm ? `${Math.min(100, Math.round(s.d.t / o.secs * 100))}%. Do not move` : 'Stop. Be still') : `Within ${s.r} m`),
      tick: (_, b, dt) => {
        const d = s.d, c = o.at(), p = G.player.pos, foot = !!o.foot;
        if (G.zone !== o.zone || (foot ? G.mode !== 'foot' : !flying()) || uiOpen()) { d.last = null; return false; }
        if (!d.on) { d.on = true; o.scene?.(b); }
        d.near = p.distanceTo(c) < s.r; const moved = d.last ? d.last.distanceTo(p) / Math.max(dt, .001) : 99; (d.last ||= V3()).copy(p);
        d.calm = d.near && moved < (foot ? .4 : 14);
        d.t = d.calm ? (d.t || 0) + dt : Math.max(0, (d.t || 0) - dt * .5);
        if (d.t < o.secs || d.said) return false;
        if (!o.pages) return true;
        d.said = true; free(); does(o.pages)(() => { s.done = true; }); d.t = 0; setTimeout(() => { d.said = false; }, 2500);
        return false;
      } });
    s.r = o.r || (o.foot ? 7 : 220); return s;
  };
  // Follow a ship without being noticed: not nearer than min, not further than max
  const tail = (text, o) => {
    const min = o.min || 110, max = o.max || 620;
    const s = step(text, { cp: true, marker: () => way(o.zone, s.d?.e ? s.d.e.pos : o.path[0](), o.name),
      sub: () => { const d = s.d; return route(o.zone) || (d?.e ? `${Math.round(G.player.pos.distanceTo(d.e.pos))} m. Keep between ${min} and ${max}` : 'Come up behind it, lamps off'); },
      tick: (_, b, dt) => {
        const d = s.d, again = l => { say(l); b.clear(); s.d = { rest: 4 }; return false; };
        if ((d.rest = (d.rest || 0) - dt) > 0) return false;
        if (G.zone !== o.zone) { if (d.e) { b.clear(); s.d = {}; } return false; }
        if (!d.e) { const c = o.path[0](); if (!flying() || G.player.pos.distanceTo(c) > max) return false; d.e = still(b, o.ship || 'shuttle', c, o.name); d.i = 1; d.bad = 0; say(o.radio); return false; }
        if (d.e.removed || !d.e.alive) return again(o.radioLost);
        const far = G.player.pos.distanceTo(d.e.pos), goal = o.path[d.i]();
        d.bad = far < min || far > max ? d.bad + dt : Math.max(0, d.bad - dt);
        if (d.bad > 7) return again(far < min ? o.radioSeen || ['', 'It has seen you, and it has stopped. Let it settle and start again.'] : o.radioLost || ['', 'Lost it. Go back to where you picked it up.']);
        if (steer(d.e, goal, o.speed || 34) < 90 && ++d.i >= o.path.length) { say(o.radioWon); return true; }
        return false;
      } });
    return s;
  };
  // runs f once when the step finishes by itself
  function tidy(s, f) { const t = s.tick; s.tick = dt => { const ok = t(dt); if (ok) f(); return ok; }; return s; }

  // Every step says what it asks of the player, and whether on foot: tests/saga.cjs plays by it
  const tag = (verb, f, foot = () => false) => (...a) => Object.assign(f(...a), { verb, foot: foot(...a) });

  return { step, kill, speak, say, planetOf, way, route, land, ground, at, sky, off, around, actor, faceHero, paperAt, person, doc, thing, decide, weigh, still, tough, steer, fork, muster, wing, npcMark, flying,
    reachZone: tag('travel', reachZone), gather: tag('meet', gather, () => true), talkCity: tag('npc', talkCity, () => true), flyTo: tag('fly', flyTo), ask: tag('ask', ask), fight: tag('fight', fight, () => true), dogfight: tag('dogfight', dogfight), course: tag('course', course),
    escort: tag('escort', escort), hold: tag('hold', hold, () => true), duel: tag('duel', duel, (_, o) => !o.foe.ship), dash: tag('dash', dash, (_, o) => !!o.foot), quiet: tag('quiet', quiet, (_, o) => !!o.foot), tail: tag('tail', tail) };
}
