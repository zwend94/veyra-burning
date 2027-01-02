// Per-deliverable limits for new GLBs. Scene and resident budgets are enforced
// separately. Legacy vertex-colour assets retain their original intake profile.
const KiB = 1024;
const profiles = {
  spacecraft: [
    [96, 1800, 4, 128, 128, 128],
    [160, 4200, 6, 256, 320, 384],
    [320, 11000, 8, 512, 896, 1536],
    [900, 48000, 14, 1024, 4096, 6144],
  ],
  building: [
    [80, 1400, 4, 128, 128, 128],
    [144, 3400, 6, 256, 320, 384],
    [288, 9500, 8, 512, 768, 1536],
    [768, 36000, 12, 1024, 3072, 6144],
  ],
  interior: [
    [64, 1000, 4, 128, 96, 128],
    [128, 2600, 5, 256, 256, 384],
    [224, 7000, 6, 512, 640, 1536],
    [640, 24000, 10, 1024, 2048, 6144],
  ],
  character: [
    [144, 4800, 10, 128, 256, 128],
    [224, 7200, 12, 256, 512, 384],
    [384, 13000, 14, 512, 1024, 1536],
    [1024, 45000, 18, 1024, 4096, 6144],
  ],
};

export function assetBudget(category, tier) {
  const limits = Object.hasOwn(profiles, category) && profiles[category][tier];
  if (!limits || !Number.isInteger(tier)) throw new Error('Unknown asset category or tier');
  const [bytes, triangles, draws, textureSize, geometryBytes, textureBytes] = limits;
  return { bytes: bytes * KiB, triangles, draws, textureSize, geometryBytes: geometryBytes * KiB, textureBytes: textureBytes * KiB };
}

export function checkAssetBudget(metrics, category, tier) {
  const limits = assetBudget(category, tier);
  for (const [field, max] of Object.entries(limits)) {
    if (!Number.isSafeInteger(metrics[field]) || metrics[field] < 0 || metrics[field] > max) {
      throw new Error(`GLB budget ${category}/${tier}: ${field} ${metrics[field]} exceeds ${max} or is unmeasured`);
    }
  }
}

export function lowMemoryAssets(){
  return (typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)||
    (typeof navigator!=='undefined'&&navigator.deviceMemory<=4);
}
