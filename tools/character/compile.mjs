// Turn build.py output into registered runtime GLBs:
//   VEYRA_ASSET_TOOLS=<dir with node_modules> node tools/character/compile.mjs lord-malek WORK [OUT]
// Simplifies each tier into the existing character budget, pins one shared
// bounding box, encodes KTX2 maps, quantizes, meshopt-compresses and validates.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [id, work, out = 'assets/characters'] = process.argv.slice(2), home = process.env.VEYRA_ASSET_TOOLS;
if (!id || !work || !home) throw new Error('usage: VEYRA_ASSET_TOOLS=dir node tools/character/compile.mjs ID WORK [OUT]');
const from = createRequire(pathToFileURL(resolve(home, 'package.json'))), load = async name => { const m = await import(pathToFileURL(from.resolve(name))); return m.default && !m.Document && !m.quantize && !m.KHRTextureBasisu && !m.MeshoptSimplifier ? m.default : m; };
const { Document, NodeIO, Logger } = await load('@gltf-transform/core'), { EXTMeshoptCompression, KHRTextureBasisu, KHRMeshQuantization } = await load('@gltf-transform/extensions'), { quantize, reorder } = await load('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptSimplifier } = await load('meshoptimizer'), validator = from('gltf-validator'); await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const basisu = process.env.VEYRA_BASISU ?? join(home, 'node_modules/basis_universal/bin/basisu'), title = JSON.parse(readFileSync(new URL(`./recipes/${id}.json`, import.meta.url))).title;

const TIERS = ['low', 'medium', 'high', 'ultra'], LIMIT = [4750, 7150, 12850, 44700], kept = (p, tier) => p.material === 'skin' || p.material === 'eye' || (tier === 0 && p.material === 'hair' && p.mesh === 'body');
const FINISH = {                       // roughness, metalness, normal strength, repeats per metre
  skin: [1, 0, 1, 1], hair: [.46, 0, .9, 1], cloth: [.86, 0, .75, 14], leather: [.50, 0, .7, 9], metal: [1, 1, 0, 6], eye: [.09, 0, 0, 1],
};
const WIDTH = { POSITION: 3, NORMAL: 3, COLOR_0: 4, TEXCOORD_0: 2, JOINTS_0: 4, WEIGHTS_0: 4 }, KIND = { COLOR_0: Uint16Array, JOINTS_0: Uint8Array };

function read(name) {
  const doc = JSON.parse(readFileSync(join(work, name + '.json'))), file = readFileSync(join(work, name + '.bin')), take = ([at, size], T = Float32Array) => new T(file.buffer.slice(file.byteOffset + at, file.byteOffset + at + size));
  return { ...doc, primitives: doc.primitives.map(p => ({ mesh: p.mesh, material: p.material, index: take(p.indices, Uint32Array), data: Object.fromEntries(Object.keys(WIDTH).map(k => [k, take(p[k], KIND[k])])), targets: p.targets.map(t => take(t)), lock: p.lock ? take(p.lock, Uint8Array) : null })) };
}
function compact(p) {
  const map = new Map(); p.index = p.index.map(i => map.get(i) ?? (map.set(i, map.size), map.size - 1)); const old = [...map.keys()];
  const pick = (a, w) => { const b = new a.constructor(old.length * w); old.forEach((v, i) => { for (let k = 0; k < w; k++) b[i * w + k] = a[v * w + k]; }); return b; };
  for (const k in p.data) p.data[k] = pick(p.data[k], WIDTH[k]); p.targets = p.targets.map(t => pick(t, 3)); p.lock &&= pick(p.lock, 1);
}
function thin(doc) {
  const size = p => p.index.length / 3, total = doc.primitives.reduce((n, p) => n + size(p), 0), fixed = doc.primitives.reduce((n, p) => n + (kept(p, doc.tier) ? size(p) : 0), 0), ratio = (LIMIT[doc.tier] - fixed) / (total - fixed); let worst = 0;
  if (ratio < 1) for (const p of doc.primitives) if (!kept(p, doc.tier)) {
    const n = p.data.POSITION.length / 3, extra = new Float32Array(n * 6), { NORMAL: N, COLOR_0: C } = p.data; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { extra[i * 6 + k] = N[i * 3 + k]; extra[i * 6 + 3 + k] = C[i * 4 + k] / 65535; }
    const goal = Math.floor(size(p) * ratio) * 3, [index, error] = MeshoptSimplifier.simplifyWithAttributes(p.index, p.data.POSITION, 3, extra, 6, [.15, .15, .15, .5, .5, .5], p.lock, goal, .2, ['Prune']); p.index = index; worst = Math.max(worst, error);
  }
  doc.primitives.forEach(compact); return worst;
}
function box(doc) { const b = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]; for (const p of doc.primitives) p.data.POSITION.forEach((v, i) => { b[0][i % 3] = Math.min(b[0][i % 3], v); b[1][i % 3] = Math.max(b[1][i % 3], v); }); return b; }
function pin(doc, [lo, hi]) {          // the quality resolver needs identical bounds: one triangle without area marks the corners
  // (stretching the outermost vertex instead drew a spike on every swept head: 13 mm on Odessa and Malek)
  const p = doc.primitives.find(p => p.mesh === 'body') || doc.primitives[0], add = (a, w, own) => { const b = new a.constructor(a.length + 2 * w); b.set(a); for (let i = 0; i < 2; i++) for (let k = 0; k < w; k++) b[a.length + i * w + k] = own ? [lo, hi][i][k] : a[k]; return b; };
  for (const k in p.data) p.data[k] = add(p.data[k], WIDTH[k], k === 'POSITION'); p.targets = p.targets.map(t => add(t, 3)); if (p.lock) p.lock = add(p.lock, 1); const n = p.data.POSITION.length / 3; p.index = Uint32Array.from([...p.index, n - 2, n - 1, n - 2]);  // reorder drops vertices no triangle names
}
function ktx2(png, colour) { const file = png.replace('.png', '.ktx2'); execFileSync(basisu, ['-ktx2', '-mipmap', '-comp_level', '2', '-q', colour ? '200' : '180', ...(colour ? [] : ['-linear', '-no_selector_rdo', '-no_endpoint_rdo']), '-file', png, '-output_file', file], { stdio: 'ignore' }); return readFileSync(file); }

async function write(doc) {
  const d = new Document().setLogger(new Logger(Logger.Verbosity.WARN)), buffer = d.createBuffer(), root = d.getRoot(), name = `${id}-${TIERS[doc.tier]}`, file = doc.tier ? name : id; root.getAsset().generator = 'tools/character/compile.mjs'; root.getAsset().copyright = 'Body base: MakeHuman (CC0 1.0). Design: Veyra Burning contributors (Apache-2.0).';
  const maps = {}; for (const k in doc.maps) maps[k] = d.createTexture(k).setImage(ktx2(join(work, `${name}-${k}.png`), k === 'base')).setMimeType('image/ktx2'); d.createExtension(KHRTextureBasisu).setRequired(true);
  const materials = {}; for (const p of doc.primitives) materials[p.material] ??= (([r, m, n], q) => { const map = { skin: 'normal', cloth: 'cloth', leather: 'leather', hair: 'hair' }[q], x = d.createMaterial(q).setRoughnessFactor(r).setMetallicFactor(m); if (n && maps[map]) x.setNormalTexture(maps[map]).setNormalScale(n); if (q === 'skin') { x.setBaseColorTexture(maps.base); if (maps.orm) x.setMetallicRoughnessTexture(maps.orm).setMetallicFactor(0); else x.setRoughnessFactor(.55); } if (q === 'metal') { if (maps.metal) x.setMetallicRoughnessTexture(maps.metal); else x.setRoughnessFactor(.38).setMetallicFactor(.85); } return x; })(FINISH[p.material], p.material);
  const scene = d.createScene(id), top = d.createNode(id); scene.addChild(top); const bones = Object.fromEntries(doc.bones.map(b => [b.name, d.createNode(b.name).setMatrix(b.matrix)])), skin = d.createSkin(id); for (const b of doc.bones) { (b.parent ? bones[b.parent] : top).addChild(bones[b.name]); skin.addJoint(bones[b.name]); }
  const accessor = (a, type) => d.createAccessor().setArray(a).setType(type).setBuffer(buffer), TYPE = [, 'SCALAR', 'VEC2', 'VEC3', 'VEC4', , , , , , , , , , , , 'MAT4'];
  skin.setInverseBindMatrices(accessor(new Float32Array(doc.bones.flatMap(b => invert(b.world))), 'MAT4'));
  for (const mesh of ['body', 'face']) {
    const m = d.createMesh(mesh); if (mesh === 'face') m.setWeights(doc.morphs.map(() => 0)).setExtras({ targetNames: doc.morphs }); top.addChild(d.createNode(mesh).setMesh(m).setSkin(skin));
    for (const p of doc.primitives.filter(p => p.mesh === mesh)) {
      const x = d.createPrimitive().setMaterial(materials[p.material]).setIndices(accessor(p.index.length < 65536 * 3 && p.data.POSITION.length / 3 < 65535 ? new Uint16Array(p.index) : p.index, 'SCALAR')), repeat = FINISH[p.material][3]; if (repeat !== 1) p.data.TEXCOORD_0 = p.data.TEXCOORD_0.map(v => v * repeat);
      const mapped = materials[p.material].getNormalTexture() || materials[p.material].getBaseColorTexture() || materials[p.material].getMetallicRoughnessTexture();
      for (const k in WIDTH) if (k !== 'TEXCOORD_0' || mapped) x.setAttribute(k, accessor(p.data[k], TYPE[WIDTH[k]]).setNormalized(k === 'COLOR_0'));
      p.targets.forEach((t, i) => x.addTarget(d.createPrimitiveTarget(doc.morphs[i]).setAttribute('POSITION', accessor(t, 'VEC3')))); m.addPrimitive(x);
    }
  }
  d.createExtension(KHRMeshQuantization).setRequired(true); d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await d.transform(reorder({ encoder: MeshoptEncoder, target: 'performance' }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 16, quantizeWeight: 8, quantizationVolume: 'scene' }));
  const bytes = await new NodeIO().registerExtensions([KHRTextureBasisu, KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).writeBinary(d);
  const report = await validator.validateBytes(new Uint8Array(bytes), { maxIssues: 20 }); if (report.issues.numErrors) throw new Error(name + ': ' + JSON.stringify(report.issues.messages.slice(0, 5)));
  mkdirSync(out, { recursive: true }); writeFileSync(join(out, file + '.glb'), bytes); return { file: file + '.glb', kb: +(bytes.length / 1024).toFixed(1), warnings: report.issues.numWarnings, notes: [...new Set(report.issues.messages.map(m => m.code))] };
}
function invert(m) { const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1], t = [m[12], m[13], m[14]]; for (let i = 0; i < 3; i++) r[12 + i] = -(r[i] * t[0] + r[4 + i] * t[1] + r[8 + i] * t[2]); return r; }

const docs = TIERS.map(t => read(`${id}-${t}`)), errors = docs.map(thin), bounds = docs.map(box).reduce((a, b) => [0, 1].map(k => a[k].map((v, i) => Math[k ? 'max' : 'min'](v, b[k][i])))).map((b, k) => b.map(v => (k ? Math.ceil : Math.floor)(v * 1000) / 1000)); // whole millimetres, so rounding never splits the tiers
for (const [i, doc] of docs.entries()) { pin(doc, bounds); const triangles = doc.primitives.reduce((n, p) => n + p.index.length / 3, 0); console.log(JSON.stringify({ title, tier: TIERS[i], triangles, simplifyError: +errors[i].toFixed(4), ...await write(doc) })); }
