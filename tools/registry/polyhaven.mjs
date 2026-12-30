// Third-party CC0 props built by tools/build-intake-assets.mjs, in their own
// catalogue: nothing about them loads until one is shown.
import { readFileSync } from 'node:fs';
import { SOURCES } from '../intake/sources.mjs';

export const shard = 'workshop-props';
const lock = JSON.parse(readFileSync(new URL('../intake/polyhaven-lock.json', import.meta.url)));
const source = 'tools/build-intake-assets.mjs';

function provenance(name) {
  const { authors, files, entry } = lock[name], main = files.find(f => f.path === entry);
  return { creator: authors.join(', ') + ' / Poly Haven', license: 'CC0-1.0', attribution: 'Not required; Poly Haven and its authors credited voluntarily.',
    licenseUrl: 'https://polyhaven.com/license', downloadUrl: main.url, sourceSha256: main.sha256,
    sourceFiles: files.map(f => ({ filename: f.path, url: f.url, sha256: f.sha256, bytes: f.bytes })) };
}

export const rows = Object.fromEntries(Object.entries(SOURCES).flatMap(([id, item]) => {
  const base = { family: 'workshop-prop', category: 'interior', profile: 'gltf2', facing: '+Z', source,
    sourceUrl: 'https://polyhaven.com/a/' + item.source, provenance: provenance(item.source),
    optimization: 'Simplified in Blender; texture colour sampled into vertices; baked occlusion; meshopt; no textures.',
    status: 'software WebGL renders only; physical-device acceptance pending' };
  return [[id, { ...base, path: 'props/' + id, title: item.title, use: item.use, qualityTier: 0 }],
    ...['medium', 'high'].map((label, i) => [id + '-' + label, { ...base, path: 'props/' + id + '-' + label, title: item.title + ' — ' + label + ' detail',
      use: 'Near-field ' + label + ' detail for ' + id + ' inside the identical envelope.', variantOf: id, qualityTier: i + 1, lod: 'Near-field quality ' + (i + 1) + ' variant; ' + id + ' remains canonical' }])];
}));
