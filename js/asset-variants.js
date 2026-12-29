// Variant definitions are registered against the manifest's existing asset IDs.
// A variant only changes a lease's materials, leaving cached geometry untouched.
const variants = new Map();

export function registerAssetVariant(definition) {
  if (!definition || typeof definition.id !== 'string' || !definition.id ||
      typeof definition.assetId !== 'string' || !definition.assetId || variants.has(definition.id)) {
    throw new Error('Invalid or duplicate asset variant');
  }
  const tint = definition.tint;
  if (tint !== undefined && (!Array.isArray(tint) || tint.length !== 3 ||
      tint.some(value => !Number.isFinite(value) || value < 0 || value > 1))) {
    throw new Error('Invalid asset variant tint');
  }
  const entry = Object.freeze({...definition, tint: tint && Object.freeze([...tint])});
  variants.set(entry.id, entry);
  return entry;
}

export function assetVariant(id) { return variants.get(id); }
export function assetVariants() { return [...variants.values()]; }

export async function acquireAssetVariant(id, acquire) {
  const variant = assetVariant(id);
  if (!variant) throw new Error('Unknown asset variant: ' + id);
  const lease = await acquire(variant.assetId);
  const materials = new Map();
  try {
    if (variant.tint) lease.scene.traverse(object => {
      if (!object.isMesh || !object.material) return;
      const clone = material => {
        if (!materials.has(material)) {
          const copy = material.clone();
          copy.color?.multiplyRGB(...variant.tint);
          materials.set(material, copy);
        }
        return materials.get(material);
      };
      object.material = Array.isArray(object.material) ? object.material.map(clone) : clone(object.material);
    });
  } catch (error) {
    for (const material of materials.values()) material.dispose();
    lease.release();
    throw error;
  }
  let released = false;
  return {...lease, variant, release() {
    if (released) return;
    released = true;
    for (const material of materials.values()) material.dispose();
    lease.release();
  }};
}
