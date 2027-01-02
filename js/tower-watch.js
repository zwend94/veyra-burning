// Indoor watch posts: Dominion guards who walk a beat, see what is in front of them and can be slipped past, put down
// quietly from behind, talked round (by whoever owns the scene) or fought. The guards are ordinary troops from
// combat.js, so blasters, the blade and Force powers already work on them; this module only adds the beat, the
// sight cone, the noticing and the alarm. A scene creates one watch for a mounted floor and disposes it on leaving.
import { THREE, G, V3, angDelta, clamp } from './core.js';
import { roots, raycast, lineClear } from './world.js';
import { spawnTroops, removeEnts } from './combat.js';
import { makePerson, animatePerson, LOOKS } from './people.js';
import { audio } from './audio.js';
import { ui } from './ui.js';

const HALF = .62, RANGE = 10, SEG = 12, BEAT = 1.35;
const CALM = 0x7fa8ff, WARY = 0xffb648, HOT = 0xff4a36;

// rm: a mounted room. o.guards: [{ look, path: [[x, z], ...], face, pause }] in room-local metres; a one-point path
// stands still facing `face`. o.wrong(lx, lz): is being there, seen, a reason to act? o.onAlarm(), o.onDown(i).
export function createWatch(rm, o) {
  let level = 0, tripped = false, frame = 0, seen = false, lured = null, grace = 2.5; // a moment to look round on arrival
  const guards = o.guards.map((g, i) => {
    const [x, z] = g.path[0];
    const e = spawnTroops(g.look || 'trooper', 'dominion', [{ x: rm.x + x, y: rm.y, z: rm.z + z }])[0];
    e.yaw = g.face ?? 0; e.watch = true; if (g.name) e.name = g.name;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 2) * 3), 3));
    geo.setIndex(Array.from({ length: SEG }, (_, k) => [0, k + 2, k + 1]).flat());
    const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: CALM, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }));
    cone.frustumCulled = false; cone.position.y = rm.y + .06; roots.city.add(cone);
    return { e, i, path: g.path, pause: g.pause ?? 1.6, face: g.face, at: 0, wait: 0, cone };
  });
  const eye = V3(), aim = V3(), dir = V3();
  const takedown = G.api.interact({ zone: 'city', pos: V3(0, -9999, 0), r: 2.2, label: 'Put the guard down quietly', f: () => down(takedown.g) });
  const onDuty = g => g.e.alive && !g.e.angry && !g.e.swayed && !(g.e.calm > 0);

  function drop(g) { g.cone.geometry.dispose(); g.cone.material.dispose(); g.cone.removeFromParent(); g.cone = null; }
  // out cold, not dead: no body count, no wanted level, and nobody wakes while this floor stays loaded
  function down(g) {
    if (!g || !onDuty(g) || tripped) return;
    const sleeper = makePerson({ ...LOOKS.trooper, gun: false }); sleeper.position.copy(g.e.b.p); sleeper.rotation.y = g.e.yaw;
    animatePerson(sleeper, { speed: 0, dead: 1 }, 1); roots.city.add(sleeper); (rm.extras ||= []).push(sleeper);
    removeEnts([g.e]); drop(g); takedown.pos.y = -9999; audio.sfx('hit', { vol: .4, pitch: .6 }); o.onDown?.(g.i);
  }
  function alarm() {
    if (tripped) return; tripped = true; level = 1;
    for (const g of guards) { if (g.e.alive) { g.e.angry = g.e.alert = true; g.e.path = null; } if (g.cone) drop(g); }
    takedown.pos.y = -9999; audio.sfx('heat'); ui.toast('Alarm. The floor knows you are here', 'bad'); o.onAlarm?.();
  }
  function sweep(g) {
    const a = g.cone.geometry.attributes.position, p = g.e.b.p; g.cone.position.x = p.x; g.cone.position.z = p.z;
    a.setXYZ(0, 0, 0, 0); eye.set(p.x, rm.y + 1.1, p.z);
    for (let k = 0; k <= SEG; k++) {
      const t = g.e.yaw - HALF + 2 * HALF * k / SEG, sx = Math.sin(t), sz = Math.cos(t);
      const L = Math.min(RANGE, raycast(eye, dir.set(sx, 0, sz), RANGE)); a.setXYZ(k + 1, sx * L, 0, sz * L);
    }
    a.needsUpdate = true;
  }
  function walk(g, dt) {
    const e = g.e, b = e.b, [tx, tz] = g.path[g.at], dx = rm.x + tx - b.p.x, dz = rm.z + tz - b.p.z, far = Math.hypot(dx, dz);
    e.cd = 0; e.wy = 0; // combat.js would otherwise turn an idle trooper at random
    let want = null;
    if (lured && lured.t > 0) { // drawn off: walk towards the noise and look at it
      const lx = rm.x + lured.x - b.p.x, lz = rm.z + lured.z - b.p.z, l = Math.hypot(lx, lz);
      if (l > 1.8) { b.v.x = lx / l * BEAT; b.v.z = lz / l * BEAT; }
      want = Math.atan2(lx, lz);
    } else if (level > .3 && seen) want = Math.atan2(G.player.pos.x - b.p.x, G.player.pos.z - b.p.z); // stops and looks
    else if (g.path.length > 1) {
      if (g.wait > 0) g.wait -= dt;
      else if (far < .35) { g.wait = g.pause; g.at = (g.at + 1) % g.path.length; }
      else { b.v.x = dx / far * BEAT; b.v.z = dz / far * BEAT; want = Math.atan2(dx, dz); }
    } else if (g.face !== undefined) want = g.face;
    if (want !== null) e.yaw += angDelta(e.yaw, want) * Math.min(1, dt * 5);
  }
  // something worth looking at, away from the walker: a companion's scene, a dropped crate
  function lure(x, z, secs) { lured = { x, z, t: secs }; }
  function tick(dt) {
    if (tripped) return;
    if (lured) lured.t -= dt;
    grace -= dt;
    const P = G.player, p = P.pos; let near = null, nd = 2.2, rise = 0; frame++; seen = false;
    for (const g of guards) {
      if (!g.cone) continue;
      if (!g.e.alive) { drop(g); continue; }
      if (g.e.angry || G.heat >= 1) { alarm(); return; } // shot at, struck, or already wanted
      const blind = !onDuty(g); g.cone.visible = !blind; if (blind) continue;
      walk(g, dt); if ((frame + g.i) % 4 === 0 || frame < 3) sweep(g);
      const dx = p.x - g.e.b.p.x, dz = p.z - g.e.b.p.z, d = Math.hypot(dx, dz), off = Math.abs(angDelta(g.e.yaw, Math.atan2(dx, dz)));
      if (off > 1.6 && d < nd) { near = g; nd = d; }
      if (grace > 0 || !P.alive || d > RANGE || (off > HALF && !(d < 1.5 && off < 1.6))) continue;
      if (o.wrong && !o.wrong(p.x - rm.x, p.z - rm.z)) continue;
      if (!lineClear(eye.set(g.e.b.p.x, rm.y + 1.6, g.e.b.p.z), aim.set(p.x, P.body.p.y + 1.2, p.z))) continue;
      seen = true; rise = Math.max(rise, .45 + (1 - d / RANGE) * 1.2);
    }
    const before = level; level = clamp(level + (seen ? rise : -.4) * dt, 0, 1);
    if (before < .3 && level >= .3) { audio.sfx('radio', { vol: .35 }); ui.toast('A guard is looking your way', 'bad'); }
    for (const g of guards) if (g.cone) { g.cone.material.color.setHex(level > .65 ? HOT : level > .2 ? WARY : CALM); g.cone.material.opacity = .2 + level * .25; }
    if (near && level < .6) { takedown.g = near; takedown.pos.copy(near.e.b.p); } else takedown.pos.y = -9999;
    if (level >= 1) alarm();
  }
  function dispose() {
    for (const g of guards) if (g.cone) drop(g);
    removeEnts(guards.map(g => g.e)); takedown.remove();
  }
  return { tick, dispose, alarm, lure, down: i => down(guards[i]), guards, get level() { return level; }, get tripped() { return tripped; }, get up() { return guards.filter(g => g.e.alive).length; } };
}
