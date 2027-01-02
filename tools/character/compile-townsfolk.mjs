// Turn townsfolk.py output into the four registered townsfolk GLBs:
//   VEYRA_ASSET_TOOLS=<dir with node_modules> node tools/character/compile-townsfolk.mjs WORK [OUT] [WORLD]
// WORLD compiles the garments of one world (worlds.py) in place of the kit.
// Each module is simplified on its own to a share of the tier, then all are
// joined into one skinned mesh: one draw for a whole street. Module and colour
// slot ride in the vertex alpha (slot + 16 * module, 16 bits); the two other
// faces and builds are the morph targets `soft` and `broad`.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [work, out = 'assets/characters', world] = process.argv.slice(2), KIT = world ? 'folk-' + world : 'townsfolk', home = process.env.VEYRA_ASSET_TOOLS;
if (!work || !home) throw new Error('usage: VEYRA_ASSET_TOOLS=dir node tools/character/compile-townsfolk.mjs WORK [OUT]');
const from = createRequire(pathToFileURL(resolve(home, 'package.json'))), load = async name => { const m = await import(pathToFileURL(from.resolve(name))); return m.default && !m.Document && !m.quantize && !m.KHRMeshQuantization && !m.MeshoptSimplifier ? m.default : m; };
const { Document, NodeIO, Logger } = await load('@gltf-transform/core'), { EXTMeshoptCompression, KHRMeshQuantization } = await load('@gltf-transform/extensions'), { quantize, reorder } = await load('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptSimplifier: Simplify } = await load('meshoptimizer'), validator = from('gltf-validator'); await MeshoptEncoder.ready; await Simplify.ready;

const TIERS = ['low', 'medium', 'high', 'ultra'], SHARE = [ // triangles per module
  { body: 124, jacket: 20, longcoat: 40, robe: 76, tunic: 64, sleeves: 96, rolled: 72, legs: 132, apron: 16, scarf: 52, hood: 56, satchel: 24, pack: 30, cape: 40, cap: 30, face: 160, collar: 20, horns: 32, crest: 24, fins: 24, lantern: 84, crop: 40, knot: 56, bob: 60, beard: 22 },
  { body: 350, jacket: 96, longcoat: 140, robe: 140, tunic: 120, sleeves: 210, rolled: 190, legs: 350, apron: 60, scarf: 120, hood: 140, satchel: 60, pack: 90, cape: 130, cap: 80, face: 830, collar: 48, horns: 100, crest: 44, fins: 56, lantern: 200, crop: 260, knot: 260, bob: 150, beard: 100 }];
const share = (tier, name) => tier < 2 ? SHARE[tier][name] : Math.round(SHARE[1][name] * (tier === 2 ? name === 'face' ? 2.9 : 2.6 : name === 'face' ? 5.2 : 7.2)); // close up, the face comes first
const WIDTH = { POSITION: 3, NORMAL: 3, COLOR: 3, SLOT: 1, JOINTS: 2, WEIGHT: 1, SOFT: 3, BROAD: 3 };

function read(tier) {
  const doc = JSON.parse(readFileSync(join(work, `${KIT}-${TIERS[tier]}.json`))), file = readFileSync(join(work, `${KIT}-${TIERS[tier]}.bin`)), take = ([at, size], T = Float32Array) => new T(file.buffer.slice(file.byteOffset + at, file.byteOffset + at + size));
  return { ...doc, modules: doc.modules.map(m => ({ module: m.module, name: m.name, index: take(m.indices, Uint32Array), data: Object.fromEntries(Object.keys(WIDTH).map(k => [k, take(m[k], k === 'SLOT' || k === 'JOINTS' ? Uint8Array : Float32Array)])) })) };
}
// Joins corners that differ in nothing, so seams do not hold triangles back.
function weld(m) {
  const d = m.data, seen = new Map(), to = new Uint32Array(d.SLOT.length), near = (a, i, w, k) => { let q = ''; for (let j = 0; j < w; j++) q += Math.round(a[i * w + j] * k) + ','; return q; };
  for (let i = 0; i < to.length; i++) { const key = near(d.POSITION, i, 3, 2e4) + near(d.NORMAL, i, 3, 12) + near(d.COLOR, i, 3, 24) + d.SLOT[i]; if (!seen.has(key)) seen.set(key, i); to[i] = seen.get(key); }
  m.index = m.index.map(i => to[i]);
}
function thin(m, tier) {
  weld(m);
  const full = m.index; let error = 0; // a module of loose boxes can collapse whole: then ask for more triangles until it survives
  for (let k = 1; k < 5; k += .5) { m.index = full; error = cut(m, share(tier, m.name) * 3 * k | 0); if (m.index.length >= share(tier, m.name) * 1.5) break; }
  return error;
}
function cut(m, goal) {
  goal -= goal % 3; const d = m.data, n = d.SLOT.length; if (m.index.length <= goal) return 0;
  const extra = new Float32Array(n * 8), far = j => [4, 6, 7, 9, 11, 12].includes(j) ? 1 : 0; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { extra[i * 8 + k] = d.NORMAL[i * 3 + k]; extra[i * 8 + 3 + k] = d.COLOR[i * 3 + k]; } extra[i * 8 + 6] = d.SLOT[i]; extra[i * 8 + 7] = d.WEIGHT[i] * far(d.JOINTS[i * 2]) + (1 - d.WEIGHT[i]) * far(d.JOINTS[i * 2 + 1]); } // the last keeps the rings that elbows and knees bend at
  const weights = [.12, .12, .12, .4, .4, .4, .6, .5]; let [index, error] = Simplify.simplifyWithAttributes(m.index, d.POSITION, 3, extra, 8, weights, null, goal, 1, ['Prune']);
  m.index = index; return error;
}
function join1(doc) {
  const V = { POSITION: [], NORMAL: [], COLOR_0: [], JOINTS_0: [], WEIGHTS_0: [], SOFT: [], BROAD: [] }, index = []; let base = 0;
  for (const m of doc.modules) {
    const map = new Map(), d = m.data; for (const i of m.index) { if (!map.has(i)) map.set(i, base + map.size); index.push(map.get(i)); } base += map.size;
    for (const i of map.keys()) {
      for (const k of ['POSITION', 'NORMAL', 'SOFT', 'BROAD']) V[k].push(d[k][i * 3], d[k][i * 3 + 1], d[k][i * 3 + 2]);
      V.COLOR_0.push(...[0, 1, 2].map(k => Math.round(Math.min(1, d.COLOR[i * 3 + k]) * 65535)), d.SLOT[i] + 16 * m.module);
      const w = Math.round(d.WEIGHT[i] * 255) / 255; V.JOINTS_0.push(d.JOINTS[i * 2], w === 1 ? 0 : d.JOINTS[i * 2 + 1], 0, 0); V.WEIGHTS_0.push(w, 1 - w, 0, 0);
    }
  }
  return { index: new Uint16Array(index), POSITION: new Float32Array(V.POSITION), NORMAL: new Float32Array(V.NORMAL), COLOR_0: new Uint16Array(V.COLOR_0), JOINTS_0: new Uint8Array(V.JOINTS_0), WEIGHTS_0: new Float32Array(V.WEIGHTS_0), SOFT: new Float32Array(V.SOFT), BROAD: new Float32Array(V.BROAD) };
}
function pin(a, [lo, hi]) { // every tier shares one box: clamp, then stretch the outermost vertex
  let move = 0; a.forEach((v, i) => { const w = Math.min(hi[i % 3], Math.max(lo[i % 3], v)); move = Math.max(move, Math.abs(v - w)); a[i] = w; });
  for (let k = 0; k < 3; k++) for (const [want, sign] of [[lo, -1], [hi, 1]]) { let best = [-1e9]; for (let i = k; i < a.length; i += 3) if (a[i] * sign > best[0]) best = [a[i] * sign, i]; move = Math.max(move, Math.abs(a[best[1]] - want[k])); a[best[1]] = want[k]; }
  return move;
}
function invert(m) { const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1], t = [m[12], m[13], m[14]]; for (let i = 0; i < 3; i++) r[12 + i] = -(r[i] * t[0] + r[4 + i] * t[1] + r[8 + i] * t[2]); return r; }
async function write(doc, g) {
  const d = new Document().setLogger(new Logger(Logger.Verbosity.WARN)), buffer = d.createBuffer(), root = d.getRoot(), file = doc.tier ? `${KIT}-${TIERS[doc.tier]}` : KIT;
  root.getAsset().generator = 'tools/character/compile-townsfolk.mjs'; root.getAsset().copyright = 'Body base: MakeHuman (CC0 1.0). Design: Veyra Burning contributors (Apache-2.0).';
  const accessor = (a, type) => d.createAccessor().setArray(a).setType(type).setBuffer(buffer), scene = d.createScene('townsfolk'), top = d.createNode('townsfolk'), skin = d.createSkin('townsfolk'); scene.addChild(top);
  const bones = Object.fromEntries(doc.bones.map(b => [b.name, d.createNode(b.name).setMatrix(b.matrix)])); for (const b of doc.bones) { (b.parent ? bones[b.parent] : top).addChild(bones[b.name]); skin.addJoint(bones[b.name]); }
  skin.setInverseBindMatrices(accessor(new Float32Array(doc.bones.flatMap(b => invert(b.world))), 'MAT4'));
  const x = d.createPrimitive().setMaterial(d.createMaterial('townsfolk').setRoughnessFactor(.8).setMetallicFactor(0)).setIndices(accessor(g.index, 'SCALAR'));
  for (const [k, type] of [['POSITION', 'VEC3'], ['NORMAL', 'VEC3'], ['COLOR_0', 'VEC4'], ['JOINTS_0', 'VEC4'], ['WEIGHTS_0', 'VEC4']]) x.setAttribute(k, accessor(g[k], type).setNormalized(k === 'COLOR_0'));
  for (const k of ['SOFT', 'BROAD']) x.addTarget(d.createPrimitiveTarget(k.toLowerCase()).setAttribute('POSITION', accessor(g[k], 'VEC3')));
  top.addChild(d.createNode('people').setMesh(d.createMesh('people').addPrimitive(x).setWeights([0, 0]).setExtras({ targetNames: ['soft', 'broad'] })).setSkin(skin));
  d.createExtension(KHRMeshQuantization).setRequired(true); d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await d.transform(reorder({ encoder: MeshoptEncoder, target: 'performance' }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeColor: 16, quantizeWeight: 8, quantizationVolume: 'scene' }));
  const bytes = await new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).writeBinary(d), report = await validator.validateBytes(new Uint8Array(bytes), { maxIssues: 20 });
  if (report.issues.numErrors) throw new Error(file + ': ' + JSON.stringify(report.issues.messages.slice(0, 5)));
  mkdirSync(out, { recursive: true }); writeFileSync(join(out, file + '.glb'), bytes); return { file: file + '.glb', kb: +(bytes.length / 1024).toFixed(1), vertices: g.POSITION.length / 3, notes: [...new Set(report.issues.messages.map(m => m.code))] };
}
const docs = TIERS.map((_, t) => read(t)), errors = docs.map((d, t) => Math.max(...d.modules.map(m => thin(m, t)))), made = docs.map(join1), box = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]];
for (const g of made) g.POSITION.forEach((v, i) => { box[0][i % 3] = Math.min(box[0][i % 3], v); box[1][i % 3] = Math.max(box[1][i % 3], v); }); const bounds = box.map((b, k) => b.map(v => (k ? Math.ceil : Math.floor)(v * 1000) / 1000));
for (const [t, doc] of docs.entries()) { const moved = pin(made[t].POSITION, bounds); console.log(JSON.stringify({ tier: TIERS[t], triangles: made[t].index.length / 3, simplifyError: +errors[t].toFixed(3), boundsMoveMm: +(moved * 1000).toFixed(1), modules: Object.fromEntries(doc.modules.map(m => [m.name, m.index.length / 3])), ...await write(doc, made[t]) })); }
