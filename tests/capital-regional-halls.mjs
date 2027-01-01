// Native registered higher-tier hall geometry and shared directory atlas, with
// actual facility/deck constructors. No mocked room or fabricated placements.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const {G,THREE}=await imp('core.js');
const {buildSpace,caps,CAPS}=await imp('space.js');
const {createCapitalFacility}=await imp('capital-facility.js');
const {createCapitalInterior,capitalHallDirectory}=await imp('capital-interior.js');
const {ATTACK_CAPITAL_DEFS}=await imp('attack-capital-definitions.js');
const {deckPlan}=await imp('capital-minimap.js');
const {registerOrbit}=await imp('universe.js');
const noop=()=>{};
registerOrbit({zone:'space',name:'Veyra orbit',capitals:()=>caps,dockPolicy:pl=>({ok:pl.cap.faction==='civil'})});
buildSpace();
Object.assign(G,{zone:'space',mode:'foot',story:3,places:[],handles:[],vehicles:[],cargo:{},credits:0,player:{alive:true},api:{dockedAt:()=> 'owned-capital-berth',removeEnts:noop,interact:o=>({...o,remove:noop}),save:noop,busy:()=>false}});
const examples=['veyra-attack-frigate-b','kharuun-attack-frigate-a','elyndra-attack-cruiser-a','chandra-attack-dreadnought-a','habes-attack-carrier-b'];
const profileStats=[];
let n=0,boards=0,leased=0,released=0;
const acquire=async()=>{leased++;const scene=new THREE.Group();scene.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial()));return {scene,release:()=>{scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});released++;}};};
for(const id of Object.keys(ATTACK_CAPITAL_DEFS)){
 G.flags={capitalFleet:{owned:{[id]:{owned:true}},active:id}};
 const facility=createCapitalFacility({caps,definitions:CAPS,state:G});assert.ok(facility.sync('space'),id);
 const berth=facility.berth,{cap,pl}=berth,plan=deckPlan(berth);
 const rows=capitalHallDirectory(plan),chain=[...plan.rooms].sort((a,b)=>b.z1-a.z1),mid=r=>(r.z0+r.z1)/2;
 const bridge=chain.find(r=>r.kind==='bridge'),bay=chain.find(r=>r.kind==='bay');
 const corridors=chain.filter(r=>r.corridor&&r.z1-r.z0>=7);
 assert.equal(rows.length,corridors.length*2,id+' exact two wall directories per corridor');
 for(const row of rows){
  const r=chain.find(q=>q.id===row.passage),i=chain.indexOf(r);
  assert.equal(row.fore,chain.slice(i+1).find(q=>!q.corridor).id);
  assert.equal(row.aft,chain.slice(0,i).reverse().find(q=>!q.corridor).id);
  assert.equal(row.bridgeDistance,Math.round(Math.abs(mid(bridge)-row.z)));
  assert.equal(row.hangarDistance,Math.round(Math.abs(mid(bay)-row.z)));
  assert.ok(row.text.includes('BRIDGE '+row.bridgeDistance+' m')&&row.text.includes('HANGAR '+row.hangarDistance+' m'));
  assert.ok(row.z-row.w/2>=r.z0&&row.z+row.w/2<=r.z1&&Math.abs(row.x-(r.x0+r.x1)/2)>2.9);
  assert.ok(row.y+row.h<r.h,'board remains on the human-height wall');
 }
 boards+=rows.length;n++;
 if(examples.includes(id)){
  const qStats=[];
  for(const quality of [0,2]){
   const fit=createCapitalInterior({berth,quality:()=>quality,acquire});await fit.ready;
   assert.deepEqual(fit.plan,plan,'unchanged authoritative deck layout');
   assert.deepEqual(fit.directories,rows);
   const atlas=fit.group.getObjectByName('capital wayfinding atlas');assert.ok(atlas&&atlas.isMesh);
   const pos=atlas.geometry.attributes.position,uv=atlas.geometry.attributes.uv;
   assert.equal(pos.count,6*(2*(chain.filter(r=>!r.corridor).length-1)+rows.length));
   assert.equal(uv.count,pos.count);assert.ok([...pos.array,...uv.array].every(Number.isFinite));
   assert.ok(atlas.material.map.image.height<=2048,'single bounded atlas');
   const section=fit.sections.find(s=>s.room.id==='passage0'),r=section.room;
   const before=cap.boxes.length;
   fit.update(new THREE.Vector3(cap.pos.x+(r.x0+r.x1)/2,pl.y+2,cap.pos.z+mid(r)));
   assert.ok(section.built&&section.group.visible);assert.ok(section.meshes.length>=1&&section.meshes.length<=3);
   assert.equal(cap.boxes.length,before,'regional passage adds no collision changes');
   const count=section.meshes.reduce((a,m)=>a+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
   qStats.push(count);
   let disposed=0;for(const x of [atlas.geometry,atlas.material,atlas.material.map])x.addEventListener('dispose',()=>disposed++);
   fit.update(new THREE.Vector3(cap.pos.x+900,pl.y+200,cap.pos.z+900));assert.ok(!section.group.visible&&!atlas.visible,'hidden outside');
   fit.dispose();fit.dispose();assert.equal(disposed,3,'atlas disposed exactly once');assert.equal(leased,released);
  }
  assert.ok(qStats[1]>qStats[0],'high has more geometric portal detail');
  profileStats.push({id,style:ATTACK_CAPITAL_DEFS[id].style,boards:rows.length,low:qStats[0],high:qStats[1]});
 }
 facility.clear();
}
assert.equal(n,40);assert.equal(new Set(profileStats.map(x=>x.style)).size,5);
assert.ok(new Set(profileStats.map(x=>x.low)).size>=3,'profiles have materially different structural geometry');
console.table(profileStats);console.log('PASS native hall directories, '+boards+' board faces across '+n+' registered ships; five regional styles with bounded geometry, atlas and disposal.');
