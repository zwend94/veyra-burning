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
  ...figure('tamsin', 'Tamsin', 'The Kindling organiser at her Halden booth and in conversation; driven by the shared people.js joints.'),
  ...figure('brannik', 'Brannik', 'The horned keeper of the Broken Compass at his station and in conversation; driven by the shared people.js joints.'),
  ...figure('sable', 'Sable', 'The Sump medic at her table and in conversation; driven by the shared people.js joints.'),
  ...figure('varro', 'Commander Varro', 'The commander at her station aboard the Long Patience and in conversation; driven by the shared people.js joints.'),
  ...figure('mara', 'Mara Tesk', 'The relay operator at Ashwater through the prologue; driven by the shared people.js joints.'),
  ...figure('marsh', 'Marsh', 'The grower in the Canopy Gardens, working at his station and in conversation; driven by the shared people.js joints.'),
  ...TIERS.map((label, qualityTier) => [qualityTier ? `townsfolk-${label}` : 'townsfolk', {
    ...(qualityTier ? { variantOf: 'townsfolk' } : {}), qualityTier, category: 'character', profile: 'gltf2', path: `characters/townsfolk${qualityTier ? '-' + label : ''}`,
    family: 'cast', title: `Townsfolk kit${qualityTier ? ' — ' + label : ''}`, facing: '+Z', use: 'Every walking person of every crowd: js/crowd-figure.js draws all of them from this one mesh, each showing their own modules.', collision: false,
    source: 'tools/character/townsfolk.py', sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/tools/character/townsfolk.py', provenance,
    lod: `${label} of four tiers sharing joints, bounds, twenty-four modules, two face and build targets and one draw`,
    optimization: 'Per-module simplification, quantized attributes and meshopt compression; vertex colour only, no textures.', status: 'Native instanced crowd; acceptance tracked in QA_REPORT.md',
  }]),
  ...[['kharuun', 'Kharuun', 'wound head cloth, wide sun hat, long dust mantle and lapped tunic'], ['elyndra', 'Elyndra', 'oilskin with storm cape, peaked rain hood, storm hat and pointed shawl'], ['chandra', 'Chandra', 'pleated civic gown, open-sided tabard, round cap and pleated mantle'], ['habes', 'Habes', 'flounced bell gown, standing fan collar, tall court hat and stiff mantle']].flatMap(([id, name, what]) => TIERS.map((label, qualityTier) => [`folk-${id}${qualityTier ? '-' + label : ''}`, {
    ...(qualityTier ? { variantOf: `folk-${id}` } : {}), qualityTier, category: 'character', profile: 'gltf2', path: `characters/folk-${id}${qualityTier ? '-' + label : ''}`,
    family: 'cast', title: `${name} clothing${qualityTier ? ' — ' + label : ''}`, facing: '+Z', use: `The crowds of ${name}: ${what}, worn in place of the townsfolk kit's own.`, collision: false,
    source: 'tools/character/worlds.py', sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/tools/character/worlds.py', provenance,
    lod: `${label} of four tiers; replaces four kit modules at the same triangle share and adds no draw`,
    optimization: 'Per-module simplification, quantized attributes and meshopt compression; vertex colour only, no textures.', status: 'Native instanced crowd clothing; acceptance tracked in QA_REPORT.md',
  }])),
  // Compact rigid merchant variants, not skinned hero models. The original
  // generator is pinned; the native Metro consumer admits one replacement.
  ...['medium','high'].map(label => [`market-vendor-${label}`, {
    path: `characters/market-vendor-${label}`, family:'cast', facing:'+Z', variantOf:'market-vendor', qualityTier:label==='medium'?1:2,
    title:`Market vendor — ${label} detail`,
    use:'Optional existing Metro decorative keeper detail; the canonical anchor and collider are unchanged.',
    source:'tools/build-cast-assets.mjs', sourceUrl:'https://github.com/zwend94/veyra-burning/blob/72f1678418f36e29c60c94a78143f9adb7ae11cc/tools/build-cast-assets.mjs',
    lod:`Near-field quality ${label}; replaces one canonical instance within the existing triangle allowance`,
    optimization:'Original compact rigid jointed geometry and four unchanged authored clips; no external assets.',
    status:'Exact original recovered geometry; Metro replacement, rendered acceptance tracked separately',
  }]),
]);
