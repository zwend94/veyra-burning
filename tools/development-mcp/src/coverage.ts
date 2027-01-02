// Read-only catalogue/manifest summaries; no asset loads, gameplay imports or writes.
import { realpath } from 'node:fs/promises';
import { relative, resolve, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assets, root, type Asset } from './project.js';

export type Gear={id:string;name:string;slot:string;rarity?:number;quality?:string;weapon?:unknown};
type WeaponContract={GROUND_WEAPON_SLOTS:readonly string[];groundWeaponMetadata(base:unknown):unknown};
type Candidate={id:string;name:string;slot:string;weapon:{family:string;tier:number;variant:string};assetId?:string};
const fixedCatalog='js/catalog.js',fixedWeapon='js/ground-weapon-profiles.js';
const isInside=(base:string,file:string)=>{const rel=relative(base,file);return !!rel&&rel!=='..'&&!rel.startsWith('../')&&!rel.startsWith('..\\')&&!isAbsolute(rel);};
async function dataModule<T>(path:string,optional=false):Promise<T|null>{
 const base=await realpath(root);
 let file:string;
 try{file=await realpath(resolve(base,path));}
 catch(e){if(optional&&(e as NodeJS.ErrnoException).code==='ENOENT')return null;throw e;}
 if(!isInside(base,file))throw new Error('Data module escapes repository');
 return import(pathToFileURL(file).href) as Promise<T>;
}
let catalogue:Promise<Gear[]>|undefined;
export function gear():Promise<Gear[]> {
 return catalogue??=dataModule<{GEAR:unknown}>(fixedCatalog).then(api=>{
  const items=api?.GEAR;
  if(!Array.isArray(items)||items.length>10000||items.some(x=>!x||typeof x.id!=='string'||typeof x.name!=='string'||typeof x.slot!=='string')||new Set(items.map(x=>x.id)).size!==items.length)throw new Error('Invalid or oversized source gear catalogue');
  return items as Gear[];
 });
}
let weaponContract:Promise<WeaponContract|null>|undefined;
function contract(){
 return weaponContract??=dataModule<WeaponContract>(fixedWeapon,true).then(api=>{
  if(api&&(!Array.isArray(api.GROUND_WEAPON_SLOTS)||typeof api.groundWeaponMetadata!=='function'))throw new Error('Ground weapon contract export missing');
  return api;
 });
}
const countBy=(items:unknown[],n:number)=>{
 const counts=new Map<string,number>();for(const item of items){
  const k=typeof item==='string'&&item.length>0&&item.length<=100?item:typeof item==='number'&&Number.isFinite(item)?String(item):'undeclared';
  counts.set(k,(counts.get(k)??0)+1);
 }
 const rows=[...counts].sort(([a],[b])=>a.localeCompare(b)).map(([value,count])=>({value,count}));
 return {total:rows.length,rows:rows.slice(0,n),truncated:rows.length>n};
};
const bounded=<T>(rows:T[],n:number)=>({total:rows.length,rows:rows.slice(0,n),truncated:rows.length>n});
const readMeta=(row:Gear,api:WeaponContract|null)=>{
 const value=api?.groundWeaponMetadata(row);
 if(value&&typeof value==='object'){
  const m=value as Record<string,unknown>;
  if(typeof m.family==='string'&&typeof m.tier==='number'&&typeof m.variant==='string')return {family:m.family,tier:m.tier,variant:m.variant};
 }
 return null;
};
export async function gearSlotCoverage(filter:string|undefined,n:number){
 const [items,api]=await Promise.all([gear(),contract()]);
 const slots=[...new Set([...items.map(x=>x.slot),...(api?.GROUND_WEAPON_SLOTS??[])])].sort();
 const filtered=filter?slots.filter(x=>x===filter):slots;
 const summary=filtered.map(slot=>{
  const rows=items.filter(x=>x.slot===slot),checked=rows.map(x=>readMeta(x,api)).filter(x=>x!==null);
  return {slot,registered:rows.length,rarity:countBy(rows.map(x=>x.rarity),n),quality:countBy(rows.map(x=>x.quality),n),
   weaponDeclared:rows.filter(x=>x.weapon!==undefined).length,weaponValidated:checked.length,weaponCoverage:countBy(checked.map(x=>x.family+':'+x.tier+':'+x.variant),n),tier:countBy(checked.map(x=>x.tier),n),families:countBy(checked.map(x=>x.family),n)};
 });
 return {source:fixedCatalog,weaponContract:api?fixedWeapon:null,registered:items.length,...bounded(summary,n),scope:'GEAR catalogue definitions only; not the full RPG runtime item table, ownership, merchant availability or placement'};
}
const finiteMetric=(value:unknown)=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:null;
function assetTotals(list:Asset[]){
 const metric=(key:string)=>{
  const values=list.map(x=>finiteMetric(x[key])).filter(x=>x!==null);
  const sum=values.reduce((a,b)=>a+b,0);
  return {declared:values.length,total:Number.isSafeInteger(sum)?sum:null};
 };
 return {registered:list.length,bytes:metric('bytes'),triangles:metric('triangles'),draws:metric('draws'),withProvenance:list.filter(x=>!!x.creator&&!!x.license&&typeof x.sha256==='string'&&/^[a-f0-9]{64}$/i.test(x.sha256)).length};
}
let assetQueue:Promise<void>=Promise.resolve(),assetPending=0;
async function coverageAssets(){
 if(assetPending>=4)throw new Error('Coverage asset reader is busy');
 assetPending++;
 const result=assetQueue.then(()=>assets());assetQueue=result.then(()=>undefined,()=>undefined);
 try{return await result;}finally{assetPending--;}
}
export async function assetGeometryCoverage(by:'format'|'family'|'category',n:number){
 const list=await coverageAssets(), groups=new Map<string,Asset[]>();
 for(const a of list){const key=typeof a[by]==='string'&&a[by]!==''&&String(a[by]).length<=100?String(a[by]):'undeclared';
  const rows=groups.get(key)??[];rows.push(a);groups.set(key,rows);}
 const rows=[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([value,data])=>({value,...assetTotals(data)}));
 return {source:'assets/manifest.json and declared shards',groupBy:by,...assetTotals(list),...bounded(rows,n),scope:'declared catalogue metadata; no asset decode, placement, licence clearance or runtime budget measurement'};
}
export async function validateGroundWeapon(candidate:Candidate){
 const [items,api]=await Promise.all([gear(),contract()]);
 if(!api)return {valid:false,status:'contract_unavailable',errors:['Ground weapon metadata contract is not in this checkout.'],source:fixedCatalog,weaponContract:null};
 const errors:string[]=[];
 if(items.some(x=>x.id===candidate.id))errors.push('Candidate id is already in the GEAR catalogue');
 if(!api.GROUND_WEAPON_SLOTS.includes(candidate.slot)||!api.groundWeaponMetadata(candidate))errors.push('Candidate metadata does not satisfy the current ground weapon contract');
 if(candidate.assetId&&!(await coverageAssets()).some(x=>x.id===candidate.assetId))errors.push('Referenced asset is not registered');
 return {valid:errors.length===0,status:'metadata_only',source:fixedCatalog,weaponContract:fixedWeapon,errors,checks:{notInGearCatalogue:!items.some(x=>x.id===candidate.id),registeredAsset:candidate.assetId? !errors.includes('Referenced asset is not registered'):null}};
}
