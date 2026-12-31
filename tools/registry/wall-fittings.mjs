// CC0 building parts built by tools/build-wall-fittings.mjs, in their own catalogue. js/wall-fittings.js copies their
// geometry into a district's near facade and gives the models back, so none of them is placed on its own.
import { readFileSync } from 'node:fs';
import { FITTINGS } from '../fittings/sources.mjs';

export const shard = 'wall-fittings';
const lock = JSON.parse(readFileSync(new URL('../fittings/polyhaven-lock.json', import.meta.url)));

export const rows = Object.fromEntries(Object.entries(FITTINGS).map(([id, item]) => {
  const { authors, files, entry } = lock[item.source], main = files.find(f => f.path === entry);
  return [id, { family: 'wall-fitting', category: 'building', qualityTier: 0, profile: 'gltf2', facing: '+Z', path: 'buildings/' + id, title: item.title, use: item.use,
    source: 'tools/build-wall-fittings.mjs', sourceUrl: 'https://polyhaven.com/a/' + item.source,
    provenance: { creator: authors.join(', ') + ' / Poly Haven', license: 'CC0-1.0', attribution: 'Not required; Poly Haven and its authors credited voluntarily.',
      licenseUrl: 'https://polyhaven.com/license', downloadUrl: main.url, sourceSha256: main.sha256,
      sourceFiles: files.map(f => ({ filename: f.path, url: f.url, sha256: f.sha256, bytes: f.bytes })) },
    optimization: 'Named pieces simplified in Blender; texture colour averaged over each face; baked occlusion; meshopt; no textures.',
    status: 'software WebGL renders only; physical-device acceptance pending' }];
}));
