// Exact mission source and checkpoint evidence, not a playable mission resolver.
import { realpath } from 'node:fs/promises';
import { resolve,relative,isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root,missionSourceEvidence } from './project.js';
import { registry } from './content.js';
const files=['js/missions.js','js/quests.js','js/quest-lines.js','js/prologue.js','js/prologue-state.js','js/convergence.js','js/convergence-state.js','js/saga.js','js/saga-books.js','js/veyra-campaign.js','js/act1-state.js','js/mission-cues.js','js/open-road.js','js/orbital-ledger.js'];
const kinds=['campaign','act','chapter','mission','encounter'];
const format=/^(?:(?:campaign|act|chapter|mission|encounter):)?[A-Za-z][A-Za-z0-9_.-]{0,99}$/;
type Checkpoints={validCheckpoint:(id:string)=>boolean;prologueRequiredZone:(id:string)=>string|null};
type Convergence={KINDS:readonly string[]};
async function pure<T>(path:'js/prologue-state.js'|'js/convergence-state.js'):Promise<T>{
 const base=await realpath(root),file=await realpath(resolve(base,path)),rel=relative(base,file);
 if(!rel||rel==='..'||rel.startsWith('../')||rel.startsWith('..\\')||isAbsolute(rel))throw new Error('Mission state module escapes repository');
 return import(pathToFileURL(file).href) as Promise<T>;
}
let contracts:Promise<[Checkpoints,Convergence]>|undefined;
const bounded=<T>(rows:T[],n:number)=>({total:rows.length,rows:rows.slice(0,n),truncated:rows.length>n});
const string=(x:unknown)=>typeof x==='string'&&x.length<=160?x:null;
// Recognize explicit aliases only: stable registry identifier, sourceId,
// exact binding key or its final simple property; never guess from a substring.
function aliases(row:{ref:string;id:string;sourceId?:unknown;binding?:unknown}){
 const b=row.binding as {key?:unknown}|undefined,key=string(b?.key);
 const tail=key?.match(/^[A-Za-z_$][\w$]*\.([A-Za-z_$][\w$]*)$/)?.[1]??null;
 return [...new Set([row.ref,row.id,string(row.sourceId),key,tail].filter((x):x is string=>x!==null))];
}
let queue:Promise<void>=Promise.resolve(),pending=0;
async function lookup(id:string,n:number){
 if(!format.test(id))throw new Error('Invalid exact mission or checkpoint id');
 const [{registry:r},[prologue,cv]]=await Promise.all([registry(),contracts??=Promise.all([pure<Checkpoints>('js/prologue-state.js'),pure<Convergence>('js/convergence-state.js')])]);
 if(typeof prologue.validCheckpoint!=='function'||!Array.isArray(cv.KINDS))throw new Error('Pure mission state contract unavailable');
 const raw=id.includes(':')?id.slice(id.indexOf(':')+1):id;
 const matches=kinds.flatMap(kind=>r.list(kind)).filter(row=>aliases(row).includes(id)).sort((a,b)=>a.ref.localeCompare(b.ref));
 const terms=new Set([raw]);
 // More than 20 matches may indicate an overloaded legacy alias; scan only
 // bounded record terms and report the complete count separately.
 const selected=matches.slice(0,20),sources=new Set(files);
 for(const row of selected){
  for(const alias of aliases(row))if(!alias.includes(':'))terms.add(alias);
  const b=row.binding as {source?:unknown;key?:unknown}|undefined;
  if(typeof b?.source==='string')sources.add(b.source);
  const key=string(b?.key),array=key?.match(/^([A-Za-z_$][\w$]*)\[\d+\]$/)?.[1];
  if(array)terms.add(array);
  const name=string(row.name);if(name)terms.add(name);
 }
 const scan=await missionSourceEvidence([...sources],[...terms],n);
 const registryRows=matches.map(row=>({ref:row.ref,name:string(row.name),module:string(row.module),parent:string(row.parent),status:string(row.status),
  sourceId:string(row.sourceId),binding:row.binding??null,aliases:aliases(row)}));
 const checkpoint=!id.includes(':')&&prologue.validCheckpoint(id);
 const convergence=!id.includes(':')&&cv.KINDS.includes(id);
 return {id,found:matches.length>0||checkpoint||convergence||scan.matchingFiles>0,
  registryMatches:bounded(registryRows,n),registryTermsTruncated:matches.length>selected.length||terms.size>24,
  prologueCheckpoint:{valid:checkpoint,source:'js/prologue-state.js',requiredZone:checkpoint?prologue.prologueRequiredZone(id):null},
  convergenceKind:{declared:convergence,source:'js/convergence-state.js'},
  sourceEvidence:scan,runtimeVerified:false,
  scope:'Registry exact aliases and bounded lexical source candidates only, including declarations, comments or references; pure checkpoint contracts do not establish current save eligibility, playable binding or runtime execution.'};
}
export async function missionSourceLookup(id:string,n:number){
 if(pending>=4)throw new Error('Mission source reader is busy');
 pending++;const result=queue.then(()=>lookup(id,n));queue=result.then(()=>undefined,()=>undefined);
 try{return await result;}finally{pending--;}
}
