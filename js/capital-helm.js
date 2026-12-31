// The conn of your own capital ship. A throttle lever that stays where it is put, a turning hull, an
// autopilot that steers to a chosen holding point, and motion dust so speed can be seen from outside.
// The ship is under way whether or not anyone stands at the wheel: letting go changes nothing but whose
// hands are free. capital-frame.js keeps the walkable deck in step with where the hull really is.
import { G, THREE, V3, clamp } from './core.js';
import { capitalSkipHulls } from './capital-roadmap.js';
import { CAPITAL_MOOR_RANGE, moorCapital } from './capital-state.js';
import { capitalPose, keepHelm, capitalCommand, capitalProfile } from './capital-command.js';
import { deck } from './capital-frame.js';
import { bridgeGlass } from './capital-viewport.js';

const SPEED = Object.freeze(Object.fromEntries(capitalSkipHulls().map(h => [h.id, h.unitsPerMinute])));
// Top speed follows the hull's skip-drive profile; longer hulls gather way and turn more slowly.
export const capitalHandling = (id, length) => {
  const ease = 1 / (1 + length / 250);
  return { max: 12 * SPEED[id], ease, turn: .05 + .45 * ease };
};
export const HELM_VIEWS = Object.freeze(['bridge', 'chase', 'tactical']);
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

// power(): the share of the drives still working; a fight can take it to nothing.
// calm(): false in a fight, when a set course is run at ordinary speed.
// pilot(): where the fleet's orders send her while nobody is at the wheel: { dx, dz, want, face } or null.
export function createCapitalHelm({ facility, state = G, input, hit, boost = () => false, power = () => 1, pilot = () => null, calm = () => true, onDone = () => {}, onArrive = () => {} }) {
  let run = null, manned = false, mode = 'bridge', motes = null;
  const look = V3(), eye = V3(), aim = new THREE.Euler(0, 0, 0, 'YXZ');
  // Motion belongs to the mounted berth, not to the pilot. A saved heading and lever are taken up again.
  // Drives and armour change how she handles, also when they are fitted while she lies at a yard.
  function refit() {
    if (!run) return;
    const { cap, id } = run.berth, kit = capitalProfile(id, capitalCommand(state).hulls?.[id]?.mods, cap.length), drive = capitalHandling(id, cap.length);
    run.max = drive.max * kit.speed; run.ease = drive.ease * kit.speed; run.turn = drive.turn * kit.turn;
  }
  function follow() {
    const { berth } = facility;
    if (run?.berth === berth) return run;
    clear();
    if (!berth) return null;
    const { cap } = berth, from = berth.mooring || [0, 0], saved = capitalPose(state);
    run = {
      berth, home: cap.pos.clone(), from, at: V3(from[0], 0, from[1]), heading: saved.h, speed: 0, throttle: saved.t, yaw: 0, pitch: .3,
      gaze: { yaw: 0, pitch: .04 }, zoom: 1, centre: berth.centre || V3(), course: null, blocked: null, side: 1, stall: 0, best: Infinity,
    };
    refit();
    if (saved.h) pose(run.at.x, run.at.z, run.heading);
    return run;
  }
  function start() {
    if (manned || !follow()) return false;
    manned = true; run.yaw = 0; run.gaze.yaw = 0; run.gaze.pitch = .04;
    motes = dust(); motes.visible = mode !== 'bridge';
    run.berth.cap.group.parent?.add(motes);
    return true;
  }
  function setView(next) {
    mode = HELM_VIEWS.includes(next) ? next : HELM_VIEWS[(HELM_VIEWS.indexOf(mode) + 1) % HELM_VIEWS.length];
    if (motes) motes.visible = mode !== 'bridge';
    return mode;
  }
  // The hull turns about its own middle, so `at` stays the mooring it would leave behind.
  function pose(x, z, heading, dt = 0) {
    const { centre: c, home, from } = run, s = Math.sin(heading), k = Math.cos(heading), was = look.copy(deck.at), turned = angle(heading - deck.heading);
    deck.pose(home.x + x - from[0] + c.x - (c.x * k + c.z * s), home.y, home.z + z - from[1] + c.z - (c.z * k - c.x * s), heading);
    if (dt > 0) { deck.vel.copy(deck.at).sub(was).divideScalar(dt); deck.swing = turned / dt; } else { deck.vel.set(0, 0, 0); deck.swing = 0; }
    deck.drawCraft();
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
  const destinations = () => (follow() ? facility.courses() : []);
  function setCourse(id) {
    if (!follow()) return false;
    const target = id && facility.courses().find(c => c.id === id);
    run.course = target ? { id: target.id, name: target.name, at: holding(target) } : null;
    run.stall = 0; run.best = Infinity;
    if (!run.course) run.throttle = 0;
    return !!run.course;
  }
  const allStop = () => { if (run) { run.throttle = 0; run.course = null; } };
  // Every frame, at the wheel or not. True while somebody is at it.
  function step(dt) {
    const lost = manned && (facility.berth !== run?.berth || state.zone !== run.berth.pl.zone || state.player?.alive === false);
    if (lost) { if (facility.berth === run?.berth) { allStop(); keep(); } release(); onDone(false, true); }
    if (!follow() || state.zone !== run.berth.pl.zone) return false;
    if (manned) {
      if (hit('act')) { finish(); return true; }
      if (hit('jump')) allStop();
      if (hit('view')) setView();
      if (mode === 'bridge') { run.gaze.yaw = clamp(run.gaze.yaw - (input.lx || 0), -2.4, 2.4); run.gaze.pitch = clamp(run.gaze.pitch - (input.ly || 0), -.9, .9); }
      else { run.yaw -= input.lx || 0; run.pitch = clamp(run.pitch + (input.ly || 0), .05, 1.25); }
    }
    const orders = manned || run.course ? null : pilot();
    // A ship at rest with the lever home and no course costs nothing.
    if (!manned && !orders && !run.speed && !run.throttle && !run.course) { if (deck.swing || deck.vel.lengthSq()) pose(run.at.x, run.at.z, run.heading); return false; }
    const sway = manned ? axis(input.x, .15) : 0, lever = manned ? axis(input.y, .35) : 0, drive = clamp(power(), 0, 1);
    if (run.course && (sway || lever)) run.course = null;   // a hand on the controls takes it back
    let want, rate = run.ease, arrived = null;
    if (run.course) {
      const dx = run.course.at.x - run.at.x, dz = run.course.at.z - run.at.z, left = Math.hypot(dx, dz);
      const err = angle(Math.atan2(-dx, -dz) - run.heading), swing = run.turn * 1.5 * dt * (.25 + .75 * drive);
      if (left > 30) run.heading = angle(run.heading + clamp(err, -swing, swing));
      const cruise = calm() ? 1 + CRUISE * clamp((left - 500) / 1200, 0, 1) : 1;
      want = Math.min(run.max * cruise * drive, left * .3 + 4) * Math.max(0, Math.cos(err)) ** 3;
      rate = 1.2;
      // Time spent facing the way without getting any nearer; coming about does not count.
      if (left < run.best - 5) { run.best = left; run.stall = 0; } else if (Math.abs(err) < .6) run.stall += dt;
      // Arrived, or as close as the orbit's clearances allow.
      if (left < 12 || run.stall > 15) { arrived = run.course.name; run.course = null; want = run.speed = run.throttle = 0; }
      else run.throttle = clamp(want / run.max, 0, 1);
    } else if (orders) {
      const flat = Math.hypot(orders.dx, orders.dz), stop = Math.max(80, run.berth.cap.r * .3), go = flat > stop;
      const err = angle((go ? Math.atan2(-orders.dx, -orders.dz) : orders.face ?? run.heading) - run.heading), swing = run.turn * dt * (.25 + .75 * drive);
      run.heading = angle(run.heading + clamp(err, -swing, swing));
      want = go ? run.max * drive * clamp(orders.want || 1, .2, 1.15) * clamp((flat - stop) / 380, .15, 1) * Math.max(.15, Math.cos(clamp(err, -1.5, 1.5))) : 0;
      run.throttle = clamp(want / run.max, 0, 1);
    } else {
      run.heading = angle(run.heading - sway * run.turn * dt * (.25 + .75 * drive));
      run.throttle = clamp(run.throttle + lever * .7 * dt, REVERSE, 1);
      want = run.throttle * run.max * drive * (manned && boost() ? BOOST : 1);
    }
    run.speed += (want - run.speed) * (1 - Math.exp(-rate * dt));
    if (Math.abs(run.speed) < .05 && !want) run.speed = 0;
    run.blocked = advance(-Math.sin(run.heading) * run.speed * dt, -Math.cos(run.heading) * run.speed * dt);
    pose(run.at.x, run.at.z, run.heading, dt);
    if (arrived) onArrive(arrived);
    return manned;
  }
  // From the bridge the eye is on the deck and carried with it; the other two stand in open space.
  function view(cam) {
    if (!manned) { deck.free = false; return false; }
    const L = run.berth.cap.length, near = mode === 'bridge' ? .2 : 1, fov = mode === 'bridge' ? 70 : 62;
    deck.free = mode !== 'bridge';
    if (mode === 'bridge') {
      const spot = run.berth.pl.spots.briefCapitalHelm;
      // The conning position: at the forward glass, eye just over its sill.
      const glass = run.glass ||= bridgeGlass(run.berth), base = run.berth.cap.pos;
      if (glass) cam.position.set(base.x + glass.x, base.y + glass.y - glass.h / 2 + .9, Math.min(spot.z, base.z + glass.z + 9)); else cam.position.set(spot.x, spot.y + 1.9, spot.z);
      cam.quaternion.setFromEuler(aim.set(run.gaze.pitch, run.gaze.yaw, 0));
    } else {
      look.copy(run.centre).applyQuaternion(deck.q).add(deck.at);
      if (mode === 'tactical') {
        const h = (L * 2.4 + 2400) * run.zoom; eye.set(Math.sin(run.heading + run.yaw) * h * .42, h, Math.cos(run.heading + run.yaw) * h * .42).add(look);
      } else {
        const d = (L * .95 + 90) * run.zoom, p = Math.cos(run.pitch), yaw = run.heading + run.yaw;
        eye.set(look.x + Math.sin(yaw) * p * d, look.y + Math.sin(run.pitch) * d, look.z + Math.cos(yaw) * p * d);
      }
      cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(look);
      wrap(motes, cam.position);
    }
    if (cam.near !== near || cam.far !== 130000 || cam.fov !== fov) { cam.near = near; cam.far = 130000; cam.fov = fov; cam.updateProjectionMatrix(); }
    return true;
  }
  function readout() {
    if (!follow()) return null;
    let course = null;
    if (run.course) {
      const dx = run.course.at.x - run.at.x, dz = run.course.at.z - run.at.z;
      course = { id: run.course.id, name: run.course.name, distance: Math.hypot(dx, dz), bearing: -angle(Math.atan2(-dx, -dz) - run.heading) };
    }
    return { speed: Math.abs(run.speed), astern: run.speed < 0, throttle: run.throttle,
      heading: (Math.round(-run.heading * 180 / Math.PI) + 360) % 360, blocked: run.blocked, course, view: mode };
  }
  // The ledger follows the ship: where it is, which way it points and where the lever stands.
  function keep() {
    if (!run || facility.berth !== run.berth) return false;
    keepHelm(state, run.heading, run.course ? 0 : run.throttle);
    return moorCapital(state, run.at.x, run.at.z);
  }
  function release() {
    manned = false; deck.free = false;
    if (motes) { motes.removeFromParent(); motes.geometry.dispose(); motes.material.dispose(); motes = null; }
  }
  // Hand the wheel to the watch. Position, heading, way and course all stay exactly as they are.
  function finish() {
    if (!manned) return false;
    const kept = keep();
    release(); onDone(kept);
    return kept;
  }
  function clear() { release(); run = null; }
  // Put the hull and its craft back where the saved ledger has them.
  function cancel() {
    if (!run) return;
    if (facility.berth === run.berth) pose(run.from[0], run.from[1], 0);
    clear();
  }
  return { refit, start, step, view, finish, cancel, keep, allStop, setCourse, destinations, readout, setView,
    zoom(k) { if (run) run.zoom = clamp(run.zoom * k, .5, 2.2); },
    get active() { return manned; }, get mode() { return mode; }, get speed() { return run ? Math.abs(run.speed) : 0; }, get underWay() { return !!run && (!!run.speed || !!run.throttle || !!run.course); },
    get offset() { return run ? [run.at.x, run.at.z] : null; }, get heading() { return run?.heading ?? 0; }, range: CAPITAL_MOOR_RANGE };
}
