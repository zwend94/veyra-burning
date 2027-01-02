// Node host for Forge Mini: resolves 'three' to the vendored copy, reads the
// repository from disk and returns a ready session with the skill loaded.
import { register } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
const three = new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:${JSON.stringify(three)},shortCircuit:true}:n(s,c);}`));
export const REPO = fileURLToPath(new URL('..', import.meta.url));
const here = fileURLToPath(new URL('.', import.meta.url));
const safePath=p=>{if(typeof p!=='string'||!p.split('/').every(k=>/^[a-zA-Z0-9_.-]+$/.test(k)&&k!=='.'&&k!=='..'))throw new Error('Unsafe local Forge path');return p;};
export async function openForge({ skill = true, log } = {}) {
  const { createCatalog } = await import('./js/catalog.js');
  const { createForge } = await import('./js/forge.js');
  const catalog = await createCatalog(async p => JSON.parse(await readFile(REPO + safePath(p), 'utf8')));
  const forge = createForge({ catalog, readText: p => readFile(here + safePath(p), 'utf8'), log });
  if (skill) await forge.loadSkill('skills/character-designer', p => import(pathToFileURL(here + safePath(p)).href));
  return forge;
}
