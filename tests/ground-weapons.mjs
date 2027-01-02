// Fictional loadout contracts: selected profile only, original baseline and Format-2.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js',import.meta.url).href)},shortCircuit:true}:n(s,c)}`));
const {WEAPONS,GROUND_WEAPON_SLOTS,WEAPON_SLOT_BY_INDEX,groundWeaponMetadata,groundWeaponProfile,groundWeaponIndices,cycleGroundWeapon}=await import('../js/ground-weapon-profiles.js');
const {G}=await import('../js/core.js'),R=await import('../js/rpg.js'),{stow,unstow,upgrade}=await import('../js/saves.js');
assert.deepEqual(WEAPONS.slice(0,3).map(w=>[w.name,w.cd,w.heat,w.dmg,w.n]),[['Sidearm',.17,.085,24,1],['Scattergun',.8,.27,11,8],['Longbolt',1.15,.4,95,1]]);
assert.deepEqual(groundWeaponIndices(false,false),[0,1,2]);
assert.deepEqual(groundWeaponIndices(true,false),[0,1,2,3]);
assert.deepEqual(groundWeaponIndices(false,true),[0,1,2,4]);
assert.deepEqual(groundWeaponIndices(true,true),[0,1,2,3,4]);
assert.equal(cycleGroundWeapon(2,[0,1,2,4]),4);assert.equal(cycleGroundWeapon(4,[0,1,2,4]),0);
assert.equal(cycleGroundWeapon(0,[0,1,2,3],true),3);assert.equal(cycleGroundWeapon(3,[0,1,2,3],true),0);
assert.equal(WEAPONS[3].name,'Stillblade');assert.equal(groundWeaponProfile(4),null);
const role={primary:'pulse',sidearm:'sidearm',scattergun:'scattergun',longbolt:'longbolt'};
for(const slot of GROUND_WEAPON_SLOTS){
 const index=WEAPON_SLOT_BY_INDEX.indexOf(slot),family=role[slot],first=groundWeaponProfile(index,{family,tier:1,variant:'balanced',qualityScale:1});
 for(let tier=1;tier<=4;tier++){
  const w={family,tier,variant:'balanced'},v={...w,variant:'specialist'},a=groundWeaponProfile(index,{...w,qualityScale:1}),b=groundWeaponProfile(index,{...v,qualityScale:1});
  assert.deepEqual(groundWeaponMetadata({slot,weapon:w}),w);
  assert.ok(a.dmg>=first.dmg&&a.cd<=first.cd&&a.heat<=first.heat);
  assert.notDeepEqual([a.dmg,a.cd,a.heat,a.spread],[b.dmg,b.cd,b.heat,b.spread]);
  assert.ok([a,b].every(p=>[p.dmg,p.cd,p.heat].every(n=>Number.isFinite(n)&&n>0)));
  assert.equal(groundWeaponProfile(index,{...w,qualityScale:1.22}).dmg,a.dmg*1.22);
 }
 assert.equal(groundWeaponMetadata({slot,weapon:{family,tier:5}}),null);
 assert.equal(groundWeaponMetadata({slot,weapon:{family:'fake',tier:1}}),null);
}
// Bought entry gear is now useful beyond appearance. The free loaner/fallback
// and every other tier/variant retain its exact prior canonical impact curve.
const familyNames=['sidearm','scattergun','longbolt','', 'pulse'];
const oldImpact=[1,1.12,1.25,1.4],oldTempo=[1,.98,.95,.92],oldHeat=[1,.98,.96,.94];
const oldSpecial={pulse:[.9,.9,.8],sidearm:[1,1.12,.78],scattergun:[1.05,1,1.16],longbolt:[1.22,1.18,1.12]};
for(const index of [0,1,2,4]){
 const base=WEAPONS[index],family=familyNames[index];
 if(index<3)assert.equal(groundWeaponProfile(index),base,'free fallback object remains exact');
 for(let tier=1;tier<=4;tier++)for(const variant of ['balanced','specialist']){
  const w=groundWeaponProfile(index,{family,tier,variant,qualityScale:1}),spec=variant==='specialist'?oldSpecial[family]:[1,1,1];
  const entry=index<3&&tier===1&&variant==='balanced'?1.05:1;
  assert.ok(Math.abs(w.dmg-base.dmg*oldImpact[tier-1]*entry*spec[0])<1e-9);
  assert.equal(w.cd,base.cd*oldTempo[tier-1]*spec[1]);assert.equal(w.heat,base.heat*oldHeat[tier-1]*spec[2]);
  assert.equal(w.n,base.n);assert.equal(w.life,base.life);
 }
}
Object.assign(G,{flags:{blade:true,hush:true},cargo:{},credits:10000,story:1,mode:'foot',prologueActive:false});
R.rpgLoad(undefined);R.rpgState().bag=[];R.addXp(R.xpFor(30),'fixture');
for(const f of R.FACTIONS)R.rpgState().standing[f]=100;
const old=R.give('coil_mod');assert.equal(R.equip(old.uid),'gun');
const all=Object.values(R.ITEMS).filter(i=>GROUND_WEAPON_SLOTS.includes(i.slot));
assert.ok(all.length>=32,'all four tiers and both profiles across the four actual registered families');
const selected=[];
for(const slot of GROUND_WEAPON_SLOTS){
 const bySlot=all.filter(i=>i.slot===slot),index=WEAPON_SLOT_BY_INDEX.indexOf(slot);
 for(let tier=1;tier<=4;tier++) for(const variant of ['balanced','specialist']){
  const item=bySlot.find(i=>i.weapon.tier===tier&&(i.weapon.variant??'balanced')===variant);
  assert.ok(item,slot+' '+tier+' '+variant);assert.equal(R.def(item.id).weapon.tier,tier);
 }
 const item=bySlot.find(i=>i.weapon.tier===1),owned=R.give(item.id);assert.ok(owned);
 assert.equal(R.equip(owned.uid,slot==='primary'?'sidearm':'primary'),false,'slot families never cross-equip');
 assert.equal(R.equip(owned.uid,slot),slot);assert.equal(R.equippedGroundWeapon(index).id,item.id);
 assert.equal(R.weaponItemInfo({...owned,weapon:{family:'fake',tier:999}}).tier,1,'saved claimed profile is ignored');
 selected.push([slot,item.id,owned.uid]);
}
assert.equal(R.equippedItem('gun').id,'coil_mod','legacy modifier independent of physical weapons');
assert.equal(R.give({id:'unregistered-fake',slot:'primary',name:'fake',fx:{sidearmDmg:100},weapon:{family:'pulse',tier:4}}),false);
assert.ok(R.saveLoadout('Patrol').ok);
const flags={...G.flags},snapshot=stow({v:2,story:1,flags,rpgx:{rpg:R.rpgSave()}});
for(const [slot,id] of selected)assert.ok(!snapshot.rpgx.rpg.inventory.some(i=>i.id===id)&&snapshot.flags.ext.gear.some(i=>i.id===id)&&snapshot.flags.ext.equipped[slot]!=null,'Format2 established extension owns '+slot);
const restored=unstow(upgrade(JSON.parse(JSON.stringify(snapshot)),{kestrel:{}}),R.CAP);
G.flags=restored.flags;R.rpgLoad(restored.rpgx.rpg);
for(const [slot,id] of selected)assert.equal(R.equippedItem(slot).id,id);
assert.equal(R.equippedItem('gun').id,'coil_mod');assert.ok(R.applyLoadout('Patrol').ok);
G.prologueActive=true;assert.ok([0,1,2,4].every(i=>R.equippedGroundWeapon(i)===null),'historical loaned kit does not use ordinary loadouts');
G.prologueActive=false;assert.ok(R.equippedGroundWeapon(4));
R.unequip('primary');assert.equal(R.equippedGroundWeapon(4),null);
console.log('ground weapons: original baseline, four distinct tiers/variants/families, canonical equipment, Format-2/legacy modifier/loadout/historical isolation passed');
