// The conn of your own capital ship. A throttle lever that stays where it is put, a turning hull, an
// autopilot that steers to a chosen holding point, and motion dust so speed can be seen from outside.
// The ship is under way whether or not anyone stands at the wheel: letting go changes nothing but whose
// hands are free. capital-frame.js keeps the walkable deck in step with where the hull really is.
import { G, THREE, V3, clamp } from './core.js';
import { capitalSkipHulls } from './capital-roadmap.js';
import { CAPITAL_MOOR_RANGE, moorCapital } from './capital-state.js';
import { capitalPose, keepHelm, capitalCommand, capitalProfile } from './capital-command.js';
import { deck } from './capital-frame.js';
import * as viewport from './capital-viewport.js';

const SPEED = Object.freeze(Object.fromEntries(capitalSkipHulls().map(h => [h.id, h.unitsPerMinute])));
// Top speed follows the hull's skip-drive profile; longer hulls gather way and turn more slowly.
export const capitalHandling = (id, length) => {
  const ease = 1 / (1 + length / 250);
  return { max: 12 * SPEED[id], ease, turn: .05 + .45 * ease };
};
export const HELM_VIEWS = Object.freeze(['bridge', 'chase', 'tactical']);
const AXES = ['steer', 'attitude', 'thrusters'];
const X = V3(1, 0, 0), Z = V3(0, 0, 1);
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
export function createCapitalHelm({ facility, state = G, input, hit, held = () => false, boost = () => false, power = () => 1, pilot = () => null, calm = () => true, onDone = () => {}, onArrive = () => {} }) {
  let run = null, manned = false, mode = 'bridge', axes = 'steer', motes = null;
  const look = V3(), eye = V3(), aim = new THREE.Euler(0, 0, 0, 'YXZ');
  const turn = new THREE.Quaternion(), previous = new THREE.Quaternion();
  const correction = V3(), move = V3(), desired = V3(), forward = V3();
  const yaw = () => turn.setFromAxisAngle(UP, run.heading);
  const setAxes = () => (axes = AXES[(AXES.indexOf(axes) + 1) % AXES.length]);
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
      berth, home: cap.pos.clone(), from, at: V3(from[0], saved.y || 0, from[1]), heading: saved.h, attitude: new THREE.Quaternion(), motion: V3(), speed: 0, throttle: saved.t, yaw: 0, pitch: .3,
      gaze: { yaw: 0, pitch: .04 }, zoom: 1, centre: berth.centre || V3(), course: null, blocked: null, side: 1, stall: 0, best: Infinity,
    };
    refit();
    if (saved.q) run.attitude.fromArray(saved.q).normalize(); else run.attitude.copy(yaw());
    if (saved.h || saved.y || saved.q) pose();
    return run;
  }
  function start() {
    if (manned || !follow()) return false;
    manned = true; mode = 'bridge'; axes = 'steer'; run.yaw = 0; run.gaze.yaw = 0; run.gaze.pitch = .04;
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
  function pose(dt = 0) {
    const { centre, home, from, at, attitude } = run;
    const was = look.copy(deck.at);
    previous.copy(deck.q).invert();
    correction.copy(centre).applyQuaternion(attitude).sub(centre);
    deck.pose(home.x + at.x - from[0] - correction.x, home.y + at.y - correction.y,
      home.z + at.z - from[1] - correction.z, run.heading, attitude);
    if (dt > 0) {
      deck.vel.copy(deck.at).sub(was).divideScalar(dt);
      previous.premultiply(attitude);
      const length = Math.hypot(previous.x, previous.y, previous.z);
      const scale = length > 1e-7 ? 2 * Math.atan2(length, Math.abs(previous.w)) / (length * dt) * Math.sign(previous.w || 1) : 0;
      deck.tiltRate.set(previous.x * scale, 0, previous.z * scale);
      deck.swing = previous.y * scale;
    } else {
      deck.vel.set(0, 0, 0); deck.tiltRate.set(0, 0, 0); deck.swing = 0;
    }
    deck.drawCraft();
  }
  // Try the requested displacement, then skirt along the nearest clear side.
  function advance(dx, dy, dz) {
    if (!dx && !dy && !dz) return null;
    const why = facility.moorBlock(run.at.x + dx, run.at.z + dz, run.at.y + dy);
    if (!why) { run.at.add(move.set(dx, dy, dz)); return null; }
    if (dy && (dx || dz) && !facility.moorBlock(run.at.x + dx, run.at.z + dz, run.at.y)) {
      run.at.x += dx; run.at.z += dz; run.motion.y = 0; return why;
    }
    if (dx || dz) for (const side of [run.side, -run.side]) for (const a of [.35, .7, 1.05, 1.4, 1.65]) {
      const s = Math.sin(side * a), c = Math.cos(a), k = Math.max(c, .25);
      const x = run.at.x + (dx * c + dz * s) * k, z = run.at.z + (dz * c - dx * s) * k;
      if (!facility.moorBlock(x, z, run.at.y)) { run.at.set(x, run.at.y, z); run.side = side; return why; }
    }
    run.speed = 0;
    run.motion.set(0, 0, 0);
    return why;
  }
  // Holding point short of a facility, on the near side of it.
  function holding(target) {
    if (target.home) return V3();
    const anchor = V3(run.home.x - run.from[0], run.home.y, run.home.z - run.from[1]);
    const level = Number.isFinite(target.level) ? target.level : run.at.y;
    const c = V3().copy(target.pos).sub(anchor).setY(level), from = V3().copy(run.at).setY(level);
    const away = from.sub(c);
    if (away.lengthSq() < 1) away.set(0, 0, 1);
    away.setLength(target.r + run.berth.cap.r + 340);
    // Another hull may stand there: work round the facility to the nearest clear side.
    for (const a of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1, 2.7, -2.7]) {
      const at = V3().copy(away).applyAxisAngle(UP, a).add(c);
      if (!facility.moorBlock(at.x, at.z, at.y)) return at;
    }
    return c.add(away);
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
    let wheel=0;
    if (manned) {
      if (hit('act')) { input.takeThrottleWheel?.('capital');finish(); return true; }
      const stopped=hit('jump');if(stopped)allStop();
      wheel=input.takeThrottleWheel?.('capital')||0;if(stopped)wheel=0;
      if (hit('view')) setView();
      if (hit('flip')) setAxes();
      if (mode === 'bridge') { run.gaze.yaw = clamp(run.gaze.yaw - (input.lx || 0), -2.4, 2.4); run.gaze.pitch = clamp(run.gaze.pitch - (input.ly || 0), -.9, .9); }
      else { run.yaw -= input.lx || 0; run.pitch = clamp(run.pitch + (input.ly || 0), .05, 1.25); }
    }
    const orders = manned || run.course ? null : pilot();
    // A ship at rest with the lever home and no course costs nothing.
    if (!manned && !orders && !run.speed && !run.throttle && !run.course && !run.motion.lengthSq()) {
      if (deck.swing || deck.tiltRate.lengthSq() || deck.vel.lengthSq()) pose();
      return false;
    }
    const stickX = manned ? axis(input.x, .15) : 0, stickY = manned ? axis(input.y, .35) : 0;
    const sway = axes === 'steer' ? stickX : 0, lever = axes === 'steer' ? stickY : 0;
    const pitch = (manned ? Number(held('au')) - Number(held('ad')) : 0) + (axes === 'attitude' ? stickY : 0);
    const roll = (manned ? Number(held('al')) - Number(held('ar')) : 0) + (axes === 'attitude' ? -stickX : 0);
    const lateral = axes === 'thrusters' ? stickX : 0, vertical = axes === 'thrusters' ? stickY : 0;
    const drive = clamp(power(), 0, 1);
    if (run.course && (stickX || stickY || pitch || roll || wheel)) run.course = null;
    let want, rate = run.ease, arrived = null, elevation = 0;
    if (run.course) {
      const dx = run.course.at.x - run.at.x, dz = run.course.at.z - run.at.z, dy = run.course.at.y - run.at.y, left = Math.hypot(dx, dz);
      const err = angle(Math.atan2(-dx, -dz) - run.heading), swing = run.turn * 1.5 * dt * (.25 + .75 * drive);
      if (left > 30) run.heading = angle(run.heading + clamp(err, -swing, swing));
      const cruise = calm() ? 1 + CRUISE * clamp((left - 500) / 1200, 0, 1) : 1;
      want = Math.min(run.max * cruise * drive, left * .3 + 4) * Math.max(0, Math.cos(err)) ** 3;
      run.attitude.rotateTowards(yaw(), swing);
      elevation = clamp(dy, -run.max * drive * .4, run.max * drive * .4);
      rate = 1.2;
      // Time spent facing the way without getting any nearer; coming about does not count.
      const remaining = Math.hypot(left, dy);
      if (remaining < run.best - 5) { run.best = remaining; run.stall = 0; } else if (left < 30 || Math.abs(err) < .6) run.stall += dt;
      // Arrived, or as close as the orbit's clearances allow.
      if (left < 12 && Math.abs(dy) < 12 || run.stall > 15) { arrived = run.course.name; run.course = null; want = run.speed = run.throttle = 0; }
      else run.throttle = clamp(want / run.max, 0, 1);
    } else if (orders) {
      const flat = Math.hypot(orders.dx, orders.dz), stop = Math.max(80, run.berth.cap.r * .3), go = flat > stop;
      const err = angle((go ? Math.atan2(-orders.dx, -orders.dz) : orders.face ?? run.heading) - run.heading), swing = run.turn * dt * (.25 + .75 * drive);
      run.heading = angle(run.heading + clamp(err, -swing, swing));
      want = go ? run.max * drive * clamp(orders.want || 1, .2, 1.15) * clamp((flat - stop) / 380, .15, 1) * Math.max(.15, Math.cos(clamp(err, -1.5, 1.5))) : 0;
      run.throttle = clamp(want / run.max, 0, 1);
      run.attitude.rotateTowards(yaw(), swing);
      elevation = clamp(orders.dy || 0, -run.max * drive * .3, run.max * drive * .3);
    } else {
      const swing = run.turn * dt * (.25 + .75 * drive);
      if (sway) run.attitude.premultiply(turn.setFromAxisAngle(UP, -sway * swing));
      if (pitch) run.attitude.multiply(turn.setFromAxisAngle(X, clamp(pitch, -1, 1) * swing));
      if (roll) run.attitude.multiply(turn.setFromAxisAngle(Z, clamp(roll, -1, 1) * swing));
      run.attitude.normalize();
      forward.set(0, 0, -1).applyQuaternion(run.attitude);
      if (Math.hypot(forward.x, forward.z) > .01) run.heading = Math.atan2(-forward.x, -forward.z);
      run.throttle = clamp(run.throttle + lever * .7 * dt + wheel, REVERSE, 1);
      want = run.throttle * run.max * drive * (manned && boost() ? BOOST : 1);
    }
    run.speed += (want - run.speed) * (1 - Math.exp(-rate * dt));
    if (Math.abs(run.speed) < .05 && !want) run.speed = 0;
    desired.set(lateral * run.max * drive * .4, vertical * run.max * drive * .4, -run.speed)
      .applyQuaternion(run.attitude);
    desired.y += elevation;
    run.motion.lerp(desired, 1 - Math.exp(-(rate * 2) * dt));
    if (run.motion.lengthSq() < .0025 && desired.lengthSq() < .0025) run.motion.set(0, 0, 0);
    run.blocked = advance(run.motion.x * dt, run.motion.y * dt, run.motion.z * dt);
    pose(dt);
    if (arrived) onArrive(arrived);
    return manned;
  }
  // From the bridge the eye is on the deck and carried with it; the other two stand in open space.
  function view(cam) {
    if (!manned) { deck.free = false; return false; }
    const L = run.berth.cap.length, near = mode === 'bridge' ? .2 : 1, fov = mode === 'bridge' ? 70 : 62;
    deck.free = mode !== 'bridge';
    if (mode === 'bridge') {
      // The eye and seat share the physical captain's-station contract. Keep
      // the legacy pane position for old, unconverted berth definitions.
      const station = run.station ||= viewport.captainHelmPose?.(run.berth);
      if (station) cam.position.copy(station.eye);
      else {
        const spot = run.berth.pl.spots.briefCapitalHelm, glass = run.glass ||= viewport.bridgeGlass(run.berth), base = run.berth.cap.pos;
        if (glass) cam.position.set(base.x + glass.x, base.y + glass.y - glass.h / 2 + .9, Math.min(spot.z, base.z + glass.z + 9)); else cam.position.set(spot.x, spot.y + 1.9, spot.z);
      }
      cam.quaternion.setFromEuler(aim.set(run.gaze.pitch, run.gaze.yaw, 0));
    } else {
      look.copy(run.centre).applyQuaternion(deck.q).add(deck.at);
      if (mode === 'tactical') {
        const h = (L * 2.4 + 2400) * run.zoom; eye.set(Math.sin(run.heading + run.yaw) * h * .42, h, Math.cos(run.heading + run.yaw) * h * .42).add(look);
      } else {
        const d = (L * .95 + 90) * run.zoom, p = Math.cos(run.pitch);
        eye.set(Math.sin(run.yaw) * p * d, Math.sin(run.pitch) * d, Math.cos(run.yaw) * p * d)
          .applyQuaternion(deck.q).add(look);
      }
      cam.position.copy(eye); cam.up.copy(UP);
      if (mode === 'chase') cam.up.applyQuaternion(deck.q);
      cam.lookAt(look);
      cam.up.copy(UP);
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
      heading: (Math.round(-run.heading * 180 / Math.PI) + 360) % 360, blocked: run.blocked, course, view: mode, axes, altitude: run.at.y };
  }
  // The ledger follows the ship: where it is, which way it points and where the lever stands.
  function keep() {
    if (!run || facility.berth !== run.berth) return false;
    const tilt = Math.abs(run.attitude.x) > 1e-6 || Math.abs(run.attitude.z) > 1e-6;
    if (!moorCapital(state, run.at.x, run.at.z)) return false;
    return keepHelm(state, run.heading, run.course ? 0 : run.throttle, { y: run.at.y, q: tilt ? run.attitude.toArray() : undefined });
  }
  function release() {
    manned = false; deck.free = false;
    if (motes) { motes.removeFromParent(); motes.geometry.dispose(); motes.material.dispose(); motes = null; }
  }
  // Hand the wheel to the watch. Position, heading, way and course all stay exactly as they are.
  function finish() {
    if (!manned) return false;
    if(!run||facility.berth!==run.berth||state.zone!==run.berth.pl.zone){release();onDone(false,true);return false;}
    const kept = keep();
    release(); onDone(kept);
    return kept;
  }
  function clear() { release(); run = null; }
  // Put the hull and its craft back where the saved ledger has them.
  function cancel() {
    if (!run) return;
    if (facility.berth === run.berth) {
      run.at.set(run.from[0], 0, run.from[1]); run.heading = 0; run.attitude.identity(); pose();
    }
    clear();
  }
  return { refit, start, step, view, finish, cancel, keep, allStop, setCourse, destinations, readout, setView, setAxes,
    zoom(k) { if (run) run.zoom = clamp(run.zoom * k, .5, 2.2); },
    get active() { return manned; }, get mode() { return mode; }, get speed() { return run ? Math.abs(run.speed) : 0; }, get underWay() { return !!run && (!!run.speed || !!run.throttle || !!run.course || !!run.motion.lengthSq()); },
    get offset() { return run ? [run.at.x, run.at.z] : null; }, get heading() { return run?.heading ?? 0; }, range: CAPITAL_MOOR_RANGE };
}
