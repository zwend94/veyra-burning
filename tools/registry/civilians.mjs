// Veyra civilians (tools/build-civilian-cast.mjs), each with near-field medium
// and high detail on the same nodes and clips.
import { ASSET_QUALITY } from '../../js/asset-quality.js';

const source = 'tools/build-civilian-cast.mjs';
const base = { family: 'cast', facing: '+Z', source, sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/' + source };
const people = {
  'civilian-porter': ['Street porter', 'Pack frame, bedroll, flat cap and one turned-back sleeve. Clips: Idle, Walk, Consult, Work. Unnamed civilian.'],
  'civilian-elder': ['Lower-city elder', 'Long coat, shoulder mantle, hood and satchel. Clips: Idle, Walk, Consult, Offer. Unnamed civilian.'],
  'civilian-mechanic': ['Street mechanic', 'Coverall, tool belt, shoulder guard and goggles. Clips: Idle, Walk, Consult, Work. Unnamed civilian.'],
  'civilian-scholar': ['Collegium clerk', 'Pale long coat, teal sash, round cap and ledger. Clips: Idle, Walk, Consult, Offer. Unnamed civilian.'],
};
export const rows = Object.fromEntries(Object.entries(people).flatMap(([id, [title, use]]) => [
  [id, { ...base, path: 'characters/' + id, title, use }],
  ...[[1, 'medium'], [2, 'high']].map(([qualityTier, label]) => [ASSET_QUALITY[id][label], {
    ...base, path: 'characters/' + id + '-' + label, title: title + ' — ' + label + ' detail',
    use: 'Near-field ' + label + ' detail for ' + id + ' on the same nodes and clips.',
    variantOf: id, qualityTier, lod: 'Near-field quality ' + qualityTier + ' variant; ' + id + ' remains canonical' }]),
]));
