// Kenney (CC0) ground vehicles and speeders built by tools/build-intake-assets.mjs, in their own
// catalogue so nothing about them loads until one is placed or shown.
import { readFileSync } from 'node:fs';
import { KENNEY, KENNEY_COMMIT } from '../intake/sources.mjs';

export const shard = 'ground-vehicles';
const lock = JSON.parse(readFileSync(new URL('../intake/kenney-lock.json', import.meta.url)));
const source = 'tools/build-intake-assets.mjs';

function provenance(id) {
  const { files, entry } = lock[id], main = files.find(f => f.path === entry);
  return { creator: 'Kenney (kenney.nl)', license: 'CC0-1.0', attribution: 'Not required; Kenney credited voluntarily. Taken from the shorepine/kenney mirror at ' + KENNEY_COMMIT.slice(0, 7) + '.',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', downloadUrl: main.url, sourceSha256: main.sha256,
    sourceFiles: files.map(f => ({ filename: f.path, url: f.url, sha256: f.sha256, bytes: f.bytes })) };
}

export const rows = Object.fromEntries(Object.entries(KENNEY).flatMap(([id, item]) => {
  const base = { family: item.kit === 'car' ? 'ground-vehicle' : 'speeder', category: 'spacecraft', profile: 'gltf2', facing: item.facing, source: item.authored ? 'tools/build-speeder-fidelity.mjs' : source,
    sourceUrl: 'https://kenney.nl/assets/' + (item.kit === 'car' ? 'car-kit' : 'space-kit'), provenance: provenance(id),
    optimization: item.authored ? 'Pinned CC0 hull retained at original bounds, regional paint, Blender surface-conforming panels and tier detail; Forge baked occlusion, meshopt; no textures.' : 'Joined and scaled in Blender' + (item.tiers ? '; cut to three tiers' : '; kept whole') + '; colour sampled into vertices; baked occlusion; meshopt; no textures.',
    status: 'software WebGL renders only; physical-device acceptance pending' };
  return [[id, { ...base, path: 'vehicles/' + id, title: item.title, use: item.use + ' Visual vehicle; the placement row owns collision.', qualityTier: 0 }],
    ...(item.tiers ? ['medium', 'high'].map((label, i) => [id + '-' + label, { ...base, path: 'vehicles/' + id + '-' + label, title: item.title + ' — ' + label + ' detail',
      use: 'Near-field ' + label + ' detail for ' + id + ' inside the identical envelope.', variantOf: id, qualityTier: i + 1, lod: 'Near-field quality ' + (i + 1) + ' variant; ' + id + ' remains canonical' }]) : [])];
}));
