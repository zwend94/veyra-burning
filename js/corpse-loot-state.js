// Format-2 optional corpse ledger. Stable authored keys only; transient bodies are not saved.
export const MAX_CORPSE_RECORDS=256;
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const id=v=>typeof v==='string'&&/^[a-z0-9_-]{1,80}$/.test(v);
export const validCorpseKey=k=>typeof k==='string'&&/^(?:person|hound):[a-z0-9-]{1,80}:[0-9]{1,4}$/.test(k);
const smallText=(s,n)=>typeof s==='string'?s.slice(0,n):'';
const finite=(v,max)=>Number.isFinite(v)&&Math.abs(v)<=max;
export function cleanCorpseDrops(input){
 if(!Array.isArray(input))return [];
 const out=[];
 for(const d of input.slice(0,6)){
  if(!plain(d))continue;
  if(d.kind==='material'||d.kind==='item'){
   if(id(d.id)&&Number.isSafeInteger(d.n)&&d.n>0&&d.n<=1000)out.push({kind:d.kind,id:d.id,n:d.n});
  }else if(d.kind==='signature'){
   if(id(d.id))out.push({kind:'signature',id:d.id});
  }else if(d.kind==='gear'&&plain(d.gear)){
   const g=d.gear;
   if(!id(g.id)||!id(g.slot)||!Number.isInteger(g.rarity)||g.rarity<0||g.rarity>4||!plain(g.fx))continue;
   const fx=Object.fromEntries(Object.entries(g.fx).slice(0,32).filter(([k,v])=>/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(k)&&finite(v,1000000)));
   out.push({kind:'gear',gear:{id:g.id,slot:g.slot,name:smallText(g.name,120),rarity:g.rarity,fx,desc:smallText(g.desc,500),...(id(g.quality)?{quality:g.quality}:{})}});
  }
 }
 return out;
}
export function cleanCorpseLoot(input){
 if(!plain(input))return {};
 const out={};
 for(const [key,row] of Object.entries(input)){
  if(Object.keys(out).length>=MAX_CORPSE_RECORDS)break;
  if(!validCorpseKey(key)||!plain(row)||!id(row.zone)||!id(row.type)||!Array.isArray(row.pos)||row.pos.length!==3||!row.pos.every(x=>finite(x,1000000))||!finite(row.yaw,1000))continue;
  // Empty drops is a durable tombstone: never reroll the same authored death.
  out[key]={zone:row.zone,type:row.type,name:smallText(row.name,100),pos:row.pos.slice(),yaw:row.yaw,grounded:row.grounded!==false,...(row.unreachable===true?{unreachable:true}:{}),drops:cleanCorpseDrops(row.drops)};
 }
 return out;
}
export function corpseKey(kind,source,index){
 const k=kind+':'+source+':'+index;
 return validCorpseKey(k)?k:null;
}
