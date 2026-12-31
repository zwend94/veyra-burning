// Hands-on conn of your own capital ship. Thrusters move the whole hull across its station plane; the
// heading stays fixed because deck collision is axis-aligned. Letting go rebuilds the berth where the
// ship stopped, with your parked craft still on its pad.
import { G, THREE, V3, clamp } from './core.js';
import { capitalSkipHulls } from './capital-roadmap.js';
import { capitalMooring, CAPITAL_MOOR_RANGE } from './capital-state.js';

const SPEED = Object.freeze(Object.fromEntries(capitalSkipHulls().map(h => [h.id, h.unitsPerMinute])));
// Top speed follows the hull's skip-drive profile; longer hulls gather way more slowly.
export const capitalHandling = (id, length) => ({ max: 12 * SPEED[id], ease: 1 / (1 + length / 250) });

export function createCapitalHelm({ facility, state = G, input, hit, settle = () => {}, onDone = () => {} }) {
  let run = null;
  const look = V3(), want = V3();
  function start() {
    const berth = facility.berth;
    if (run || !berth) return false;
    const { cap, pl } = berth, box = new THREE.Box3().setFromObject(cap.group);
    const home = cap.group.position.clone(), from = capitalMooring(state);
    run = {
      berth, home, from, at: V3(from[0], 0, from[1]), vel: V3(), yaw: 0, pitch: .42, centre: box.getCenter(V3()).sub(home),
      // Craft standing on this hull ride with it.
      craft: state.vehicles.filter(v => v.parked && v.zone === pl.zone && v.pos.distanceTo(cap.pos) < cap.r).map(v => ({ v, p: v.pos.clone() })),
      ...capitalHandling(berth.id, cap.length),
    };
    return true;
  }
  function place(x, z) {
    const dx = x - run.from[0], dz = z - run.from[1];
    run.berth.cap.group.position.set(run.home.x + dx, run.home.y, run.home.z + dz);
    for (const { v, p } of run.craft) v.group.position.set(p.x + dx, p.y, p.z + dz);
  }
  function step(dt) {
    if (!run) return false;
    // A death, a passage or a different hull ends the conn without moving anything.
    if (facility.berth !== run.berth || state.zone !== run.berth.pl.zone || state.player?.alive === false) { cancel(); onDone(false, true); return false; }
    run.yaw -= input.lx; run.pitch = clamp(run.pitch + input.ly, .05, 1.25);
    const s = Math.sin(run.yaw), c = Math.cos(run.yaw);
    want.set(c * input.x - s * input.y, 0, -s * input.x - c * input.y);
    if (want.lengthSq() > 1) want.normalize();
    run.vel.lerp(want.multiplyScalar(run.max), 1 - Math.exp(-run.ease * dt));
    const x = run.at.x + run.vel.x * dt, z = run.at.z + run.vel.z * dt;
    if (facility.canMoor(x, z)) { run.at.set(x, 0, z); place(x, z); } else run.vel.set(0, 0, 0);
    if (hit('act')) finish();
    return true;
  }
  function view(cam) {
    if (!run) return false;
    const L = run.berth.cap.length, d = L * 1.15 + 140, p = Math.cos(run.pitch);
    look.copy(run.centre).add(run.berth.cap.group.position);
    cam.position.set(look.x + Math.sin(run.yaw) * p * d, look.y + Math.sin(run.pitch) * d, look.z + Math.cos(run.yaw) * p * d);
    cam.up.set(0, 1, 0); cam.lookAt(look);
    if (cam.near !== 1 || cam.far !== 130000 || cam.fov !== 62) { cam.near = 1; cam.far = 130000; cam.fov = 62; cam.updateProjectionMatrix(); }
    return true;
  }
  function finish() {
    if (!run) return false;
    const { at, from, craft } = run;
    cancel();
    const moved = facility.moor(at.x, at.z);
    if (moved) {
      const [x, z] = capitalMooring(state);
      for (const { v, p } of craft) { v.pos.set(p.x + x - from[0], p.y, p.z + z - from[1]); settle(v); }
    }
    onDone(moved);
    return moved;
  }
  // Put the hull and its craft back where the saved ledger has them.
  function cancel() {
    if (!run) return;
    place(run.from[0], run.from[1]); run = null;
  }
  return { start, step, view, finish, cancel, get active() { return !!run; }, get speed() { return run?.vel.length() || 0; },
    get offset() { return run ? [run.at.x, run.at.z] : null; }, range: CAPITAL_MOOR_RANGE };
}
