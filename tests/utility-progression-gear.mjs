// Test every actual merchant purchase, slot, stat and Format-2 round trip.
// This fixture intentionally requires canonical registration; no mock stock.
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { readFile } from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),matchMedia:()=>({matches:false}),addEventListener:noop,fetch:async url=>new Response(await readFile(url))});
const {G}=await import('../js/core.js'),R=await import('../js/rpg.js'),C=await import('../js/commerce.js');
const {merchant,merchants}=await import('../js/merchants.js'),{stow,unstow,upgrade}=await import('../js/saves.js');
const {GROUND_GEAR,REGIONAL_STOCK,QUALITIES}=await import('../js/item-families.js');
const {UTILITY_PROGRESSION_GEAR}=await import('../js/utility-progression-gear.js');
await import('../js/veyra.js');await import('../js/kharuun.js');await import('../js/elyndra.js');await import('../js/chandra.js');await import('../js/habes.js');
const rows=UTILITY_PROGRESSION_GEAR;
assert.equal(rows.length,4);assert.equal(new Set(rows.map(d=>d.id)).size,4);
assert.ok(rows.every(d=>!d.weapon&&!GROUND_GEAR.some(g=>g.id===d.id)));
assert.equal(GROUND_GEAR.length,52,'original 32 weapons and 20 gear remain separate');
assert.equal(rows.filter(d=>d.slot==='mainhand').length,3);
assert.equal(rows.filter(d=>d.slot==='rig'&&d.rarity===0&&d.req.level===1).length,1);
assert.ok(rows.every(d=>QUALITIES.includes(d.quality)&&Object.keys(d.fx).length>=2&&Object.entries(d.fx).some(([k,v])=>k==='dashCooldown'?v>0:v<0)));
const reset=(origin,level)=>{
  Object.assign(G,{zone:origin==='veyra'?'city':origin,mode:'foot',flags:{},cargo:{},credits:100000,mods:[],story:0,ship:'kestrel',fleet:{},vehicles:[],player:{alive:true,hp:90,maxHp:100,focus:0,focusMax:100,energy:0,hot:false}});
  delete G.shopPeriod;R.rpgLoad(undefined);R.rpgState().bag=[];R.addXp(R.xpFor(level),'fixture');
};
const snapshot=()=>structuredClone({credits:G.credits,flags:G.flags,rpg:R.rpgSave(),cargo:G.cargo});
const reports=[];
for(const d of rows){
  const {id,origin,vendor,slot,req}=d;
  assert.equal(R.ITEMS[id]?.slot,slot,id+' registered');assert.equal(R.ITEMS[id].drop,false);assert.equal(R.def(id).kind,'gear');
  assert.equal(merchant(vendor)?.world,origin,id+' real owner');
  assert.equal(REGIONAL_STOCK.get(vendor)?.filter(s=>s[0]===id).length,1);
  assert.equal(merchants().flatMap(m=>m.stock).filter(s=>s[0]===id).length,1);
  if(req.level>1){
    reset(origin,req.level-1);const it=R.give(id);const before=snapshot();
    assert.ok(it);assert.equal(R.equip(it.uid),false,'real level restriction');assert.deepEqual(snapshot(),before);
  }
  reset(origin,req.level);
  const row=()=>C.listing(vendor).find(x=>x.key===id);
  const initial=row();assert.ok(initial?.ok,id+' actual listing');assert.ok(initial.price>0);
  G.credits=initial.price-1;let before=snapshot();assert.equal(C.buy(vendor,id,1).ok,false);assert.deepEqual(snapshot(),before);
  G.credits=100000;assert.equal(C.buy(vendor,id,1).ok,true);assert.equal(G.credits,100000-initial.price);
  assert.equal(row().left,0);before=snapshot();assert.equal(C.buy(vendor,id,1).ok,false);assert.deepEqual(snapshot(),before);
  const it=R.rpgState().inventory.find(x=>x.id===id);
  const old=Object.fromEntries(Object.keys(d.fx).map(k=>[k,R.stat(k)]));
  assert.equal(R.equip(it.uid),slot);
  for(const [k,v] of Object.entries(d.fx)){
    const s=R.STATS[k];assert.ok(s&&Number.isFinite(v),id+' real stat');
    assert.ok(Math.abs(R.stat(k)-old[k]-(s.mode==='mul'?s.base*v:v))<1e-6,id+' '+k);
  }
  const restored=unstow(upgrade(JSON.parse(JSON.stringify(stow({v:2,story:0,flags:G.flags,rpgx:{rpg:R.rpgSave()}}))),{kestrel:1}),R.CAP);
  G.flags=restored.flags;R.rpgLoad(restored.rpgx.rpg);
  assert.equal(R.equippedItem(slot)?.id,id);assert.equal(R.equippedItem(slot)?.uid,it.uid);assert.equal(R.itemQuality(R.equippedItem(slot)),d.quality);
  reports.push({id,vendor,slot,price:initial.price,level:req.level,fx:d.fx});
}
reset('veyra',20);
const original=R.give('ground_gear_relay_meter'),aid=R.give('utility_gear_relief_kit'),rig=R.give('utility_gear_cargo_strap'),gun=R.give('ground_sidearm_t1_balanced');
assert.equal(R.equip(original.uid),'mainhand');
const survey=R.stat('scanRange'),recovery=R.stat('hpRegen');
assert.equal(R.equip(aid.uid),'mainhand');assert.ok(R.stat('scanRange')<survey);assert.ok(R.stat('hpRegen')>recovery);
assert.equal(R.equip(rig.uid),'rig');assert.equal(R.equip(gun.uid),'sidearm');
assert.equal(R.equippedItem('mainhand')?.uid,aid.uid);assert.equal(R.equippedItem('rig')?.uid,rig.uid);assert.equal(R.equippedItem('sidearm')?.uid,gun.uid);
assert.ok(R.rpgState().inventory.some(x=>x.uid===original.uid),'replaced survey tool retained');
console.log(JSON.stringify({actualMerchantEquipContinue:reports.length,reports,slotCompetition:true}));
