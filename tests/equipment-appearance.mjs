import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,THREE}=await import('../js/core.js'),R=await import('../js/rpg.js'),{P,initPlayer,applyStats,dressHero,refreshPlayerVisualQuality}=await import('../js/player.js');
const {makePerson,animatePerson,LOOKS,disposeHeroBlade,setWorldHeroDetail,releaseWorldHeroDetail,WORLD_HERO_DETAIL_LIMITS}=await import('../js/people.js');
const {syncEquipmentAppearance,disposeEquipment,BODY_EQUIPMENT}=await import('../js/equipment-appearance.js');
const {OUTFITS}=await import('../js/catalog.js');
Object.assign(G,{flags:{blade:true,hush:true},cargo:{},vehicles:[],upgrades:{shield:0,missile:0},mode:'foot'});R.rpgLoad(undefined);
const scene=new THREE.Group();initPlayer(new THREE.PerspectiveCamera(),scene);P.alive=true;
const uid=R.give('work_coat').uid,first=R.equipmentRevision();assert.equal(R.equip(uid),'coat');applyStats();assert.ok(R.equipmentRevision()>first);assert.equal(P.maxHp,110);assert.equal(P.rig.userData.equipment.coat.groups[0].parent,P.rig.userData.j.torso);
const same=P.rig.userData.equipment.coat.groups[0];applyStats();assert.equal(P.rig.userData.equipment.coat.groups[0],same);
// Exact existing world avatar, not the independent equipment preview. Only
// lit geometry on two fixed mesh identities may change with quality.
{
 const rig=P.rig,u=rig.userData,head=u.j.head.children[0],torso=u.j.torso.children[0],base=[head.geometry,torso.geometry],hips=u.j.hips.children[0].geometry,coat=u.equipment.coat.groups[0],anim=u.a;
 const preview=makePerson({...LOOKS.hero,blade:true});
 assert.equal(preview.userData.j.head.children[0].geometry,base[0]);assert.equal(preview.userData.j.torso.children[0].geometry,base[1]);
 const getParts=()=>[head.geometry,torso.geometry],tree=()=>{const out=[];rig.traverse(o=>out.push(o));return out;},pose=()=>tree().map(o=>[o.position.toArray(),o.quaternion.toArray(),o.scale.toArray(),o.visible]);
 const bytes=g=>Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(g.index?.array.byteLength||0),tri=g=>(g.index?.count??g.attributes.position.count)/3;
 const visible=()=>{let draws=0,triangles=0,bufferBytes=0;rig.traverseVisible(o=>{if(o.isMesh){draws++;triangles+=tri(o.geometry);bufferBytes+=bytes(o.geometry);}});return {draws,triangles,bufferBytes};};
 const initialTree=tree(),baseData=base.map(g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array.slice()]))),body=structuredClone(R.rpgSave());
 const original=G.quality;G.quality=0;refreshPlayerVisualQuality();
 animatePerson(rig,{speed:3.5},.14);animatePerson(rig,{speed:3.5},.14);
 const initialPose=pose(),coatPositions=hips.attributes.position.array.slice(),metrics=[visible()];
 const seen=[];let retired=0;
 for(const q of [1,2,0]){
   G.quality=q;const before=retired;refreshPlayerVisualQuality();
   assert.equal(P.rig,rig);assert.deepEqual(tree(),initialTree);assert.deepEqual(pose(),initialPose);assert.equal(u.a,anim);assert.equal(u.j.hips.children[0].geometry,hips);assert.deepEqual(hips.attributes.position.array,coatPositions);assert.equal(u.equipment.coat.groups[0],coat);
   assert.equal(retired,before+(q===1?0:2),'each prior owned pair retired exactly once');
   const active=getParts();if(q){
     assert.ok(active.every((geo,i)=>geo!==base[i]&&geo.index&&tri(geo)>tri(base[i])));
     assert.ok(active.reduce((n,g)=>n+bytes(g),0)<=WORLD_HERO_DETAIL_LIMITS.ownedBytes);
     assert.ok(active.reduce((n,g,i)=>n+tri(g)-tri(base[i]),0)<=WORLD_HERO_DETAIL_LIMITS.extraTriangles);
     active.forEach((geo,i)=>{
       geo.computeBoundingBox();base[i].computeBoundingBox();assert.ok(geo.boundingBox.min.distanceTo(base[i].boundingBox.min)<.018&&geo.boundingBox.max.distanceTo(base[i].boundingBox.max)<.018);
       for(const a of Object.values(geo.attributes))assert.ok(a.array.every(Number.isFinite));
       geo.addEventListener('dispose',()=>retired++);
     });
     // Original torso is the exact geometry prefix; the new surface relief
     // resides on the existing suit, no arbitrary extra scene objects/materials.
     const source=base[1].attributes.position.array,dest=active[1].attributes.position.array,idx=active[1].index.array;
     for(let i=0;i<source.length;i++)assert.equal(dest[idx[Math.floor(i/3)]*3+i%3],source[i]);
     seen.push(...active);refreshPlayerVisualQuality();assert.deepEqual(getParts(),active,'steady tier does not rebuild');
   }else assert.deepEqual(active,base);
   assert.deepEqual(preview.userData.j.head.children[0].geometry,base[0]);assert.equal(preview.userData.j.torso.children[0].geometry,base[1]);
   base.forEach((geo,i)=>{for(const [k,a] of Object.entries(geo.attributes))assert.deepEqual(a.array,baseData[i][k]);});
   metrics.push(visible());
 }
 assert.equal(retired,4);assert.equal(new Set(seen).size,4);
 assert.ok(metrics[0].triangles<metrics[1].triangles&&metrics[1].triangles<metrics[2].triangles);
 assert.equal(metrics[0].draws,metrics[1].draws);assert.equal(metrics[0].draws,metrics[2].draws);assert.deepEqual(metrics[0],metrics[3]);
 assert.ok(metrics[1].bufferBytes<metrics[0].bufferBytes&&metrics[2].bufferBytes<metrics[0].bufferBytes,'exact static indexing offsets increased visible geometry');
 assert.deepEqual(R.rpgSave(),body);
 // Temporary cinematic and hidden aboard-ship paths restore original
 // geometry even at High. Returning to world restores tiers.
 G.quality=2;refreshPlayerVisualQuality();assert.notEqual(head.geometry,base[0]);
 G.prologueActive=true;refreshPlayerVisualQuality();assert.deepEqual(getParts(),base);
 G.prologueActive=false;refreshPlayerVisualQuality();assert.notEqual(head.geometry,base[0]);
 rig.visible=false;refreshPlayerVisualQuality();assert.deepEqual(getParts(),base);
 rig.visible=true;G.quality=original;refreshPlayerVisualQuality();
 disposeHeroBlade(preview);preview.userData.j.hips.children[0].geometry.dispose();
 console.log('Actual hero visible geometry tiers '+JSON.stringify({low:metrics[0],medium:metrics[1],high:metrics[2]}));
}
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
G.quality=2;refreshPlayerVisualQuality();const prev=P.rig;let retiring=0;for(const key of ['head','torso'])prev.userData.j[key].children[0].geometry.addEventListener('dispose',()=>retiring++);dressHero({coat:0x325678});assert.equal(retiring,2);assert.notEqual(P.rig,prev);refreshPlayerVisualQuality();assert.equal(P.rig.userData.j.torso.children[0].geometry.index!==null,true);assert.ok(P.rig.userData.equipment.coat.groups.length);assert.equal(prev.userData.equipment,undefined);
// Every registered outfit is a color variant of the original world rig.
// Validate finite actual native profile, not merely the default rust coat.
let maxOwned=0;
for(const outfit of OUTFITS){
 const dressed=makePerson({...LOOKS.hero,...outfit.look,blade:true});
 for(const q of [1,2]){
   assert.ok(setWorldHeroDetail(dressed,q),outfit.id+' actual q'+q);
   const bytes=['head','torso'].reduce((n,k)=>{const geo=dressed.userData.j[k].children[0].geometry;return n+Object.values(geo.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(geo.index?.array.byteLength||0);},0);
   maxOwned=Math.max(maxOwned,bytes);assert.ok(bytes<=WORLD_HERO_DETAIL_LIMITS.ownedBytes);
 }
 releaseWorldHeroDetail(dressed);disposeHeroBlade(dressed);dressed.userData.j.hips.children[0].geometry.dispose();
}
console.log('Native apparel quality across '+OUTFITS.length+' original outfits; max owned geometry bytes '+maxOwned);
const migrated=R.rpgSave();delete migrated.equipped.head;delete migrated.equipped.hands;R.rpgLoad(migrated);assert.equal(R.rpgState().equipped.head,null);assert.equal(R.rpgState().equipped.hands,null);assert.equal(R.equippedItem('coat').uid,uid);
assert.equal(R.equip(uid,'head'),false);
console.log('PASS existing equipment, additive anatomical slots, shared player/preview attachment, animation, exact ownership/stat and legacy save recovery; '+meshes+' test component meshes disposed');
