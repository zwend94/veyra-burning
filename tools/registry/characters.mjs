// Skinned hero figures from tools/character (Blender build, then compile.mjs).
// The body is fitted from the CC0 MakeHuman base mesh; clothing, hair, maps and rig are original.
const source = 'tools/character/build.py', sourceUrl = 'https://github.com/zwend94/veyra-burning/blob/main/' + source;
const provenance = {
  license: 'CC0-1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  creator: 'MakeHuman team (base body); Veyra Burning contributors (design, clothing, hair, maps, rig fit)',
  attribution: 'Body base: MakeHuman hm08 mesh and targets, CC0 1.0. No attribution required; credited voluntarily.',
  downloadUrl: 'https://extensions.blender.org/download/sha256:c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad/add-on-mpfb-v2.0.18.zip',
  sourceSha256: 'c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad',
  sourceFiles: ['data/3dobjs/base.obj', 'data/rigs/standard/rig.default.json', 'data/rigs/standard/weights.default.json', 'data/targets (exact list and digests: docs/asset-fidelity/characters/makehuman-inputs.json)'],
};
const TIERS = ['low', 'medium', 'high', 'ultra'];
const figure = (id, title, use) => TIERS.map((label, qualityTier) => [qualityTier ? `${id}-${label}` : id, {
  ...(qualityTier ? { variantOf: id } : {}), qualityTier, category: 'character', profile: 'gltf2', path: `characters/${id}${qualityTier ? '-' + label : ''}`,
  family: 'cast', title: qualityTier ? `${title} — ${label}` : title, facing: '+Z', use, collision: false, source, sourceUrl, provenance,
  lod: `${label} of four tiers sharing joints, bounds and seven draws`,
  optimization: 'Mesh simplification, quantized attributes, meshopt compression and KTX2 maps; lazy loading through the shared library.',
  status: 'Native skinned figure; acceptance tracked in QA_REPORT.md',
}]);
export const shard = 'characters'; // assets/manifest-characters.json, added by js/character-shard.js
export const rows = Object.fromEntries([
  ...figure('lord-malek', 'Lord Malek', 'Prologue visitor and duellist, and the Act I audience projection; driven by the shared people.js joints.'),
  ...figure('carnivorous', 'Carnivorous', 'The player character on foot, the gear preview and the prologue pilot; driven by the shared people.js joints, recoloured by the wardrobe.'),
  ...figure('odessa', 'Odessa Pell', 'The shipwright at her Halden Terrace station and in conversation; driven by the shared people.js joints.'),
  ...figure('tamsin', 'Tamsin', 'The yard mechanic at her Halden station and in conversation; driven by the shared people.js joints.'),
  ...figure('brannik', 'Brannik', 'The horned smith at his station and in conversation; driven by the shared people.js joints.'),
  ...figure('sable', 'Sable', 'The Sump medic at her table and in conversation; driven by the shared people.js joints.'),
  // Recovered compact rigid assets, NOT skinned hero variants or active quality
  // targets. The exact archived generator and source are pinned in provenance.
  ...['medium','high'].map(label => [`market-vendor-${label}`, {
    path: `characters/market-vendor-${label}`, family:'cast', facing:'+Z',
    title:`Market vendor — recovered ${label} candidate`,
    use:'Held native-quality candidate for market-vendor; no automatic substitution or gameplay activation. Review-only explicit asset inspection.',
    source:'tools/build-cast-assets.mjs', sourceUrl:'https://github.com/zwend94/veyra-burning/blob/72f1678418f36e29c60c94a78143f9adb7ae11cc/tools/build-cast-assets.mjs',
    lod:`Recovered ${label} geometry for canonical market-vendor; pending scoped quality admission`,
    optimization:'Original compact rigid jointed geometry and four unchanged authored clips; no external assets.',
    status:'Exception — recovered exact original, automatic quality selection intentionally disabled',
  }]),
]);
