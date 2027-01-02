// Actual source proof for the pure additive helper, not a runtime registration.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEAR } from '../js/catalog.js';
import { EXPANDED_GEAR,GROUND_GEAR } from '../js/item-families.js';
import { ALL_BLADE_FORMS,BLADE_COMPONENTS,FRAME_ID } from '../js/stillblade-forms.js';
import { UTILITY_PROGRESSION_GEAR } from '../js/utility-progression-gear.js';
import { validateContent,createContentRegistry } from '../js/content-contracts.js';
import { gearInventoryAdditions } from '../tools/content/gear-inventory.mjs';

const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const liveModules=read('content/index.json').modules.map(p=>read('content/'+p));
const before=JSON.stringify(liveModules),isExportGear=r=>r.binding?.source==='js/catalog.js'&&r.binding.key==='GEAR'&&r.binding.evidence==='exported-member';
const modules=liveModules.map(m=>({...m,records:m.records.filter(r=>!isExportGear(r))}));
const existing=modules.flatMap(m=>m.records),base=validateContent(modules);
assert.deepEqual(base.errors,[]);assert.equal(base.records.size,624);
const rows=gearInventoryAdditions(existing),again=gearInventoryAdditions(existing);
assert.deepEqual(rows,again);assert.equal(JSON.stringify(liveModules),before,'all existing generated, alias and recovered records untouched');
const committed=liveModules.flatMap(m=>m.records).filter(isExportGear);
assert.deepEqual(committed,rows,'committed inventory exactly equals actual pure export additions');
const byId=new Map(GEAR.map(g=>[g.id,g]));
const directIds=new Set(existing.flatMap(r=>r.binding?.source==='js/catalog.js'&&r.binding?.key?.startsWith('GEAR.')?[r.binding.key.slice(5)]:r.binding?.source==='js/catalog.js'&&r.binding?.key==='GEAR'&&r.binding.evidence==='exported-member'?[r.sourceId]:[]));
assert.equal(directIds.size+rows.length,GEAR.length,'exact source coverage, no invented members');
assert.deepEqual(rows.map(r=>r.sourceId).sort(),GEAR.filter(g=>!directIds.has(g.id)).map(g=>g.id).sort());
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
for(const r of rows){
 const g=byId.get(r.sourceId);assert.ok(g);
 assert.equal(r.name,g.name);assert.equal(r.data.slot,g.slot);assert.equal(r.data.category,'gear');
 assert.deepEqual(r.binding,{source:'js/catalog.js',key:'GEAR',evidence:'exported-member'});
 assert.equal(r.data.acquisition,typeof g.acquisition==='string'&&g.acquisition.trim()?g.acquisition:undefined);
 assert.equal(Object.hasOwn(r,'gate'),false);assert.equal(Object.hasOwn(r,'requires'),false);
 const origin=r.data.originBinding;
 if(origin?.key==='GROUND_GEAR')assert.ok(GROUND_GEAR.includes(g));
 else if(origin?.key==='EXPANDED_GEAR')assert.ok(EXPANDED_GEAR.includes(g));
 else if(origin?.key==='BLADE_COMPONENTS')assert.ok(BLADE_COMPONENTS.includes(g));
 else if(origin?.key==='UTILITY_PROGRESSION_GEAR')assert.ok(UTILITY_PROGRESSION_GEAR.includes(g));
 else if(origin?.key==='ALL_BLADE_FORMS')assert.ok(ALL_BLADE_FORMS.some(f=>f.id===origin.memberId&&FRAME_ID(f)===g.id&&f.item===g.name));
 else if(origin)assert.fail('unproven source provider');
}
for(const f of ALL_BLADE_FORMS){
 const id=FRAME_ID(f);assert.ok(byId.has(id));assert.ok(directIds.has(id)||rows.some(r=>r.sourceId===id&&r.kind==='weapon'&&r.data.slot==='frame'));
}
const extra={format:1,id:'gear-inventory-proof',version:'1.0.0',title:'Gear inventory proof (temporary)',records:rows};
const combined=validateContent([...modules,extra]);assert.deepEqual(combined.errors,[]);assert.equal(combined.records.size,base.records.size+rows.length);
for(const [key,r] of base.records)assert.deepEqual(combined.records.get(key),r,'existing exact content record remains '+key);
const recovered=[...base.records.values()].filter(r=>r.module.startsWith('recovered-'));
assert.equal(recovered.length,347);
assert.equal([...combined.records.values()].filter(r=>r.module.startsWith('recovered-')).length,347);
assert.deepEqual(gearInventoryAdditions(liveModules.flatMap(m=>m.records)),[],'reconciliation is idempotent on exact committed exported-member records');
const reg=createContentRegistry([...modules,extra]);for(const r of rows)assert.ok(reg.get(r.kind+':'+r.id),'actual pure registry accepts new exact record');
const sample={id:'fixture_a',name:'Fixture',slot:'coat'};
assert.throws(()=>gearInventoryAdditions([], [sample,sample]),/Duplicate runtime/);
assert.throws(()=>gearInventoryAdditions([], [sample,{...sample,id:'fixture-a'}]),/slug collision/);
assert.throws(()=>gearInventoryAdditions([{kind:'item',id:'fixture-a'}],[sample]),/Declared item\/weapon slug collision/);
assert.throws(()=>gearInventoryAdditions([{kind:'item',id:'other',sourceId:'fixture_a'}],[sample]),/source alias needs review/);
assert.throws(()=>gearInventoryAdditions([{kind:'item',id:'fixture-a',name:'Wrong',binding:{source:'js/catalog.js',key:'GEAR.fixture_a'},data:{category:'gear',slot:'coat'}}],[sample]),/metadata mismatch/);
assert.throws(()=>gearInventoryAdditions([{kind:'item',id:'fixture-a',binding:{source:'js/catalog.js',key:'GEAR.fixture_a'}}],[]),/Stale GEAR binding/);
assert.throws(()=>gearInventoryAdditions([], [{id:'fixture_a',name:'Bad firearm metadata',slot:'primary'}]),/Invalid physical weapon metadata/);
console.log('gear inventory actual proof',JSON.stringify({existing:base.records.size,recovered:recovered.length,gear:GEAR.length,alreadyBound:directIds.size,additions:rows.length,combined:combined.records.size,providers:Object.fromEntries([...new Set(rows.map(r=>r.data.originBinding?.key??'GEAR'))].map(k=>[k,rows.filter(r=>(r.data.originBinding?.key??'GEAR')===k).length]))}));
