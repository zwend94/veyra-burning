// Hands-on conn of your own capital ship. A throttle lever that stays where it is put, a turning
// hull, an autopilot that steers to a chosen holding point, and motion dust so speed can be seen.
// The deck's collision is axis-aligned, so the heading is flight-only: letting go rebuilds the berth
// where the ship stopped, aligned to the orbit lane, with your parked craft still on its pad.
import { G, THREE, V3, clamp } from './core.js';
import { capitalSkipHulls } from './capital-roadmap.js';
import { capitalMooring, CAPITAL_MOOR_RANGE } from './capital-state.js';

const SPEED = Object.freeze(Object.fromEntries(capitalSkipHulls().map(h => [h.id, h.unitsPerMinute])));
// Top speed follows the hull's skip-drive profile; longer hulls gather way and turn more slowly.
export const capitalHandling = (id, length) => {
  const ease = 1 / (1 + length / 250);
  return { max: 12 * SPEED[id], ease, turn: .05 + .45 * ease };
};
const REVERSE = -.25, BOOST = 1.6, CRUISE = 5, DUST = 260, SPAN = 900, UP = new THREE.Vector3(0, 1, 0);
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
const axis = (v, dead) => { const a = Math.abs(v || 0); return a <= dead ? 0 : Math.sign(v) * (a - dead) / (1 - dead); };

function dust() {
  const at = new Float32Array(DUST * 3);
  for (let i = 0; i < at.length; i++) at[i] = (Math.random() - .5) * SPAN;
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xa9bccd, size: 2, sizeAttenuation: false, transparent: true, opacity: .6, depthWrite: false, fog: false }));
  points.name = 'helm dust'; points.frustumCulled = false;
  return points;
}
// Keep every mote inside the box around the eye; they stand still in space, so the ship is what moves.
function wrap(points, eye) {
  const a = points.geometry.attributes.position, p = a.array, c = [eye.x, eye.y, eye.z];
  for (let i = 0; i < p.length; i++) { const e = c[i % 3], q = p[i] - e; if (Math.abs(q) > SPAN / 2) p[i] = e + q - SPAN * Math.round(q / SPAN); }
  a.needsUpdate = true;
}

export function createCapitalHelm({ facility, state = G, input, hit, boost = () => false, settle = () => {}, onDone = () => {}, onArrive = () => {} }) {
  let run = null;
  const look = V3(), turnQ = new THREE.Quaternion(), rel = V3();
  function start() {
    const berth = facility.berth;
    if (run || !berth) return false;
    const { cap, pl } = berth, box = new THREE.Box3().setFromObject(cap.group);
    const home = cap.group.position.clone(), from = capitalMooring(state);
    run = {
      berth, home, from, at: V3(from[0], 0, from[1]), heading: 0, speed: 0, throttle: 0, yaw: 0, pitch: .3,
      centre: box.getCenter(V3()).sub(home), course: null, blocked: null, side: 1, stall: 0, best: Infinity,
      // Use the same pad clearance as capital passage. Nearby ships can
      // otherwise be carried merely because they are inside the hull radius.
      craft: state.vehicles.filter(v => v.parked && v.zone === pl.zone &&
        pl.pads.some(pad => Math.hypot(pad.x - v.pos.x, pad.z - v.pos.z) < 8 &&
          Math.abs(pad.y + v.D.rest - v.pos.y) < 2))
        .map(v => ({ v, p: v.pos.clone().sub(home), q: v.group.quaternion.clone() })),
      dust: dust(),
      ...capitalHandling(berth.id, cap.length),
    };
    cap.group.parent?.add(run.dust);
    return true;
  }
  // The hull turns about its own middle, so `at` stays the mooring it would leave behind.
  function pose(x, z, heading) {
    const { centre: c, home, from, berth } = run, g = berth.cap.group, s = Math.sin(heading), k = Math.cos(heading);
    g.position.set(home.x + x - from[0] + c.x - (c.x * k + c.z * s), home.y, home.z + z - from[1] + c.z - (c.z * k - c.x * s));
    g.rotation.y = heading; turnQ.setFromAxisAngle(UP, heading);
    for (const { v, p, q } of run.craft) {
      v.group.position.copy(rel.copy(p).applyQuaternion(turnQ)).add(g.position);
      v.group.quaternion.copy(q).premultiply(turnQ);
    }
  }
  // Move by (dx,dz), sliding round whatever is in the way. Returns why the straight line is closed.
  function advance(dx, dz) {
    if (!dx && !dz) return null;
    const why = facility.moorBlock(run.at.x + dx, run.at.z + dz);
    if (!why) { run.at.x += dx; run.at.z += dz; return null; }
    for (const side of [run.side, -run.side]) for (const a of [.35, .7, 1.05, 1.4, 1.65]) {
      const s = Math.sin(side * a), c = Math.cos(a), k = Math.max(c, .25);
      const x = run.at.x + (dx * c + dz * s) * k, z = run.at.z + (dz * c - dx * s) * k;
      if (!facility.moorBlock(x, z)) { run.at.set(x, 0, z); run.side = side; return why; }
    }
    run.speed = 0;
    return why;
  }
  // Holding point short of a facility, on the near side of it.
  function holding(target) {
    if (target.home) return V3();
    const anchor = V3(run.home.x - run.from[0], run.home.y, run.home.z - run.from[1]);
    const c = V3().copy(target.pos).sub(anchor).setY(0), from = V3().copy(run.at);
    const away = from.sub(c);
    if (away.lengthSq() < 1) away.set(0, 0, 1);
    away.setLength(target.r + run.berth.cap.r + 340);
    // Another hull may stand there: work round the facility to the nearest clear side.
    for (const a of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1, 2.7, -2.7]) {
      const at = V3().copy(away).applyAxisAngle(UP, a).add(c).setY(0);
      if (!facility.moorBlock(at.x, at.z)) return at;
    }
    return c.add(away).setY(0);
  }
  const destinations = () => (run ? facility.courses() : []);
  function setCourse(id) {
    if (!run) return false;
    const target = id && facility.courses().find(c => c.id === id);
    run.course = target ? { id: target.id, name: target.name, at: holding(target) } : null;
    run.stall = 0; run.best = Infinity;
    if (!run.course) run.throttle = 0;
    return !!run.course;
  }
  const allStop = () => { if (run) { run.throttle = 0; run.course = null; } };
  function step(dt) {
    if (!run) return false;
    // A death, a passage or a different hull ends the conn without moving anything.
    if (facility.berth !== run.berth || state.zone !== run.berth.pl.zone || state.player?.alive === false) { cancel(); onDone(false, true); return false; }
    if (hit('act')) { finish(); return true; }
    if (hit('jump')) allStop();
    run.yaw -= input.lx || 0; run.pitch = clamp(run.pitch + (input.ly || 0), .05, 1.25);
    const sway = axis(input.x, .15), lever = axis(input.y, .35);
    if (run.course && (sway || lever)) run.course = null;   // a hand on the controls takes it back
    let want, rate = run.ease, arrived = null;
    if (run.course) {
      const dx = run.course.at.x - run.at.x, dz = run.course.at.z - run.at.z, left = Math.hypot(dx, dz);
      const err = angle(Math.atan2(-dx, -dz) - run.heading), swing = run.turn * 1.5 * dt;
      if (left > 30) run.heading = angle(run.heading + clamp(err, -swing, swing));
      const cruise = 1 + CRUISE * clamp((left - 500) / 1200, 0, 1);
      want = Math.min(run.max * cruise, left * .3 + 4) * Math.max(0, Math.cos(err)) ** 3;
      rate = 1.2;
      // Time spent facing the way without getting any nearer; coming about does not count.
      if (left < run.best - 5) { run.best = left; run.stall = 0; } else if (Math.abs(err) < .6) run.stall += dt;
      // Arrived, or as close as the orbit's clearances allow.
      if (left < 12 || run.stall > 15) { arrived = run.course.name; run.course = null; want = run.speed = run.throttle = 0; }
      else run.throttle = clamp(want / run.max, 0, 1);
    } else {
      run.heading = angle(run.heading - sway * run.turn * dt);
      run.throttle = clamp(run.throttle + lever * .7 * dt, REVERSE, 1);
      want = run.throttle * run.max * (boost() ? BOOST : 1);
    }
    run.speed += (want - run.speed) * (1 - Math.exp(-rate * dt));
    if (Math.abs(run.speed) < .05 && !want) run.speed = 0;
    run.blocked = advance(-Math.sin(run.heading) * run.speed * dt, -Math.cos(run.heading) * run.speed * dt);
    pose(run.at.x, run.at.z, run.heading);
    if (arrived) onArrive(arrived);
    return true;
  }
  function view(cam) {
    if (!run) return false;
    const L = run.berth.cap.length, d = L * .95 + 90, p = Math.cos(run.pitch), yaw = run.heading + run.yaw;
    look.set(run.home.x + run.at.x - run.from[0], run.home.y, run.home.z + run.at.z - run.from[1]).add(run.centre);
    cam.position.set(look.x + Math.sin(yaw) * p * d, look.y + Math.sin(run.pitch) * d, look.z + Math.cos(yaw) * p * d);
    cam.up.set(0, 1, 0); cam.lookAt(look);
    if (cam.near !== 1 || cam.far !== 130000 || cam.fov !== 62) { cam.near = 1; cam.far = 130000; cam.fov = 62; cam.updateProjectionMatrix(); }
    wrap(run.dust, cam.position);
    return true;
  }
  function readout() {
    if (!run) return null;
    let course = null;
    if (run.course) {
      const dx = run.course.at.x - run.at.x, dz = run.course.at.z - run.at.z;
      course = { id: run.course.id, name: run.course.name, distance: Math.hypot(dx, dz), bearing: -angle(Math.atan2(-dx, -dz) - run.heading) };
    }
    return { speed: Math.abs(run.speed), astern: run.speed < 0, throttle: run.throttle,
      heading: (Math.round(-run.heading * 180 / Math.PI) + 360) % 360, blocked: run.blocked, course };
  }
  function finish() {
    if (!run) return false;
    const { at, craft } = run;
    cancel();
    const moved = facility.moor(at.x, at.z);
    if (moved) {
      const to = facility.berth.cap.pos;
      for (const { v, p } of craft) { v.pos.set(p.x + to.x, p.y + to.y, p.z + to.z); settle(v); }
    }
    onDone(moved);
    return moved;
  }
  // Put the hull and its craft back where the saved ledger has them.
  function cancel() {
    if (!run) return;
    pose(run.from[0], run.from[1], 0);
    run.dust.removeFromParent(); run.dust.geometry.dispose(); run.dust.material.dispose();
    run = null;
  }
  return { start, step, view, finish, cancel, allStop, setCourse, destinations, readout,
    get active() { return !!run; }, get speed() { return run ? Math.abs(run.speed) : 0; },
    get offset() { return run ? [run.at.x, run.at.z] : null; }, range: CAPITAL_MOOR_RANGE };
}
