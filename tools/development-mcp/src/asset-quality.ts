// Exact read-only quality metadata; no renderer, asset binary, placement or writes.
import { realpath } from 'node:fs/promises';
import { relative, resolve, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assets, root, type Asset } from './project.js';

type Family={range:number;medium:string;high:string;ultra?:string};
type Contract={ASSET_QUALITY:Record<string,Family>;compatibleQualityAsset(base:Asset,variant:Asset):boolean;qualityAssetId(id:string,quality:number,distance:number):string};
const source='js/asset-quality.js';
let contract:Promise<Contract>|undefined;
function loadContract(){
 return contract??=(async()=>{
  const base=await realpath(root),file=await realpath(resolve(base,source)),rel=relative(base,file);
  if(!rel||rel==='..'||rel.startsWith('../')||rel.startsWith('..\\')||isAbsolute(rel))throw new Error('Quality data module escapes repository');
  // This fixed pure module imports only asset-budget; never call gameplay code.
  const api=await import(pathToFileURL(file).href) as Contract;
  if(!api.ASSET_QUALITY||typeof api.compatibleQualityAsset!=='function'||typeof api.qualityAssetId!=='function')throw new Error('Quality contract exports missing');
  return api;
 })();
}
const str=(x:unknown)=>typeof x==='string'&&x.length<=1000?x:null;
const metric=(x:unknown)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0?x:null;
const vector=(x:unknown)=>Array.isArray(x)&&x.length===3&&x.every(v=>typeof v==='number'&&Number.isFinite(v))?x:null;
const bounds=(x:unknown)=>Array.isArray(x)&&x.length===2&&x.every(v=>vector(v)!==null)?x:null;
function metadata(a:Asset){return {
 id:a.id,uri:str(a.path),format:str(a.format),variantOf:str(a.variantOf),qualityTier:metric(a.qualityTier),
 bytes:metric(a.bytes),triangles:metric(a.triangles),draws:metric(a.draws),
 geometryBytes:metric(a.geometryBytes),textureBytes:metric(a.textureBytes),textureSize:metric(a.textureSize),
 dimensionsM:vector(a.dimensionsM),boundsM:bounds(a.boundsM),source:str(a.source),sha256:str(a.sha256),
};}
let queue:Promise<void>=Promise.resolve(),pending=0;
async function inspect(assetId:string){
 if(!/^[a-z0-9-]{1,100}$/.test(assetId))throw new Error('Invalid asset id');
 const [api,list]=await Promise.all([loadContract(),assets()]);
 const byId=new Map<string,Asset>();
 for(const a of list){if(byId.has(a.id))throw new Error('Duplicate asset id in manifest');byId.set(a.id,a);}
 const requested=byId.get(assetId);if(!requested)throw new Error('Asset id is not registered');
 const canonicalId=typeof requested.variantOf==='string'?requested.variantOf:requested.id;
 const base=byId.get(canonicalId);if(!base)throw new Error('Canonical asset not registered');
 const family=Object.hasOwn(api.ASSET_QUALITY,canonicalId)?api.ASSET_QUALITY[canonicalId]:null;
 const names=['low','medium','high','ultra'] as const;
 const rows=names.map((tier,index)=>{
  const declaredId=index===0?canonicalId:family?.[tier as 'medium'|'high'|'ultra']??null;
  const declared=declaredId?byId.get(declaredId):undefined;
  const nearId=api.qualityAssetId(canonicalId,index,0),near=byId.get(nearId);
  return {tier,declaredId,declared:declared?metadata(declared):null,
   declaration:declared?'registered':declaredId?'missing_manifest_row':'undeclared',
   compatibleWithCanonical:index===0?true:declared?api.compatibleQualityAsset(base,declared):null,
   unconstrainedNearResolverId:nearId,unconstrainedNearResolverUri:near?str(near.path):null,
   nearFallback:index>0&&!declaredId};
 });
 return {requestedId:assetId,canonicalId,contractSource:source,manifestSource:'assets/manifest.json and declared shards',
  mapped:family!==null,nearRangeM:family?.range??null,rows,actualRenderVerified:false,
  scope:'Declared registry and pure resolver at distance zero in the local Node process; actual device memory policy, distance hysteresis, GLB decode and runtime rendering are not measured.'};
}
export async function assetQualityContract(assetId:string){
 if(pending>=4)throw new Error('Quality asset reader is busy');
 pending++;const result=queue.then(()=>inspect(assetId));queue=result.then(()=>undefined,()=>undefined);
 try{return await result;}finally{pending--;}
}
