import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {THREE,G,V3,scratchKits}=await imp('core.js');
const {ATTACK_CORVETTE_DEFS,applyAttackCorvetteRole,applyAttackCorvetteMounts}=await imp('attack-corvette-definitions.js');
const {buildCapital}=await imp('capitals.js');
const {hullProbe,builderName}=await imp('capital-hulls.js');
const {capitalProfile}=await imp('capital-command.js');
const {outline,battleStations}=await imp('capital-battle.js');
const {paintCapitalHull}=await imp('capital-services.js');
const {createHash}=await import('node:crypto');
const {captainHelmLayout,captainHelmPose}=await imp('capital-viewport.js');
const {createCapitalInterior,propRows}=await imp('capital-interior.js');
const {releaseMesh}=await imp('hull-stream.js');
const {addProvider,groundAt,solid,moveBody}=await imp('world.js');
const defs=Object.values(ATTACK_CORVETTE_DEFS);
assert.equal(defs.length,10);
assert.deepEqual(defs.map(d=>d.id),['veyra','kharuun','elyndra','chandra','habes'].flatMap(planet=>['a','b'].map(suffix=>planet+'-attack-corvette-'+suffix)));
assert.ok(defs[0].combat.speed>defs[1].combat.speed&&defs[0].combat.turn>defs[1].combat.turn);
assert.ok(defs[0].combat.toughness<defs[1].combat.toughness&&defs[0].combat.shield<defs[1].combat.shield);
assert.notEqual(defs[0].station,defs[1].station);
assert.ok(defs.every(d=>Number.isSafeInteger(d.lockerSlots)&&d.lockerSlots>0));
for(let i=0;i<defs.length;i+=2){
 const [a,b]=defs.slice(i,i+2);
 assert.ok(a.combat.speed>b.combat.speed&&a.combat.turn>b.combat.turn);
 assert.ok(a.combat.toughness<b.combat.toughness&&a.combat.shield<b.combat.shield);
 assert.notEqual(a.station,b.station);
}
// Native offer, purchase and ordinary Format-2 ownership persistence for
// each authored ID. Independent exact public prices and duplicate refusal.
const {capitalOffer,buyCapital,capitalFleet}=await imp('capital-state.js');
const {upgrade,stow}=await imp('saves.js');
const {VEH}=await imp('ships.js');
const expectedPrices=[225000,255000,228000,257000,233000,264000,238000,269000,242000,279000];
const yard={id:'cinder',zone:'space'}, market={story:99,v:2,credits:3_000_000,owned:['kestrel'],ship:'kestrel',flags:{}};
for(let i=0;i<defs.length;i++){
 const d=defs[i], before=market.credits;
 assert.equal(d.price,expectedPrices[i],d.id+' published price independent of source');
 assert.ok(capitalOffer(market,d.id,yard).ok);
 assert.ok(buyCapital(market,d.id,yard).ok);
 assert.equal(market.credits,before-expectedPrices[i]);
 assert.ok(!buyCapital(market,d.id,yard).ok);assert.equal(market.credits,before-expectedPrices[i]);
}
const persisted=upgrade(JSON.parse(JSON.stringify(stow({...market,last:'cinder',lastZone:'space'}))),VEH);
assert.deepEqual(Object.keys(capitalFleet(persisted).owned),defs.map(d=>d.id));
assert.equal(persisted.credits,market.credits);
const baseProfile=capitalProfile('sentinel');
assert.strictEqual(applyAttackCorvetteRole('sentinel',baseProfile),baseProfile);
assert.equal(baseProfile.speed,1);
for(const d of defs){
 const role=applyAttackCorvetteRole(d.id,baseProfile);
 for(const [key,m] of Object.entries(d.combat))assert.equal(role[key],baseProfile[key]*m);
 assert.equal(role.rank,1);assert.equal(baseProfile.speed,1);
 assert.deepEqual(Object.keys(d.mountLocations),['turret-1','turret-2','flak-1']);
 assert.equal(new Set(Object.values(d.mountLocations).map(p=>p.join())).size,3);
}
const roomBoxes=dock=>dock.areas.map(a=>new THREE.Box3(V3(a.x0+.25,a.y0+.25,a.z0+.25),V3(a.x1-.25,a.y1-.25,a.z1-.25)));
const triangle=new THREE.Triangle(), fingerprints=new Set();
for(const d of defs){
 let prior=0,env;
 for(let q=0;q<4;q++){
  let seen=0;
  hullProbe.exterior=(ship,dock)=>{
   const voids=roomBoxes(dock);
   for(const kit of [ship.F,ship.A]){
    const add=kit.add.bind(kit);
    kit.add=(...args)=>{add(...args);const p=(args[8]?.glow?kit.g:kit.l).at(-1).p;
     for(let i=0;i<p.length;i+=9){triangle.a.fromArray(p,i);triangle.b.fromArray(p,i+3);triangle.c.fromArray(p,i+6);
      assert.ok(!voids.some(b=>b.intersectsTriangle(triangle)),d.id+' exterior triangle enters physical deck '+[...p.slice(i,i+9)]);seen++;
     }
    };
   }
  };
  let m;try{m=scratchKits(()=>buildCapital(builderName(d.id),q));}finally{hullProbe.exterior=null;}
  assert.ok(seen>1000);
  assert.deepEqual(m.dock.rooms.map(r=>r.kind),['bridge']);
  for(const b of m.boxes.slice(m.dock.hullFrom)){
   const box=new THREE.Box3(V3(b.x0,b.y0,b.z0),V3(b.x1,b.y1,b.z1));
   assert.ok(!roomBoxes(m.dock).some(r=>r.intersectsBox(box)),d.id+' exterior collision in actual room');
  }
  const group=new THREE.Group(),host=new THREE.Group();group.add(m.fore,m.aft);host.add(group);
  let draws=0,triangles=0,released=0;const buffers=new Set();
  group.traverse(o=>{if(!o.geometry)return;draws++;o.geometry.addEventListener('dispose',()=>released++);
   triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
   for(const a of [...Object.values(o.geometry.attributes),o.geometry.index].filter(Boolean))buffers.add(a.array.buffer);
  });
  const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0);
  assert.ok(draws<=4&&bytes<8*1048576&&triangles>prior);prior=triangles;
  const dims=new THREE.Box3().setFromObject(group).getSize(V3()).toArray().map(n=>+n.toFixed(2));
  assert.ok(Math.abs(dims[2]-d.length)<d.length*.08,d.id+' class length '+dims[2]);
  if(env)assert.deepEqual(dims,env);else{env=dims;fingerprints.add(env.join());}
  if(q===0){
   // Native factory reaches the existing battle geometry contract without
   // mutating other stations, health, IDs, count or original position arrays.
   const shape=outline(group),stations=battleStations(1,shape);
   const positionsBefore=stations.map(s=>[...s.pos]);
   assert.strictEqual(applyAttackCorvetteMounts('sentinel',stations),stations);
   const fitted=applyAttackCorvetteMounts(d.id,stations);
   assert.deepEqual(fitted.map(s=>s.id),stations.map(s=>s.id));
   assert.deepEqual(stations.map(s=>s.pos),positionsBefore);
   for(let i=0;i<stations.length;i++){
    const s=fitted[i],prior=stations[i];
    assert.equal(s.hull,prior.hull);assert.equal(s.radius,prior.radius);assert.equal(s.kind,prior.kind);
    if(d.mountLocations[s.id]){
     assert.deepEqual(s.pos,d.mountLocations[s.id]);
     assert.ok(shape.box.clone().expandByScalar(3).containsPoint(V3(...s.pos)),'authored fictional station within native exterior bounds');
    }else assert.strictEqual(s,prior);
   }
   const colours=cap=>{
    const hash=createHash('sha256');
    for(const g of [cap.fore,cap.aft])g.traverse(o=>{
     const c=o.geometry?.attributes.color;if(c)hash.update(Buffer.from(c.array.buffer,c.array.byteOffset,c.array.byteLength));
    });
    return hash.digest('hex');
   };
   const second=scratchKits(()=>buildCapital(builderName(d.id),q));
   const other=new THREE.Group();other.add(second.fore,second.aft);
   const secondBefore=colours(second),firstBefore=colours(m);
   assert.ok(paintCapitalHull(m,m.palette.a,'ember')>200,'actual livery reaches authored native hull');
   assert.notEqual(colours(m),firstBefore);assert.equal(colours(second),secondBefore,'shared position buffers do not share mutable livery');
   paintCapitalHull(m,m.palette.a,'yard');assert.equal(colours(m),firstBefore,'original livery restored exactly');
   releaseMesh(other);
   for(const g of [m.fore,m.aft])g.traverse(o=>{if(o.geometry)assert.ok(o.geometry.attributes.position.array.byteLength>0,'live native geometry survives disposal of another instance');});
  }
  const berth={id:d.id,cap:{dock:m.dock,pos:V3(),name:d.name,group,boxes:[...m.boxes]},pl:{spots:Object.fromEntries(Object.entries(m.dock.spots).map(([key,p])=>[key,V3(...p)]))},palette:m.palette};
  const helm=captainHelmLayout(berth),pose=captainHelmPose(berth);
  assert.ok(helm&&pose&&propRows(berth).some(p=>p.id==='station-helm'));
  berth.cap.boxes.push(...helm.boxes);
  let fit,leased=0,returned=0;
  if(q===0){
   fit=createCapitalInterior({berth,quality:()=>q,acquire:async()=>{
    leased++;const scene=new THREE.Group(),geo=new THREE.BoxGeometry(1,1,1),mat=new THREE.MeshStandardMaterial();
    scene.add(new THREE.Mesh(geo,mat));return {scene,release(){returned++;geo.dispose();mat.dispose();}};
   }});
   await fit.ready;
   for(const p of fit.rows.filter(p=>p.solid)){
    const clear=(x,z)=>Math.abs(x-p.x)>p.solid[0]+.45||Math.abs(z-p.z)>p.solid[2]+.45;
    for(const n of m.dock.nodes)assert.ok(clear(n[0],n[1]),p.id+' blocks native node');
    for(const [key,v] of Object.entries(berth.pl.spots))if(key.startsWith('briefCapital'))assert.ok(clear(v.x,v.z),p.id+' blocks '+key);
   }
   for(const sec of fit.sections){const r=sec.room;fit.update(V3((r.x0+r.x1)/2,2,(r.z0+r.z1)/2));assert.ok(sec.built&&sec.group.visible);}
  }
  G.zone='attack-corvette-fitout';
  const remove=addProvider(G.zone,(_x,_z,_r,out)=>out.push(...berth.cap.boxes));
  try{
   for(const p of m.dock.pads)assert.equal(groundAt(p[0],p[1]+2,p[2]),p[1]);
   for(let z=68;z<325;z+=4)assert.equal(solid(0,13,z,6,6).length,0);
   if(q===0){
    const body={p:V3(...m.dock.pads[0]),v:V3(),w:.36,h:1.8,ground:true};
    const go=(x,z)=>{for(let i=0;i<12000;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.18)return;body.v.set(5*dx/d,-.2,5*dz/d);moveBody(body,Math.min(.05,d/5));assert.ok(Math.abs(body.p.y)<.6);}assert.fail('route blocked toward '+[x,z]+' from '+body.p.toArray());};
    for(const s of ['briefCapitalHangar',d.station,'briefCapitalOffice','briefCapitalBunk','briefCapitalNav']){
     const [x,,z]=m.dock.spots[s];go(0,z);go(x,z);go(0,z);
    }
    go(pose.approach.x,pose.approach.z);go(0,45);
   }
  }finally{remove();fit?.dispose();assert.equal(leased,returned);releaseMesh(group);}
  assert.equal(released,draws);assert.equal(group.parent,null);
  console.log(d.id,q,JSON.stringify({draws,triangles,bytes,dims,boxes:m.boxes.length,exteriorTriangles:seen}));
 }
}
assert.equal(fingerprints.size,10);
console.log('PASS differentiated attack corvette native fit-out and role definition; factory and role adapters validated');
