// Native injected-builder witness until lead registers the higher-tier hulls.
// With --registered the test insists on using all actual buildCapital entries.
// Test fixture supplies only the common dock shell in the unregistered phase;
// the real buildDeck, Ship, Kit, collision moveBody and fitout are used in both.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const {THREE,G,V3,scratchKits}=await imp('core.js');
const {buildCapital}=await imp('capitals.js');
const {hullProbe,builderName}=await imp('capital-hulls.js');
const {CAPITAL_HULLS}=await imp('capital-catalog.js');
const state=await imp('capital-state.js');
const {capitalProfile,rankOf}=await imp('capital-command.js');
const {capitalSkipHulls}=await imp('capital-roadmap.js');
const {ATTACK_CAPITAL_DEFS,applyAttackCapitalRole,applyAttackCapitalMounts,buildAttackCapitalFitout}=await imp('attack-capital-fitout.js');
const {addProvider,groundAt,solid,moveBody}=await imp('world.js');
const {captainHelmLayout,captainHelmPose}=await imp('capital-viewport.js');
const {releaseMesh}=await imp('hull-stream.js');
const defs=Object.values(ATTACK_CAPITAL_DEFS),registeredOnly=process.argv.includes('--registered');
assert.equal(defs.length,40);assert.equal(new Set(defs.map(d=>d.name)).size,40);
assert.equal(new Set(defs.map(d=>d.seed)).size,40);
const groups=new Map();
for(const d of defs){const key=d.planet+' '+d.tier;const pair=groups.get(key)||[];pair.push(d);groups.set(key,pair);}
assert.equal(groups.size,20);
for(const pair of groups.values()){
 assert.equal(pair.length,2);
 const [a,b]=pair;
 assert.notEqual(a.profile,b.profile);assert.notEqual(a.plan.rooms.join(),b.plan.rooms.join());
 assert.ok(a.combat.speed>b.combat.speed&&a.combat.turn>b.combat.turn&&a.combat.toughness<b.combat.toughness);
 assert.ok(b.price>a.price&&b.upkeep>a.upkeep);
}
const p={rank:2,speed:1,turn:1,toughness:1,shield:1,aim:1,reach:1,heavy:1,flak:1};
assert.strictEqual(applyAttackCapitalRole('sentinel',p),p);
for(const d of defs){
 assert.ok(d.plan.rooms.includes('quarters')&&d.plan.rooms.at(-1)==='bridge',d.id+' crew rest and forward bridge');
 if(d.rank>=4)assert.ok(d.plan.rooms.includes('shuttlebay')&&d.plan.rooms.includes('operations'),d.id+' hangar and operations');
 const modified=applyAttackCapitalRole(d.id,p);
 for(const [k,v] of Object.entries(d.combat))assert.equal(modified[k],p[k]*v);
 assert.equal(p.speed,1);assert.equal(modified.rank,p.rank);
}
if(registeredOnly){
 const campaign={flags:{},credits:1_000_000_000},yard={id:'zenith',zone:'space'};
 const skip=new Map(capitalSkipHulls().map(row=>[row.id,row]));
 for(const d of defs){
  assert.equal(rankOf(d.id),d.rank);assert.equal(state.capitalLockerCapacity(d.id),d.lockerSlots);
  assert.equal(state.capitalWarehouseRoom(campaign,d.id),d.warehouseSlots);
  assert.deepEqual(skip.get(d.id),{id:d.id,class:d.tier,range:d.skip[0],energyPerUnit:d.skip[1],unitsPerMinute:d.skip[2]});
  const role=capitalProfile(d.id);
  for(const [k,v] of Object.entries(d.combat))assert.equal(role[k],v,d.id+' authoritative profile '+k);
  const price=campaign.credits,offer=state.buyCapital(campaign,d.id,yard);
  assert.ok(offer.ok,d.id+' purchase '+offer.why);assert.equal(campaign.credits,price-d.price);
  assert.equal(state.activeCapital(campaign),d.id);
  assert.ok(!state.buyCapital(campaign,d.id,yard).ok,d.id+' duplicate purchase');
 }
 for(const d of defs){assert.ok(state.deployCapital(campaign,d.id,yard),d.id+' independently deployable');assert.equal(state.activeCapital(campaign),d.id);}
 const restored=state.cleanCapitalFleet(JSON.parse(JSON.stringify(campaign.flags.capitalFleet)));
 assert.equal(Object.keys(restored.owned).length,40);assert.equal(restored.active,defs.at(-1).id);
}
const stations=[{id:'native-station'}];assert.strictEqual(applyAttackCapitalMounts(defs[0].id,stations),stations);
let Ship;
hullProbe.exterior=(ship)=>{Ship=ship.constructor;};
let witness;
try{witness=scratchKits(()=>buildCapital(builderName('aegis'),0));}finally{hullProbe.exterior=null;}
assert.equal(typeof Ship,'function');
const witnessGroup=new THREE.Group();witnessGroup.add(witness.fore,witness.aft);releaseMesh(witnessGroup);
// Fixed base dock only for unregistered witness; deliberately not a second runtime.
// These are the existing shared bay/corridor/quarterdeck envelopes used by buildDeck.
function fixtureDock(S,fy,oz,P,kind){
 assert.equal(kind,'owned-deck');assert.equal(fy,0);assert.equal(oz,30);
 const mass=(x0,x1,y0,y1,z0,z1,c)=>S.solid((x0+x1)/2,fy+(y0+y1)/2,oz+(z0+z1)/2,x1-x0,y1-y0,z1-z0,c);
 for(const [x0,x1,z0,z1,h] of [[-48,48,-38,35,26],[-7,7,-72,-38,6],[-25,25,-118,-72,14]]){
  mass(x0,x1,-3,0,z0,z1,P.c);mass(x0,x1,h,h+3,z0,z1,P.a);
  mass(x0,x0+3,0,h,z0,z1,P.b);mass(x1-3,x1,0,h,z0,z1,P.b);
 }
 for(const [w,z0,z1,h] of [[45,-38,-35,26],[22,-75,-72,14],[22,-118,-115,14]]){
  mass(-w,-3,0,h,z0,z1,P.b);mass(3,w,0,h,z0,z1,P.b);mass(-3,3,5,h,z0,z1,P.b);
 }
 return {mouth:[0,13,65],pads:[[0,0,40],[-24,0,35],[24,0,35]],floorY:0,
   nodes:[[0,45],[0,0],[0,-25],[0,-70]],spots:{spawn:[0,0,45,0]},out:[0,0,1],
   bounds:{x0:-45,x1:45,y0:fy,y1:26,z0:oz-115,z1:oz+35}};
}
const triangle=new THREE.Triangle(),fingerprints=new Set(),counts={registered:0,injected:0};
for(const d of defs){
 const registered=Object.hasOwn(CAPITAL_HULLS,d.id);
 if(registeredOnly)assert.ok(registered,d.id+' not registered');
 counts[registered?'registered':'injected']++;
 const allQuality=registeredOnly||d.planet==='veyra'||d.planet==='habes';
 let prior=0,env;
 for(const q of allQuality?[0,1,2,3]:[0]){
  let seen=0;
  hullProbe.exterior=(ship,dock)=>{
   const voids=dock.areas.map(a=>new THREE.Box3(V3(a.x0+.3,a.y0+.3,a.z0+.3),V3(a.x1-.3,a.y1-.3,a.z1-.3)));
   for(const kit of [ship.F,ship.A]){
    const add=kit.add.bind(kit);
    kit.add=(...args)=>{add(...args);const p=(args[8]?.glow?kit.g:kit.l).at(-1).p;
     for(let i=0;i<p.length;i+=9){triangle.a.fromArray(p,i);triangle.b.fromArray(p,i+3);triangle.c.fromArray(p,i+6);
      assert.ok(!voids.some(b=>b.intersectsTriangle(triangle)),d.id+' exterior enters deck');seen++;}
    };
   }
  };
  let m;try{m=scratchKits(()=>registered?buildCapital(builderName(d.id),q):buildAttackCapitalFitout(d.id,q,Ship,fixtureDock));}
  finally{hullProbe.exterior=null;}
  assert.ok(seen>1000,d.id+' exterior triangle witness');
  assert.deepEqual(m.dock.rooms.map(r=>r.kind),d.plan.rooms);
  const boxes=m.dock.areas.map(a=>new THREE.Box3(V3(a.x0+.3,a.y0+.3,a.z0+.3),V3(a.x1-.3,a.y1-.3,a.z1-.3)));
  for(const b of m.boxes.slice(m.dock.hullFrom)){
   const a=new THREE.Box3(V3(b.x0,b.y0,b.z0),V3(b.x1,b.y1,b.z1));
   assert.ok(!boxes.some(x=>x.intersectsBox(a)),d.id+' exterior collider enters deck');
  }
  const group=new THREE.Group();group.add(m.fore,m.aft);
  let draws=0,tris=0,maxR=0;const buffers=new Set();
  group.traverse(o=>{if(!o.geometry)return;draws++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
   const pos=o.geometry.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(z),d.id+' invalid vertex');maxR=Math.max(maxR,Math.hypot(x,y,z));}
   for(const a of [...Object.values(o.geometry.attributes),o.geometry.index].filter(Boolean))buffers.add(a.array.buffer);});
  const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0),dims=new THREE.Box3().setFromObject(group).getSize(V3()).toArray().map(x=>+x.toFixed(2));
  assert.ok(draws<=4&&bytes<8*1048576,d.id+' geometry exceeds native 4-draw/8 MiB bound: '+[draws,bytes]);
  assert.ok(Math.abs(dims[2]-d.length)<d.length*.08,d.id+' exterior class length');
  assert.ok(Number.isFinite(m.r)&&m.r>=d.length*.65&&m.r<=d.length*1.2,d.id+' finite physical radius matching class length '+m.r);
  assert.ok(Math.abs(m.r-maxR)<.001,d.id+' navigation radius matches every actual vertex');
  assert.ok(dims[0]<=d.beam*1.15&&dims[0]>=d.beam*.6&&dims[1]<=d.length*.55,d.id+' actual beam/height would obstruct orbital navigation '+dims);
  if(env){assert.deepEqual(dims,env,d.id+' envelope changed by quality');assert.ok(tris>prior,d.id+' quality seams absent');}
  else{env=dims;fingerprints.add(dims.join()+':'+tris);}
  prior=tris;
  if(q===0){
   const berth={id:d.id,cap:{dock:m.dock,pos:V3(),name:d.name,group,boxes:[...m.boxes]},pl:{spots:Object.fromEntries(Object.entries(m.dock.spots).map(([k,v])=>[k,V3(...v)]))},palette:m.palette};
   const helm=captainHelmLayout(berth),pose=captainHelmPose(berth);
   assert.ok(helm&&pose,d.id+' native bridge helm');
   berth.cap.boxes.push(...helm.boxes);
   const zone='attack-capital-'+d.id;G.zone=zone;
   const remove=addProvider(zone,(_x,_z,_r,out)=>out.push(...berth.cap.boxes));
   try{
    for(const pad of m.dock.pads)assert.equal(groundAt(pad[0],pad[1]+2,pad[2]),pad[1],d.id+' pad floor');
    for(let z=68;z<325;z+=4)assert.ok(!solid(0,13,z,6,6).some(b=>!b.foot),d.id+' aft approach obstructed');
    const body={p:V3(0,0,45),v:V3(),w:.36,h:1.8,ground:true};
    const go=(x,z)=>{for(let i=0;i<16000;i++){
      const dx=x-body.p.x,dz=z-body.p.z,dist=Math.hypot(dx,dz);if(dist<.18)return;
      body.v.set(5*dx/dist,-.2,5*dz/dist);moveBody(body,Math.min(.05,dist/5));
      assert.ok(Math.abs(body.p.y)<.6,d.id+' walker left deck');
     }assert.fail(d.id+' route blocked toward '+[x,z]+' from '+body.p.toArray());};
    const services=Object.entries(m.dock.spots).filter(([k])=>k.startsWith('briefCapital')&&k!=='briefCapitalHelm').sort((a,b)=>b[1][2]-a[1][2]);
    for(const [name,[x,y,z]] of services){
     assert.ok(!solid(x,y+1.1,z,.45,.8).some(b=>!b.foot),d.id+' blocked service '+name);
     go(0,z);go(x,z);go(0,z);
    }
    go(0,pose.approach.z);go(pose.approach.x,pose.approach.z);go(0,pose.approach.z);go(0,45);
   }finally{remove();}
  }
  releaseMesh(group);
  console.log(d.id,q,JSON.stringify({registered,draws,tris,bytes,dims,boxes:m.boxes.length,exteriorTriangles:seen}));
 }
}
assert.equal(fingerprints.size,40,'all forty silhouettes/dimensions distinct');
console.log('PASS higher-tier attack native fitout; registered/injected coverage',counts);
