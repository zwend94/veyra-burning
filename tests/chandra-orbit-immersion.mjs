import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(_t,k)=>k===Symbol.toPrimitive?()=>'' : any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{fetch:async url=>new Response(await readFile(url)),document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,V3,THREE}=await import('../js/core.js');
const {ZONE,ORBIT,STATION}=await import('../js/chandra-data.js');
const {RESEARCH,mountCivicModels,civicFixtures}=await import('../js/chandra-orbit-civic.js');
const {surfaceFor,orbitFor,savedPlace}=await import('../js/universe.js');
const {solid,groundAt,moveBody}=await import('../js/world.js');
const {dockDecision}=await import('../js/orbit-facilities.js');
const {linkNodes}=await import('../js/crowd.js');
const {rpgLoad}=await import('../js/rpg.js');
const {ui}=await import('../js/ui.js');
const {createSaves}=await import('../js/saves.js');
await import('../js/chandra.js');
const orbit=orbitFor(ORBIT),planet=surfaceFor(ZONE),handles=new Set();
let player,docked,shop;
ui.toast=noop;ui.banner=noop;
G.api={interact(o){const h={...o,remove(){handles.delete(h)}};handles.add(h);return h;},playerPos:()=>player,save:noop,shop:id=>shop=id,radio:noop,removeEnts:noop,dockedAt:()=>docked};
G.zone=ORBIT;G.mode='foot';G.player={alive:true};G.flags={untouched:true};G.credits=0;rpgLoad({});
orbit.init({linkNodes});orbit.init({linkNodes});
const places=[STATION,RESEARCH].map(id=>savedPlace(G.places,id,ORBIT));
assert.ok(places.every(Boolean));assert.equal(G.places.filter(p=>p.zone===ORBIT).length,3);
for(const p of places){
  assert.ok(dockDecision(p,{zone:ORBIT}).ok);
  const chart=orbit.chart().places.find(q=>q.id===p.id);assert.ok(chart.arrival.distanceTo(planet.center)>planet.entryRadius);
  assert.ok(p.links.filter(l=>l.length).length>12);
  const body={p:p.spots.spawn.clone(),v:V3(),w:.35,h:1.72,ground:true};
  const walk=(x,z)=>{x+=p.cap.pos.x;z+=p.cap.pos.z;for(let i=0;i<1000;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.2)return;body.v.set(dx/d*3,-.2,dz/d*3);moveBody(body,Math.min(.3,d/3));}assert.fail('blocked walk at '+p.id+' to '+x+','+z);};
  for(const q of [[0,48],[0,5],[0,-5],[0,-43],[0,-60],[0,-76]])walk(...q);
  assert.equal(groundAt(body.p.x,body.p.y+1,body.p.z),p.y);
  assert.equal(solid(body.p.x,body.p.y+1,body.p.z,.35,.7).length,0);
  let triangles=0,draws=0;p.cap.group.traverse(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
  assert.ok(triangles<120000&&draws<25); // existing dock acceptance, unchanged
}
orbit.load();
const marker=(label)=>[...handles].find(h=>h.label===label);
const desk=marker('Compare Commonwater orbital survey');assert.ok(desk);
player=desk.pos.clone();docked=STATION;desk.f();assert.equal(G.credits,0);
docked=RESEARCH;desk.f();desk.f();assert.equal(G.credits,160);assert.equal(G.flags.untouched,true);
const mem=new Map(),disk=createSaves({ls:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},ships:{kestrel:1}});
assert.ok(disk.write(1,{v:2,story:4,last:RESEARCH,lastZone:ORBIT,credits:G.credits,flags:G.flags}));
const recovered=disk.read(1);assert.equal(recovered.last,RESEARCH);assert.equal(recovered.lastZone,ORBIT);G.flags=recovered.flags;desk.f();assert.equal(G.credits,160);
// Actual async GLBs mount, and every lease is disposed on zone unload.
for(let i=0;i<200;i++){
  const ready=places.every(p=>{const models=p.cap.group.children.find(o=>o.name==='chandra-civic-models');return models?.children.filter(c=>!c.visible).length===p.cap.fixtures.length;});
  if(ready)break;
  await new Promise(r=>setTimeout(r,15));
}
for(const p of places){const models=p.cap.group.children.find(o=>o.name==='chandra-civic-models');assert.equal(models.children.filter(c=>!c.visible).length,p.cap.fixtures.length);}
orbit.unload();assert.equal(handles.size,0);
assert.ok(places.every(p=>!p.cap.group.children.some(o=>o.name==='chandra-civic-models')));
const parent=new THREE.Group();
const fail=mountCivicModels(parent,civicFixtures.slice(0,1),async()=>{throw Error('offline')});
assert.deepEqual(await fail.ready,[false]);assert.equal(fail.holder.children[0].visible,true);fail.dispose();assert.equal(parent.children.length,0);
let release=0,deliver;
const pending=mountCivicModels(parent,civicFixtures.slice(0,1),()=>new Promise(r=>{deliver=r;}));pending.dispose();
deliver({scene:new THREE.Group(),release(){release++;}});assert.deepEqual(await pending.ready,[false]);assert.equal(release,1);assert.equal(parent.children.length,0);
console.log('ok    Chandra two civic orbital docks, walking, collision, chart, research ledger, save recovery, actual GLB leases, offline fallback and late disposal');
