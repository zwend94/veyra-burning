// Every manifest row: assets/manifest.json plus its shards, assets/manifest-<name>.json.
// Each file keeps the loader's own row and byte limits.
import { readFileSync, readdirSync } from 'node:fs';
const DIR = new URL('../assets/', import.meta.url), FILE = /^manifest(?:-[a-z]+)?\.json$/;
export const manifestFiles = () => readdirSync(DIR).filter(n => FILE.test(n)).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
export const readShard = name => JSON.parse(readFileSync(new URL(name, DIR), 'utf8'));
export function readManifests() {
  const assets = manifestFiles().flatMap(n => readShard(n).assets), ids = new Set(assets.map(a => a.id));
  if (ids.size !== assets.length) throw Error('asset listed twice across manifests');
  return { ...readShard('manifest.json'), assets };
}
