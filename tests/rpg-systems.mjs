import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const {G}=await import('../js/core.js'),R=await import('../js/rpg.js'),{EXPANDED_GEAR,EXPANDED_CONSUMABLES,REGIONAL_STOCK,QUALITIES}=await import('../js/item-families.js'),M=await import('../js/merchants.js'),C=await import('../js/commerce.js');
const reset=()=>{Object.assign(G,{flags:{blade:true,hush:true},cargo:{scrap:8},credits:10000,mode:'foot',mods:[],story:1});R.rpgLoad(undefined);R.rpgState().bag=[];};
reset();
assert.equal(EXPANDED_GEAR.length+EXPANDED_CONSUMABLES.length,230);
const items=[...EXPANDED_GEAR,...EXPANDED_CONSUMABLES];
assert.equal(new Set(items.map(x=>x.id)).size,items.length);
for(const it of items){assert.ok(QUALITIES.includes(it.quality));assert.equal(R.def(it.id).origin,it.origin);assert.ok(REGIONAL_STOCK.get(it.vendor).some(s=>s[0]===it.id));if(it.slot)assert.ok(Object.keys(it.fx).every(k=>R.STATS[k]));}
assert.ok(M.merchant('quill').stock.some(x=>x[0]==='veyra_work_coat'));
const x=R.give('veyra_work_coat'), h=R.give('veyra_work_head'),g=R.give('veyra_work_hands');
assert.equal(R.equip(x.uid),'coat');assert.equal(R.equip(h.uid),'head');assert.equal(R.equip(g.uid),'hands');assert.equal(R.stat('hpMax'),117);
const before=R.rpgSave();assert.equal(R.equipmentWorkshop(x.uid,'dismantle').ok,false);assert.deepEqual(R.rpgSave(),before);
const quote=R.equipmentQuote(x.uid,'upgrade'), credits=G.credits, scrap=G.cargo.scrap;
assert.ok(quote.ok);assert.ok(R.equipmentWorkshop(x.uid,'upgrade').ok);assert.equal(G.credits,credits-quote.cost);assert.equal(G.cargo.scrap,scrap-quote.scrap);assert.equal(R.itemQuality(x),'professional');assert.ok(R.stat('hpMax')>117);
assert.ok(R.saveLoadout('Work').ok);R.unequip('head');assert.equal(R.equipmentSets().find(x=>x.family==='veyra_work').active,false);
R.rpgLoad(R.rpgSave());assert.ok(R.applyLoadout('Work').ok);assert.equal(R.equippedItem('head').uid,h.uid);
R.unequip('head');assert.ok(R.equipmentWorkshop(h.uid,'dismantle').ok);assert.equal(R.applyLoadout('Work').ok,false);assert.equal(R.equippedItem('head'),null);
const rare=R.give('first_key');assert.equal(R.equipmentWorkshop(rare.uid,'dismantle').ok,false);assert.equal(R.equipmentWorkshop(rare.uid,'upgrade').ok,false);
const snapshot=JSON.stringify([G.credits,G.cargo,R.rpgSave()]);G.credits=0;assert.equal(R.equipmentWorkshop(g.uid,'upgrade').ok,false);G.credits=JSON.parse(snapshot)[0];assert.equal(JSON.stringify([G.credits,G.cargo,R.rpgSave()]),snapshot);
const regional=new Set();for(let i=0;i<1000;i++){const a=R.rollItem('coat',i,1,{origin:'kharuun',activity:'job',level:5,flags:{}});if(a.id==='kharuun_work_coat')regional.add(a.id);assert.deepEqual(R.rollItem('coat',i,1),R.rollItem('coat',i,1,{origin:'kharuun',activity:'chapter',level:5,flags:{}}));}assert.ok(regional.size);
const rel=R.give('veyra_hush_relic');R.addXp(6000,'fixture');assert.equal(R.equip(rel.uid),'relic');assert.ok(!R.attuneEquipped().ok);G.zone='city';G.player={alive:true,pos:{x:-1815,y:181,z:-1122}};assert.ok(R.attuneEquipped().ok);assert.ok(R.attunementRank(rel)>=1);R.rpgLoad(R.rpgSave());assert.ok(R.attunementRank(R.equippedItem('relic'))>=1);
for(const it of items.filter(x=>x.slot))assert.equal(R.ITEMS[it.id].drop,false);
console.log('PASS 230 new catalogue entries, bounded quality, regional shelf mapping, atomic workshop transactions, protection, set bonuses and persisted loadouts');


// Regression: the automatic remedy used to duplicate Stim when a player
// explicitly assigned it to slot 2 or 3, and their Medkits ran out.
const {resolveQuickSlots}=await import('../js/inventory-quick-slots.js');
const count=stock=>item=>stock[item]||0;
const frozen=Object.freeze(['','stim','']);
assert.deepEqual(resolveQuickSlots('foot',frozen,count({stim:3})),['medkit','stim','']);
assert.deepEqual(frozen,['','stim','']);
assert.deepEqual(resolveQuickSlots('foot',['','',''],count({stim:3})),['stim','','']);
assert.deepEqual(resolveQuickSlots('foot',['','medkit','stim'],count({medkit:2,stim:3})),['','medkit','stim']);
assert.deepEqual(resolveQuickSlots('foot',['','medkit',''],count({medkit:2,stim:3})),['stim','medkit','']);
assert.deepEqual(resolveQuickSlots('foot',['stim','stim','medkit'],count({medkit:2,stim:3})),['stim','','medkit']);
assert.deepEqual(resolveQuickSlots('fly',['','repair_kit',''],count({repair_kit:3})),['','repair_kit','']);
assert.deepEqual(resolveQuickSlots('fly',['','stim',''],count({repair_kit:3,stim:1})),['repair_kit','stim','']);
assert.deepEqual(resolveQuickSlots('foot',['focus_tonic','','stim'],count({focus_tonic:1,stim:1})),['focus_tonic','','stim']);
const {doc,imp}=await import('./node-dom.mjs');
const hudLine=doc.createElement('div');doc.body.appendChild(hudLine);doc.querySelector=()=>hudLine;
const {inp}=await imp('input.js'), {quickTick}=await imp('invui.js');
G.mode='foot';G.player={alive:false};R.rpgState().bag=[{id:'stim',n:3}];R.rpgState().quick=['','stim',''];
inp.touch=false;quickTick();inp.touch=true;quickTick();
const quickButtons=()=>doc.uiRoot.all().filter(e=>e.classList.contains('qkb')&&!e.hidden).map(e=>e.textContent);
assert.deepEqual(quickButtons(),['Stim 3']);
R.rpgState().bag.push({id:'medkit',n:2});quickTick();assert.deepEqual(quickButtons(),['Medkit 2','Stim 3']);
R.rpgState().bag=R.rpgState().bag.filter(i=>i.id!=='medkit');quickTick();assert.deepEqual(quickButtons(),['Stim 3']);
R.rpgState().quick=['','','stim'];quickTick();assert.deepEqual(quickButtons(),['Stim 3']);
assert.deepEqual(R.rpgState().quick,['','','stim']);
console.log('PASS actual quick-use DOM: one Stim control, remedy exhaustion and device-mode change, no save mutation');
