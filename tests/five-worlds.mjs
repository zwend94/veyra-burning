// Combined actual planet registrations: no WebGL or simulated user-input claim.
import assert from 'node:assert/strict';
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
 summaries.set(p.id,acc.map(v=>v/lights.length));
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
