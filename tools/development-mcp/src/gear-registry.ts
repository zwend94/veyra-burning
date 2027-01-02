// Compare actual exported GEAR identities with the validated declarative registry.
// Read-only evidence; never assign a new ID or fabricate source binding paths.
import { gear } from './coverage.js';
import { registry } from './content.js';
type Status='exact_binding'|'metadata_mismatch'|'source_alias_review'|'ambiguous'|'slug_collision'|'missing';
type Row={ref:string;id:string;name:string;sourceId?:unknown;binding?:unknown;data?:unknown;module?:unknown};
type Filter={id?:string;slot?:string;status?:Status;offset?:number};
const statusList:Status[]=['exact_binding','metadata_mismatch','source_alias_review','ambiguous','slug_collision','missing'];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const short=(x:unknown)=>typeof x==='string'&&x.length<=160?x:null;
const binding=(r:Row)=>r.binding as {source?:unknown;key?:unknown;evidence?:unknown}|undefined;
const metadata=(r:Row)=>r.data as {category?:unknown;slot?:unknown}|undefined;
const brief=(r:Row)=>({ref:r.ref,name:short(r.name),module:short(r.module),sourceId:short(r.sourceId),
 bindingSource:short(binding(r)?.source),bindingKey:short(binding(r)?.key),bindingEvidence:short(binding(r)?.evidence),category:short(metadata(r)?.category),slot:short(metadata(r)?.slot)});
const fieldPush=<T>(map:Map<string,T[]>,key:string,row:T)=>{const prior=map.get(key)??[];prior.push(row);map.set(key,prior);};
export async function gearRegistryReconciliation(filter:Filter,n:number){
 const [catalogue,{registry:r}]=await Promise.all([gear(),registry()]);
 const content=[...r.list('item'),...r.list('weapon')] as Row[];
 const exact=new Map<string,Row[]>(),aliases=new Map<string,Row[]>(),bySlug=new Map<string,Row[]>(),runtimeSlugs=new Map<string,string[]>();
 for(const row of content){
  fieldPush(bySlug,row.id,row);
  const b=binding(row);
  const literal=b?.source==='js/catalog.js'&&typeof b.key==='string'?b.key.match(/^GEAR\.([A-Za-z0-9_-]+)$/)?.[1]:null;
  const exported=b?.source==='js/catalog.js'&&b.key==='GEAR'&&b.evidence==='exported-member'&&typeof row.sourceId==='string'&&/^[a-z][a-z0-9_-]{0,99}$/.test(row.sourceId)?row.sourceId:null;
  const key=literal??exported;
  if(key)fieldPush(exact,key,row);
  if(typeof row.sourceId==='string')fieldPush(aliases,row.sourceId,row);
 }
 for(const item of catalogue)fieldPush(runtimeSlugs,slug(item.id),item.id);
 const runtimeIds=new Set(catalogue.map(x=>x.id));
 const rows=catalogue.map(item=>{
  const stableSlug=slug(item.id),direct=exact.get(item.id)??[],alias=(aliases.get(item.id)??[]).filter(v=>!direct.includes(v)),slugMatches=bySlug.get(stableSlug)??[];
  const others=slugMatches.filter(v=>!direct.includes(v)&&!alias.includes(v)),sameSlugRuntime=(runtimeSlugs.get(stableSlug)??[]).filter(id=>id!==item.id);
  let status:Status;
  if(direct.length>1||direct.length===1&&alias.length>0||alias.length>1)status='ambiguous';
  else if(direct.length===1)status=direct[0].id===stableSlug&&direct[0].name===item.name&&metadata(direct[0])?.slot===item.slot&&metadata(direct[0])?.category==='gear'?'exact_binding':'metadata_mismatch';
  else if(alias.length===1)status='source_alias_review';
  else if(others.length||sameSlugRuntime.length||!stableSlug)status='slug_collision';
  else status='missing';
  return {id:item.id,name:short(item.name),slot:item.slot,status,slugCandidate:stableSlug,
   exactBindingMatches:direct.slice(0,4).map(brief),exactBindingCount:direct.length,
   sourceAliasMatches:alias.slice(0,4).map(brief),sourceAliasCount:alias.length,
   slugCandidateMatches:others.slice(0,4).map(brief),slugCandidateCount:others.length,
   otherRuntimeIdsWithSlug:sameSlugRuntime.slice(0,4),otherRuntimeIdsWithSlugCount:sameSlugRuntime.length};
 }).sort((a,b)=>a.id.localeCompare(b.id));
 const counts=Object.fromEntries(statusList.map(status=>[status,rows.filter(row=>row.status===status).length]));
 const stale=[...exact].filter(([id])=>!runtimeIds.has(id)).map(([id,rs])=>({id,records:rs.slice(0,4).map(brief),count:rs.length})).sort((a,b)=>a.id.localeCompare(b.id));
 const filtered=rows.filter(row=>(!filter.id||row.id===filter.id)&&(!filter.slot||row.slot===filter.slot)&&(!filter.status||row.status===filter.status));
 const offset=filter.offset??0;
 return {catalogSource:'js/catalog.js export GEAR',registrySource:'content/index.json and declared modules',registered:rows.length,counts,
  staleExactBindings:{total:stale.length,rows:stale.slice(0,n),truncated:stale.length>n},
  filtered:filtered.length,offset,rows:filtered.slice(offset,offset+n),nextOffset:offset+n<filtered.length?offset+n:null,
  scope:'Exact legacy catalog binding or declared export-member sourceId checked against actual GEAR, and separate source aliases; a slug is a collision candidate, never a verified ID mapping. Missing means absent from this declared registry, not unavailable in gameplay. RPG-local signatures and other inventories are not included.'};
}
