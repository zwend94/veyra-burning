// Halden frontage kit (tools/build-frontage-assets.mjs): six interchangeable
// street-front bays, each with near-field medium and high detail.
import { ASSET_QUALITY } from '../../js/asset-quality.js';

const source = 'tools/build-frontage-assets.mjs';
const sourceUrl = 'https://github.com/zwend94/veyra-burning/blob/main/' + source;
const bays = {
  'frontage-residence': ['Residence frontage bay', 'Porch door, stair window, shutters, washing and planting. Replacement candidate for facade-bay: identical envelope.'],
  'frontage-grocer': ['General shop frontage bay', 'Recessed stocked shop, striped awning, kerb produce. Replacement candidate for facade-bay-shop: identical envelope.'],
  'frontage-provisions': ['Provisions stall front', 'Single-storey shelves and serving counter under a lit fascia. Replacement candidate for storefront-provisions: identical envelope.'],
  'frontage-teahouse': ['Tea house frontage bay', 'Paper screen, serving counter, urns and tiled canopy. Same pitch and envelope as frontage-grocer.'],
  'frontage-repair': ['Repair shop frontage bay', 'Half-raised roller door, lit workbench, tool wall and service gantry. Same pitch and envelope as frontage-grocer.'],
  'frontage-clothier': ['Cloth house frontage bay', 'Bolt racks, dressed stand and dyed lengths drying. Same pitch and envelope as frontage-grocer.'],
};
const base = { family: 'architecture', facing: '+Z', source, sourceUrl };
export const rows = Object.fromEntries(Object.entries(bays).flatMap(([id, [title, use]]) => [
  [id, { ...base, path: 'buildings/' + id, title, use }],
  ...[[1, 'medium'], [2, 'high']].map(([qualityTier, label]) => [ASSET_QUALITY[id][label], {
    ...base, path: 'buildings/' + id + '-' + label, title: title + ' — ' + label + ' detail',
    use: 'Near-field ' + label + ' detail for ' + id + ': more stock and joinery inside the identical envelope.',
    variantOf: id, qualityTier, lod: 'Near-field quality ' + qualityTier + ' variant; ' + id + ' remains canonical' }]),
]));
