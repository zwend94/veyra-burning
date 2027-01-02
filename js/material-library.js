// Assigns the baked families (material-recipes.js) to named materials of approved native models,
// on top of the rigid finish in surface-finish.js. One texture array shared by every user: no extra
// draw call, pass or geometry. The last material to be disposed frees the texture.
import * as T from './vendor/three/build/three.module.min.js';
import { FAMILIES, bakeLayer } from './material-recipes.js';

// Metres covered by one recipe tile (one number, or [across, up]) and how strongly each channel is applied.
// Masonry and industrial tiles are whole multiples of the sandstone and hull finish cells, so joints coincide.
export const FAMILY_LOOK = Object.freeze({
  masonry: { metres: [5.1 / 1.15, 4.92 / 1.15], albedo: .34, rough: .12, relief: .030 },
  metal: { metres: 1.0, albedo: .22, rough: .22, relief: .004 },
  glass: { metres: 1.6, albedo: .08, rough: .10, relief: .002 },
  fabric: { metres: .5, albedo: .22, rough: .10, relief: .006 },
  leather: { metres: .7, albedo: .45, rough: .22, relief: .014 },
  pavement: { metres: 2.0, albedo: .32, rough: .14, relief: .024 },
  industrial: { metres: [6.4, 7], albedo: .20, rough: .20, relief: .004 },
});
// CC0 scans (tools/materials/pack-cc0.py, assets/CREDITS.md) replace a recipe's layer once they load;
// the recipe stays as the fallback. metres: one tile of the scan.
export const SCANS = Object.freeze({
  masonry: { path: 'assets/textures/material-masonry.webp', metres: 3 },
  leather: { path: 'assets/textures/material-leather.webp', metres: 1.5 },
  metal: { path: 'assets/textures/material-metal.webp', metres: 1 },
  industrial: { path: 'assets/textures/material-industrial.webp', metres: 4 },
});
// Regional variation is uniforms only: tile size, wear strength and a slight cast.
export const REGIONS = Object.freeze({
  veyra: { scale: 1, wear: 1, tint: [1, 1, 1] },
  kharuun: { scale: 1.15, wear: 1.2, tint: [1.05, .99, .92] },
  elyndra: { scale: 1, wear: .8, tint: [.95, 1.01, 1.04] },
  chandra: { scale: .9, wear: .7, tint: [1.03, 1, .96] },
  habes: { scale: .9, wear: .6, tint: [1.04, 1.01, .95] },
  zenith: { scale: 1, wear: .65, tint: [.98, .99, 1.03] },
});
// Approved placements only, by canonical asset id then material name. Quality variants of an id
// inherit it. A `dark` entry fades out on pale vertex colour, for models whose one matte material
// covers both upholstery and table tops. A `light` entry keeps stone variation off dark doors/roofs.
// Lit screens, glass and cast are excluded by construction.
export const MATERIAL_SETS = Object.freeze({
  'kharuun-hab': { region: 'kharuun', materials: { 'Workshop matte': 'masonry' } },
  'zenith-dining-booth': { region: 'zenith', materials: { 'Workshop matte': 'leather', 'Brushed metal': 'metal' }, dark: ['leather'] },
  'crooked-lantern': { region: 'veyra', materials: { 'Workshop matte': 'industrial', 'Brushed metal': 'metal' } },
  // Existing original Blender models, native placements in craft-places.js.
  // Pale stone and rammed earth take the licensed masonry layer. Dark roof,
  // doors and fittings deliberately avoid it; all authored emissive slots stay untouched.
  // Fine scan grain disappears in the mip chain at walking distance. Larger
  // tile scale plus deterministic broad wear makes the material readable on
  // these four models only. Their authored metalness and colours remain intact.
  'elyndra-tide-lab': { region: 'elyndra', materials: { 'Workshop matte': 'masonry', 'Brushed metal': 'metal' }, light: ['masonry'],
    looks: { masonry: { tile: 1.25, contrast: 1.7, rough: 1.15, macro: .42, patch: 1.15 },
      metal: { tile: 2.1, contrast: 2.6, rough: 1.3, macro: .62, patch: .8 } } },
  'chandra-reading-kiosk': { region: 'chandra', materials: { 'Brushed metal': 'metal' },
    looks: { metal: { tile: 2.3, contrast: 3, rough: 1.3, macro: .66, patch: .75 } } },
  'habes-tea-pavilion': { region: 'habes', materials: { 'Brushed metal': 'metal' },
    looks: { metal: { tile: 2.2, contrast: 3.2, rough: 1.25, macro: .64, patch: .8 } } },
  'kharuun-wash-shelter': { region: 'kharuun', materials: { 'Workshop matte': 'masonry', 'Brushed metal': 'industrial' }, light: ['masonry'],
    looks: { masonry: { tile: 1.1, contrast: 1.25, rough: 1.1, macro: .20, patch: 1.2 },
      industrial: { tile: 1.15, contrast: 1.35, rough: 1.1, macro: .25, patch: 1.3 } } },
});

// amount is the A/B switch; tier follows the graphics quality. Phone keeps colour and roughness only.
export const materialDetail = { amount: { value: 1 }, relief: { value: 1 }, tier: 2 };
export function setMaterialTier(quality) {
  materialDetail.tier = quality;
  materialDetail.relief.value = quality > 0 ? 1 : 0;
}
export const atlasSize = tier => tier > 0 ? 256 : 128;

// Layers bake on first use, so a model never waits for families it does not wear.
const atlases = new Map(); // size -> { texture, users, baked, scanned, tiles }
export const atlasStats = () => [...atlases].map(([size, a]) => ({ size, users: a.users, baked: [...a.baked], scanned: [...a.scanned] }));
const pair = metres => [metres].flat().length > 1 ? metres : [metres, metres];

// The strip holds albedo, roughness and height one above the other; they become the layer's R, G and B.
async function loadScan(atlas, size, family) {
  const scan = SCANS[family];
  if (!scan || typeof createImageBitmap !== 'function') return;
  try {
    const response = await fetch(new URL('../' + scan.path, import.meta.url));
    if (!response.ok) return;
    const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none' });
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true }), third = bitmap.height / 3;
    const data = atlas.texture.image.data, offset = FAMILIES.indexOf(family) * size * size * 4;
    for (let c = 0; c < 3; c++) {
      context.drawImage(bitmap, 0, c * third, bitmap.width, third, 0, 0, size, size);
      const pixels = context.getImageData(0, 0, size, size).data;
      for (let i = 0; i < size * size; i++) data[offset + i * 4 + c] = pixels[i * 4];
    }
    bitmap.close();
    if (atlases.get(size) !== atlas) return; // released while loading
    atlas.tiles[family].value.set(...pair(scan.metres));
    atlas.scanned.add(family); atlas.texture.needsUpdate = true;
  } catch { /* offline or undecodable: the baked recipe stays */ }
}
function acquireAtlas(size, family) {
  let atlas = atlases.get(size);
  if (!atlas) {
    const texture = new T.DataArrayTexture(new Uint8Array(size * size * 4 * FAMILIES.length), size, size, FAMILIES.length);
    texture.name = 'material-atlas-' + size;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.magFilter = T.LinearFilter; texture.minFilter = T.LinearMipmapLinearFilter;
    texture.generateMipmaps = true; texture.anisotropy = 4;
    atlases.set(size, atlas = { texture, users: 0, baked: new Set(), scanned: new Set(), tiles: {} });
  }
  if (!atlas.baked.has(family)) {
    bakeLayer(family, size, atlas.texture.image.data, FAMILIES.indexOf(family) * size * size * 4);
    atlas.baked.add(family); atlas.texture.needsUpdate = true;
    atlas.tiles[family] = { value: new T.Vector2(...pair(FAMILY_LOOK[family].metres)) };
    loadScan(atlas, size, family);
  }
  atlas.users++;
  return atlas;
}
function releaseAtlas(size) {
  const atlas = atlases.get(size);
  if (!atlas || --atlas.users) return;
  atlases.delete(size);
  atlas.texture.dispose();
}

const num = n => Number(n).toFixed(5);
// shared: the finish's own amount uniform, so a cinematic that suspends the finish suspends this too.
export function applyMaterial(material, family, region = 'veyra', shared = materialDetail.amount, dark = false, light = false, boost = null) {
  const look = FAMILY_LOOK[family], place = REGIONS[region];
  if (!look || !place) throw new Error('Unknown material family or region: ' + family + '/' + region);
  if (!material.isMeshStandardMaterial || material.userData.materialFamily) return material;
  const size = atlasSize(materialDetail.tier), atlas = acquireAtlas(size, family);
  material.userData.materialFamily = family;
  const released = () => { material.removeEventListener('dispose', released); releaseAtlas(size); };
  material.addEventListener('dispose', released);
  const previous = material.onBeforeCompile, previousKey = material.customProgramCacheKey;
  // All override values become shader constants and participate in the program
  // key so two leased models never accidentally share the wrong wear recipe.
  const boostKey = boost ? ':worldfinish:' + [boost.tile, boost.contrast, boost.rough, boost.macro, boost.patch].map(num).join(':') : '';
  const broadWear = boost ? `
float vMatHash(vec2 p) {
  vec3 h=fract(vec3(p.xyx)*.1031);
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float vMatNoise(vec2 p) {
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(vMatHash(i),vMatHash(i+vec2(1.,0.)),f.x),
             mix(vMatHash(i+vec2(0.,1.)),vMatHash(i+vec2(1.,1.)),f.x),f.y)*2.-1.;
}` : '';
  material.onBeforeCompile = (s, r) => {
    previous.call(material, s, r);
    Object.assign(s.uniforms, { vMatAtlas: { value: atlas.texture }, vMatAmount: materialDetail.amount,
      vMatShared: shared, vMatRelief: materialDetail.relief, vMatTile: atlas.tiles[family] });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMatP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMatP=transformed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMatP; uniform mediump sampler2DArray vMatAtlas; uniform float vMatAmount, vMatShared, vMatRelief; uniform vec2 vMatTile; vec3 vMat=vec3(0.);\n${broadWear}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ // one fetch, projected on the dominant face, in model metres
  vec3 n=abs(cross(dFdx(vMatP),dFdy(vMatP)));
  vec2 u=n.y>max(n.x,n.z)?vMatP.xz:(n.x>n.z?vMatP.zy:vMatP.xy);
  vMat=(texture(vMatAtlas,vec3(u/(vMatTile*${num(place.scale * (boost?.tile || 1))}),${num(FAMILIES.indexOf(family))})).rgb*2.-1.)*vMatAmount*vMatShared;
  ${boost ? `// Broad stable model-space patina, no additional texture sample or height disturbance.
  float vWear=vMatNoise(u/${num(boost.patch)})*${num(boost.macro)}*vMatAmount*vMatShared;
  vMat.r+=vWear; vMat.g-=vWear*.30;` : ''}
  ${dark ? 'vMat*=1.-smoothstep(.3,.55,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));' : ''}
  // Pale masonry lives on the same vertex-colour material as roof, door and signage backing.
  // Attenuate both scan channels and tint on the dark parts so the regional palette remains authored.
  float vCover=${light ? 'smoothstep(.20,.48,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)))' : '1.'};
  vMat*=vCover;
  diffuseColor.rgb*=(1.+vMat.r*${num(look.albedo * place.wear * (boost?.contrast || 1))})*mix(vec3(1.),vec3(${place.tint.map(num)}),vMatAmount*vMatShared*vCover);
}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+vMat.g*${num(look.rough * place.wear * (boost?.rough || 1))},.05,1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ // relief from the baked height, faded out before it can shimmer
  float k=vMatRelief*${num(look.relief)}*(1.-smoothstep(10.,32.,length(vViewPosition)));
  if(k>0.){ vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); float hx=dFdx(vMat.b)*k, hy=dFdy(vMat.b)*k;
    vec3 r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1);
    normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)); } }`);
  };
  material.customProgramCacheKey = () => previousKey.call(material) + ':mat1:' + family + ':' + region + (dark ? ':dark' : '') + (light ? ':light' : '') + boostKey;
  material.needsUpdate = true;
  return material;
}

// Called once per decoded model, so every placement and lease shares the result.
export function applyMaterialSet(scene, info, shared) {
  const set = MATERIAL_SETS[info?.variantOf || info?.id];
  if (!set) return;
  scene.traverse(object => {
    if (!object.isMesh) return;
    for (const material of [object.material].flat()) {
      const family = set.materials[material.name];
      if (family) applyMaterial(material, family, set.region, shared, set.dark?.includes(family), set.light?.includes(family), set.looks?.[family]);
    }
  });
}
