// Near-field variants built by tools/build-forge-assets.mjs. The original asset
// id stays canonical for placement, collision and saves.
const label = ['low', 'medium', 'high'];
const made = (variantOf, folder, family, category, title, facing, use) => [1, 2].map(qualityTier => [variantOf + '-' + label[qualityTier], {
  variantOf, qualityTier, category, profile: 'gltf2', path: folder + '/' + variantOf + '-' + label[qualityTier], family, facing,
  title: title + ' — ' + label[qualityTier] + ' detail', use, source: 'tools/build-forge-assets.mjs',
  sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/tools/build-forge-assets.mjs',
  lod: 'Near-field quality ' + qualityTier + ' variant; original ' + variantOf + ' remains canonical',
  optimization: 'Bevelled geometry with weighted normals; occlusion, wear and grime baked into 16-bit vertex colour; meshopt; no textures; original draw count.',
  status: 'Native near-field quality consumer; software WebGL renders only, physical-device acceptance pending',
}]);
export const rows = Object.fromEntries([
  ...made('cargo-tug', 'ships', 'orbital', 'spacecraft', 'Cargo tug', '-Z',
    'Existing civil traffic in every orbit; glazed crew block, girder spine, clamped freight pods and drive bells.'),
]);
