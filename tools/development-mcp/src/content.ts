// Read the project-owned content modules and validate with its own contracts.
import { readFile, realpath, stat } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from './project.js';

type RecordRow = { ref:string; kind:string; id:string; name:string; parent?:string; requires?:string[]; status?:string; binding?:unknown; [key:string]:unknown };
type Registry = { get(ref:string):RecordRow|undefined; list(kind:string):RecordRow[]; children(ref:string):string[]; ancestors(ref:string):string[]; dependents(ref:string):string[] };
type Contracts = { KIND_NAMES:string[]; createContentRegistry(modules:unknown[]):Registry; validateContent(modules:unknown[]):{ok:boolean;errors:string[]} };
const contracts = import(pathToFileURL(resolve(root,'js/content-contracts.js')).href) as Promise<Contracts>;
const maxFileBytes = 4 * 1024 * 1024;
async function readContent(path:string):Promise<unknown> {
  if (path !== 'index.json' && !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.json$/.test(path)) throw new Error('Invalid content module path');
  const contentRoot = await realpath(resolve(root,'content'));
  const contentRel=relative(root,contentRoot);
  if (contentRel === '..' || contentRel.startsWith('../') || isAbsolute(contentRel)) throw new Error('Content directory escapes repository');
  const file = await realpath(resolve(contentRoot,path));
  const rel = relative(contentRoot,file);
  if (!rel || rel === '..' || rel.startsWith('../') || isAbsolute(rel)) throw new Error('Content module escapes content directory');
  if ((await stat(file)).size > maxFileBytes) throw new Error('Content module exceeds read limit');
  return JSON.parse(await readFile(file,'utf8'));
}
export async function contentModules():Promise<unknown[]> {
  const index = await readContent('index.json') as {format?:unknown;modules?:unknown};
  if (index.format !== 1 || !Array.isArray(index.modules) || index.modules.length > 200 || !index.modules.every((x:unknown)=>typeof x==='string') || new Set(index.modules).size !== index.modules.length) throw new Error('Invalid content index');
  return Promise.all(index.modules.map((name:string)=>readContent(name)));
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
