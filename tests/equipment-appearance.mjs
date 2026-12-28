import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,THREE}=await import('../js/core.js'),R=await import('../js/rpg.js'),{P,initPlayer,applyStats,dressHero}=await import('../js/player.js');
const {makePerson,animatePerson,LOOKS,disposeHeroBlade}=await import('../js/people.js');
const {syncEquipmentAppearance,disposeEquipment,BODY_EQUIPMENT}=await import('../js/equipment-appearance.js');
Object.assign(G,{flags:{blade:true,hush:true},cargo:{},vehicles:[],upgrades:{shield:0,missile:0},mode:'foot'});R.rpgLoad(undefined);
const scene=new THREE.Group();initPlayer(new THREE.PerspectiveCamera(),scene);P.alive=true;
const uid=R.give('work_coat').uid,first=R.equipmentRevision();assert.equal(R.equip(uid),'coat');applyStats();assert.ok(R.equipmentRevision()>first);assert.equal(P.maxHp,110);assert.equal(P.rig.userData.equipment.coat.groups[0].parent,P.rig.userData.j.torso);
const same=P.rig.userData.equipment.coat.groups[0];applyStats();assert.equal(P.rig.userData.equipment.coat.groups[0],same);
const g=makePerson({...LOOKS.hero,blade:true});syncEquipmentAppearance(g,R.equippedItem,id=>R.ITEMS[id]);assert.equal(g.userData.equipment.coat.key,P.rig.userData.equipment.coat.key);
const ids=new Set();let meshes=0,disposed=0;
for(const slot of BODY_EQUIPMENT){
 if(slot==='frame')continue;
 const item={id:'probe-'+slot,slot,uid:777,rarity:2};
 syncEquipmentAppearance(g,k=>k===slot?item:null,id=>({visual:{origin:'chandra',variant:2}}));
 const held=g.userData.equipment[slot];assert.ok(held.groups.length,slot+' actual articulated geometry');
 for(const group of held.groups)group.traverse(o=>{if(o.isMesh){meshes++;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));o.geometry.addEventListener('dispose',()=>disposed++);ids.add(o.userData?.equipmentId||group.userData.equipmentId);}});
 animatePerson(g,{speed:4,aim:.8},.016);animatePerson(g,{sit:true},.016);animatePerson(g,{dead:1},.016);
}
disposeEquipment(g);disposeHeroBlade(g);assert.equal(ids.size,BODY_EQUIPMENT.length-1);assert.equal(disposed,meshes);assert.ok(meshes<40);
R.unequip('coat');applyStats();assert.equal(P.maxHp,100);assert.equal(P.rig.userData.equipment.coat,undefined);assert.equal(same.parent,null);
R.equip(uid);applyStats();const saved=R.rpgSave();R.rpgLoad(saved);applyStats();assert.equal(R.equippedItem('coat').uid,uid);assert.ok(P.rig.userData.equipment.coat.groups.length);
const prev=P.rig;dressHero({coat:0x325678});assert.notEqual(P.rig,prev);assert.ok(P.rig.userData.equipment.coat.groups.length);assert.equal(prev.userData.equipment,undefined);
const migrated=R.rpgSave();delete migrated.equipped.head;delete migrated.equipped.hands;R.rpgLoad(migrated);assert.equal(R.rpgState().equipped.head,null);assert.equal(R.rpgState().equipped.hands,null);assert.equal(R.equippedItem('coat').uid,uid);
assert.equal(R.equip(uid,'head'),false);
console.log('PASS existing equipment, additive anatomical slots, shared player/preview attachment, animation, exact ownership/stat and legacy save recovery; '+meshes+' test component meshes disposed');
