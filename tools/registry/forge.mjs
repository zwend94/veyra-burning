// Near-field variants built by tools/build-forge-assets.mjs. The original asset
// id stays canonical for placement, collision and saves.
// Partitioned catalogue for every variant that is only drawn through loaders
// that ask for it by id. The metro, Concord and Chandra still read the base list.
const IN_BASE = new Set(['metro-corner-storefront', 'transit-stop', 'cargo-crate', 'dominion-envoy-residence']);
export const shard = row => IN_BASE.has(row.variantOf) ? undefined : 'forge-detail';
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
  ...made('elyndra-monitoring-skiff', 'ships', 'civilian-orbital', 'spacecraft', 'Elyndra monitoring skiff', '-Z',
    'Existing Elyndra survey craft; glazed wheelhouse, instrument outriggers and a railed working deck.'),
  ...made('docking-arm', 'buildings', 'orbital', 'building', 'Docking arm', '+Z',
    'Existing station arms; ribbed pressure tube, window strips, soft-dock ring, claws and service strut.'),
  ...made('station-hub', 'buildings', 'orbital', 'building', 'Free station hub', 'radial',
    'Existing civil stations; window decks, ribbed belt, control room, tank farm and four docking ports.'),
  ...made('station-ring', 'buildings', 'orbital', 'building', 'Habitat ring segment', 'radial',
    'Existing civil stations; cabin and promenade windows, framed hull, bulkhead couplings and a girder spoke.'),
  ...made('hangar-bay', 'interiors', 'orbital', 'interior', 'Hangar bay module', '-Z mouth',
    'Existing station hangars; skinned hull, control gallery, crane and stores round an unchanged clear pad.'),
  ...made('metro-corner-storefront', 'buildings', 'metropolis-modular', 'building', 'Corner store shell', '+Z',
    'Existing Zenith corner shops; stocked back walls, glazed display bays, sign band and roof plant. Both entrances stay open.'),
  ...made('transit-stop', 'props', 'metropolis', 'interior', 'Transit shelter', '+Z',
    'Existing pavement shelters; glazed back, slatted bench, lit soffit and route board.'),
  ...made('zenith-dining-booth', 'interiors', 'zenith-modular', 'interior', 'Zenith dining booth', '+Z',
    'Existing public seating; channelled upholstery, laid table and lamp rail.'),
  ...made('cargo-crate', 'props', 'furniture', 'interior', 'Cargo crate', '+Z',
    'Existing crates in hangars, markets and holds; moulded case with castings, latches and webbing.'),
  ...made('tavern-bar', 'interiors', 'rpg-interiors', 'interior', 'Tavern bar and shelves', '+Z',
    'Existing bars in Ashwater and on the Zenith; framed counter panels, rail, tap tower and stocked shelves.'),
  ...made('zenith-retail-counter', 'interiors', 'zenith-modular', 'interior', 'Zenith retail counter', '+Z',
    'Existing civic and commercial counters; fluted piers, glazed vitrines of goods, till and sample trays.'),
  ...made('dominion-envoy-residence', 'buildings', 'dominion-landmark', 'building', 'Envoy residence', '+Z',
    'Existing legation residence; fluted colonnade, framed windows, doors, cornices and a planted roof terrace.'),
]);
