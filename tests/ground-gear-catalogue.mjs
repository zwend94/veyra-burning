// Real five-world merchant catalogue, ordinary buy/equip and Format-2 ownership.
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { readFile } from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),matchMedia:()=>({matches:false}),addEventListener:noop,fetch:async url=>new Response(await readFile(url))});
const {G}=await import('../js/core.js'),R=await import('../js/rpg.js'),C=await import('../js/commerce.js');
const {merchant,merchants}=await import('../js/merchants.js'),{stow,unstow,upgrade}=await import('../js/saves.js');
const {GROUND_GEAR,EXPANDED_GEAR,EXPANDED_CONSUMABLES,REGIONAL_STOCK,QUALITIES}=await import('../js/item-families.js');
const {groundWeaponProfile,WEAPON_SLOT_BY_INDEX}=await import('../js/ground-weapon-profiles.js');
await import('../js/veyra.js');await import('../js/kharuun.js');await import('../js/elyndra.js');await import('../js/chandra.js');await import('../js/habes.js');
const weapons=GROUND_GEAR.filter(d=>d.weapon),gear=GROUND_GEAR.filter(d=>!d.weapon);
const slots={pulse:'primary',sidearm:'sidearm',scattergun:'scattergun',longbolt:'longbolt'};
assert.equal(EXPANDED_GEAR.length+EXPANDED_CONSUMABLES.length,230,'historical 230 definitions remain distinct');
assert.equal(weapons.length,32);assert.equal(gear.length,20);
assert.equal(new Set(GROUND_GEAR.map(d=>d.id)).size,52);
assert.equal(new Set(GROUND_GEAR.map(d=>d.name)).size,52);
assert.ok(GROUND_GEAR.every(d=>!EXPANDED_GEAR.some(old=>old.id===d.id)));
assert.deepEqual(new Set(weapons.map(d=>d.origin)),new Set(['veyra','kharuun','elyndra','chandra','habes']));
for(const [family,slot] of Object.entries(slots)){
  assert.ok(R.SLOTS.includes(slot),slot+' is a real equip slot');
  let last=0;
  for(let tier=1;tier<=4;tier++){
    const pair=weapons.filter(d=>d.weapon.family===family&&d.weapon.tier===tier);
    assert.equal(pair.length,2);
    assert.deepEqual(new Set(pair.map(d=>d.weapon.variant)),new Set(['balanced','specialist']));
    assert.ok(pair.every(d=>d.slot===slot&&Object.keys(d.weapon).sort().join(',')==='family,tier,variant'));
    assert.ok(pair.every(d=>d.value>last&&d.req.level>=1&&d.req.level<=30));
    assert.notEqual(pair[0].vendor,pair[1].vendor,'regional alternatives really differ');
    last=Math.max(...pair.map(d=>d.value));
  }
}
assert.equal(gear.filter(d=>d.slot==='mainhand').length,4);
assert.ok(R.SLOTS.includes('gun')&&R.SLOTS.includes('mainhand'));
assert.equal(R.ITEMS.coil_mod.slot,'gun');
const reset=(origin,level=20,standing=20,flags={blade:true,hush:true})=>{
  Object.assign(G,{zone:origin==='veyra'?'city':origin,mode:'foot',flags:{...flags},cargo:{},credits:100000,mods:[],story:0,ship:'kestrel',fleet:{},vehicles:[],player:{alive:true,hp:90,maxHp:100,focus:0,focusMax:100,energy:0,hot:false}});
  delete G.shopPeriod;R.rpgLoad(undefined);R.rpgState().bag=[];R.addXp(R.xpFor(level),'fixture');
  R.rpgState().standing.traders=standing;
};
const row=(d)=>C.listing(d.vendor).find(x=>x.key===d.id);
const snap=()=>structuredClone({credits:G.credits,flags:G.flags,rpg:R.rpgSave(),cargo:G.cargo});
const reports=[];
for(const d of GROUND_GEAR){
  const {id,vendor,origin,slot,req,weapon}=d;
  assert.equal(R.ITEMS[id].slot,slot);assert.equal(R.ITEMS[id].drop,false);
  assert.equal(R.def(id).kind,'gear');assert.equal(R.def(id).origin,origin);
  assert.ok(QUALITIES.includes(d.quality));assert.ok(Object.keys(d.fx).every(k=>Object.hasOwn(R.STATS,k)&&Number.isFinite(d.fx[k])));
  if(!weapon)assert.ok(Object.keys(d.fx).length>0,'nonweapon real stat effects');
  if(weapon)assert.deepEqual(R.ITEMS[id].weapon,weapon,'actual canonical weapon metadata');
  const m=merchant(vendor);assert.ok(m,id+' actual native merchant');assert.equal(m.world,origin);
  assert.equal(REGIONAL_STOCK.get(vendor).filter(s=>s[0]===id).length,1);
  assert.equal(merchants().flatMap(x=>x.stock).filter(s=>s[0]===id).length,1);
  assert.equal(m.stock.find(x=>x[0]===id)[1],1);
  if(req.flag){reset(origin,20,20,{});assert.equal(row(d),undefined,'protected Hush gear not shown early');}
  if(req.faction){
    reset(origin,20,0);
    const before=snap();assert.match(row(d).why,/standing/);assert.equal(C.buy(vendor,id,1).ok,false);assert.deepEqual(snap(),before);
  }
  if(req.level>1){
    // Existing gear may be bought before skill/level eligibility. It cannot be equipped.
    reset(origin,req.level-1,20);
    const it=R.give(id);assert.ok(it);const before=snap();assert.equal(R.equip(it.uid),false);assert.deepEqual(snap(),before);
  }
  reset(origin);
  const listing=row(d);assert.ok(listing?.ok,JSON.stringify(listing));assert.ok(Number.isFinite(listing.price)&&listing.price>0);
  G.credits=listing.price-1;let before=snap();assert.equal(C.buy(vendor,id,1).ok,false);assert.deepEqual(snap(),before);
  G.credits=100000;const paid=C.buy(vendor,id,1);assert.equal(paid.ok,true);assert.equal(G.credits,100000-listing.price);assert.equal(row(d).left,0);
  before=snap();assert.equal(C.buy(vendor,id,1).ok,false);assert.deepEqual(snap(),before);
  const it=R.rpgState().inventory.find(x=>x.id===id);assert.ok(it);
  const old=Object.fromEntries(Object.keys(d.fx).map(k=>[k,R.stat(k)]));
  assert.equal(R.equip(it.uid),slot);
  for(const [k,v] of Object.entries(d.fx)){const s=R.STATS[k];assert.ok(Math.abs(R.stat(k)-old[k]-(s.mode==='mul'?s.base*v:v))<1e-6,id+' '+k);}
  const save={v:2,story:0,step:0,last:'halden',lastZone:'city',ship:'kestrel',credits:G.credits,flags:G.flags,rpgx:{rpg:R.rpgSave()}};
  const restore=unstow(upgrade(JSON.parse(JSON.stringify(stow(save))),{kestrel:1}),R.CAP);
  G.flags=restore.flags;R.rpgLoad(restore.rpgx.rpg);
  assert.equal(R.equippedItem(slot)?.id,id);assert.equal(R.equippedItem(slot)?.uid,it.uid);assert.equal(R.itemQuality(R.equippedItem(slot)),d.quality);
  if(weapon){
    assert.deepEqual(R.ITEMS[R.equippedItem(slot).id].weapon,weapon);
    if(weapon.tier===1&&weapon.variant==='balanced'&&slot!=='primary'){
      const index=WEAPON_SLOT_BY_INDEX.indexOf(slot),w=groundWeaponProfile(index,R.equippedGroundWeapon(index));
      const expected={sidearm:25.2,scattergun:11.55,longbolt:99.75}[slot];
      assert.ok(Math.abs(w.dmg-expected)<1e-9,id+' purchased equipped entry improvement survives actual Continue');
      assert.ok(w.dmg>groundWeaponProfile(index).dmg);
    }
  }
  reports.push({id,vendor,slot,price:listing.price});
}
reset('veyra');
const old=R.give('coil_mod'),tool=R.give('ground_gear_relay_meter'),four=Object.entries(slots).map(([family,slot])=>[R.give('ground_'+family+'_t1_balanced'),slot]);
assert.equal(R.equip(old.uid),'gun');assert.equal(R.equip(tool.uid),'mainhand');
for(const [it,slot] of four)assert.equal(R.equip(it.uid),slot);
assert.equal(R.equippedItem('gun').id,'coil_mod');assert.equal(R.equippedItem('mainhand').id,'ground_gear_relay_meter');
const stored=stow({v:2,story:0,flags:G.flags,rpgx:{rpg:R.rpgSave()}});
const restored=unstow(upgrade(JSON.parse(JSON.stringify(stored)),{kestrel:1}),R.CAP);
G.flags=restored.flags;R.rpgLoad(restored.rpgx.rpg);
for(const [it,slot] of [[old,'gun'],[tool,'mainhand'],...four])assert.equal(R.equippedItem(slot)?.uid,it.uid,'all old and new slots survive one actual Format-2 save');
console.log(JSON.stringify({weapons:weapons.length,gear:gear.length,merchants:[...new Set(reports.map(x=>x.vendor))],prices:[Math.min(...reports.map(x=>x.price)),Math.max(...reports.map(x=>x.price))],allActualBuyEquipAndContinue:reports.length}));
