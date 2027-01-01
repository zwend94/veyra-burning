// Authored animation on the real rig: the Blender data fits the joints, clips blend without jumps,
// feet and combat poses are exactly the game's own, and the crowd layer is bounded.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
const tURL = new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:${JSON.stringify(tURL)},shortCircuit:true}:next(s,c)}`));
const noop = () => {}, ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }) }; globalThis.matchMedia = () => ({ matches: false }); globalThis.addEventListener = noop;
const { G, THREE } = await import('../js/core.js'), { makePerson, animatePerson, LOOKS } = await import('../js/people.js');
const { createPerformer, crowdPerform, createTrack, RANGE } = await import('../js/anim-player.js'), { CLIPS, CHANNELS, RIG, FPS } = await import('../js/anim-data.js');
const cam = new THREE.PerspectiveCamera(); cam.position.set(0, 1.6, 3); Object.assign(G, { cam, quality: 2, time: 0 });
const DT = 1 / 60, JOINTS = ['hips', 'torso', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const pair = () => [true, false].map(on => { const g = makePerson(LOOKS.odessa); g.userData.a.t = 0; if (on) g.userData.perform = createPerformer('named', 3); return g; });
const step = (rigs, s) => { G.time += DT; for (const g of rigs) animatePerson(g, s, DT); };
const at = (g, name, y = 0) => { g.updateMatrixWorld(true); return new THREE.Vector3(0, y, 0).applyMatrix4(g.userData.j[name].matrixWorld); };
const gap = (a, b, names = JOINTS) => Math.max(...names.map(n => Math.max(a.userData.j[n].quaternion.angleTo(b.userData.j[n].quaternion), a.userData.j[n].position.distanceTo(b.userData.j[n].position))));

// Duty clips use the same instanced channels as the civic crowd. A real
// workstation selects work, conversation takes priority and walking returns
// to locomotion, with no state retained beyond the distance budget.
{
  const crew = { capitalDuty: { protected: true, workstation: 'command-console' }, ph: .7, talk: 0 };
  const pose = new Float32Array(11);
  crowdPerform('owned-capital-berth', crew, pose, 0, 1 / 30, 4);
  assert.equal(crew.perf.track.clip, 'civicWork');
  crew.talk = 4;
  crowdPerform('owned-capital-berth', crew, pose, 0, 1 / 30, 4);
  assert.notEqual(crew.perf.track.clip, 'civicWork');
  crew.talk = 0;
  crowdPerform('owned-capital-berth', crew, pose, 0, 1 / 30, RANGE.at(-1) * 2);
  assert.equal(crew.perf.weight, 0);
  const [listener, reference] = [makePerson(LOOKS.odessa), makePerson(LOOKS.odessa)];
  for (const g of [listener, reference]) { g.userData.perform = createPerformer('watch', 1); g.userData.a.t = 0; }
  for (let i = 0; i < 60; i++) {
    animatePerson(listener, { talk: true, lookYaw: .6 }, DT);
    animatePerson(reference, { talk: true, lookYaw: 0 }, DT);
  }
  assert(listener.userData.j.head.rotation.y - reference.userData.j.head.rotation.y > .22);
  assert(gap(listener, reference, ['hips', 'legL', 'legR', 'footL', 'footR']) < .006);
}

// The rig the clips were authored on is the rig the game builds.
const [rig] = pair(), j = rig.userData.j, close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
close(j.foreL.position.y, -RIG.upper); close(j.shinL.position.y, -RIG.thigh); close(j.footL.position.y, -RIG.shin); close(j.head.position.y, RIG.headY); close(j.armL.position.x, RIG.shoulder * (rig.userData.look.build ?? 1));  // a look widens or narrows the shoulders only close(j.armL.position.y, RIG.shoulderY);
// Data: whole frames, finite, small angles, loops that close.
for (const [name, c] of Object.entries(CLIPS)) {
  assert.equal(c.n, Math.round(c.s * FPS), name);
  for (const [ch, v] of Object.entries(c.c)) {
    assert.ok(CHANNELS.includes(ch), name + ' ' + ch); const list = [].concat(v); if (Array.isArray(v)) assert.equal(v.length, c.n + (c.loop ? 0 : 1), name + ' ' + ch);
    assert.ok(list.every(x => Number.isFinite(x) && Math.abs(x) < 2.5), name + ' ' + ch);
    if (Array.isArray(v)) { const inner = Math.max(...v.slice(1).map((x, i) => Math.abs(x - v[i]))); if (c.loop) assert.ok(Math.abs(v[0] - v.at(-1)) <= inner + .002, `${name} ${ch} loop seam`); assert.ok(inner * FPS < 9, `${name} ${ch} too fast`); }
    if (ch === 'py') assert.ok(list.every(x => x <= 0 || name.startsWith('sit')), name + ' pelvis only dips when standing');
  }
}

// Converted clips: from a stated free licence, and shipped exactly as library.json holds them.
{ const lib = JSON.parse(readFileSync(new URL('../tools/animation/library.json', import.meta.url), 'utf8'));
  assert.equal(lib.source.license, 'CC0-1.0'); assert.ok(lib.source.url && Object.keys(lib.clips).length);
  for (const [name, { from, ...clip }] of Object.entries(lib.clips)) assert.deepEqual(CLIPS[name], clip, `${name} is not the converted ${from}: run author.py`); }

// A scripted life on the named rig, beside an identical rig without the layer.
const script = [['idle', 36, {}], ['greet and talk', 10, { talk: true }], ['idle again', 4, {}], ['walk', 4, { speed: 1.4 }], ['stop', 2, {}], ['run', 3, { speed: 5 }], ['sit', 5, { sit: true }], ['sit talking', 6, { sit: true, talk: true }], ['stand', 3, {}]];
const [a, b] = pair(), seen = new Set(), last = JOINTS.map(n => a.userData.j[n].quaternion.clone()), lastB = JOINTS.map(n => b.userData.j[n].quaternion.clone());
let turn = 0, turnB = 0, feet = 0, reach = 0, differs = 0;
for (const [label, seconds, s] of script) for (let i = 0; i < seconds * 60; i++) {
  step([a, b], s); const clip = a.userData.perform.clip; if (clip) seen.add(clip);
  JOINTS.forEach((n, k) => { turn = Math.max(turn, a.userData.j[n].quaternion.angleTo(last[k])); turnB = Math.max(turnB, b.userData.j[n].quaternion.angleTo(lastB[k])); last[k].copy(a.userData.j[n].quaternion); lastB[k].copy(b.userData.j[n].quaternion); });
  if (i % 6) continue;
  for (const S of ['L', 'R']) {
    feet = Math.max(feet, at(a, 'foot' + S).distanceTo(at(b, 'foot' + S)));
    // Clipping: the wrist stays outside the trunk (an ellipse round the spine, torso space).
    const hand = a.userData.j.torso.worldToLocal(at(a, 'fore' + S, -RIG.fore)); if (hand.y > .02 && hand.y < .5) reach = Math.max(reach, 1 - Math.hypot(hand.x / .15, hand.z / .11));
  }
  differs = Math.max(differs, gap(a, b, ['armL', 'armR', 'head', 'torso']));
  assert.equal(a.position.length(), 0, label + ': the performance never moves the person');
}
assert.deepEqual([...seen].sort(), ['explain', 'greet', 'idle', 'shift', 'sit', 'sitTalk', 'talk', 'walk', 'work']);
assert.ok(differs > .5, 'the authored poses are visible: ' + differs);
assert.ok(feet < .006, `feet stay where the gait solver puts them (${feet.toFixed(4)} m)`);
assert.ok(turn < Math.max(turnB * 1.15, .12), `no pose jumps between clips (${turn.toFixed(3)} rad a frame, procedural ${turnB.toFixed(3)})`);
assert.ok(reach <= 0, 'a wrist entered the trunk by ' + reach.toFixed(3));

// Combat and aiming are the game's own, to the last joint.
for (const s of [{ aim: 1 }, { blade: 1 }, { blade: 1, swing: { kind: 0, t: .4 } }, { dead: 1 }, { ride: true }, { air: true }]) {
  const [c, d] = pair(); for (let i = 0; i < 300; i++) step([c, d], s); assert.ok(gap(c, d) < 2e-3, JSON.stringify(s) + ' differs by ' + gap(c, d));
}
// Far from the camera nothing is sampled or changed; Low reaches less far and skips variety.
{ const [c, d] = pair(); cam.position.z = 100; for (let i = 0; i < 60; i++) step([c, d], {}); assert.ok(gap(c, d) < 1e-6 && c.userData.perform.clip === null);
  cam.position.z = 3; G.quality = 0; for (let i = 0; i < 60 * 30; i++) { step([c, d], {}); if (c.userData.perform.clip) assert.equal(c.userData.perform.clip, 'idle'); } assert.ok(RANGE[0] < RANGE[3]); G.quality = 2; }
// Hidden for a while, a rig comes back to a fresh pose and the same small state.
{ const [c, d] = pair(), track = c.userData.perform.track; for (let i = 0; i < 90; i++) step([c, d], { talk: true }); G.time += 30; step([c, d], {}); assert.equal(c.userData.perform.track, track); assert.equal(c.userData.perform.weight, 1); }
// A switch of clip starts from the pose on screen.
{ const t = createTrack(); for (let i = 0; i < 30; i++) t.step('talk', DT); const before = t.value.slice(); t.step('work', DT); t.value.forEach((v, i) => assert.ok(Math.abs(v - before[i]) < .03)); }

// Crowd: only the chosen place and only near; hinges only; one state per person; smooth through walking, talking, stopping and panic.
const person = o => ({ ph: 1, talk: 0, hurt: 0, down: 0, robe: false, kit: { stance: 0 }, ...o }), flat = () => Float32Array.from({ length: 11 }, () => 0);
{ const p = person(); crowdPerform('ashwater', p, flat(), 0, DT, 3); assert.equal(p.perf, undefined); crowdPerform('halden', p, flat(), 0, DT, 100); assert.equal(p.perf, undefined);
  const pose = flat(); crowdPerform('halden', p, pose, 0, DT, 3); const state = p.perf; assert.deepEqual([0, 1, 2, 3, 10].map(i => pose[i]), [0, 0, 0, 0, 0], 'legs and speech are left alone');
  let prev = pose.slice(), jump = 0;
  for (let i = 0; i < 2400; i++) {
    G.time += DT; const v = i < 600 ? 1.3 : i < 1200 ? 0 : i < 1800 ? 0 : 4; p.talk = i >= 1200 && i < 1800 ? 1 : 0; p.hurt = i > 2100 ? 1 : 0; p.ph += DT * v * 3.4;
    const q = flat(); crowdPerform('halden', p, q, v, DT, 3); if (i > 0) jump = Math.max(jump, ...[4, 5, 6, 7, 8, 9].map(k => Math.abs(q[k] - prev[k]))); prev = q;
  }
  assert.equal(p.perf, state); assert.ok(jump < .2, 'crowd arms jump ' + jump.toFixed(3));
  const strap = person({ strap: true }), q = flat(); q[4] = -.3; q[5] = -1.75; G.time += DT; crowdPerform('halden', strap, q, 0, DT, 3); assert.deepEqual([q[4], q[5]], [Math.fround(-.3), -1.75]);
}
console.log('ok: clips fit the rig and blend; feet, root and combat are unchanged; crowd layer bounded');
