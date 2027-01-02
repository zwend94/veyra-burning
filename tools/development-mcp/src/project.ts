import { readFile, realpath } from 'node:fs/promises';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export type Asset = { id:string; path:string; title?:string; family?:string; category?:string; creator?:string; license?:string; sha256?:string; [key:string]:unknown };
async function safeRead(path:string) {
 const target=await realpath(resolve(root,path)), rel=relative(root,target);
 if(rel.startsWith('..') || isAbsolute(rel)) throw new Error('Path escapes repository');
 return readFile(target,'utf8');
}
export async function assets():Promise<Asset[]> {
 const manifest=JSON.parse(await safeRead('assets/manifest.json'));
 const shards:string[]=manifest.shards.map((x:{file:string})=>x.file);
 if(shards.some(x=>!/^manifest-[a-z0-9-]+\.json$/.test(x))) throw new Error('Invalid manifest shard');
 const lists=await Promise.all(shards.map(async x=>JSON.parse(await safeRead('assets/'+x)).assets));
 return [manifest.assets,...lists].flat();
}
export const components=[
 {name:'crowd',path:'js/crowd.js',purpose:'Population, stations and named NPC placement'},
 {name:'crowd-figure',path:'js/crowd-figure.js',purpose:'Instanced modular crowds and seeded outfits'},
 {name:'people',path:'js/people.js',purpose:'Named character rigs and animation'},
 {name:'character-models',path:'js/character-models.js',purpose:'Streamed named character models'},
 {name:'character pipeline',path:'docs/CHARACTER_PIPELINE.md',purpose:'Existing character build and preview workflow'},
 {name:'asset showroom',path:'asset-showroom.html',purpose:'Registered asset preview'},
 {name:'asset registry',path:'tools/asset-registry.mjs',purpose:'Asset registration source'}];
