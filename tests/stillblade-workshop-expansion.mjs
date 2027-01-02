// Combined-workshop acceptance: the actual legacy inventory, merchant, craft
// and quality paths host new forms and components; no save engine of their own.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const {G}=await import('../js/core.js'),F=await import('../js/stillblade-forms.js'),R=await import('../js/rpg.js');
const C=await import('../js/commerce.js'),M=await import('../js/merchants.js'),{stow,unstow,upgrade}=await import('../js/saves.js');
const factory=(level=20,flags={blade:true,hush:true})=>{
 Object.assign(G,{mode:'foot',zone:'space',flags:{...flags},story:0,credits:100000,cargo:{scrap:80,lumen:80,ore:80},vehicles:[],mods:[],ship:'kestrel',fleet:{},player:{alive:true}});
 delete G.shopPeriod;R.rpgLoad({xp:R.xpFor(level)});R.rpgState().bag=[];
};
const snap=()=>structuredClone({credits:G.credits,cargo:G.cargo,flags:G.flags,rpg:R.rpgSave()});
const restore=()=>{
 const before=R.rpgSave(),saved={v:2,story:1,ship:'kestrel',last:'halden',lastZone:'city',credits:G.credits,flags:G.flags,rpgx:{rpg:before}};
 const stored=stow(saved),loaded=unstow(upgrade(JSON.parse(JSON.stringify(stored)),{kestrel:1}),R.CAP);
 G.flags=loaded.flags;R.rpgLoad(loaded.rpgx.rpg);
};
let purchased=0,crafted=0,improved=0;
for(const f of F.WORKSHOP_BLADE_FORMS){
 const id=F.FRAME_ID(f),recipe='form_'+f.id,vendor='s_zenith_outfitter';
 const def=R.ITEMS[id],r=R.RECIPES[recipe];
 assert.equal(def.slot,'frame');assert.equal(def.req.flag,'blade');assert.equal(def.req.level,f.level);assert.equal(def.drop,false);
 assert.deepEqual(def.fx,f.bonus);assert.ok(M.merchant(vendor).stock.some(x=>x[0]===id&&x[2]?.flag==='blade'));
 assert.equal(r.gives.item,id);assert.equal(r.at,'odessa');
 factory(20,{});assert.equal(C.listing(vendor).some(x=>x.id===id),false);
 let before=snap();assert.equal(R.craft(recipe).ok,false);assert.deepEqual(snap(),before);
 if(f.level>1){
   factory(f.level-1);before=snap();assert.equal(R.craft(recipe).ok,false);assert.deepEqual(snap(),before);
   const it=R.give(id);before=snap();assert.equal(R.equip(it.uid),false);assert.deepEqual(snap(),before);
 }
 factory();const row=C.listing(vendor).find(x=>x.key===id);
 assert.ok(row?.ok,id+' actual shelf');assert.equal(C.buy(vendor,id,1).ok,true);
 assert.equal(G.credits,100000-row.price);purchased++;
 const it=R.rpgState().inventory.find(x=>x.id===id);assert.ok(it);assert.equal(R.equip(it.uid),'frame');
 assert.equal(R.currentBladeForm(),f);R.practiceBlade();assert.equal(R.bladeMastery(f),1);
 restore();assert.equal(R.currentBladeForm(),f);assert.equal(R.equippedItem('frame').uid,it.uid);assert.equal(R.bladeMastery(f),1);
 factory();const cost=R.craftCost(recipe),out=R.craft(recipe);
 assert.ok(out.ok&&out.item.id===id);assert.equal(G.credits,100000-cost);
 for(const [k,n] of Object.entries(r.needs))assert.equal(G.cargo[k],80-n);
 crafted++;
}
for(const d of F.BLADE_COMPONENTS){
 const id=d.id,recipe='tune_'+id,vendor=d.vendor;
 assert.equal(R.ITEMS[id].slot,d.slot);assert.deepEqual(R.ITEMS[id].fx,d.fx);
 assert.equal(R.RECIPES[recipe].gives.item,id);assert.equal(R.RECIPES[recipe].at,'odessa');
 factory(20,{blade:d.req.flag==='hush'});let before=snap();
 assert.equal(R.craft(recipe).ok,false);assert.deepEqual(snap(),before);
 assert.equal(C.listing(vendor).some(x=>x.id===id),false);
 factory();const row=C.listing(vendor).find(x=>x.key===id);assert.ok(row?.ok,id+' actual shelf');
 assert.ok(C.buy(vendor,id,1).ok);purchased++;
 const it=R.rpgState().inventory.find(x=>x.id===id);
 const pre=Object.fromEntries(Object.keys(d.fx).map(k=>[k,R.stat(k)]));
 assert.equal(R.equip(it.uid),d.slot);
 for(const [k,v] of Object.entries(d.fx)){const s=R.STATS[k];assert.ok(Math.abs(R.stat(k)-pre[k]-(s.mode==='mul'?s.base*v:v))<1e-6);}
 const q=R.equipmentQuote(it.uid,'upgrade');assert.ok(q.ok,id+' physically upgradable');
 const balance=G.credits,scrap=G.cargo.scrap,old={...it.fx};
 assert.ok(R.equipmentWorkshop(it.uid,'upgrade').ok);assert.equal(G.credits,balance-q.cost);assert.equal(G.cargo.scrap,scrap-q.scrap);
 assert.equal(R.itemQuality(it),q.quality);assert.ok(Object.keys(old).some(k=>old[k]!==it.fx[k]),'real effect improves');
 const effects={...it.fx};restore();assert.equal(R.equippedItem(d.slot).uid,it.uid);assert.deepEqual(R.equippedItem(d.slot).fx,effects);
 assert.equal(R.itemQuality(R.equippedItem(d.slot)),q.quality);improved++;
 factory();assert.ok(R.craft(recipe).ok);crafted++;
}
factory();const frame=R.craft('form_workshop_twinwake_t4').item,crystal=R.craft('tune_blade_workshop_crystal_t4').item,hilt=R.craft('tune_blade_workshop_hilt_t4').item;
assert.equal(R.equip(frame.uid),'frame');assert.equal(R.equip(crystal.uid),'blade');assert.equal(R.equip(hilt.uid),'grip');
assert.ok(R.craft('tone_azure').ok);assert.equal(R.currentBladeColor().id,'azure');let before=snap();
assert.equal(R.craft('tone_azure').ok,false);assert.deepEqual(snap(),before);assert.equal(R.ownsBladeColor('violet'),false);
restore();assert.equal(R.currentBladeForm().id,'workshop_twinwake_t4');assert.equal(R.currentBladeColor().id,'azure');
assert.equal(R.equippedItem('blade').id,crystal.id);assert.equal(R.equippedItem('grip').id,hilt.id);
R.rpgLoad({xp:1000});assert.equal(R.currentBladeForm().id,'standard');
console.log(JSON.stringify({purchased,crafted,improved,legacyFrameFallback:true,hue:'azure'}));
