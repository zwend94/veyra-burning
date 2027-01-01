import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {THREE}=await imp('core.js');
const keepClear=new THREE.Box3(new THREE.Vector3(-47.98,.02,-109.98),new THREE.Vector3(47.98,28.98,64.98));
const triangle=new THREE.Triangle();
const {ATTACK_HULL_ART,buildAttackHullPreview}=await imp('attack-hull-art.js');
assert.equal(Object.keys(ATTACK_HULL_ART).length,10);
assert.deepEqual(Object.keys(ATTACK_HULL_ART),['veyra','kharuun','elyndra','chandra','habes'].flatMap(planet=>['a','b'].map(suffix=>planet+'-attack-corvette-'+suffix)));
const profiles=new Set(),fingerprints=new Set();
for(const [id,d] of Object.entries(ATTACK_HULL_ART)){
 profiles.add(d.profile);let bounds,prev=0;const checks=[];
 for(let quality=0;quality<4;quality++){
  const group=buildAttackHullPreview(id,quality);
  let tris=0,bytes=0,draws=0,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  group.traverse(o=>{if(!o.geometry)return;draws++;
   const p=o.geometry.attributes.position;tris+=(o.geometry.index?.count??p.count)/3;
   for(const a of Object.values(o.geometry.attributes))bytes+=a.array.byteLength;
   for(let i=0;i<(o.geometry.index?.count??p.count);i+=3){
    for(const [j,v] of [triangle.a,triangle.b,triangle.c].entries())v.fromBufferAttribute(p,o.geometry.index?o.geometry.index.getX(i+j):i+j);
    assert.ok(!keepClear.intersectsTriangle(triangle),id+' dock triangle overlap');
   }
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    assert.ok([x,y,z].every(Number.isFinite));
    assert.ok(!(Math.abs(x)<47.98&&y>.02&&y<28.98&&z>-109.98&&z<64.98),id+' dock vertex');
    [x,y,z].forEach((v,j)=>{min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v);});
   }
  });
  assert.ok(draws<=2&&tris<6000&&bytes<2*1048576);
  assert.ok(tris>prev,'quality increases native geometry');
  const span=min.concat(max).map(x=>+x.toFixed(3));
  if(bounds)assert.deepEqual(span,bounds,'fixed visual envelope');else bounds=span;
  checks.push({quality,draws,tris,bytes,bounds:span});prev=tris;
  group.traverse(o=>o.geometry?.dispose());
 }
 assert.equal(d.mountPads.length,4);assert.equal(new Set(d.mountPads.map(p=>p.join())).size,4);
 fingerprints.add(bounds.join());console.log(id,JSON.stringify(checks));
}
assert.equal(profiles.size,10);assert.equal(fingerprints.size,10);
assert.throws(()=>buildAttackHullPreview('missing',0),RangeError);
console.log('attack hull native visual checks passed (no deployed gameplay claim)');

// Real existing native dock built with each witness. Mount no campaign
// registry: use the production collision provider and kinematic body directly.
const {G,V3}=await imp('core.js');
const {buildAttackCapitalWitness}=await imp('capitals.js');
const {addProvider,groundAt,solid,moveBody}=await imp('world.js');
for(const id of Object.keys(ATTACK_HULL_ART)){
 const model=buildAttackCapitalWitness(id,0),{dock,boxes}=model;
 assert.ok(dock.hullFrom>0&&boxes.length>dock.hullFrom);
 for(const b of boxes.slice(dock.hullFrom)){
   assert.ok(!keepClear.intersectsBox(new THREE.Box3(
    V3(b.x0,b.y0,b.z0),V3(b.x1,b.y1,b.z1))),id+' actual exterior collision in reserved interior');
 }
 let draws=0,bytes=0,triangles=0;
 for(const group of [model.fore,model.aft])group.traverse(o=>{
  if(!o.geometry)return;draws++;
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  for(const a of Object.values(o.geometry.attributes))bytes+=a.array.byteLength;
 });
 assert.ok(draws<=4&&bytes<8*1048576);
 const zone='attack-hull-witness';G.zone=zone;
 const remove=addProvider(zone,(_x,_z,_r,out)=>out.push(...boxes));
 try{
  for(const p of dock.pads)assert.equal(groundAt(p[0],p[1]+2,p[2]),p[1],id+' physical pad floor');
  for(let z=dock.mouth[2]+3;z<dock.mouth[2]+260;z+=4)
    assert.equal(solid(0,dock.mouth[1],z,6,6).filter(b=>!b.foot).length,0,id+' clear rear docking approach');
  assert.ok(solid(50.5,14,0,.25).length,id+' outer side collision');
  const body={p:V3(...dock.pads[0]),v:V3(),w:.36,h:1.8,ground:true};
  const axis=z=>V3(0,0,z);
  const go=goal=>{
    for(let i=0;i<9000;i++){
      const dx=goal.x-body.p.x,dz=goal.z-body.p.z,len=Math.hypot(dx,dz);
      if(len<.18)return;
      body.v.set(5*dx/len,-.2,5*dz/len);moveBody(body,Math.min(.05,len/5));
      assert.ok(Math.abs(body.p.y)<.6,id+' left deck');
    }
    assert.fail(id+' blocked route to '+goal.toArray().join(','));
  };
  for(const service of ['briefCapitalHangar','briefCapitalNav','briefCapitalBunk']){
    const [x,y,z]=dock.spots[service];
    go(axis(z));go(V3(x,y,z));go(axis(z));
  }
  go(axis(dock.mouth[2]-20));
 }finally{
  remove();
  for(const group of [model.fore,model.aft])group.traverse(o=>o.geometry?.dispose());
 }
 assert.equal(solid(50.5,14,0,.25).length,0,id+' collision provider removed');
 console.log(id,'physical compact dock witness',JSON.stringify({draws,bytes,triangles,boxes:boxes.length}));
}
