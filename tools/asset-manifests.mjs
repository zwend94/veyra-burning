// Read the same generated shard descriptors that the game uses.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ASSET_LIMITS } from '../js/asset-library.js';

const DIR = new URL('../assets/', import.meta.url), BASE = 'manifest.json';
const FILE = /^manifest(?:-[a-z]+)?[.]json$/;
export const manifestFiles = () => readdirSync(DIR).filter(n => FILE.test(n)).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));

export function readShard(name, descriptor) {
  if (!FILE.test(name)) throw Error('invalid manifest filename: ' + name);
  const raw = readFileSync(new URL(name, DIR));
  if (raw.length > ASSET_LIMITS.manifestBytes) throw Error('manifest byte limit: ' + name);
  if (descriptor && (raw.length !== descriptor.bytes || createHash('sha256').update(raw).digest('hex') !== descriptor.sha256))
    throw Error('manifest descriptor mismatch: ' + name);
  const value = JSON.parse(raw);
  if (value?.version !== 1 || !Array.isArray(value.assets) || value.assets.length > ASSET_LIMITS.registry)
    throw Error('manifest version or count: ' + name);
  return value;
}

export function readManifests() {
  const base = readShard(BASE), declared = base.shards ?? [];
  const files = new Set([BASE]);
  const assets = [...base.assets];
  for (const entry of declared) {
    const {file} = entry;
    if (files.has(file)) throw Error('manifest listed twice: ' + file);
    files.add(file);
    assets.push(...readShard(file, entry).assets);
  }
  if (manifestFiles().some(file => !files.has(file))) throw Error('undeclared asset manifest');
  for (const key of ['id', 'path']) {
    if (new Set(assets.map(asset => asset[key])).size !== assets.length) throw Error('duplicate asset ' + key + ' across manifests');
  }
  return {...base, assets};
}
