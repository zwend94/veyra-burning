import { open, realpath } from 'node:fs/promises';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export type Asset = { id:string; path:string; title?:string; family?:string; category?:string; creator?:string; license?:string; sha256?:string; [key:string]:unknown };
const MAX_SHARD_BYTES=4*1024*1024,MAX_ASSET_BYTES=24*1024*1024;
type AssetBudget={remaining:number};
async function safeRead(path:string,budget:AssetBudget) {
 const target=await realpath(resolve(root,path)), rel=relative(root,target);
 if(!rel||rel.startsWith('..')||isAbsolute(rel))throw new Error('Path escapes repository');
 const file=await open(target,'r');
 try{
  const stat=await file.stat();
  if(!stat.isFile()||stat.size>MAX_SHARD_BYTES||stat.size>budget.remaining)throw new Error('Asset manifest exceeds read budget');
  const bytes=Buffer.alloc(stat.size+1);let used=0;
  while(used<bytes.length){const {bytesRead}=await file.read(bytes,used,bytes.length-used,used);if(!bytesRead)break;used+=bytesRead;}
  if(used!==stat.size)throw new Error('Asset manifest changed during read');
  budget.remaining-=used;return bytes.subarray(0,used).toString('utf8');
 }finally{await file.close();}
}
export async function assets():Promise<Asset[]> {
 const budget={remaining:MAX_ASSET_BYTES};
 const manifest=JSON.parse(await safeRead('assets/manifest.json',budget));
 if(!Array.isArray(manifest.assets)||!Array.isArray(manifest.shards)||manifest.shards.length>200)throw new Error('Invalid asset manifest');
 const shards:string[]=manifest.shards.map((x:{file:string})=>x.file);
 if(shards.some(x=>typeof x!=='string'||!/^manifest-[a-z0-9-]+\.json$/.test(x))||new Set(shards).size!==shards.length)throw new Error('Invalid manifest shard');
 const lists:Asset[][]=[manifest.assets];
 for(const x of shards){const shard=JSON.parse(await safeRead('assets/'+x,budget));if(!Array.isArray(shard.assets))throw new Error('Invalid asset shard');lists.push(shard.assets);}
 return lists.flat();
}
export const components=[
 {name:'crowd',path:'js/crowd.js',purpose:'Population, stations and named NPC placement'},
 {name:'crowd-figure',path:'js/crowd-figure.js',purpose:'Instanced modular crowds and seeded outfits'},
 {name:'people',path:'js/people.js',purpose:'Named character rigs and animation'},
 {name:'character-models',path:'js/character-models.js',purpose:'Streamed named character models'},
 {name:'character pipeline',path:'docs/CHARACTER_PIPELINE.md',purpose:'Existing character build and preview workflow'},
 {name:'asset showroom',path:'asset-showroom.html',purpose:'Registered asset preview'},
 {name:'asset registry',path:'tools/asset-registry.mjs',purpose:'Asset registration source'}];
