// Asset location evidence, not activation or runtime-placement proof.
import { assets, assetUsageSourceEvidence } from './project.js';
import { registry } from './content.js';
const locationKinds=['planet','orbit','station','site','district','building','floor','room'];
const brief=(x:unknown)=>typeof x==='string'?x.slice(0,1000):null;
const bounded=<T>(rows:T[],n:number)=>({total:rows.length,rows:rows.slice(0,n),truncated:rows.length>n});
let queue:Promise<void>=Promise.resolve(),pending=0;
async function lookup(assetId:string,n:number){
 const found=(await assets()).filter(a=>a.id===assetId);
 if(found.length!==1)throw new Error(found.length?'Duplicate asset id in manifest':'Asset id is not registered');
 const a=found[0], evidence=await assetUsageSourceEvidence(assetId),{registry:r}=await registry();
 const paths=new Set(evidence.references.map(x=>x.source));
 const refs=locationKinds.flatMap(kind=>r.list(kind)).filter(row=>{
  const binding=row.binding as {source?:unknown}|undefined;
  return typeof binding?.source==='string'&&paths.has(binding.source);
 }).map(row=>({ref:row.ref,name:brief(row.name),source:(row.binding as {source:string}).source,ancestors:r.ancestors(row.ref).slice(0,12)})).sort((x,y)=>x.ref.localeCompare(y.ref));
 return {assetId,asset:{path:brief(a.path),source:brief(a.source),sourceUrl:brief(a.sourceUrl),creator:brief(a.creator),license:brief(a.license),sha256:brief(a.sha256),manifestStatus:brief(a.status),intendedUse:brief(a.use)},
  ledger:{source:'js/asset-utilization.json',entry:evidence.entry},
  literalReferences:bounded(evidence.references,n),sourceBoundLocationCandidates:bounded(refs,n),
  scan:{...evidence.scan,skipped:bounded(evidence.skipped,n)},
  runtimePlacementVerified:false,scope:'Ledger evidence and exact quoted source literals only; same-file content bindings are location candidates, not an asset-to-placement mapping.'};
}
export async function assetPlacementLookup(assetId:string,n:number){
 if(pending>=4)throw new Error('Asset placement reader is busy');
 pending++;
 const result=queue.then(()=>lookup(assetId,n));queue=result.then(()=>undefined,()=>undefined);
 try{return await result;}finally{pending--;}
}
