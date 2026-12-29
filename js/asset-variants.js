// Material overrides are keyed by the authored GLB material name.
const variants = new Map();
const unit = value => Number.isFinite(value) && value >= 0 && value <= 1;

export function registerAssetVariant({id, assetId, planet, materials, geometryByQuality = {}, ...metadata}) {
  if (!id || typeof id !== 'string' || !assetId || typeof assetId !== 'string' || variants.has(id)) {
    throw new Error('Invalid or duplicate asset variant');
  }
  const entries = Object.entries(materials ?? {}).map(([name, finish]) => {
    const {tint, roughness, metalness} = finish;
    if ((tint !== undefined && (!Array.isArray(tint) || tint.length !== 3 || !tint.every(unit))) ||
        (roughness !== undefined && !unit(roughness)) || (metalness !== undefined && !unit(metalness))) {
      throw new Error('Invalid finish for variant ' + id);
    }
    return [name, Object.freeze({...finish, tint: tint && Object.freeze([...tint])})];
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
async function sourceFor(variant, quality, listing) {
  const replacement = Object.hasOwn(variant.geometryByQuality, quality) ? variant.geometryByQuality[quality] : null;
  if (!replacement) return variant.assetId;
  const rows = await listing();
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

export async function acquireAssetVariant(id, acquire, { quality = 'medium', listing } = {}) {
  const variant = assetVariant(id);
  if (!variant) throw new Error('Unknown asset variant: ' + id);
  const sourceId = await sourceFor(variant, quality, listing);
  const lease = await acquire(sourceId);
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
    lease.release();
    disposeMaterials();
  }};
}
