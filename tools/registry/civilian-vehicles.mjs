// Civilian street craft (tools/build-civilian-vehicles.mjs): cab, hauler and
// crew bus, each with near-field medium and high detail.
import { ASSET_QUALITY } from '../../js/asset-quality.js';

const source = 'tools/build-civilian-vehicles.mjs';
const base = { family: 'civilian-vehicle', facing: '-Z', source, sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/' + source };
const craft = {
  'civic-skycab': ['Civic skycab', 'Open-sided hover cab with three seats and roof sign. Visual civilian craft; consumer owns movement and collision.'],
  'freight-hauler': ['Street freight hauler', 'Cab-forward hover flatbed with lashed cargo. Visual civilian craft; consumer owns movement and collision.'],
  'crew-bus': ['Crew transit bus', 'Open-glazed hover bus with a driver seat and ten passenger seats. Visual civilian craft; consumer owns movement and collision.'],
};
export const rows = Object.fromEntries(Object.entries(craft).flatMap(([id, [title, use]]) => [
  [id, { ...base, path: 'vehicles/' + id, title, use }],
  ...[[1, 'medium'], [2, 'high']].map(([qualityTier, label]) => [ASSET_QUALITY[id][label], {
    ...base, path: 'vehicles/' + id + '-' + label, title: title + ' — ' + label + ' detail',
    use: 'Near-field ' + label + ' detail for ' + id + ' inside the identical envelope.',
    variantOf: id, qualityTier, lod: 'Near-field quality ' + qualityTier + ' variant; ' + id + ' remains canonical' }]),
]));
