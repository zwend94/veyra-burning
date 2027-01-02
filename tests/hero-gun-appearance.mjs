// Actual original fiction rig attachment and ownership invariants.
// No combat tuning or physical weapon construction in this render-only suite.
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {createHash} from 'node:crypto';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=noop;
const {THREE}=await import('../js/core.js');
const {LOOKS,makePerson,animatePerson,disposeHeroBlade}=await import('../js/people.js');
const {GROUND_WEAPON_ART,buildGroundWeaponAppearance,syncGroundWeaponAppearance,disposeGroundWeaponAppearance}=await import('../js/hero-gun-appearance.js');

const families=Object.keys(GROUND_WEAPON_ART),variants=['balanced','specialist'];
const hash=g=>{const h=createHash('sha256');g.traverse(o=>{const a=o.geometry?.attributes.position?.array;if(a)h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));});return h.digest('hex');};
function metrics(g){
 let draws=0,triangles=0,bytes=0;g.traverse(o=>{if(!o.isMesh)return;draws++;const geo=o.geometry;triangles+=(geo.index?.count??geo.attributes.position.count)/3;for(const a of Object.values(geo.attributes)){assert.ok([...a.array].every(Number.isFinite));bytes+=a.array.byteLength;}});
 const b=new THREE.Box3().setFromObject(g);return {draws,triangles,bytes,min:b.min.toArray(),max:b.max.toArray(),hash:hash(g)};
}
const dispose=g=>g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
const all=[],baseHashes=new Set();
for(const family of families)for(let tier=1;tier<=4;tier++)for(const variant of variants){
 let prior=0;
 for(let q=0;q<4;q++){
  const g=buildGroundWeaponAppearance({family,tier,variant},q),m=metrics(g);
  assert.equal(g.userData.weaponArt.family,family);
  assert.equal(g.userData.weaponArt.tier,tier);
  assert.equal(g.userData.weaponArt.variant,variant);
  assert.equal(g.userData.weaponArt.quality,q);
  assert.ok(m.draws<=2&&m.draws>0&&m.triangles>prior&&m.triangles<=800,'bounded, genuinely increasing graphics detail '+family+tier+variant+q);
  assert.ok(m.min[0]>=-.12&&m.max[0]<=.12&&m.min[1]>=-.1&&m.max[1]<=.15&&m.min[2]>=-.11&&m.max[2]<=.51,'preserve original grip envelope '+JSON.stringify(m));
  if(q===0){assert.ok(!baseHashes.has(m.hash),'each family/tier/variant must have distinct positions, not recolor');baseHashes.add(m.hash);}
  prior=m.triangles;all.push({family,tier,variant,q,...m});dispose(g);
 }
}
assert.equal(all.length,128);assert.equal(baseHashes.size,32);
console.log('PASS 32 unique family/tier/fitting silhouettes x4 graphics detail; '+JSON.stringify({maxDraws:Math.max(...all.map(m=>m.draws)),maxTriangles:Math.max(...all.map(m=>m.triangles)),maxBytes:Math.max(...all.map(m=>m.bytes)),low:[Math.min(...all.filter(m=>m.q===0).map(m=>m.triangles)),Math.max(...all.filter(m=>m.q===0).map(m=>m.triangles))],ultra:[Math.min(...all.filter(m=>m.q===3).map(m=>m.triangles)),Math.max(...all.filter(m=>m.q===3).map(m=>m.triangles))]}));
const rig=makePerson({...LOOKS.hero,blade:true}),other=makePerson({...LOOKS.hero,blade:true}),joint=rig.userData.j.gun;
const immutable=joint.children.filter(o=>o.isMesh),original=immutable.map(o=>[o,o.visible,o.geometry,hash(o)]),otherHash=hash(other.userData.j.gun);
let sharedDisposals=0;immutable.forEach(o=>o.geometry.addEventListener('dispose',()=>sharedDisposals++));
const overlay=new THREE.Group();overlay.name='equipped-gun-gun';const overlayMesh=new THREE.Mesh(new THREE.BoxGeometry(.01,.01,.01));overlay.add(overlayMesh);joint.add(overlay);let overlayDisposals=0;overlayMesh.geometry.addEventListener('dispose',()=>overlayDisposals++);
const profile={family:'sidearm',tier:1,variant:'balanced'};
assert.equal(syncGroundWeaponAppearance(rig,profile,0),true);
const first=joint.children.find(o=>o.name==='ground-weapon-appearance');assert.ok(first);
assert.ok(immutable.every(o=>o.visible===false)&&overlay.visible&&overlay.parent===joint);
let freed=0,owned=0;first.traverse(o=>{if(o.isMesh){owned++;o.geometry.addEventListener('dispose',()=>freed++);}});
for(let i=0;i<60;i++)assert.equal(syncGroundWeaponAppearance(rig,profile,0),false);
assert.equal(joint.children.find(o=>o.name==='ground-weapon-appearance'),first);
animatePerson(rig,{aim:1,pitch:.1},.016);
assert.equal(first.parent,joint);assert.deepEqual(first.position.toArray(),[0,0,0]);
assert.equal(syncGroundWeaponAppearance(rig,{family:'longbolt',tier:4,variant:'specialist'},3),true);
assert.equal(freed,owned);assert.equal(first.parent,null);assert.equal(sharedDisposals,0);assert.equal(overlayDisposals,0);
const second=joint.children.find(o=>o.name==='ground-weapon-appearance');assert.ok(second&&second!==first);
let own2=0,free2=0;second.traverse(o=>{if(o.isMesh){own2++;o.geometry.addEventListener('dispose',()=>free2++);}});
assert.equal(syncGroundWeaponAppearance(rig,null,3),true);
assert.equal(disposeGroundWeaponAppearance(rig),false);assert.equal(free2,own2);
for(const [o,visible,geo,prior] of original){assert.equal(o.visible,visible);assert.equal(o.geometry,geo);assert.equal(hash(o),prior);}
assert.equal(hash(other.userData.j.gun),otherHash);assert.equal(sharedDisposals,0);assert.equal(overlayDisposals,0);
assert.equal(syncGroundWeaponAppearance(rig,{family:'unknown',tier:4},2),false);assert.ok(!joint.children.some(o=>o.name==='ground-weapon-appearance'));
overlay.removeFromParent();overlayMesh.geometry.dispose();disposeHeroBlade(rig);disposeHeroBlade(other);
for(const g of [rig,other])if(g.userData.cloth)g.userData.j.hips.children[0].geometry.dispose();
console.log('PASS actual hero joint, original grip animation, unchanged shared/other actor and overlay geometry, no frame churn, private lifecycle and historical/null restoration');
