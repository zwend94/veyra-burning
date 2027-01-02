// Plays the Blender-authored clips (anim-data.js) over the procedural pose.
// It writes only the pelvis, spine, head and arms: feet, the person's position,
// collision, combat poses and timing stay with people.js and the game.
import { THREE, G, clamp, damp, lerp, smooth } from './core.js';
import { CHANNELS, CLIPS } from './anim-data.js';
import { workPose, WORK_RANGE } from './halden-work-data.js';

// Seconds to cross into a clip: unhurried between resting poses, quick into speech, gait and seat.
export const FADE = .45, FADES = { idle: .9, shift: .9, work: .9, civicIdle: .8, civicWork: .8 };
// Low, medium, high, ultra: how near the camera a person must be to perform. Low also holds frames and skips variety.
export const RANGE = [14, 24, 40, 60];
// Talk and idle styles for the recurring port cast. The wider street still uses the Halden set.
export const PERFORMERS = {
  odessa: 'named', marsh: 'named', brannik: 'host', tamsin: 'watch', deke: 'watch', ilse: 'watch',
  oriel: 'host', quellan: 'host', wenna: 'host',
};
export const CROWD_PLACES = { halden: 'civic' };
const SETS = {
  named: { idle: [['idle', 9], ['shift', 7], ['idle', 6], ['work', 12]], talk: ['talk', 'explain'], greet: 'greet', sit: 'sit', sitTalk: 'sitTalk', walk: 'walk' },
  watch: { idle: [['idle', 10], ['shift', 8]], talk: ['explain', 'talk'], greet: 'greet', walk: 'walk' },
  host: { idle: [['shift', 8], ['idle', 10]], talk: ['talk', 'explain'], greet: 'greet', walk: 'walk' },
  crew: { idle: [['civicIdle', 13]], talk: ['civicTalk'], greet: 'civicWave', walk: 'civicWalk', work: 'civicWork' },
  civic: { idle: [['civicIdle', 11], ['civicWork', 9]], talk: ['civicTalk'], greet: 'civicWave', walk: 'civicWalk' },
};
const N = CHANNELS.length, AT = Object.fromEntries(CHANNELS.map((c, i) => [c, i])), PHRASE = 6;
const eye = new THREE.Vector3(), quality = () => clamp(G.quality ?? 2, 0, 3);

// One blended stream of channels. A change of clip starts from whatever is on screen, so it cannot jump.
export function createTrack() {
  const value = new Float32Array(N), amount = new Float32Array(N), fromValue = new Float32Array(N), fromAmount = new Float32Array(N);
  let name = null, t = 0, fade = 1;
  return {
    value, amount, get clip() { return name; },
    reset() { name = null; amount.fill(0); },
    step(next, dt, phase = null, held = false) {
      if (next !== name) { fromValue.set(value); fromAmount.set(amount); fade = name === null || !(dt > 0) ? 1 : 0; name = next; t = 0; } else t += dt;
      fade = Math.min(1, fade + dt / (FADES[next] ?? FADE));
      const k = smooth(0, 1, fade), c = CLIPS[name], at = phase ?? t / c.s, f = (c.loop ? at - Math.floor(at) : clamp(at, 0, 1)) * c.n;
      const i = Math.min(Math.floor(f), c.loop ? c.n - 1 : c.n), j = c.loop ? (i + 1) % c.n : Math.min(i + 1, c.n), u = held ? 0 : f - i;
      for (let q = 0; q < N; q++) {
        const v = c.c[CHANNELS[q]];
        if (v === undefined) { value[q] = fromValue[q]; amount[q] = fromAmount[q] * (1 - k); continue; }
        const x = typeof v === 'number' ? v : lerp(v[i], v[j], u);
        value[q] = fromAmount[q] > 0 ? lerp(fromValue[q], x, k) : x; amount[q] = lerp(fromAmount[q], 1, k);
      }
    },
  };
}

// Chooses the clip from what the person is doing. Its clock is its own, so no layout stream is drawn from.
export function createDirector(kind, seed = 0) {
  const set = SETS[kind], cycle = set.idle.reduce((n, [, s]) => n + s, 0), greet = CLIPS[set.greet].s;
  let clock = seed % cycle, talked = -1;
  return function choose({ talk, sit, walk, work }, dt, plain = false) {
    clock = (clock + dt) % cycle; talked = talk ? talked < 0 ? 0 : talked + dt : -1;
    if (sit && set.sit) return talk ? set.sitTalk : set.sit;
    if (walk) return set.walk;
    if (talk) return !plain && talked < greet ? set.greet : set.talk[plain ? 0 : Math.floor(Math.max(0, talked - greet) / PHRASE) % set.talk.length];
    if (work && set.work) return set.work;
    if (plain) return set.idle[0][0];
    let left = clock; for (const [clip, s] of set.idle) if ((left -= s) < 0) return clip;
    return set.idle[0][0];
  };
}

// A named rig's performance, called by animatePerson between its free pose and its combat and aiming poses.
export function createPerformer(kind = 'named', seed = 0) {
  const track = createTrack(), choose = createDirector(kind, seed);
  let weight = 0, seen = null, last = 0, focus = 0;
  const mix = (o, k, q, a, sign = 1) => { const i = AT[q], w = a * track.amount[i]; if (w > 0) o[k] = lerp(o[k], sign * track.value[i], w); };
  return {
    track, get clip() { return weight > 0 ? track.clip : null; }, get weight() { return last; },
    apply(rig, s, st, dt) {
      const q = quality(), far = G.cam ? rig.getWorldPosition(eye).distanceTo(G.cam.position) : 0;
      // Hidden or unposed for a while: start afresh instead of blending from a stale pose.
      if (seen !== null && G.time - seen > .5) { track.reset(); weight = 0; seen = null; focus = 0; }
      const want = far < RANGE[q] * (weight > 0 ? 1.1 : 1) ? 1 : 0;
      weight = seen === null ? want : damp(weight, want, 5, dt); seen = G.time; if (weight < .002) weight = 0;
      const run = smooth(2.2, 4.8, Math.abs(st.v)), walk = st.move > .5 && !s.sit;
      const free = (1 - smooth(0, .3, st.dead)) * [st.aim, st.blade, st.block, st.stag, st.cast, st.sw, st.air, st.ride, run].reduce((n, v) => n * (1 - v), 1);
      last = weight * free; if (!weight) return;
      const phase = walk ? st.ph : null;
      track.step(choose({ talk: !!s.talk, sit: !!s.sit, walk }, dt, q === 0), dt, phase, q === 0);
      const j = rig.userData.j, a = last; if (!a) return;
      const hips = j.hips, py = AT.py; mix(hips.position, 'x', 'px', a); hips.position.y += track.value[py] * track.amount[py] * a * (1 - st.sit);
      mix(hips.rotation, 'y', 'ry', a); mix(hips.rotation, 'z', 'rz', a);
      mix(j.torso.rotation, 'x', 'tx', a); mix(j.torso.rotation, 'y', 'ty', a); mix(j.torso.rotation, 'z', 'tz', a);
      mix(j.head.rotation, 'x', 'hx', a); mix(j.head.rotation, 'y', 'hy', a); mix(j.head.rotation, 'z', 'hz', a);
      focus = damp(focus, s.talk ? clamp(s.lookYaw || 0, -.55, .55) : 0, 8, dt);
      j.head.rotation.y = lerp(j.head.rotation.y, focus, a * st.talk * .7);
      const hand = a * (j.gun.visible ? .25 : 1); // a drawn sidearm stays roughly where the gait carries it
      mix(j.armL.rotation, 'x', 'lax', a); mix(j.armL.rotation, 'y', 'lin', a, -1); mix(j.armL.rotation, 'z', 'lout', a); mix(j.foreL.rotation, 'x', 'lex', a);
      mix(j.armR.rotation, 'x', 'rax', hand); mix(j.armR.rotation, 'y', 'rin', hand); mix(j.armR.rotation, 'z', 'rout', hand, -1); mix(j.foreR.rotation, 'x', 'rex', hand);
    },
  };
}

// The crowd's hinge angles: [shoulder, elbow] left then right at 4..7, lean 8, head turn 9 (crowd.js posture).
const HINGE = [[4, AT.lax], [5, AT.lex], [6, AT.rax], [7, AT.rex], [8, AT.tx], [9, AT.hy]];
export function crowdPerform(place, a, pose, v, dt, far) {
  // A townsperson at a trade (halden-work.js) bends to it instead of idling; talk and harm come first.
  if (a.work) {
    const w = a.work; w.posed = !a.down && !(a.hurt > 0) && !(a.talk > 0) && far < WORK_RANGE;
    if (w.posed) { workPose(w.kind, w.t, w.stride, pose); a.strap = false; }
    w.arms.set(pose.subarray(4, 9)); return;
  }
  const crew = a.capitalDuty?.protected === true;
  const kind = crew ? 'crew' : CROWD_PLACES[place]; if (!kind) return;
  const q = quality(), busy = a.down || a.hurt > 0 || v > 3; let m = a.perf;
  if (!(far < RANGE[q] * (m?.weight > 0 ? 1.1 : 1))) { if (m) { m.weight = 0; m.track.reset(); } return; }
  m ??= a.perf = { track: createTrack(), choose: createDirector(kind, a.ph * 7), weight: busy ? 0 : 1, at: G.time };
  if (G.time - m.at > .5) { m.track.reset(); m.weight = busy ? 0 : 1; }
  m.at = G.time; m.weight = damp(m.weight, busy ? 0 : 1, 7, dt); if (m.weight < .002) return;
  const walk = v > .05;
  m.track.step(m.choose({ talk: a.talk > 0, walk, work: crew && !!a.capitalDuty.workstation }, dt, q === 0), dt, walk ? a.ph / (Math.PI * 2) - .25 : null, q === 0);
  // Hands already given to something (folded in a robe, on a satchel strap) stay there; the head and back still move.
  const held = a.talk > 0 ? 4 : a.robe && (a.kit?.stance ?? 0) & 1 ? 8 : a.strap ? 6 : 4; // arm slots below this keep the crowd's own pose
  for (const [p, c] of HINGE) if (p >= held) pose[p] = lerp(pose[p], m.track.value[c], m.weight * m.track.amount[c]);
}
