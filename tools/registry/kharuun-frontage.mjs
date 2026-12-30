// Kharuun frontage kit (tools/build-kharuun-frontage.mjs): four desert street
// fronts, each with near-field medium and high detail.
import { ASSET_QUALITY } from '../../js/asset-quality.js';

const source = 'tools/build-kharuun-frontage.mjs';
const base = { family: 'kharuun', facing: '+Z', source, sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/' + source };
const bays = {
  'kharuun-front-dwelling': ['Kharuun dwelling front', 'Arched door, deep windows, beam ends, rain jar and wind catcher tower.'],
  'kharuun-front-water': ['Kharuun water seller front', 'Arched counter with jars, raised copper cistern, meter and shade cloth.'],
  'kharuun-front-salvage': ['Kharuun salvage trader front', 'Parts racks, patched hull plate, corrugated canopy and thruster scrap.'],
  'kharuun-front-spice': ['Kharuun spice arcade front', 'Twin arches, heaped spice bowls, hanging bundles, banners and a low dome.'],
};
export const rows = Object.fromEntries(Object.entries(bays).flatMap(([id, [title, use]]) => [
  [id, { ...base, path: 'buildings/' + id, title, use }],
  ...[[1, 'medium'], [2, 'high']].map(([qualityTier, label]) => [ASSET_QUALITY[id][label], {
    ...base, path: 'buildings/' + id + '-' + label, title: title + ' — ' + label + ' detail',
    use: 'Near-field ' + label + ' detail for ' + id + ' inside the identical envelope.',
    variantOf: id, qualityTier, lod: 'Near-field quality ' + qualityTier + ' variant; ' + id + ' remains canonical' }]),
]));
