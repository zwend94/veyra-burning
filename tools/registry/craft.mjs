// Original Blender-built models, in their own catalogue.
import { CRAFT } from '../blender/sources.mjs';

export const shard = 'settlement-craft';
export const rows = Object.fromEntries(Object.entries(CRAFT).flatMap(([id, item]) => {
  const base = { family: 'settlement-craft', category: item.category, profile: 'gltf2', facing: '+Z', source: 'tools/blender/craft.py', sourceUrl: 'https://github.com/zwend94/veyra-burning/blob/main/tools/blender/craft.py',
    optimization: 'Modelled in Blender; chamfers per tier; baked occlusion; meshopt; no textures.',
    status: 'software WebGL renders only; physical-device acceptance pending' };
  return [[id, { ...base, path: item.folder + '/' + id, title: item.title, use: item.use, qualityTier: 0 }],
    ...['medium', 'high'].map((label, i) => [id + '-' + label, { ...base, path: item.folder + '/' + id + '-' + label, title: item.title + ' — ' + label + ' detail',
      use: 'Near-field ' + label + ' detail for ' + id + ' inside the identical envelope.', variantOf: id, qualityTier: i + 1, lod: 'Near-field quality ' + (i + 1) + ' variant; ' + id + ' remains canonical' }])];
}));
