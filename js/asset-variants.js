import { compatibleQualityAsset } from './asset-quality.js';
// Material overrides are keyed by the authored GLB material name.
const variants = new Map();
const vec = (value, size, test) => Array.isArray(value) && value.length === size && value.every(test);
const unit = value => Number.isFinite(value) && value >= 0 && value <= 1;

export function registerAssetVariant({id, assetId, planet, materials, geometryByQuality = {}, ...metadata}) {
  if (!id || typeof id !== 'string' || !assetId || typeof assetId !== 'string' || variants.has(id)) {
    throw new Error('Invalid or duplicate asset variant');
  }
  const entries = Object.entries(materials ?? {}).map(([name, finish]) => {
    const {tint, roughness, metalness, marking} = finish;
    if ((tint !== undefined && !vec(tint,3,unit)) ||
        (roughness !== undefined && !unit(roughness)) || (metalness !== undefined && !unit(metalness))) {
      throw new Error('Invalid finish for variant ' + id);
    }
    if (marking && (!vec(marking.color,3,unit) || !vec(marking.band,2,Number.isFinite) ||
        marking.band[0] >= marking.band[1] || !Number.isFinite(marking.above))) {
      throw new Error('Invalid marking for variant ' + id);
    }
    return [name, Object.freeze({...finish, tint: tint && Object.freeze([...tint]),
      marking:marking && Object.freeze({...marking,color:Object.freeze([...marking.color]),band:Object.freeze([...marking.band])})})];
  });
  const geometry = Object.entries(geometryByQuality);
  if (geometry.some(([quality, source]) => !['low','medium','high'].includes(quality) ||
      typeof source !== 'string' || !source)) {
    throw new Error('Invalid geometry substitution for variant ' + id);
  }
  const entry = Object.freeze({id, assetId, planet, ...metadata,
    geometryByQuality:Object.freeze(Object.fromEntries(geometry)), materials: Object.freeze(Object.fromEntries(entries))});
  variants.set(id, entry);
  return entry;
}

export function assetVariant(id) { return variants.get(id); }
export function assetVariants() { return [...variants.values()]; }

// Only static models with an identical footprint and authored collider may
// substitute geometry through a generic placement. Animated families require
// a family-specific contract for animation targets and clips.
async function sourceFor(variant, quality, listing, selectedQualityAsset) {
  if (selectedQualityAsset) {
    const rows = await listing([variant.assetId, selectedQualityAsset]);
    if (!compatibleQualityAsset(rows.find(r => r.id === variant.assetId), rows.find(r => r.id === selectedQualityAsset))) {
      throw new Error('Incompatible authored quality asset for variant ' + variant.id);
    }
    return selectedQualityAsset;
  }
  const replacement = Object.hasOwn(variant.geometryByQuality, quality) ? variant.geometryByQuality[quality] : null;
  if (!replacement) return variant.assetId;
  const rows = await listing([variant.assetId, replacement]);
  const original = rows.find(row => row.id === variant.assetId);
  const alternate = rows.find(row => row.id === replacement);
  if (original?.format !== 'glb' || alternate?.format !== 'glb' ||
      !original.boundsM || !alternate.boundsM ||
      ['bytes','triangles','draws'].some(metric => !(alternate[metric] <= original[metric])) ||
      original.animations?.length || alternate.animations?.length ||
      JSON.stringify(original.boundsM) !== JSON.stringify(alternate.boundsM) ||
      JSON.stringify(original.collision) !== JSON.stringify(alternate.collision)) {
    throw new Error('Incompatible geometry substitution for variant ' + variant.id);
  }
  return replacement;
}

// Paint an identification band in model-local metres. The existing material
// shader still handles the underlying finish, so there is no overlay mesh.
function applyMarking(copy, original, marking) {
  const glsl = value => value.toFixed(4);
  const [start,end] = marking.band.map(glsl), above = glsl(marking.above);
  const paint = marking.color.map(glsl).join(',');
  copy.onBeforeCompile = (shader, renderer) => {
    original.onBeforeCompile(shader,renderer);
    const varying = '#include <common>\nvarying vec3 vAssetMarkPosition;';
    shader.vertexShader = shader.vertexShader.replace('#include <common>',varying)
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvAssetMarkPosition=position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>',varying)
      .replace('#include <color_fragment>',`#include <color_fragment>
float markZ=vAssetMarkPosition.z;
float markEdge=max(fwidth(markZ),0.002);
float markBand=smoothstep(${start}-markEdge,${start}+markEdge,markZ)
  *(1.0-smoothstep(${end}-markEdge,${end}+markEdge,markZ));
float markMask=markBand*smoothstep(${above}-0.015,${above}+0.015,vAssetMarkPosition.y);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${paint}),markMask*0.88);`);
  };
  copy.customProgramCacheKey = () => original.customProgramCacheKey() + ':band:' + [start,end,above,paint].join(':');
}

export async function acquireAssetVariant(id, acquire, { quality = 'medium', listing, selectedQualityAsset, signal } = {}) {
  const variant = assetVariant(id);
  if (!variant) throw new Error('Unknown asset variant: ' + id);
  const sourceId = await sourceFor(variant, quality, listing, selectedQualityAsset);
  const lease = await acquire(sourceId,{signal});
  const materials = new Map();
  function disposeMaterials() {
    for (const material of materials.values()) material.dispose();
  }
  function isolate(material) {
    if (!Object.hasOwn(variant.materials, material.name)) return material;
    if (materials.has(material)) return materials.get(material);
    const finish = variant.materials[material.name], copy = material.clone();
    materials.set(material, copy);
    // Material.clone does not copy custom shader hooks from the asset loader.
    copy.onBeforeCompile = material.onBeforeCompile;
    copy.customProgramCacheKey = material.customProgramCacheKey;
    if (finish.marking) applyMarking(copy,material,finish.marking);
    if (finish.tint && copy.color) {
      const [red, green, blue] = finish.tint;
      copy.color.setRGB(copy.color.r * red, copy.color.g * green, copy.color.b * blue);
    }
    if ('roughness' in copy && finish.roughness !== undefined) copy.roughness = finish.roughness;
    if ('metalness' in copy && finish.metalness !== undefined) copy.metalness = finish.metalness;
    return copy;
  }
  try {
    lease.scene.traverse(object => {
      if (!object.isMesh || !object.material) return;
      object.material = Array.isArray(object.material) ? object.material.map(isolate) : isolate(object.material);
    });
  } catch (error) {
    disposeMaterials();
    lease.release();
    throw error;
  }
  let released = false;
  return {...lease, variant, sourceId, release() {
    if (released) return;
    released = true;
    try { lease.release(); } finally { disposeMaterials(); }
  }};
}
