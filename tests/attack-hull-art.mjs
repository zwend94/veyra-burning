import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {THREE}=await imp('core.js');
const keepClear=new THREE.Box3(new THREE.Vector3(-47.98,.02,-109.98),new THREE.Vector3(47.98,28.98,64.98));
const triangle=new THREE.Triangle();
const {ATTACK_HULL_ART,buildAttackHullPreview}=await imp('attack-hull-art.js');
assert.equal(Object.keys(ATTACK_HULL_ART).length,2);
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
assert.equal(profiles.size,2);assert.equal(fingerprints.size,2);
assert.throws(()=>buildAttackHullPreview('missing',0),RangeError);
console.log('attack hull native visual checks passed (no deployed gameplay claim)');
