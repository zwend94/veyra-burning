// "Dead Weight", the flight in the opening chapter: a freighter with no steering drifts toward a tower beside Halden.
// The freighter is scripted, not an entity: shots spark off it and nobody can be blamed for hitting it. Its three clamps are entities.
import { G, V3, Kit, clamp, angDelta, rand } from './core.js';
import { roots, addProvider } from './world.js';
import { buildShip } from './ships.js';
import { carNear } from './city.js';
import { explode, sparks, smoke, flash } from './fx.js';
import { audio } from './audio.js';
import { orbitFor } from './universe.js';

const NAME = 'Second Helping', WHO = 'Captain Ibb';
const LINE = 400, TOWER = 190, WRECK = 280;            // she drifts along x = LINE toward the tower whose face is at z = TOWER
const START = [2450, 1850, 1250, 1250], CLEAR = V3(1000, 620, 1750);
const CLAMPS = [[-8.8, .4, 9], [8.8, .4, 9], [0, 7.8, 17.8]];
const height = z => 430 + (z - 400) * .1;
const HOLD = 13;                                        // seconds alongside

let W = null;
export const hulk = () => W;

function clampMesh() {
  const k = new Kit(); k.box(0, 0, 0, 2.4, 2.4, 3.4, 0x2b2b30); k.box(0, 0, -1.9, 3.2, 3.2, .5, 0x5a5f66); k.box(0, 0, 1.9, 3.2, 3.2, .5, 0x5a5f66);
  for (const s of [-1, 1]) { k.box(s * 1.5, 0, 0, .5, .9, 4.6, 0x7a4228); k.box(0, s * 1.35, 0, 1.6, .3, 2.6, 0xff8a2a, { glow: 2.2 }); }
  return k.build({ cast: false });
}
function build(stage) {
  remove(); const group = buildShip('freighter'), z = START[stage];
  W = { name: NAME, group, pos: V3(LINE, height(z), z), vel: V3(), yaw: 0, t: 0, mode: stage < 2 ? 'drift' : 'wait', box: {}, clamps: CLAMPS.map((c, i) => { const mesh = clampMesh(); mesh.position.set(...c); if (i === 0) mesh.rotation.z = Math.PI / 2; mesh.visible = stage < 2; group.add(mesh); return { mesh, off: stage >= 2, at: V3(...c), pos: V3(), ent: null }; }) };
  G.hulk = W; roots.city.add(group); place();
}
function remove() {
  if (!W) return;
  // The freighter uses shared hull geometry. Only the clamps and their
  // targeting markers own geometry that must be released on each retry.
  for (const { mesh, ent } of W.clamps) {
    mesh.traverse(node => node.geometry?.dispose());
    if (ent) {
      if (G.target === ent) G.target = null;
      G.api.removeEnts([ent]);
      ent.group.traverse(node => node.geometry?.dispose());
    }
  }
  W.group.removeFromParent();
  W = G.hulk = null;
}
function place() {
  const g = W.group, loose = W.mode === 'drift' ? .07 : .02; g.position.copy(W.pos); g.rotation.set(0, W.yaw, Math.sin(W.t * .6) * loose);
  g.updateMatrix(); for (const c of W.clamps) { c.pos.copy(c.at).applyMatrix4(g.matrix); if (c.ent) { c.ent.pos.copy(c.pos); c.ent.vel.copy(W.vel); c.ent.group.position.copy(c.pos); } }
  const s = Math.abs(Math.sin(W.yaw)), k = Math.abs(Math.cos(W.yaw)), w = 6.6 * k + 23 * s, l = 6.6 * s + 23 * k;
  Object.assign(W.box, { x0: W.pos.x - w, x1: W.pos.x + w, y0: W.pos.y - 4.4, y1: W.pos.y + 5, z0: W.pos.z - l, z1: W.pos.z + l, noland: true });
}
addProvider('city', (x, z, r, out) => { if (W && W.box.x1 > x - r && W.box.x0 < x + r && W.box.z1 > z - r && W.box.z0 < z + r) out.push(W.box); });

// Moves her; called once a frame by main.js
export function updateDeadWeight(dt) {
  if (!W) return; W.t += dt; const p = G.player.pos, near = G.zone === 'city' ? W.pos.distanceTo(p) : 1e9; let sp = 0, yaw = W.yaw, vy = 0;
  if (W.mode === 'drift') { sp = near < 700 ? 28 * clamp((W.pos.z - 450) / 700, .36, 1) : 0; vy = -sp * .1; if (Math.random() < dt * 9) smoke(W.pos.x + rand(-3, 3), W.pos.y + 3, W.pos.z + 21, 0, 2, 4, 0x4a4440, 2.2, 2.4, .4); }
  else if (W.mode === 'follow') {
    // she steers by the player's lights, with a pull toward open sky; with nobody ahead she idles
    const you = V3().subVectors(p, W.pos).setY(0), to = V3().subVectors(CLEAR, W.pos).setY(0); W.led = near < 520 && (near < 160 || you.dot(to) > 0);
    if (W.led) { const d = you.normalize().multiplyScalar(near < 160 ? .3 : 1).add(to.normalize()); yaw = Math.atan2(-d.x, -d.z); sp = 46; } else sp = 8;
    vy = clamp((CLEAR.y - W.pos.y) * .2, 0, 8);
  } else if (W.mode === 'leave') { sp = 70; vy = 4; yaw = -2.4; if (near > 2600) return remove(); }
  else sp = 3;
  const turn = clamp(angDelta(W.yaw, yaw), -.34 * dt, .34 * dt); W.yaw += turn;
  W.speed = (W.speed ?? sp) + clamp(sp - (W.speed ?? sp), -14 * dt, 14 * dt);
  W.vel.set(-Math.sin(W.yaw) * W.speed, vy, -Math.cos(W.yaw) * W.speed); W.pos.addScaledVector(W.vel, dt); place();
}

function arm(c) {
  const mark = new Kit(); mark.box(0, 3.6, 0, .7, .7, .7, 0xff8a2a, { glow: 2.4, rx: .78, rz: .78 });
  const e = c.ent = { id: 'clamp' + W.clamps.indexOf(c), kind: 'sub', type: 'clamp', cap: { shielded: true }, faction: 'pirate', name: 'Jammed clamp', pos: c.pos.clone(), vel: V3(), r: 4, hull: 70, hullMax: 70, shield: 0, shieldMax: 0, alive: true, zone: 'city', out: V3(0, 0, 1), group: mark.build({ cast: false }) };
  e.hit = (dmg, own) => {
    if (!e.alive || own !== G.player) return; e.hull -= dmg; sparks(e.pos, 7, 0xffb060, 18, .8, .5);
    if (e.hull <= 0) { e.alive = false; c.off = true; c.mesh.visible = false; explode(e.pos, 1.3, true); flash(e.pos, 14, 0xffa050, .3); audio.sfx('win', { vol: .5 }); }
  };
  roots.city.add(e.group); G.ents.push(e);
}

export function createDeadWeight({ step, stages, off, banner = () => {} }) {
  const say = (t, who = WHO) => G.api.radio(who, t);
  const flying = () => !G.api.onFoot() && !!G.veh && G.zone === 'city', far = () => (W ? W.pos.distanceTo(G.player.pos) : 1e9);
  const lines = (s, n, t) => { if ((s.d.said ||= {})[n]) return; s.d.said[n] = 1; say(t); };
  const back = () => {
    if (flying()) return '';
    if (G.zone === 'city') return 'Get back to your ship';
    if (!G.veh || !['fly', 'auto'].includes(G.mode)) return 'Board your ship and return to Veyra';
    if (G.zone === 'space') return 'Descend to Veyra to rejoin the Second Helping';
    if (orbitFor(G.zone)) return 'Open the chart and skip to Veyra orbit';
    return 'Climb to orbit, then use the chart to return to Veyra';
  };
  const mark = () => ({ zone: 'city', pos: W ? W.pos.clone() : V3(LINE, height(START[0]), START[0]), label: NAME });
  const need = n => { if (!W) build(n); };
  const wrecked = s => { if (W.pos.z > WRECK) return false; s.failed = 'She clipped the tower. Take it again.'; return true; };
  const tower = () => `Tower in ${Math.max(0, Math.round(W.pos.z - 23 - TOWER))} m`;
  const flight = stages([
    step(`Catch the ${NAME} and hold alongside`, { hot: true, hint: () => (G.veh?.pos.y < 120 ? 'lift' : 'match'), marker: mark,
      start: s => { need(0); s.d.hold = 0; },
      tick: (s, b, dt) => {
        if (s.t > 2) lines(s, 'may', 'Mayday. Freighter Second Helping. Six hundred tonnes of turnips and no steering. I am drifting at Halden and I cannot stop.');
        if (!flying()) return false; const d = far(); if (d < 700) lines(s, 'near', 'Amber paint! Bless you. Come close and match my speed, so we can talk.');
        s.d.gap = d; s.d.you = G.veh.vel.length(); s.d.rel = G.veh.vel.distanceTo(W.vel); s.d.ok = d < 160 && s.d.rel < 15;
        s.d.hold = Math.max(0, s.d.hold + (s.d.ok ? dt : -.25 * dt));
        if (s.d.hold > .5) lines(s, 'a', 'There you are. My docking clamps left the pier and took the steering with them. Three, jammed on the vanes.');
        if (s.d.hold > 5.5) lines(s, 'b', 'I would shoot them off myself, but I am a turnip merchant. I own one spoon.');
        if (s.d.hold > 9.5) lines(s, 'c', 'You have guns. The clamps glow orange. Please miss the turnips.');
        if (wrecked(s)) return false; return s.d.hold >= HOLD;
      },
      sub: s => back() || (s.d.gap == null || s.d.gap > 160 ? `Get within 160 m. ${tower()}` : s.d.ok ? `Holding: ${Math.round(s.d.hold / HOLD * 100)}%. ${tower()}` : `You ${Math.round(s.d.you)}, her ${Math.round(W.vel.length())} m/s. ${s.d.you > W.vel.length() ? 'Slow down' : 'Speed up'}`) }),
    step('Shoot off the three jammed clamps', { hot: true, hint: 'shoot',
      marker: () => { const c = W?.clamps.filter(c => !c.off).sort((a, b) => a.pos.distanceTo(G.player.pos) - b.pos.distanceTo(G.player.pos))[0]; return c ? { zone: 'city', pos: c.pos.clone(), label: 'Clamp' } : mark(); },
      start: () => need(1),
      tick: s => {
        // leaving the city or dying clears every entity: put back the clamps nobody shot
        if (G.zone === 'city') for (const c of W.clamps) if (!c.off && !(c.ent && c.ent.alive && G.ents.includes(c.ent))) arm(c);
        const n = W.clamps.filter(c => c.off).length;
        if (n) lines(s, n, ['', 'One off. I felt that in my teeth.', 'Two! The wheel just twitched.', 'That is all three. I have steering. Some steering. Oh. Company.'][n]);
        if (n < 3 && flying() && !(G.target?.alive && G.target.type === 'clamp') && far() < 700) { const m = W.clamps.filter(c => !c.off).sort((a, b) => a.pos.distanceTo(G.veh.pos) - b.pos.distanceTo(G.veh.pos))[0]; G.target = m.ent; }
        if (W.pos.z < 900 && n < 3) lines(s, 'near', 'That tower is getting very detailed.');
        if (wrecked(s)) return false; if (n === 3) W.mode = 'wait'; return n === 3;
      },
      sub: () => back() || `${W.clamps.filter(c => c.off).length} of 3. ${tower()}` }),
    step('Lose the patrol in the traffic lanes', { hot: true, hint: 'evade',
      marker: () => { if (!flying()) return mark(); const p = G.player.pos, f = V3(0, 0, -1).applyQuaternion(G.veh.q), z = f.z < 0 ? -1 : 1; return { zone: 'city', pos: V3(Math.round(p.x / 320) * 320 + 14, 260, p.z + z * 600), label: 'Traffic' }; },
      start: () => { need(2); W.mode = 'wait'; },
      tick: (s, b, dt) => {
        const p = G.player.pos; if (!s.d.on) {
          if (!flying() || far() > 1500) return false; s.d.on = 1; s.d.t = 0;
          say('Freighter, you are obstructing a controlled lane. Escort craft, cut your engines and be inspected.', 'Dominion patrol');
          const f = V3(0, 0, -1).applyQuaternion(G.veh.q).setY(0).normalize(); for (const e of b.ships('lancet', 'dominion', 2, off(p, -f.x * 620, 90, -f.z * 620), { spread: 40, skill: .15 })) e.angry = true;
          G.api.addHeat(1.4); return false;
        }
        if ((s.d.t += dt) > 5) lines(s, 'run', 'They will impound us both, and half of Halden eats these turnips. Go! Get down in the traffic, they cannot see a thing in there.');
        s.d.cover = !!carNear(p, 130); if (s.d.cover) G.cover = G.time + 1.2; // among other craft a patrol has to come close to pick you out (combat.js)
        if (s.d.t > 80 && G.heat > 0) { G.api.clearHeat(); say('All craft, break off. Something larger is on fire.', 'Dominion patrol'); }
        if (G.heat > 0) return false; say('They have gone. I told them you were a weather balloon. Come back, I need your lights.'); return true;
      },
      sub: s => back() || (!s.d.on ? 'Get back to the freighter' : G.hidden ? 'Out of sight. Stay hidden' : s.d.cover ? 'In the traffic. Keep moving' : 'They can see you. Dive between the towers') }),
    step(`Lead the ${NAME} to open sky`, { hot: true, hint: 'lead',
      marker: () => (W && (!W.led || far() > 520) ? mark() : { zone: 'city', pos: CLEAR.clone(), label: 'Open sky' }),
      start: () => { need(3); W.mode = 'follow'; },
      tick: s => {
        if (W.led) s.d.met = 1;
        if (flying() && far() < 520) lines(s, 'go', 'My compass went with the clamps. Fly ahead of me and I will steer by your lights.');
        const d = Math.hypot(W.pos.x - CLEAR.x, W.pos.z - CLEAR.z); s.d.left = d; if (d < 420) lines(s, 'mid', 'Less tower. More sky. I like this.');
        if (d > 170) return false; W.mode = 'leave'; G.flags.ibb = 1; banner(`${NAME} saved`, 'Halden eats tonight'); say('Open sky! I owe you a sack of turnips. It is not a small sack. Give Marsh my love.'); return true;
      },
      sub: s => back() || (W.led ? `${Math.round(s.d.left || 0)} m to go. Stay ahead of her` : s.d.met ? 'She has lost your lights. Go back for her' : 'Fly ahead of her so she can see your lights') }),
  ], 'dw', { end: over => { if (!over) remove(); } });
  flight.openingFlightRetry = openingFlightRetry;
  return flight;
}

export function openingFlightRetry() {
  const hull = W, flags = G.flags, craft = G.veh, stage = flags.dw ?? 0;
  // The patrol checkpoint spawns ordinary enemies with kill rewards.
  if (![0, 1, 3].includes(stage)) return null;
  const z = START[stage];
  const valid = () => hull && W === hull && G.story === 0 && G.flags === flags && (flags.dw ?? 0) === stage && !flags.ibb &&
    !G.prologueActive && !G.crossing && !G.skip && G.player?.alive && G.veh === craft && craft?.owned &&
    G.mode === 'fly' && G.zone === 'city' && G.heat === 0 &&
    Math.hypot(craft.pos.x - LINE, craft.pos.y - height(z), craft.pos.z - z) > 45;
  return valid() ? valid : null;
}
