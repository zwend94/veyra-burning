// Read the project-owned content modules and validate with its own contracts.
import { open, realpath } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from './project.js';

type RecordRow = { ref:string; kind:string; id:string; name:string; parent?:string; requires?:string[]; status?:string; binding?:unknown; [key:string]:unknown };
type Registry = { get(ref:string):RecordRow|undefined; list(kind:string):RecordRow[]; children(ref:string):string[]; ancestors(ref:string):string[]; dependents(ref:string):string[] };
type Contracts = { KIND_NAMES:string[]; createContentRegistry(modules:unknown[]):Registry; validateContent(modules:unknown[]):{ok:boolean;errors:string[]} };
const contracts = import(pathToFileURL(resolve(root,'js/content-contracts.js')).href) as Promise<Contracts>;
const maxFileBytes = 4 * 1024 * 1024, maxAggregateBytes = 24 * 1024 * 1024;
type Budget={remaining:number};
const inside=(base:string,child:string)=>{const rel=relative(base,child);return !!rel&&rel!=='..'&&!rel.startsWith('../')&&!rel.startsWith('..\\')&&!isAbsolute(rel);};
async function readContent(contentRoot:string,path:string,budget:Budget):Promise<unknown> {
  if(path!=='index.json'&&!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.json$/.test(path))throw new Error('Invalid content module path');
  const file=await realpath(resolve(contentRoot,path));
  if(!inside(contentRoot,file))throw new Error('Content module escapes content directory');
  const handle=await open(file,'r');
  try{
    const info=await handle.stat();
    if(!info.isFile()||info.size>maxFileBytes)throw new Error('Content module exceeds read limit');
    if(info.size>budget.remaining)throw new Error('Content registry exceeds aggregate read limit');
    // Read at most the measured length plus one byte. A changed/truncated file
    // fails closed rather than allocating arbitrary data after the size check.
    const bytes=Buffer.alloc(info.size+1);let used=0;
    while(used<bytes.length){const {bytesRead}=await handle.read(bytes,used,bytes.length-used,used);if(!bytesRead)break;used+=bytesRead;}
    if(used!==info.size)throw new Error('Content module changed during read');
    budget.remaining-=used;
    return JSON.parse(bytes.subarray(0,used).toString('utf8'));
  }finally{await handle.close();}
}
// Internal reader export for temporary-directory tests. MCP callers cannot
// select the filesystem root or raise either enforced limit.
export async function readContentModules(projectRoot:string,totalLimit=maxAggregateBytes):Promise<unknown[]>{
  const project=await realpath(projectRoot), contentRoot=await realpath(resolve(project,'content'));
  if(!inside(project,contentRoot))throw new Error('Content directory escapes repository');
  const budget={remaining:Math.min(maxAggregateBytes,Math.max(0,totalLimit))};
  const index=await readContent(contentRoot,'index.json',budget) as {format?:unknown;modules?:unknown};
  if(index.format!==1||!Array.isArray(index.modules)||index.modules.length>200||!index.modules.every((x:unknown)=>typeof x==='string')||new Set(index.modules).size!==index.modules.length)throw new Error('Invalid content index');
  const modules:unknown[]=[];
  // One file at a time; bounded aggregate bytes before allocating each buffer.
  for(const name of index.modules)modules.push(await readContent(contentRoot,name as string,budget));
  return modules;
}
let queue:Promise<void>=Promise.resolve(),pendingReads=0;
export async function contentModules():Promise<unknown[]>{
  if(pendingReads>=4)throw new Error('Content registry reader is busy');
  pendingReads++;
  const result=queue.then(()=>readContentModules(root));queue=result.then(()=>undefined,()=>undefined);
  try{return await result;}finally{pendingReads--;}
}
export async function registry() {
  const [api, modules] = await Promise.all([contracts, contentModules()]);
  return { api, registry:api.createContentRegistry(modules), moduleCount:modules.length };
}
export async function validateCandidate(candidate:unknown) {
  // Bound depth and total JSON nodes before invoking the recursive project validator.
  const pending:[unknown,number][]=[[candidate,0]]; let nodes=0;
  while (pending.length) {
    const [value,depth]=pending.pop()!;
    if (++nodes>20000 || depth>24) throw new Error('Candidate exceeds structural limits');
    if (value && typeof value==='object') for (const child of Object.values(value)) pending.push([child,depth+1]);
  }
  const text=JSON.stringify(candidate);
  if (!text || Buffer.byteLength(text)>256*1024) throw new Error('Candidate exceeds 256 KiB limit');
  if (!candidate || typeof candidate!=='object' || Array.isArray(candidate) || !Array.isArray((candidate as {records?:unknown}).records) || ((candidate as {records:unknown[]}).records.length>100)) throw new Error('Candidate must be a module with at most 100 records');
  const [api, modules] = await Promise.all([contracts, contentModules()]);
  const existing=api.validateContent(modules);
  if (!existing.ok) throw new Error('Existing content registry is invalid; repair it before validating a candidate');
  const result=api.validateContent([...modules,candidate]);
  return {valid:result.ok, errors:result.errors.slice(0,50), errorCount:result.errors.length, truncated:result.errors.length>50};
}
