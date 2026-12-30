// Skinned hero figures. A look with `model` keeps its ordinary rig: the same
// joints, poses, blade and collision. Once its model has streamed in through the
// shared asset library, the joints drive that model instead of the built-in parts,
// which stay in place as the immediate and failed-load figure.
import { THREE, G, clamp, damp, smooth } from './core.js';
import { acquireAsset, assetManifest } from './asset-library.js';
import { characterManifest } from './character-shard.js';
import { ASSET_QUALITY, compatibleQualityAsset, qualityAssetId } from './asset-quality.js';
import { setFigureDresser } from './people.js';

const TIERS = ['low', 'medium', 'high', 'ultra'], RECHECK = .5, RETRY = 8, WARM_MS = 3000, HIDDEN_MS = 10000, IDENTITY = new THREE.Matrix4();
const eye = new THREE.Vector3(), dir = new THREE.Vector3(), JOINT = /^(?:hips|torso|head|(?:arm|fore|leg|shin|foot)[LR])$/;
// Resting faces: added to every expression, never past a full morph.
const TEMPER = { 'lord-malek': { browDown: .16, press: .10 } };
const POSES = { blink: { blinkL: 1, blinkR: 1 }, open: { open: .75, wide: .1 }, smile: { smile: .8, browUp: .25 }, round: { round: 1, open: .25 }, frown: { frown: .8, browDown: .7 } };

async function resolve(id, wanted) {
  await characterManifest();
  if (wanted === id) return id;
  const list = await assetManifest(), base = list.find(a => a.id === id), variant = list.find(a => a.id === wanted);
  return compatibleQualityAsset(base, variant) ? wanted : id;
}

// Colours a look may change, in the order of the recipe's `tint` list (the slot
// number rides in the vertex alpha), against the colours the model was made in.
const TINT = { carnivorous: { skin: 0xc48a64, hair: 0x231a16, slots: [['coat', 0xa63f27], ['coat2', 0x3b3a40], ['scarf', 0xd8c9a6], ['trousers', 0x3a3d47], ['boot', 0x3d2c22]] } };
const ratio = (now, made) => { const a = new THREE.Color(now), b = new THREE.Color(made); return a.setRGB(a.r / b.r, a.g / b.g, a.b / b.b); };
function recolour(look) {
  const map = TINT[look.model]; if (!map) return null;
  const slots = map.slots.map(([k, made]) => look[k] === undefined || look[k] === made ? new THREE.Color(1, 1, 1) : ratio(look[k], made)), dyed = slots.some(c => c.getHex() !== 0xffffff);
  while (slots.length < 8) slots.push(new THREE.Color(1, 1, 1));
  return material => {
    const own = (k) => { const m = material.clone(); if (look[k] !== undefined) m.color.copy(ratio(look[k], map[k])); return m; };
    if (material.name === 'skin' || material.name === 'hair') return look[material.name] === map[material.name] ? null : own(material.name);
    if (!dyed || !/cloth|leather/.test(material.name)) return null;
    const m = own(''); m.onBeforeCompile = s => {
      s.uniforms.figureTint = { value: slots };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 figureTint[8];').replace('#include <color_vertex>', '#include <color_vertex>\nint figureSlot = int((1. - color.a) * 15. + .5); if (figureSlot > 0) vColor.rgb *= figureTint[figureSlot - 1];');
    };
    m.customProgramCacheKey = () => 'figure-tint'; return m;
  };
}

// Rebinds one leased model to a rig's joints; the lease keeps ownership of
// geometry, maps and materials, this keeps the skeleton and any hologram copies.
function wear(rig, lease) {
  const { j } = rig.userData, root = rig.children[0], meshes = [], extra = {}, own = [];
  lease.scene.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  if (!meshes.length) throw new Error('Character model has no skinned mesh');
  const source = meshes[0].skeleton, bones = source.bones.map(b => {
    if (JOINT.test(b.name)) return j[b.name];
    const parent = j[b.parent?.name]; if (!parent) throw new Error('Character model joint: ' + b.name);
    const o = extra[b.name] = new THREE.Object3D(); o.name = b.name; o.position.copy(b.position); o.quaternion.copy(b.quaternion); parent.add(o); return o;
  });
  const skeleton = new THREE.Skeleton(bones, source.boneInverses.map(m => m.clone())), holo = rig.userData.hologram, dye = holo ? null : recolour(rig.userData.look), dyed = new Map();
  rig.updateWorldMatrix(true, true);
  for (const m of meshes) {
    m.removeFromParent(); m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1); root.add(m); m.updateMatrixWorld(true);
    m.bind(skeleton, IDENTITY); m.castShadow = m.receiveShadow = !holo; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.5);
    if (holo) { m.material = new THREE.MeshBasicMaterial({ vertexColors: true, map: m.material.map, color: holo.color, opacity: holo.opacity, transparent: true }); own.push(m.material); }
  }
  if (dye) for (const m of meshes) {
    if (!dyed.has(m.material)) { const c = dye(m.material); dyed.set(m.material, c); if (c) own.push(c); }
    m.material = dyed.get(m.material) || m.material;
  }
  return {
    meshes, extra, faces: meshes.filter(m => m.morphTargetDictionary),
    // One rig often hands over to another of the same person (visitor to duellist),
    // so the model stays warm for a moment instead of loading twice.
    remove() { for (const m of meshes) m.removeFromParent(); for (const k in extra) extra[k].removeFromParent(); skeleton.dispose(); own.forEach(m => m.dispose()); setTimeout(() => lease.release(), WARM_MS); },
  };
}

const shown = o => { while (o.parent && o.visible) o = o.parent; return o.visible && !!o.isScene; };
// The player steps in and out of vehicles, so that model is never put away.
const KEPT = new Set(['carnivorous']);

function dress(rig) {
  const ud = rig.userData, { j, look } = ud, id = look.model; if (!ASSET_QUALITY[id]) return null;
  const parts = Object.keys(j).filter(k => JOINT.test(k)).flatMap(k => j[k].children.filter(c => c.isMesh)), temper = TEMPER[id] || {}, value = {};
  let worn = null, asset = null, target = null, abort = null, gone = false, wait = 0, pose = null, blink = 1.5 + Math.random() * 2, dart = 0, gazeX = 0, gazeY = 0, seen = 0, watch = 0;
  const show = on => { for (const p of parts) p.visible = on; };
  // Someone left behind is hidden and no longer updated, so a timer puts their
  // model away; the next update after they are back in view asks for it again.
  function putAway() {
    watch = 0; if (gone || !worn && !abort) return;
    if (!shown(rig) && performance.now() - seen >= HIDDEN_MS) { abort?.abort(); abort = null; worn?.remove(); worn = asset = target = null; wait = 0; show(true); }
    else watch = setTimeout(putAway, HIDDEN_MS / 4);
  }
  function request(wanted) {
    if (!KEPT.has(id)) watch ||= setTimeout(putAway, HIDDEN_MS);
    abort?.abort(); const mine = abort = new AbortController(); target = wanted;
    void (async () => {
      let lease = null;
      try {
        const name = await resolve(id, wanted); if (mine.signal.aborted) return;
        if (name !== asset) {
          lease = await acquireAsset(name, { signal: mine.signal });
          if (gone || mine.signal.aborted) { lease.release(); return; }
          const next = wear(rig, lease); worn?.remove(); worn = next; asset = name; show(false);
        }
      } catch { // the figure already on screen stays; ask again in a while
        if (lease && worn?.lease !== lease) lease.release();
        if (!gone && abort === mine) { target = asset; wait = RETRY; }
      }
      finally { if (abort === mine) abort = null; }
    })();
  }
  const figure = {
    get asset() { return asset; }, get tier() { return asset && (TIERS.find(t => asset === `${id}-${t}`) || 'low'); }, get active() { return !!worn; }, get meshes() { return worn?.meshes ?? []; },
    // Holds one named expression, for close-ups and tests; null returns to acting.
    pose(name) { pose = POSES[name] || null; if (pose) for (const k in value) value[k] = 0; },
    update(st, dt) {
      if (gone) return; seen = performance.now();
      if (dt > 0 && (wait -= dt) <= 0) { // a rig is posed once before it is placed; wait for a real frame
        wait = RECHECK; rig.getWorldPosition(eye); const d = G.cam ? eye.distanceTo(G.cam.position) : 0, wanted = qualityAssetId(id, G.quality, d, target || id);
        if (wanted !== target) request(wanted);
      }
      if (!worn) return;
      act(st, dt);
    },
    release() { if (gone) return; gone = true; clearTimeout(watch); abort?.abort(); worn?.remove(); worn = null; show(true); if (ud.figure === figure) delete ud.figure; },
  };
  function act(st, dt) {
    const dead = smooth(.1, .6, st.dead), t = st.t, want = { ...temper };
    const add = (k, v) => { want[k] = (want[k] || 0) + v; };
    if (pose) Object.assign(want, { browDown: 0, press: 0 }, pose);
    else {
      blink -= dt; if (blink < -.16) blink = Math.random() < .14 ? .12 : 2 + Math.random() * 3.6;
      const lid = blink < 0 ? Math.sin(clamp(-blink / .16, 0, 1) * Math.PI) : 0; want.blinkL = want.blinkR = Math.max(lid, dead);
      // Speech: syllables under a slower phrase, moving between open, wide and round.
      const say = st.talk * (1 - dead) * smooth(-.35, .25, Math.sin(t * 1.9) + .55 * Math.sin(t * .83 + 1)), beat = Math.pow(Math.abs(Math.sin(t * 8.3 + Math.sin(t * 2.7) * 1.4)), 1.3), shape = Math.sin(t * 5.1);
      add('open', say * beat * .55 + dead * .18); add('wide', say * beat * Math.max(0, shape) * .5); add('round', say * beat * Math.max(0, -shape) * .6); add('browUp', say * Math.max(0, Math.sin(t * 1.3)) * .35);
      const fight = Math.max(st.blade * .5, st.block * .7, st.sw) * (1 - dead); add('browDown', fight * .6 + st.stag * .5); add('press', fight * .3); add('open', st.sw * .12 + st.stag * .35); add('frown', st.stag * .5);
    }
    const lit = !!j.blade?.visible; want.gripR = lit ? 1 : 0; want.gripL = lit && (st.two > .5 || j.bladeOff?.visible) ? 1 : 0;
    const quick = pose || dt === 0;
    for (const m of worn.faces) for (const k in m.morphTargetDictionary) {
      const goal = clamp(want[k] || 0, 0, 1); value[k] = quick || k.startsWith('blink') ? goal : m === worn.faces[0] ? damp(value[k] || 0, goal, k.startsWith('grip') ? 12 : 22, dt) : value[k]; m.morphTargetInfluences[m.morphTargetDictionary[k]] = value[k];
    }
    // Eyes hold their mark while the head sways, with small darts between.
    dart -= dt; if (dart <= 0) { dart = .7 + Math.random() * 1.9; gazeX = (Math.random() - .5) * .16; gazeY = (Math.random() - .5) * .07; }
    const alive = pose ? 0 : 1 - dead, yaw = clamp(-j.head.rotation.y * .55 + gazeX, -.38, .38) * alive, tip = clamp(-j.head.rotation.x * .4 + gazeY, -.2, .2) * alive, { eyeL, eyeR } = worn.extra;
    for (const e of [eyeL, eyeR]) e?.rotation.set(damp(e.rotation.x, tip, 26, dt), damp(e.rotation.y, yaw, 26, dt), 0);
    // Coat skirts: carried by the thigh on their own side, streaming a little at a run.
    const wind = clamp(Math.abs(st.v) / 6, 0, 1) * (1 - dead);
    for (const [S, side] of [['L', 1], ['R', -1]]) {
      dir.set(0, -1, 0).applyQuaternion(j['leg' + S].quaternion); const forward = Math.atan2(dir.z, -dir.y), flap = Math.sin(t * 9 + side) * .05 * wind, front = worn.extra['tailF' + S], back = worn.extra['tailB' + S];
      if (front) front.rotation.set(damp(front.rotation.x, -Math.max(forward * .92, -.04) + flap, 16, dt), 0, side * .03 * wind);
      if (back) back.rotation.set(damp(back.rotation.x, Math.max(-forward * .8, 0) + wind * .22 + flap, 12, dt), 0, 0);
    }
  }
  return figure;
}
setFigureDresser(dress);
