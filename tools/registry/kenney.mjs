// Kenney (CC0) ground vehicles and speeders built by tools/build-intake-assets.mjs, in their own
// catalogue so nothing about them loads until one is placed or shown.
import { readFileSync } from 'node:fs';
import { KENNEY, KENNEY_COMMIT } from '../intake/sources.mjs';

// Nature Kit trees get their own catalogue; vehicles and speeders keep theirs.
export const shard = (row, id) => (KENNEY[id]?.kit === 'nature' ? 'kenney-nature' : 'ground-vehicles');
const lock = JSON.parse(readFileSync(new URL('../intake/kenney-lock.json', import.meta.url)));
const source = 'tools/build-intake-assets.mjs';

function provenance(id) {
  const { files, entry } = lock[id], main = files.find(f => f.path === entry);
  return { creator: 'Kenney (kenney.nl)', license: 'CC0-1.0', attribution: 'Not required; Kenney credited voluntarily. Taken from the shorepine/kenney mirror at ' + KENNEY_COMMIT.slice(0, 7) + '.',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', downloadUrl: main.url, sourceSha256: main.sha256,
    sourceFiles: files.map(f => ({ filename: f.path, url: f.url, sha256: f.sha256, bytes: f.bytes })) };
}

export const rows = Object.fromEntries(Object.entries(KENNEY).flatMap(([id, item]) => {
  const nature = item.kit === 'nature', folder = nature ? 'nature/' : 'vehicles/';
  const base = { family: nature ? 'tree' : item.kit === 'car' ? 'ground-vehicle' : 'speeder', category: nature ? 'building' : 'spacecraft', profile: 'gltf2', facing: item.facing, source,
    sourceUrl: 'https://kenney.nl/assets/' + ({ car: 'car-kit', space: 'space-kit', nature: 'nature-kit' })[item.kit], provenance: provenance(id),
    optimization: 'Joined and scaled in Blender' + (item.tiers ? '; cut to three tiers' : '; kept whole') + '; colour sampled into vertices; baked occlusion; meshopt; no textures.',
    status: 'software WebGL renders only; physical-device acceptance pending' };
  return [[id, { ...base, path: folder + id, title: item.title, use: item.use + (nature ? ' Visual only; the placement row owns any collision.' : ' Visual vehicle; the placement row owns collision.'), qualityTier: 0 }],
    ...(item.tiers ? ['medium', 'high'].map((label, i) => [id + '-' + label, { ...base, path: 'vehicles/' + id + '-' + label, title: item.title + ' — ' + label + ' detail',
      use: 'Near-field ' + label + ' detail for ' + id + ' inside the identical envelope.', variantOf: id, qualityTier: i + 1, lod: 'Near-field quality ' + (i + 1) + ' variant; ' + id + ' remains canonical' }]) : [])];
}));
