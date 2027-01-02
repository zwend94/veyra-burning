// Downloads the pinned Poly Haven sources into a cache outside the repository
// and refuses any file whose bytes differ from the lock.
// node tools/intake/fetch.mjs CACHE_DIR            verify or download every source
// node tools/intake/fetch.mjs CACHE_DIR --pin      (re)write the lock from the API
// Add --fittings for the building parts in tools/fittings instead of the props.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { SOURCES as PROPS, KENNEY, KENNEY_COMMIT } from './sources.mjs';
import { FITTINGS } from '../fittings/sources.mjs';

const args = process.argv.slice(2), parts = args.includes('--fittings'), SOURCES = parts ? FITTINGS : PROPS;
const LOCK = new URL(parts ? '../fittings/polyhaven-lock.json' : './polyhaven-lock.json', import.meta.url);
const HOST = 'https://dl.polyhaven.org/file/ph-assets/';
const agent = { headers: { 'User-Agent': 'asset-intake/1.0' } };
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const [cache] = args.filter(a => !a.startsWith('--')), pin = args.includes('--pin');
if (!cache) throw Error('usage: node tools/intake/fetch.mjs CACHE_DIR [--pin] [--fittings]');

async function get(url) {
  const res = await fetch(url, { ...agent, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw Error(res.status + ' ' + url);
  return Buffer.from(await res.arrayBuffer());
}
const lock = existsSync(LOCK) && !pin ? JSON.parse(readFileSync(LOCK)) : {};
for (const { source } of Object.values(SOURCES)) {
  if (!lock[source]) {
    const api = JSON.parse(await get('https://api.polyhaven.com/files/' + source)).gltf['1k'].gltf;
    const info = JSON.parse(await get('https://api.polyhaven.com/info/' + source));
    lock[source] = { authors: Object.keys(info.authors), entry: api.url.split('/').pop(),
      files: [[api.url.split('/').pop(), api.url], ...Object.entries(api.include).map(([path, f]) => [path, f.url])].map(([path, url]) => ({ path, url })) };
  }
  for (const file of lock[source].files) {
    const base = resolve(cache, source), path = join(base, file.path);
    if (!path.startsWith(base + '/') || !file.url.startsWith(HOST)) throw Error('unsafe source entry: ' + source + ' ' + file.path);
    const bytes = existsSync(path) ? readFileSync(path) : await get(file.url);
    if (file.sha256 && (sha(bytes) !== file.sha256 || bytes.length !== file.bytes)) throw Error('source bytes differ from the lock: ' + path);
    file.sha256 = sha(bytes); file.bytes = bytes.length;
    mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, bytes);
  }
  console.log(source, lock[source].files.length, 'files', lock[source].files.reduce((n, f) => n + f.bytes, 0));
}
writeFileSync(LOCK, JSON.stringify(lock, null, 1) + '\n');

if (!parts) {
  // Kenney models: one GLB per row, plus the palette texture beside it when the model has one.
  // Pinned to the mirror commit; the lock records every file's hash, size and URL.
  const KLOCK = new URL('./kenney-lock.json', import.meta.url);
  const klock = existsSync(KLOCK) && !pin ? JSON.parse(readFileSync(KLOCK)) : {};
  const MIRROR = 'https://raw.githubusercontent.com/shorepine/kenney/' + KENNEY_COMMIT + '/3d/';
  for (const [id, item] of Object.entries(KENNEY)) {
    const entry = item.file + '.glb';
    if (!klock[id]) {
      const bytes = await get(MIRROR + item.kit + '/' + entry);
      const size = bytes.readUInt32LE(12), doc = JSON.parse(bytes.subarray(20, 20 + size));
      klock[id] = { kit: item.kit, entry, files: [entry, ...(doc.images ?? []).map(i => i.uri)].map(path => ({ path, url: MIRROR + item.kit + '/' + path })) };
    }
    for (const file of klock[id].files) {
      const base = resolve(cache, id), path = join(base, file.path);
      if (!path.startsWith(base + '/') || !file.url.startsWith(MIRROR) || file.path.includes('..')) throw Error('unsafe source entry: ' + id + ' ' + file.path);
      const bytes = existsSync(path) ? readFileSync(path) : await get(file.url);
      if (file.sha256 && (sha(bytes) !== file.sha256 || bytes.length !== file.bytes)) throw Error('source bytes differ from the lock: ' + path);
      file.sha256 = sha(bytes); file.bytes = bytes.length;
      mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, bytes);
    }
    console.log(id, klock[id].files.length, 'files', klock[id].files.reduce((n, f) => n + f.bytes, 0));
  }
  writeFileSync(KLOCK, JSON.stringify(klock, null, 1) + '\n');
}
