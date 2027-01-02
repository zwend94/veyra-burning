import { open, realpath, readdir, stat } from 'node:fs/promises';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export type Asset = { id:string; path:string; title?:string; family?:string; category?:string; creator?:string; license?:string; sha256?:string; [key:string]:unknown };
const MAX_SHARD_BYTES=4*1024*1024,MAX_ASSET_BYTES=24*1024*1024;
type AssetBudget={remaining:number};
async function safeRead(path:string,budget:AssetBudget,containmentRoot=root) {
 const target=await realpath(resolve(root,path)), rel=relative(containmentRoot,target);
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

// Same exact quoted-literal heuristic used by tools/asset-source-inventory.cjs.
// This fixed-path reader never runs the inventory CLI (which imports gameplay).
export async function assetUsageSourceEvidence(assetId:string){
 if(!/^[a-z0-9-]{1,100}$/.test(assetId))throw new Error('Invalid asset id');
 const repository=await realpath(root), jsRoot=await realpath(resolve(repository,'js')), rel=relative(repository,jsRoot);
 if(!rel||rel.startsWith('..')||isAbsolute(rel))throw new Error('JS directory escapes repository');
 const budget={remaining:MAX_ASSET_BYTES};
 const ledger=JSON.parse(await safeRead('js/asset-utilization.json',budget,jsRoot)) as Record<string,unknown>;
 if(!ledger||typeof ledger!=='object'||Array.isArray(ledger))throw new Error('Invalid asset utilization ledger');
 const raw=Object.hasOwn(ledger,assetId)?ledger[assetId]:null;
 let entry:{status:string;locations:string;truncated:boolean}|null=null;
 if(raw!==null){
  if(!raw||typeof raw!=='object'||typeof (raw as {status?:unknown}).status!=='string'||typeof (raw as {locations?:unknown}).locations!=='string')throw new Error('Invalid asset usage ledger row');
  const row=raw as {status:string;locations:string};
  entry={status:row.status.slice(0,100),locations:row.locations.slice(0,4000),truncated:row.locations.length>4000||row.status.length>100};
 }
 const all=(await readdir(jsRoot,{withFileTypes:true})).filter(x=>/^[A-Za-z0-9_-]+\.js$/.test(x.name)).sort((a,b)=>a.name.localeCompare(b.name));
 const references:{source:string;firstLines:number[];matchingLines:number}[]=[],skipped:{source:string;reason:string}[]=[];
 let scanned=0;
 // Reuse the 4 MiB per-file / 24 MiB aggregate reader; ledger counts toward
 // the same aggregate. Cap source file count and each result before exposure.
 for(const file of all.slice(0,1000)){
  const path='js/'+file.name;
  if(!file.isFile()){skipped.push({source:path,reason:'not a regular direct file'});continue;}
  const info=await stat(resolve(jsRoot,file.name));
  if(info.size>MAX_SHARD_BYTES||info.size>budget.remaining){skipped.push({source:path,reason:'bounded read budget'});continue;}
  const source=await safeRead(path,budget,jsRoot);scanned++;
  const tokens=["'"+assetId+"'",'"'+assetId+'"','`'+assetId+'`'];
  let matchingLines=0;const firstLines:number[]=[];
  for(const [i,line] of source.split('\n').entries())if(tokens.some(token=>line.includes(token))){matchingLines++;if(firstLines.length<5)firstLines.push(i+1);}
  if(matchingLines)references.push({source:path,firstLines,matchingLines});
 }
 return {entry,references,skipped,scan:{scope:'top-level js/*.js regular files',examined:scanned,eligible:all.length,bytesRead:MAX_ASSET_BYTES-budget.remaining,complete:all.length<=1000&&skipped.length===0,omittedByFileLimit:Math.max(0,all.length-1000)}};
}

// Fixed-path authored mission source evidence. Registry-derived paths are checked
// against the same contained source root and caller cannot choose a file.
export async function missionSourceEvidence(paths:string[],terms:string[],n:number){
 const repository=await realpath(root),jsRoot=await realpath(resolve(repository,'js')),rel=relative(repository,jsRoot);
 if(!rel||rel.startsWith('..')||isAbsolute(rel))throw new Error('JS directory escapes repository');
 const byteLimit=8*1024*1024,budget={remaining:byteLimit};
 const ordered=[...new Set(paths)].sort(),results=[],skipped=[];
 const escaped=(s:string)=>s.replaceAll('$','\\$');
 const patterns=terms.filter(t=>t.length>0&&t.length<=160).slice(0,24).map(term=>({
  term,literals:["'"+term+"'",'"'+term+'"','`'+term+'`'],
  identifier:/^[A-Za-z_$][\w$]*$/.test(term)?new RegExp('(^|[^\\w$])'+escaped(term)+'(?![\\w$])'):null,
 }));
 let examined=0;
 for(const source of ordered.slice(0,40)){
  if(!/^js\/[A-Za-z0-9_-]+\.js$/.test(source)){skipped.push({source,reason:'outside direct JS scope'});continue;}
  let content:string;
  try{content=await safeRead(source,budget,jsRoot);}
  catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT'){skipped.push({source,reason:'source not found'});continue;}throw e;}
  examined++;let total=0;const lines:{line:number;term:string;kind:string}[]=[];
  for(const [i,line] of content.split('\n').entries())for(const pattern of patterns){
   const kind=pattern.literals.some(token=>line.includes(token))?'quoted-literal':pattern.identifier?.test(line)?'identifier-token':null;
   if(kind){total++;if(lines.length<Math.min(n,10))lines.push({line:i+1,term:pattern.term,kind});}
  }
  if(total)results.push({source,total,lines,truncated:total>lines.length});
 }
 return {examined,eligible:ordered.length,bytesRead:byteLimit-budget.remaining,complete:ordered.length<=40&&skipped.length===0,
  omittedByFileLimit:Math.max(0,ordered.length-40),skipped,matchingFiles:results.length,results:results.slice(0,n),resultsTruncated:results.length>n};
}

export const components=[
 {name:'crowd',path:'js/crowd.js',purpose:'Population, stations and named NPC placement'},
 {name:'crowd-figure',path:'js/crowd-figure.js',purpose:'Instanced modular crowds and seeded outfits'},
 {name:'people',path:'js/people.js',purpose:'Named character rigs and animation'},
 {name:'character-models',path:'js/character-models.js',purpose:'Streamed named character models'},
 {name:'character pipeline',path:'docs/CHARACTER_PIPELINE.md',purpose:'Existing character build and preview workflow'},
 {name:'asset showroom',path:'asset-showroom.html',purpose:'Registered asset preview'},
 {name:'asset registry',path:'tools/asset-registry.mjs',purpose:'Asset registration source'}];
