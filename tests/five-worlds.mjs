// Combined actual planet registrations: no WebGL or simulated user-input claim.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),window:globalThis,innerWidth:960,innerHeight:540,addEventListener:()=>{},matchMedia:()=>({matches:false,addEventListener:()=>{}})});
const {V3,THREE}=await import('../js/core.js');
const {allPlanets,allOrbits,registerOrbit,orbitJump,chartedPlanetsFrom,destinationsFrom,planetTransit,descentTarget,localCampaignFor}=await import('../js/universe.js');
const {planetChartRow,chartTravel,chartDirections}=await import('../js/mapdata.js');
const {celestialBodies,sightings,homeBody}=await import('../js/celestial.js');
registerOrbit({zone:'space',name:'Veyra orbit'}); // main.js runtime adapter, other orbit registrations actual
for(const name of ['veyra','kharuun','elyndra','chandra','habes'])await import(`../js/${name}.js`);
const planets=[...allPlanets()],orbits=[...allOrbits()];
assert.equal(planets.length,5);assert.equal(orbits.length,5);
assert.deepEqual(planets.map(x=>x.id).sort(),['chandra','elyndra','habes','kharuun','veyra']);
assert.equal(new Set(planets.map(x=>x.orbit)).size,5);assert.equal(new Set(planets.map(x=>x.zone)).size,5);
assert.equal(celestialBodies().length,5);
for(const p of planets){
 assert.equal(homeBody(p.orbit),p);assert.equal(sightings(p.orbit).length,4);
 assert.deepEqual(destinationsFrom(p.orbit),[p]);assert.equal(chartedPlanetsFrom(p.orbit).length,5);
 assert.equal(descentTarget(p.orbit,p.center),p);assert.equal(planetTransit(p.zone,p,'depart').zone,p.orbit);assert.equal(planetTransit(p.orbit,p,'arrive').zone,p.zone);
 const local=planetChartRow(p.orbit,p);
 assert.equal(local.remote,false); assert.equal(chartDirections(local),null);
 assert.equal(chartTravel({...local,dist:500},true,true),false); assert.equal(chartTravel({...local,dist:5000},true,true),true);
 assert.ok(local.blurb.length>p.blurb.length);
 if(p.id!=='veyra')assert.ok(localCampaignFor(p.zone),p.id);
 for(const q of planets){if(p!==q){const row=planetChartRow(p.orbit,q);
 assert.equal(row.remote,true); assert.equal(row.transferPlanet,q);
 assert.equal(chartTravel({...row,dist:2},true,true),true);
 assert.equal(chartTravel({...row,dist:2},false,true),false);
 assert.equal(chartTravel({...row,dist:2},true,true,true),q.id==='kharuun');
 assert.match(chartDirections({...row,travel:true}).steps[0],/skip drive/);
 assert.match(chartDirections({...row,travel:false}).steps[0],/not available/);
 const jump=orbitJump(p.orbit,q);assert.ok(jump,`${p.id} to ${q.id}`);assert.equal(jump.zone,q.orbit);assert.equal(descentTarget(p.orbit,q.center),null);assert.equal(planetTransit(p.orbit,q,'arrive'),null);assert.ok(p.celestial.position.distanceTo(q.celestial.position)>p.celestial.radius+q.celestial.radius);}}
}
const {createSaves}=await import('../js/saves.js');const {VEH}=await import('../js/ships.js');const mem=new Map(),ls={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const disk=createSaves({ls,ships:VEH,now:()=>42});const flags={kharuun:{step:5,choice:'cut'},elyndra:{step:7,choice:'licensed',sideRead:63,sideDone:63},chandra:{step:9,response:'publish',reform:'review'},habes:{step:7,evidence:15,choice:'audit',review:3},unrelated:{marker:true}};
for(const p of planets){assert.ok(disk.write(1,{v:2,story:8,credits:1250,last:`test-${p.id}`,lastZone:p.zone,flags}));const out=disk.read(1);assert.equal(out.v,2);assert.equal(out.lastZone,p.zone);assert.equal(out.credits,1250);assert.equal(out.flags.kharuun.choice,'cut');assert.equal(out.flags.elyndra.choice,'licensed');assert.equal(out.flags.elyndra.sideDone,63);assert.equal(out.flags.chandra.response,'publish');assert.equal(out.flags.habes.choice,'audit');assert.equal(out.flags.unrelated.marker,true);}
assert.ok(disk.check({v:2,story:0,flags:{},credits:250}));
console.log('Five real planet registrations; 20 directed jump routes and four remote sky bodies per orbit; scoped format-2 simultaneous campaign flags survive each world.');

// Original authored maps differ without labels; same visual descriptor from every orbit.
const {paintMap}=await import('../js/celestial.js'),{createLocalGlobe,createCelestialView}=await import('../js/celestial-view.js');
const color=new THREE.Color(),srgb=new THREE.Color();
const write=(c,d,k)=>{srgb.copy(c).convertLinearToSRGB();for(const [i,v] of [srgb.r,srgb.g,srgb.b].entries())d[k+i]=Math.round(Math.max(0,Math.min(1,v))*255);};
const summaries=new Map();
for(const p of planets){
 const map=paintMap(p.celestial,128,color,write),acc=[0,0,0],lights=[],palette=new Set();
 for(let k=0;k<map.data.length;k+=4){for(let i=0;i<3;i++)acc[i]+=map.data[k+i];lights.push(map.data[k+3]);palette.add([map.data[k]>>4,map.data[k+1]>>4,map.data[k+2]>>4].join(','));}
 assert.ok(palette.size>12,p.id+' varied land/water/cloud coloration');
 const mean=acc.map(v=>v/lights.length);
 // Frozen baseline from the authored maps before their local orbital detail
 // pass. Night-light/geographic masks must remain byte-for-byte identical;
 // gain small-scale albedo contrast without replacing the world palette.
 const prior={kharuun:{mean:[209.13159,157.38745,104.33337],alpha:'369af811e1fd54645623e512e78a6c452d1d77d91d1ab16e3538780f0c36246d',detail:9.80965},elyndra:{mean:[44.24622,84.36084,92.22278],alpha:'25304e41de98255e4f86d71d39f0603fe94dfb24ccae9f819208263cbd7fa85d',detail:9.21866}}[p.id];
 if(prior){
  assert.equal(createHash('sha256').update(Uint8Array.from(lights)).digest('hex'),prior.alpha,p.id+' original lights and geographic masks unchanged');
  assert.ok(mean.every((v,i)=>Math.abs(v-prior.mean[i])<1),p.id+' original mean palette retained');
  let detail=0;for(let k=4;k<map.data.length;k+=4)for(let i=0;i<3;i++)detail+=Math.abs(map.data[k+i]-map.data[k+i-4]);
  assert.ok(detail/(lights.length*3)>prior.detail,p.id+' greater authored spatial detail at the same sample resolution');
 }
 summaries.set(p.id,mean);
}
for(const [id,a] of summaries)for(const [other,b] of summaries)if(id!==other)assert.ok(Math.hypot(...a.map((v,i)=>v-b[i]))>12,id+' distinct from '+other);
const parent=new THREE.Group(),view=createCelestialView(parent);
for(const p of planets){view.update(p.orbit,null);assert.equal(view.group.children.filter(q=>q.visible).length,4);}
const kept=view.group.children.map(m=>m.material.uniforms.uMap.value);
for(let i=0;i<8;i++)for(const p of planets)view.update(p.orbit,null);
assert.equal(view.group.children.length,5);assert.deepEqual(view.group.children.map(m=>m.material.uniforms.uMap.value),kept);
const chandra=planets.find(p=>p.id==='chandra'),rings=chandra.celestial.paint.orbitalArt.ring;
const remote=view.group.children.find(m=>m.name==='celestial:chandra').material.uniforms;
assert.deepEqual(remote.uRing.value.toArray(),[rings.inner,rings.outer]);
assert.ok(remote.uRingNormal.value.distanceTo(new THREE.Vector3(...rings.normal).normalize())<1e-8);
assert.ok(remote.uExtent.value>=rings.outer,'remote ring remains inside its existing single quad');
for(const m of view.group.children.filter(m=>m.name!=='celestial:chandra'))assert.deepEqual(m.material.uniforms.uRing.value.toArray(),[0,0]);
const p=planets.find(p=>p.id==='habes'),globe=createLocalGlobe(p.celestial.radius,p.center,p.celestial);
// Local art has an explicit native resolution; comparing a fixed 256px
// expectation to a 384px texture made Node attempt huge typed-array diffs.
// Require declared dimensions and *every* byte at the intended resolution.
const image=globe.material.uniforms.uMap.value.image,width=p.celestial.paint?.orbitalArt?.width??256;
const expected=paintMap(p.celestial,width,color,write);
assert.equal(image.width,width);assert.equal(image.height,width/2);
assert.equal(image.data.length,expected.data.length);
assert.ok(image.data.every((v,i)=>v===expected.data[i]),'every local orbital texture byte matches the registered authored map');
let disposed=0;globe.material.uniforms.uMap.value.addEventListener('dispose',()=>disposed++);globe.material.dispose();globe.geometry.dispose();assert.equal(disposed,1);
console.log('Five unique map palettes, shared local map, bounded remote cache and texture disposal verified.');
// Actual Elyndra uses the same registered paint in its native close globe
// and remote disc. The active local allocation stays lazy and bounded;
// every tier's raw map is exact and released on transition/quality change.
const {G}=await import('../js/core.js'),{mountOrbitGlobe}=await import('../js/celestial-view.js');
const elyndra=planets.find(q=>q.id==='elyndra'),holder=new THREE.Group(); let allocations=0,disposedMaps=0;
const mount=mountOrbitGlobe(holder,q=>{const g=createLocalGlobe(elyndra.celestial.radius,elyndra.center,elyndra.celestial,q);allocations++;g.material.uniforms.uMap.value.addEventListener('dispose',()=>disposedMaps++);return g;});
assert.equal(allocations,0,'no close map before native orbit demand');
G.quality=0;mount.load();
// Exact full RGBA digests from the visually accepted map before the bounded
// lattice-corner optimization. The cache cannot change any generated pixel.
const elyndraDigests={256:'9a156e6adff0c975c50653df280a398524fbe1e56b3c47b8ee53bbb763eb9855',384:'f1b2dc8b204ff6a1ba78478494091be7de818a3ed0088dfac932c9b8d804338b',512:'4f0e5d20688cc9635458ddd731e2c05c1792a27f7392109739f26aa580382760',768:'e2f0568e03db23cc534318b3c7bcf5628231122b9c07f406156a3d3a93f288a3'};
for(const [q,w] of [[0,256],[1,384],[2,512],[3,768]]){
 G.quality=q;mount.updateQuality();assert.equal(holder.children.length,1);
 const t=holder.children[0].material.uniforms.uMap.value.image;
 assert.equal(t.width,w);assert.equal(t.height,w/2);assert.equal(t.data.byteLength,w*w*2);assert.ok(t.data.byteLength<=1179648);
 assert.equal(createHash('sha256').update(t.data).digest('hex'),elyndraDigests[w],'exact pre-cache rendered Elyndra map bytes at each local tier');
 if(q===2){const exact=paintMap(elyndra.celestial,w,color,write);assert.ok(t.data.every((v,i)=>v===exact.data[i]),'close high map is the exact authored remote geography at the same width');}
}
mount.unload();mount.unload();assert.equal(holder.children.length,0);assert.equal(allocations,4);assert.equal(disposedMaps,4);
console.log('Kharuun/Elyndra original alpha hashes, original palette, increased spatial albedo detail and bounded lazy local map tiers verified.');
// The established bridge film does not preload the sharper approach paint.
const {makeKharuunBackdrop}=await import('../js/kharuun.js'),filmGlobe=makeKharuunBackdrop(),filmMap=filmGlobe.material.uniforms.uMap.value.image;
assert.equal(filmMap.width,256);assert.equal(filmMap.height,128);
assert.equal(filmGlobe.geometry.index.count/3,12500);
assert.equal(createHash('sha256').update(filmMap.data).digest('hex'),'fca8e775200ffa873e3602a8238066c1863a7cc835715cf02b070ec8d2d2a542','original cinematic map bytes retained exactly');
filmGlobe.material.dispose();filmGlobe.geometry.dispose();

// #551 local-only recovered shading is strictly additive to the authoring map.
// No geographic shader UV warp, height texture, extra draw or remote/cine shader.
assert.equal(filmGlobe.material.uniforms.uSurface,undefined,'the cinematic uses the exact legacy surface shader');
assert.ok(view.group.children.every(m=>!m.material.uniforms.uSurface),'distant discs keep their existing shader');
for(const id of ['kharuun','elyndra','chandra']){
 const p=planets.find(q=>q.id===id),original=G.time;
 for(const q of [0,1,2,3]){
  const g=createLocalGlobe(p.celestial.radius,p.center,p.celestial,q),m=g.material;
  assert.equal(m.defines.OCTAVES,[2,3,4,5][q]);assert.equal(m.defines.RELIEF,[1,2,2,3][q]);
  assert.equal(Object.values(m.uniforms).filter(u=>u.value?.isTexture).length,1);
  assert.ok(m.fragmentShader.includes('length(fwidth(N))'),'detail derivative-filtered');
  assert.ok(!m.fragmentShader.includes('uTerrain'),'no coast recut or new height texture');
  assert.equal(g.children.length,id==='chandra'?2:1,'same atmosphere and original ring as #542');
  G.time=47;g.onBeforeRender();assert.equal(m.uniforms.uTime.value,47);G.time=original;
  let disposed=0;m.uniforms.uMap.value.addEventListener('dispose',()=>disposed++);
  m.dispose();m.dispose();g.geometry.dispose();assert.equal(disposed,1);
 }
}
console.log('Local-only quality-scaled surface shading, exact original geometry/rings/maps and lifecycle verified.');
