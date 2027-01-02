// The original asset ID remains canonical for both gameplay and collision.
const row = (variantOf, folder, family, title, facing, category, qualityTier, use) => {
  const label = ['low', 'medium', 'high', 'ultra'][qualityTier];
  return [variantOf + '-' + label, {
    variantOf, qualityTier, category, profile: 'gltf2', path: folder + '/' + variantOf + '-' + label,
    family, title: title + ' — ' + label, facing, use,
    source: 'tools/build-asset-production.mjs',
    sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/tools/build-asset-production.mjs',
    optimization: 'Authored near-field geometry; meshopt on profitable high-tier views; KTX2 on Ultra shuttle plating.',
    status: 'Native tier variant; acceptance tracked in QA_REPORT.md',
  }];
};
export const rows = Object.fromEntries([
  ...[1, 2, 3].map(tier => row('relief-shuttle', 'ships', 'orbital', 'Civilian relief shuttle', '-Z', 'spacecraft', tier,
    'Existing orbital dressing at Habes and other stations; fitted drive housings, canopy framing and hull plating.')),
  row('kharuun-hab', 'buildings', 'kharuun', 'Kharuun settlement dwelling', '+Z', 'building', 3,
    'Existing Ashwater dwelling; ceramic band, carved timber and lintel detail.'),
  row('table-set', 'interiors', 'rpg-interiors', 'Table, stools and hanging lamp', '+Z', 'interior', 3,
    'Existing public interiors; inlaid tabletop, brass ferrules, drinkware and lamp fittings.'),
  row('dockhand', 'characters', 'cast', 'Dockhand', '+Z', 'character', 3,
    'Existing Ashwater work figure; face loft, quilted workwear, ribbed cuffs and cap hardware on the original joint rig.'),
]);
