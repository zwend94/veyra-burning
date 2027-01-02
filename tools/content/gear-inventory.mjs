// Pure deterministic additive inventory helper. The actual catalogue export
// supplies identity; existing records are never rewritten or normalized.
import { GEAR } from '../../js/catalog.js';
import { EXPANDED_GEAR, GROUND_GEAR } from '../../js/item-families.js';
import { ALL_BLADE_FORMS, BLADE_COMPONENTS, FRAME_ID } from '../../js/stillblade-forms.js';
import { UTILITY_PROGRESSION_GEAR } from '../../js/utility-progression-gear.js';
import { GROUND_WEAPON_SLOTS, groundWeaponMetadata } from '../../js/ground-weapon-profiles.js';

const legacyWeaponSlots=new Set(['frame','blade','grip','gun']);
const slug=id=>id.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const source='js/catalog.js';
const codeId=id=>typeof id==='string'&&/^[a-z][a-z0-9_-]{0,99}$/.test(id);
const ref=r=>r.kind+':'+r.id;
const originalProvider=item=>{
  // Membership in actual separately exported arrays is by object identity,
  // not a guessed name/prefix. Frames are built by the real FRAME_ID mapping.
  for(const [rows,file,key] of [
    [EXPANDED_GEAR,'js/item-families.js','EXPANDED_GEAR'],
    [GROUND_GEAR,'js/item-families.js','GROUND_GEAR'],
    [BLADE_COMPONENTS,'js/stillblade-forms.js','BLADE_COMPONENTS'],
    [UTILITY_PROGRESSION_GEAR,'js/utility-progression-gear.js','UTILITY_PROGRESSION_GEAR']
  ])if(rows.includes(item))return {source:file,key,memberId:item.id};
  const form=ALL_BLADE_FORMS.find(f=>FRAME_ID(f)===item.id&&item.slot==='frame'&&f.item===item.name);
  if(form)return {source:'js/stillblade-forms.js',key:'ALL_BLADE_FORMS',memberId:form.id,mapper:'FRAME_ID'};
  return null;
};
function gearKind(item){
 if(GROUND_WEAPON_SLOTS.includes(item.slot)){
  if(!groundWeaponMetadata(item))throw Error('Invalid physical weapon metadata: '+item.id);
  return 'weapon';
 }
 return legacyWeaponSlots.has(item.slot)?'weapon':'item';
}
const directId=r=>{
 if(r.binding?.source!==source)return null;
 const literal=typeof r.binding.key==='string'?r.binding.key.match(/^GEAR\.([a-z][a-z0-9_-]{0,99})$/)?.[1]:null;
 if(literal)return literal;
 if(r.binding.key==='GEAR'&&r.binding.evidence==='exported-member'&&codeId(r.sourceId))return r.sourceId;
 return null;
};
// Caller passes the complete currently declared record set (generated base
// and external modules), or the records rebuilt for that same generation.
// Return only additions in exact stable-id order; no source or save writes.
export function gearInventoryAdditions(existing,catalogue=GEAR){
 if(!Array.isArray(existing)||!Array.isArray(catalogue)||catalogue.length>10000||existing.length>50000)throw Error('Invalid or oversized gear inventory input');
 const ids=new Map(),slugs=new Map();
 for(const item of catalogue){
  if(!item||!codeId(item.id)||typeof item.name!=='string'||!item.name.trim()||item.name.length>120||!codeId(item.slot))throw Error('Invalid runtime gear identity');
  if(ids.has(item.id))throw Error('Duplicate runtime GEAR id: '+item.id);
  const canonical=slug(item.id);
  if(!canonical||slugs.has(canonical))throw Error('Runtime GEAR slug collision: '+item.id+' / '+slugs.get(canonical));
  ids.set(item.id,item);slugs.set(canonical,item.id);
 }
 const refs=new Set(),bound=new Map(),itemSlug=new Map(),aliases=new Map();
 for(const row of existing){
  if(!row||typeof row.kind!=='string'||typeof row.id!=='string')throw Error('Invalid existing record');
  const r=ref(row);if(refs.has(r))throw Error('Duplicate declared content ref: '+r);refs.add(r);
  if(!['item','weapon'].includes(row.kind))continue;
  const bySlug=itemSlug.get(row.id)??[];bySlug.push(row);itemSlug.set(row.id,bySlug);
  const id=directId(row);
  if(id){
   if(bound.has(id))throw Error('Duplicate GEAR binding: '+id);
   if(!ids.has(id))throw Error('Stale GEAR binding: '+id);
   bound.set(id,row);
  }else if(codeId(row.sourceId)){
   const a=aliases.get(row.sourceId)??[];a.push(row);aliases.set(row.sourceId,a);
  }
 }
 const additions=[];
 for(const item of [...ids.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
  const canonical=slug(item.id),kind=gearKind(item),row=bound.get(item.id);
  const others=(itemSlug.get(canonical)??[]).filter(r=>r!==row);
  if(others.length)throw Error('Declared item/weapon slug collision: '+item.id+' / '+others.map(ref).join(', '));
  if(aliases.has(item.id))throw Error('Existing source alias needs review: '+item.id);
  if(row){
   if(row.kind!==kind||row.id!==canonical||row.name!==item.name||row.data?.category!=='gear'||row.data?.slot!==item.slot)throw Error('Existing GEAR metadata mismatch: '+item.id);
   continue;
  }
  if(refs.has(kind+':'+canonical))throw Error('Declared ref collision: '+item.id);
  const provider=originalProvider(item);
  const data={category:'gear',slot:item.slot};
  if(typeof item.acquisition==='string'&&item.acquisition.trim())data.acquisition=item.acquisition;
  if(provider)data.originBinding=provider;
  additions.push({kind,id:canonical,name:item.name,sourceId:item.id,binding:{source,key:'GEAR',evidence:'exported-member'},data});
 }
 return additions;
}
