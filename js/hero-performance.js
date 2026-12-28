// Restrained, procedural acting for the close-up character: breathing, blinks,
// small eye and head movement, a quiet jaw while speaking and two gestures.
// The model's bones rest with no rotation, so every angle here is relative to
// the authored pose. Pure function of time: a skipped or replayed shot matches.
import * as T from './vendor/three/build/three.module.min.js';

const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = t => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function createPerformance(hero) {
  const b = hero.bones, q = new T.Quaternion(), local = new T.Vector3();
  const add = (bone, axis, angle) => { if (bone && angle) bone.quaternion.multiply(q.setFromAxisAngle(axis, angle)); };
  const forearmAxis = b['hand.R'].position.clone().normalize();
  const fingers = Object.values(b).filter(n => n.userData.curl);
  const jawAxis = X;
  let held = 0, last = 'rest', from = 0, gesture = 'rest';

  // state: {speaking, gesture:'rest'|'consult'|'offer', look:Vector3 in world space, still}
  function update(t, state = {}) {
    const still = !!state.still, want = state.gesture ?? 'rest';
    if (want !== gesture) { last = gesture; from = held; gesture = want; }
    held = t;
    for (const bone of Object.values(b)) bone.quaternion.identity();

    const breath = still ? 0 : Math.sin(t * Math.PI * 2 / 4.3);
    add(b.spine, X, -.004 * breath); add(b.chest, X, -.013 * breath);
    for (const [s, side] of [['L', 1], ['R', -1]]) add(b['clavicle.' + s], Z, side * .016 * breath);
    add(b.neck, X, .008 * breath);
    if (!still) { add(b.spine, Z, .006 * Math.sin(t * .41)); add(b.chest, Y, .01 * Math.sin(t * .29 + 1)); }

    // Head turns part of the way toward what he is addressing; the eyes finish.
    let yaw = 0, pitch = 0;
    if (state.look) {
      hero.scene.updateWorldMatrix(true, false);
      local.copy(state.look); hero.scene.worldToLocal(local);
      local.y -= b.head.getWorldPosition(new T.Vector3()).y - hero.scene.getWorldPosition(new T.Vector3()).y;
      yaw = clamp(Math.atan2(local.x, local.z), -.7, .7);
      pitch = clamp(-Math.atan2(local.y - .03, Math.hypot(local.x, local.z)), -.35, .4);
    }
    const talking = !still && state.speaking;
    const phrase = talking ? .55 + .45 * Math.sin(t * 1.9) : 0;
    const drift = still ? 0 : .022 * Math.sin(t * .37) + .012 * Math.sin(t * .91 + 2);
    add(b.neck, Y, yaw * .1);
    add(b.head, Y, yaw * .24 + drift);
    add(b.head, X, pitch * .42 + (still ? 0 : .007 * Math.sin(t * .53)) + phrase * .02 * Math.sin(t * 3.1));
    add(b.head, Z, still ? 0 : .008 * Math.sin(t * .31 + .6));

    const beat = Math.floor(t / 1.7), dart = still ? 0 : 1;
    const eyeYaw = clamp(yaw * .55, -.3, .3) + dart * (hash(beat) - .5) * .07;
    const eyePitch = clamp(pitch * .35, -.12, .14) + dart * (hash(beat + 41) - .5) * .035;
    for (const s of ['L', 'R']) { add(b['eye.' + s], Y, eyeYaw); add(b['eye.' + s], X, eyePitch); }

    // Blink every few seconds, never on a fixed beat.
    const slot = Math.floor(t / 3.4), at = slot * 3.4 + .7 + hash(slot + 7) * 2.2, d = (t - at) / .17;
    const blink = !still && d > 0 && d < 1 ? Math.sin(d * Math.PI) : 0;
    for (const s of ['L', 'R']) add(b['lid.' + s], X, blink * .5 + Math.max(0, eyePitch) * .6);

    if (talking) add(b.jaw, jawAxis, Math.max(0, Math.sin(t * 11.3) * .6 + Math.sin(t * 6.7 + 1) * .4) * .05);

    // Gestures ease from the previous pose over most of a second.
    const k = still ? 1 : ease((t - from) / .9);
    const amount = name => (gesture === name ? k : 0) + (last === name && gesture !== name ? 1 - k : 0);
    const offer = amount('offer'), consult = amount('consult');
    const lift = offer + consult * .55;
    if (lift) {
      // His right hand comes forward, palm up, holding out the other copy.
      add(b['upperarm.R'], X, -.2 * offer - .1 * consult);
      add(b['upperarm.R'], Z, -.02 * lift);
      add(b['forearm.R'], X, -1.05 * offer - .62 * consult - (talking ? .035 * consult * Math.sin(t * 2.3) : 0));
      add(b['forearm.R'], forearmAxis, 1.15 * offer + .55 * consult);
      add(b['hand.R'], forearmAxis, .35 * offer + .15 * consult);
    }
    for (const f of fingers) {
      const right = f.name.endsWith('.R'), open = right ? offer * -.11 + consult * -.05 : 0;
      add(f, f.userData.curl, open + (still ? 0 : .012 * Math.sin(t * .8 + (right ? 1 : 0))));
    }
  }
  return { update, reset() { held = from = 0; gesture = last = 'rest'; } };
}
