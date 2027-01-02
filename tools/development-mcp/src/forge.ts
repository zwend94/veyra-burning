// Optional Forge Mini bridge. It imports only the factory in this checkout;
// clients cannot supply a module path, endpoint, command or arbitrary tool name.
import { realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assets, root } from './project.js';
import { registry, validateCandidate } from './content.js';

type ForgeResult = {ok?:boolean;errors?:{path?:string;msg?:string}[];package?:{module:unknown};[key:string]:unknown};
type Forge = {characters:Map<string,unknown>;callTool(name:string,input:object,scopes:string[]):Promise<unknown>};
const path = resolve(root,'forge-mini/node-host.mjs');
// Internal path check (exported for temporary-directory negative tests only).
// The RPC surface still always loads the fixed host in this checkout.
export function localForgeFileInside(repository:string,candidate:string):boolean {
  try{
    const actual=realpathSync(candidate),rel=relative(realpathSync(repository),actual);
    return !!rel&&rel!=='..'&&!rel.startsWith('..'+sep)&&!isAbsolute(rel)&&statSync(actual).isFile();
  }catch{return false;}
}
export function forgeAvailable():boolean { return localForgeFileInside(root,path); }
const idOf = (name:string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'person';
const assertOk = (value:unknown):ForgeResult => {
  const result=value as ForgeResult;
  if (!result || result.ok===false) throw new Error('Forge Mini rejected request: '+(result?.errors?.slice(0,5).map(x=>`${x.path||'character'}: ${x.msg||'invalid'}`).join('; ')||'validation failed'));
  return result;
};
export function createForgeAdapter() {
  let opened:Promise<Forge>|undefined;
  let tail:Promise<unknown>=Promise.resolve();
  async function session():Promise<Forge> {
    if (!forgeAvailable()) throw new Error('Forge Mini is unavailable in this checkout; PR #723 is a separate draft');
    // Forge Mini reads the checkout's indexes when opening. Validate their paths
    // and the content graph with this server's bounded readers before loading it.
    opened ??= Promise.all([assets(),registry()]).then(()=>import(pathToFileURL(path).href)).then(m=>m.openForge());
    return opened!;
  }
  function serial<T>(fn:()=>Promise<T>):Promise<T> {
    const next=tail.then(fn,fn);tail=next.then(()=>undefined,()=>undefined);return next;
  }
  return {
    search: (query:string,kind?:string) => serial(async()=>{const f=await session();return f.callTool('asset_search',{query,kind,limit:20},['core']);}),
    create: (look:string,name:string,role?:string) => serial(async()=>{
      const f=await session();if(f.characters.size>=10)throw new Error('Forge Mini session limit is 10 characters');
      if(f.characters.has(idOf(name)))throw new Error('Character ID already exists in this session');
      return assertOk(await f.callTool('character_from_look',{look,name,role},['core','character-designer']));
    }),
    createDefinition: (definition:unknown) => serial(async()=>{
      if (!definition || typeof definition!=='object' || Array.isArray(definition)) throw new Error('Definition must be an object');
      const text=JSON.stringify(definition);if(Buffer.byteLength(text)>16384)throw new Error('Definition exceeds 16 KiB');
      const f=await session(), id=(definition as {id?:unknown}).id;
      if(typeof id!=='string'||!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)||id.length>40)throw new Error('Invalid character ID');
      if(f.characters.size>=10)throw new Error('Forge Mini session limit is 10 characters');
      if(f.characters.has(id))throw new Error('Character ID already exists in this session');
      return assertOk(await f.callTool('character_create',{definition,source:'mcp'},['character-designer']));
    }),
    update: (id:string,wardrobe:object) => serial(async()=>assertOk(await (await session()).callTool('character_wardrobe',{id,wardrobe},['character-designer']))),
    list: () => serial(async()=>await (await session()).callTool('character_list',{},['core'])),
    validate: (id?:string) => serial(async()=>assertOk(await (await session()).callTool('validate_character',{id},['core']))),
    get: (id:string) => serial(async()=>assertOk(await (await session()).callTool('character_get',{id},['core']))),
    export: (title:string) => serial(async()=>{
      const out=assertOk(await (await session()).callTool('export_package',{title},['core']));
      if(!out.package?.module)throw new Error('Forge Mini returned no content module');
      const check=await validateCandidate(out.package.module);
      if(!check.valid)throw new Error('Package failed current content registry validation: '+check.errors.slice(0,5).join('; '));
      return out;
    }),
  };
}
