// The townsfolk: every person in a street is one instance of a single jointed
// mesh (tools/character/townsfolk.py). The vertex shader shows the garments,
// hair and headgear a person wears, dyes them, blends the face and build, and
// bends hips, knees, shoulders and elbows from the angles crowd.js works out.
// Three detail levels and one shadow caster: at most four draws for a crowd.
// Other worlds swap a few garments for their own (tools/character/worlds.py): same modules, same triangles, same draws.
import { THREE, G, rng, pick, clamp } from './core.js';
import { acquireAsset } from './asset-library.js';
import { characterManifest } from './character-shard.js';
import { ASSET_QUALITY } from './asset-quality.js';
import { lowMemoryAssets } from './asset-budget.js';
import { crowdParts } from './people.js';

// Module bits, in the order townsfolk.py numbers them (the body itself is module 0).
export const WEAR = Object.fromEntries(['jacket', 'longcoat', 'robe', 'tunic', 'sleeves', 'rolled', 'legs', 'apron', 'scarf', 'hood', 'satchel', 'pack', 'cape', 'cap', 'face', 'collar', 'horns', 'crest', 'fins', 'lantern', 'crop', 'knot', 'bob', 'beard'].map((k, i) => [k, 1 << i]));
const JOINT = { hips: 0, torso: 1, head: 2, armL: 3, foreL: 4, legL: 5, shinL: 6, footL: 7, armR: 8, foreR: 9, legR: 10, shinR: 11, footR: 12 };
const HAIR = [0x1a1412, 0x2a1c14, 0x4a2f1e, 0x6a4426, 0x8a3f22, 0xb08a5a, 0x8d8882, 0xc4bfb6], ACCENT = [0xc4562a, 0xd9a441, 0x2b6e73, 0x8a4a5e, 0xd8cfb8, 0x4a5a78, 0x6f7a46, 0xa04a30, 0x3a3440];

// ---------------------------------------------------------------- what a person wears
// Drawn from the person's own stream, so the crowd's seeded names, routes and coats stay where they were.
export function outfit(a, world) {
  let h = 2166136261; for (const c of `${a.name}|${a.job}|${a.h}|${a.ph}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const r = rng(h >>> 0), W = WEAR, job = a.job || '', is = re => re.test(job);
  const soft = r() < .5 ? .6 + r() * .4 : r() * .25, broad = soft > .5 ? r() * .35 - .15 : r() * 1.1 - .15, robot = a.sp === 'automaton', human = a.sp === 'human', uniform = !!a.uniform; let m = robot ? W.lantern : W.face;
  if (a.sp === 'horned') m |= W.horns; if (a.sp === 'crested') m |= W.crest; if (a.sp === 'finned') m |= W.fins;
  const trade = is(/cook|tea|bak|stoker|glass|weld|tinker|mechanic|splicer|smith|engineer|garden/), carry = is(/courier|runner|clerk|map|broker|seller|medic|doctor|tester|messenger|scribe/), haul = is(/prospect|diver|rigger|porter|tow|sorter|hauler|climb/), office = is(/inspect|keeper|toll|garrison|instructor|valet|warden|guard/);
  if (a.robe) m |= W.robe | W.sleeves;
  else {
    const c = r(); m |= W.legs | (uniform || c < .42 ? W.jacket : c < .72 || office ? W.longcoat : W.tunic);
    m |= trade && r() < .75 ? W.apron | W.rolled : !(m & W.longcoat) && r() < .22 ? W.rolled : W.sleeves; if (m & W.apron) m = m & ~W.longcoat | (m & W.longcoat ? W.jacket : 0);
  }
  if (!robot) {
    const hat = r(); if (human && !uniform && hat < (a.robe ? .34 : .10)) m |= W.hood; else if ((human || a.sp === 'finned') && (uniform ? hat < .8 : hat < (office ? .7 : .14))) m |= W.cap;
    if (human && !(m & W.hood)) { const q = r(); m |= soft > .5 ? q < .36 ? W.knot : q < .78 ? W.bob : W.crop : q < .80 ? W.crop : q < .88 ? W.knot : 0; if (m & W.cap && m & W.bob && r() < .5) m = m & ~W.bob | W.knot; }
    if (human && soft < .3 && r() < .38) m |= W.beard;
  }
  if (!(m & (W.hood | W.apron)) && r() < .13) m |= W.cape; else if (!(m & W.hood) && r() < .27) m |= W.scarf;
  if (haul && !(m & W.cape) && r() < .8) m |= W.pack; else if (!(m & W.robe) && r() < (carry ? .85 : .16)) m |= W.satchel;
  if (!robot && !(m & (W.hood | W.scarf | W.cape))) m |= W.collar;
  const old = r() < .22, o = { mask: m, soft, broad, hair: old ? HAIR[6 + (r() * 2 | 0)] : HAIR[r() * 6 | 0], accent: pick(ACCENT, r), stance: r() * 4 | 0, seed: r() }; return LOCAL[world] ? local(o, a, LOCAL[world], rng((h ^ 0x9e3779b9) >>> 0)) : o;
}
// What a world adds to that: how likely its own garments are, and the colours of its trim. A uniform stays a uniform.
const LOCAL = {
  kharuun: { swaps: ['hood', 'cap', 'cape', 'tunic'], hood: .42, cap: .38, cape: .34, coat: ['tunic', .55], dyes: [0xc4562a, 0xd9a441, 0x8a4a2c, 0x5f7a4a, 0xe0cfa8] },
  elyndra: { swaps: ['longcoat', 'hood', 'cap', 'cape'], hood: .24, cap: .36, cape: .26, coat: ['longcoat', .55], dyes: [0x2b6e73, 0xd9a441, 0x3f7d8c, 0xe6e0cc, 0x5b7a52] },
  chandra: { swaps: ['robe', 'longcoat', 'cap', 'cape'], hood: 0, cap: .30, cape: .30, coat: ['longcoat', .60], dyes: [0xd8cfb8, 0x4a5a78, 0xb88a3a, 0x6f7a46, 0x8fa6a0] },
  habes: { swaps: ['robe', 'collar', 'cap', 'cape'], hood: 0, cap: .34, cape: .26, coat: null, dyes: [0xd9b24a, 0x3b3f7a, 0x3f8a68, 0x8a2f4a, 0xefe6d2] },
};
function local(o, a, w, r) {
  const W = WEAR, human = a.sp === 'human', robot = a.sp === 'automaton'; let m = o.mask; const dye = pick(w.dyes, r), hood = r(), cap = r(), cape = r(), coat = r(); o.accent = dye; if (a.uniform) return o;
  if (human && m & W.hood && hood >= w.hood) m = m & ~W.hood | W.crop; // nobody's own cloth here: bare-headed, with hair
  if (human && hood < w.hood) m = m & ~(W.cap | W.cape | W.scarf | W.collar | W.crop | W.knot | W.bob) | W.hood; else if ((human || a.sp === 'finned') && cap < w.cap) m |= W.cap;
  if (!(m & (W.hood | W.apron)) && cape < w.cape) m = m & ~(W.scarf | W.collar | W.pack | W.satchel) | W.cape;
  if (w.coat && !a.robe && !(m & W.apron) && coat < w.coat[1]) m = m & ~(W.jacket | W.longcoat | W.tunic) | W[w.coat[0]];
  if (!robot && !(m & (W.hood | W.scarf | W.cape))) m |= W.collar; o.mask = m; return o;
}
// Until the kit has streamed in, the built-in figure stands in, cut to the same joints and modules.
const STAND_IN = { human: WEAR.face, horned: WEAR.horns, crested: WEAR.crest, finned: WEAR.fins, automaton: WEAR.lantern };

// ---------------------------------------------------------------- geometry
function geometryOf(position, normal, dye, skin, soft, broad, index) {
  const g = new THREE.BufferGeometry(), set = (k, a, n, unit) => g.setAttribute(k, new THREE.BufferAttribute(a, n, unit));
  set('position', position, 3); set('normal', normal, 3, normal instanceof Int8Array); set('aDye', dye, 4, true); set('aSkin', skin, 4); set('aSoft', soft, 3); set('aBroad', broad, 3); if (index) g.setIndex(new THREE.BufferAttribute(index, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.4); return g;
}
function standIn() {
  const p = crowdParts(), list = [], base = { human: 0xc48a64, horned: 0xa8664c, crested: 0x8d9478, finned: 0x6f98a0, automaton: 0xa9a293 }, bit = m => Math.log2(m) + 1;
  const add = (g, module, slot, x, y, joint, over = null) => list.push({ g, module, slot, x, y, joint, over: over && new THREE.Color(over) });
  add(p.torso, 0, 1, 0, .925, () => 1); add(p.robe, bit(WEAR.robe), 1, 0, .925, y => y < -.1 ? 0 : 1); for (const k in p.head) add(p.head[k], bit(STAND_IN[k]), 3, 0, 1.49, () => 2, base[k]);
  for (const s of [1, -1]) { add(p.arm, bit(WEAR.sleeves), 1, s * .215, 1.43, y => (y < -.29 ? 4 : 3) + (s < 0 ? 5 : 0)); add(p.leg, bit(WEAR.legs), 2, s * .1, .885, y => (y < -.7 ? 7 : y < -.42 ? 6 : 5) + (s < 0 ? 5 : 0)); }
  const n = list.reduce((q, e) => q + e.g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), D = new Uint16Array(n * 4), S = new Uint8Array(n * 4); let o = 0;
  for (const e of list) {
    const a = e.g.attributes, c = a.color.array, unit = c instanceof Uint16Array ? 65535 : 1, k = e.over ? [e.over.r, e.over.g, e.over.b] : [1, 1, 1];
    for (let i = 0; i < a.position.count; i++, o++) { const y = a.position.getY(i); P[o * 3] = a.position.getX(i) + e.x; P[o * 3 + 1] = y + e.y; P[o * 3 + 2] = a.position.getZ(i); for (let q = 0; q < 3; q++) { N[o * 3 + q] = a.normal.array[i * 3 + q]; D[o * 4 + q] = clamp(c[i * 3 + q] / unit / k[q], 0, 1) * 65535; } D[o * 4 + 3] = e.slot + 16 * e.module; S[o * 4] = e.joint(y); S[o * 4 + 2] = 255; }
  }
  for (const g of [p.torso, p.robe, p.arm, p.leg, ...Object.values(p.head)]) g.dispose(); return geometryOf(P, N, D, S, new Float32Array(n * 3), new Float32Array(n * 3));
}
// Copies a leased model into the crowd's own attributes; the lease can go back at once.
function unpack(scene) {
  scene.updateMatrixWorld(true); let mesh; scene.traverse(o => { if (o.isSkinnedMesh) mesh ??= o; }); if (!mesh?.geometry.morphAttributes.position?.[1]) throw new Error('Townsfolk model lacks its people');
  const a = mesh.geometry.attributes, n = a.position.count, M = new THREE.Matrix4().multiplyMatrices(mesh.skeleton.bones[0].matrixWorld, mesh.skeleton.boneInverses[0]), v = new THREE.Vector3(), scale = new THREE.Vector3().setFromMatrixScale(M), names = mesh.skeleton.bones.map(b => JOINT[b.name]);
  if (names.some(j => j === undefined)) throw new Error('Townsfolk model joint'); const P = new Float32Array(n * 3), N = new Int8Array(n * 3), D = new Uint16Array(n * 4), S = new Uint8Array(n * 4), F = [0, 1].map(() => new Float32Array(n * 3));
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(a.position, i).applyMatrix4(M).toArray(P, i * 3); v.fromBufferAttribute(a.normal, i); N[i * 3] = v.x * 127; N[i * 3 + 1] = v.y * 127; N[i * 3 + 2] = v.z * 127;
    D[i * 4] = a.color.getX(i) * 65535 + .5; D[i * 4 + 1] = a.color.getY(i) * 65535 + .5; D[i * 4 + 2] = a.color.getZ(i) * 65535 + .5; D[i * 4 + 3] = a.color.getW(i) * 65535 + .5;
    S[i * 4] = names[a.skinIndex.getX(i)]; S[i * 4 + 1] = names[a.skinIndex.getY(i)]; S[i * 4 + 2] = a.skinWeight.getX(i) * 255 + .5; for (const k of [0, 1]) v.fromBufferAttribute(mesh.geometry.morphAttributes.position[k], i).multiply(scale).toArray(F[k], i * 3);
  }
  return geometryOf(P, N, D, S, F[0], F[1], new Uint16Array(mesh.geometry.index.array));
}

// A world's own garments in place of the kit's: every triangle of a swapped module goes, the pack's follow at the end.
export function dressed(kit, pack) {
  const code = g => g.attributes.aDye.array, k = kit.index.array, own = new Set(), used = new Map(), index = []; for (let i = 3, d = code(pack); i < d.length; i += 4) own.add(d[i] >> 4);
  for (let i = 0, d = code(kit); i < k.length; i += 3) if (!own.has(d[k[i] * 4 + 3] >> 4)) for (let j = i; j < i + 3; j++) { if (!used.has(k[j])) used.set(k[j], used.size); index.push(used.get(k[j])); }
  const n = used.size, from = [...used.keys()]; for (const i of pack.index.array) index.push(i + n);
  const join = name => { const a = kit.attributes[name], b = pack.attributes[name], z = a.itemSize, out = new a.array.constructor((n + b.count) * z); for (let i = 0; i < n; i++) for (let q = 0; q < z; q++) out[i * z + q] = a.array[from[i] * z + q]; out.set(b.array, n * z); return out; };
  return geometryOf(join('position'), join('normal'), join('aDye'), join('aSkin'), join('aSoft'), join('aBroad'), new Uint16Array(index));
}

// The caster is the coarse model less whatever lies inside another outline: one index list over the same vertices.
const FLAT = WEAR.collar | WEAR.scarf | WEAR.apron | WEAR.beard;
function outline(g) {
  const d = g.attributes.aDye.array, from = g.index?.array; if (!from) return null; const keep = []; for (let i = 0; i < from.length; i += 3) { const m = d[from[i] * 4 + 3] >> 4; if (!m || !(FLAT >> m - 1 & 1)) keep.push(from[i], from[i + 1], from[i + 2]); } return new THREE.BufferAttribute(new Uint16Array(keep), 1);
}

// ---------------------------------------------------------------- shader
const time = { value: 0 };
const HEAD = `
attribute vec4 aDye, aSkin, aLegs, aArms, aLook, aTint, aForm; attribute vec3 aSoft, aBroad; uniform float crowdTime;
varying vec3 vDye; varying vec4 vFinish;
// Hinges sit at the joint's centre, except the elbow's: on its inner side, where cloth would otherwise fold through itself.
void spin(inout vec3 p, inout vec3 n, float y, float z, float a) { float c = cos(a), s = sin(a); vec2 q = p.yz - vec2(y, z); p.yz = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + vec2(y, z); n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c); }
void turn(inout vec3 p, inout vec3 n, float x, float z, float a) { float c = cos(a), s = sin(a); vec2 q = p.xz - vec2(x, z); p.xz = vec2(q.x * c + q.y * s, q.y * c - q.x * s) + vec2(x, z); n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s); }
void joint(float j, inout vec3 p, inout vec3 n) {
  bool right = j > 7.5; float k = right ? j - 5. : j, side = right ? -1. : 1.;
  if (k > 4.5) { vec2 g = right ? aLegs.zw : aLegs.xy; if (k > 6.5) spin(p, n, .085, 0., -(g.x + g.y) * .72); if (k > 5.5) spin(p, n, .485, 0., g.y); spin(p, n, .915, 0., g.x); return; }
  if (k < .5) return;
  if (k > 2.5) { vec2 g = right ? aArms.zw : aArms.xy; if (k > 3.5) { spin(p, n, 1.1155, .036, g.y); turn(p, n, side * .2356, -.006, -side * .62 * smoothstep(.7, 1.5, -g.y)); } spin(p, n, 1.403, -.006, g.x); }
  else if (k > 1.5) { turn(p, n, 0., -.004, aLook.z); spin(p, n, 1.49, -.004, -aLook.y * .8); }
  spin(p, n, .925, 0., aLook.y);
}
vec3 dyeOf(float packedColour) { uint c = uint(packedColour); return pow(vec3(float((c >> 16u) & 255u), float((c >> 8u) & 255u), float(c & 255u)) / 255., vec3(2.2)); }
void figure(out vec3 p, out vec3 n) {
  uint code = uint(aDye.a * 65535. + .5), module = code >> 4u, slot = code & 15u, worn = uint(aLook.x);
  if (module > 0u && ((worn >> (module - 1u)) & 1u) == 0u) { p = vec3(0.); n = vec3(0., 1., 0.); vDye = vec3(0.); vFinish = vec4(0.); return; }
  vec3 q = position + aSoft * aForm.y + aBroad * aForm.z; vec3 m = q - vec3(0., MOUTH_Y, MOUTH_Z);
  if (module == 15u && aForm.w >= 1.) q.y -= .011 * (aForm.w - 1.) * exp(-dot(m * m, vec3(900., 500., 900.))) * step(m.y, .0005);
  p = q; n = normal; joint(aSkin.x, p, n);
  if (aSkin.z < 254.5) { vec3 p2 = q, n2 = normal; joint(aSkin.y, p2, n2); float w = aSkin.z / 255.; p = mix(p2, p, w); n = normalize(mix(n2, n, w)); }
  bool metal = slot == 8u || (slot == 3u && ((worn >> 19u) & 1u) == 1u);
  if (slot == 10u) slot = (worn & 7340032u) != 0u ? 4u : 3u; // the scalp: crop, knot and bob colour it
  vec3 tone = slot == 1u ? dyeOf(aTint.x) : slot == 2u ? dyeOf(aTint.y) : slot == 3u ? dyeOf(aTint.z) : slot == 4u ? dyeOf(aTint.w) : slot == 5u ? dyeOf(aForm.x) : vec3(1.);
  vDye = aDye.rgb * tone; vFinish = vec4(slot == 3u ? .56 : slot == 4u ? .74 : slot == 9u ? .55 : slot == 6u ? .14 : .88, 0., slot == 7u ? 1.5 : 0., slot == 4u ? .85 : .38); // the last darkens the inside of cloth, not of hair
  if (metal) vFinish.xy = vec2(.42, .7);
  if (slot == 6u && fract(crowdTime * .23 + fract(aForm.w) * 7.) > .965) { vDye = dyeOf(aTint.z) * .62; vFinish.x = .6; }
}`;
const place = s => { s.uniforms.crowdTime = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#define MOUTH_Y 1.5665\n#define MOUTH_Z .1354' + HEAD); };
function materials() {
  const lit = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, side: THREE.DoubleSide, shadowSide: THREE.BackSide, name: 'townsfolk' }), depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  lit.onBeforeCompile = s => {
    place(s); s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 figureAt, objectNormal; figure(figureAt, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = figureAt;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDye; varying vec4 vFinish;').replace('#include <color_fragment>', 'diffuseColor.rgb *= gl_FrontFacing ? vDye : vDye * vFinish.w;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.y;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vDye * vFinish.z;');
  };
  depth.onBeforeCompile = s => { place(s); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed, figureNormal; figure(transformed, figureNormal); transformed -= figureNormal * .014;'); };
  lit.customProgramCacheKey = depth.customProgramCacheKey = () => 'townsfolk'; return { lit, depth };
}

// ---------------------------------------------------------------- the drawn crowd
const FIELDS = ['aLegs', 'aArms', 'aLook', 'aTint', 'aForm'], KEEP = 20, WAIT = 8;
// quality: [radius and most people at medium detail, then at close detail]
const REACH = [[13, 24, 0, 0], [20, 32, 0, 0], [22, 32, 8.5, 6], [30, 56, 10, 10]];
export function createCrowdFigures(root, max) {
  const { lit, depth } = materials(), first = standIn(), levels = {}, stock = { low: { g: first } }, packs = {}, person = { m: new Float32Array(16), v: new Float32Array(20) }; let shade = 0, world = null, disposed = false;
  function level(name, n, shadow) {
    const m = new THREE.InstancedMesh(shell(first, n), lit, n); m.name = 'townsfolk-' + name; m.frustumCulled = false; m.count = 0; m.castShadow = shadow; m.receiveShadow = !shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.customDepthMaterial = depth;
    // The caster draws only in the shadow pass, once for everyone, whatever detail they are seen in.
    if (shadow) { m.onBeforeShadow = () => { m.count = shade; }; m.onAfterShadow = () => { m.count = 0; }; }
    root.add(m); return levels[name] = { m, n: 0, max: n };
  }
  // Vertex buffers are shared by every level that shows the same model; only the per-person buffers are its own.
  function shell(g, n, old = null) { const s = new THREE.BufferGeometry(); for (const k in g.attributes) s.setAttribute(k, g.attributes[k]); s.setIndex(g.index); s.boundingSphere = g.boundingSphere; for (const k of FIELDS) s.setAttribute(k, old?.attributes[k] || new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); return s; }
  level('far', max, false); level('mid', 56, false); level('near', 10, false); level('shade', max, true);
  // Leaving a model frees its vertex buffers unless another level still shows it; the per-person buffers move along.
  function show(name, g) {
    const l = levels[name], from = l.g ?? first; if (l.g === g) return; const old = l.m.geometry; l.m.geometry = shell(g, l.max, old); if (name === 'shade') l.m.geometry.setIndex(g.outline ??= outline(g)); l.g = g; if (from === g) return;
    const shared = Object.values(levels).some(q => (q.g ?? first) === from); for (const k in old.attributes) if (shared || FIELDS.includes(k)) old.deleteAttribute(k); if (shared) old.setIndex(null); old.dispose();
  }
  function want(tier) { // one request at a time per tier; a failure is asked again after a while
    const s = stock[tier] ??= {}; s.used = G.time; if (s.g && s.g !== first || s.busy || G.time < (s.retry || 0)) return s.g; s.busy = true;
    load(s, tier === 'low' ? 'townsfolk' : ASSET_QUALITY.townsfolk[tier], () => stock[tier] === s); return s.g;
  }
  function load(s, id, live) { void (async () => { let lease; try { await characterManifest(); lease = await acquireAsset(id); if (!disposed && live()) s.g = unpack(lease.scene); } catch { s.retry = G.time + WAIT; } finally { lease?.release(); s.busy = false; } })(); }
  // The kit in this world's clothes. Until its garments are here, or if they never come, people wear the kit's own.
  function here(tier) {
    const g = want(tier); if (!world || !g || g === first) return g; const p = packs[tier] ??= {}; if (p.kit === g) return p.worn;
    if (!p.g) { if (!p.busy && G.time >= (p.retry || 0)) { p.busy = true; load(p, tier === 'low' ? 'folk-' + world : ASSET_QUALITY['folk-' + world][tier], () => packs[tier] === p); } return g; }
    p.kit = g; return p.worn = dressed(g, p.g);
  }
  // Last frame's view, opened by a good margin so that nobody is missing from the edge of a turning camera.
  const eye = new THREE.Vector3(), look = new THREE.Vector3(); let wide = -1;
  function view() { const c = G.cam; if (!c?.isPerspectiveCamera) { wide = -1; return; } c.getWorldPosition(eye); c.getWorldDirection(look); const t = Math.tan(c.fov * Math.PI / 360) / c.zoom; wide = Math.cos(Math.min(Math.PI, Math.atan(Math.hypot(t, t * c.aspect)) + .38)); }
  const seen = (x, y, z, far) => far < 5 || (x - eye.x) * look.x + (y + .9 - eye.y) * look.y + (z - eye.z) * look.z > wide * Math.hypot(x - eye.x, y + .9 - eye.y, z - eye.z);
  const api = {
    levels, get world() { return packs.low?.worn && levels.far.g === packs.low.worn ? world : null; }, get ready() { return !disposed && stock.low.g !== first; }, get tier() { return api.detail(); },
    detail() { const q = G.quality ?? 2; return q < 2 ? 'medium' : q === 3 && !lowMemoryAssets() ? 'ultra' : 'high'; },
    begin(dt, place) {
      if (disposed) return;
      place = place?.replace(/-orbit$/, ''); if (!LOCAL[place]) place = null; // stations dress like the world they circle
      if (world !== place) { world = place; for (const k in packs) delete packs[k]; } // the levels let go of the old clothes below
      time.value = (time.value + dt) % 3600; const q = clamp(G.quality ?? 2, 0, 3), near = api.detail(), low = here('low'), mid = here('medium') || low, close = REACH[q][2] ? here(near) || mid : mid; for (const k in levels) levels[k].n = 0; shade = 0; view();
      show('far', low); show('shade', low); show('mid', mid); show('near', close); api.reach = REACH[q];
      for (const k of ['high', 'ultra']) if (stock[k]?.g && G.time - stock[k].used > KEEP && levels.near.g !== stock[k].g && levels.near.g !== packs[k]?.worn) { delete stock[k]; delete packs[k]; } // close detail nobody has needed for a while
    },
    // Nobody about: after a while the streamed models go, and the stand-in waits for the next street.
    rest() { if (disposed || !api.ready || G.time - stock.low.used < KEEP) return; for (const k in levels) { levels[k].m.count = levels[k].n = 0; levels[k].m.visible = false; show(k, first); } shade = 0; for (const k in stock) if (k !== 'low') delete stock[k]; for (const k in packs) delete packs[k]; stock.low = { g: first }; },
    // Independent short-lived crowds (e.g. visiting passengers) own their
    // copied geometry, instance slots and both materials. Never retire the
    // leased asset buffers or anyone else's crowd levels.
    dispose() {
      if (disposed) return;
      disposed = true; shade = 0;
      const owned = new Set([first]);
      for (const s of Object.values(stock)) if (s.g) owned.add(s.g);
      for (const p of Object.values(packs)) { if (p.g) owned.add(p.g); if (p.worn) owned.add(p.worn); }
      for (const [k, l] of Object.entries(levels)) {
        if (l.g) owned.add(l.g);
        l.m.count = 0; l.m.visible = false; l.m.removeFromParent();
        l.m.geometry.dispose(); l.m.dispose(); delete levels[k];
      }
      for (const g of owned) g.dispose();
      for (const k in stock) delete stock[k];
      for (const k in packs) delete packs[k];
      lit.dispose(); depth.dispose();
    },
    // One person: where they stand, how they are bent, what they wear.
    add(a, x, y, z, yaw, pitch, h, pose, far) {
      if (disposed) return;
      const fit = a.kit ??= outfit(a, world), [r1, n1, r0, n0] = api.reach, L = levels, on = seen(x, y, z, far), ready = stock.low.g !== first, keep = a.seen === 'near' ? 1.2 : 1, l = ready && far < r0 * keep && on && L.near.n < n0 ? L.near : ready && far < r1 * (a.seen === 'mid' ? 1.1 : 1) && on && L.mid.n < n1 ? L.mid : L.far; a.seen = l === L.near ? 'near' : l === L.mid ? 'mid' : 'far';
      const e = person.m, v = person.v, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), s = Math.sin(pitch);
      e[0] = cy * h; e[1] = 0; e[2] = -sy * h; e[4] = sy * s * h; e[5] = cp * h; e[6] = cy * s * h; e[8] = sy * cp * h; e[9] = -s * h; e[10] = cy * cp * h; e[12] = x; e[13] = y; e[14] = z; e[15] = 1;
      v[0] = pose[0]; v[1] = pose[1]; v[2] = pose[2]; v[3] = pose[3]; v[4] = pose[4]; v[5] = pose[5]; v[6] = pose[6]; v[7] = pose[7];
      v[8] = ready ? fit.mask : STAND_IN[a.sp] | WEAR.sleeves | WEAR.legs | (a.robe ? WEAR.robe : 0); v[9] = pose[8]; v[10] = pose[9]; v[11] = 0; v[12] = a.co; v[13] = a.lg; v[14] = a.sk; v[15] = fit.hair; v[16] = fit.accent; v[17] = fit.soft; v[18] = fit.broad; v[19] = Math.min(.999, fit.seed) + (pose[10] > 0 ? 1 + pose[10] : 0);
      const write = q => { if (q.n >= q.max) return; q.m.instanceMatrix.array.set(e, q.n * 16); FIELDS.forEach((k, i) => { const t = q.m.geometry.attributes[k].array, o = q.n * 4; t[o] = v[i * 4]; t[o + 1] = v[i * 4 + 1]; t[o + 2] = v[i * 4 + 2]; t[o + 3] = v[i * 4 + 3]; }); q.n++; };
      if (on) write(l); if (far < 60) write(L.shade);
    },
    end() { for (const k in levels) { const { m, n } = levels[k]; m.visible = n > 0; if (k === 'shade') shade = n; else m.count = n; if (!n) continue; for (const q of [m.instanceMatrix, ...FIELDS.map(f => m.geometry.attributes[f])]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * q.itemSize); q.needsUpdate = true; } } },
  };
  return api;
}
