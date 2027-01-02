// Verify the original collision table is byte-for-byte retained, with only
// eight colliders added to match elevated native/far roof structure.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(_t,k)=>k===Symbol.toPrimitive?()=>'' : any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {Kit,V3}=await import('../js/core.js');
const {buildFrontier}=await import('../js/khfrontier-geometry.js');
const {IRONGRAVE_ROOF_PIECES,addIrongraveExterior,addIrongraveFarRoof}=await import('../js/kh-irongrave-exteriors.js');
const built=buildFrontier(),entry=built.groups.find(g=>g.r.id==='irongrave'),r=entry.r;
const originals=built.boxes.slice(0,74),added=built.boxes.slice(74);
assert.equal(createHash('sha256').update(JSON.stringify(originals)).digest('hex'),'5c837d0f578b1e6acfb9600d6c05a80023f3262dd02d18b9f5236b5eae59c6a1','all three original frontier collision tables unchanged');
assert.equal(added.length,8,'only the eight real upper roof pieces receive new boxes');
const bases={hall:{x:-24,z:40,w:21,d:22,y:5.35},west:{x:-25,z:-17,w:14,d:13,y:3.3},east:{x:20,z:-17,w:14,d:13,y:3.3},yard:{x:23,z:20,w:14,d:11,y:3.2}};
const snap=(x,y,z)=>[x,y,z].map(n=>Math.round(n*1000)).join(',');
const pointSet=geo=>{
  const set=new Set(),p=geo.attributes.position;
  for(let i=0;i<p.count;i++)set.add(snap(p.getX(i),p.getY(i),p.getZ(i)));
  return set;
};
const near=pointSet(entry.mesh.geometry),far=pointSet(entry.silhouette.geometry);
for(const [i,p] of IRONGRAVE_ROOF_PIECES.entries()){
  const b=bases[p.id.split('-')[0]];
  assert.ok(Math.abs(p.x-b.x)+p.w/2<=b.w/2&&Math.abs(p.z-b.z)+p.d/2<=b.d/2,p.id+' within original roof footprint');
  assert.ok(p.y>=b.y&&p.y>=3.2,p.id+' above original walkable room');
  assert.deepEqual(added[i],{x0:r.x+p.x-p.w/2,x1:r.x+p.x+p.w/2,z0:r.z+p.z-p.d/2,z1:r.z+p.z+p.d/2,y0:p.y,y1:p.y+p.h});
  for(const x of [p.x-p.w/2,p.x+p.w/2])for(const y of [p.y,p.y+p.h])for(const z of [p.z-p.d/2,p.z+p.d/2]){
    assert.ok(near.has(snap(x,y,z)),p.id+' collider corner is visible on native roof');
    assert.ok(far.has(snap(x,y,z)),p.id+' exact same raised far silhouette');
  }
}
assert.equal(entry.g.children.length,3,'same near, glow and far batches');
built.update(V3(r.x,20,r.z+499));assert.ok(entry.mesh.visible&&entry.litGlow.visible&&!entry.silhouette.visible);
built.update(V3(r.x,20,r.z+501));assert.ok(!entry.mesh.visible&&!entry.litGlow.visible&&entry.silhouette.visible);
const k=new Kit(),f=new Kit();
addIrongraveExterior(k,(x,z,w,d,h,c,y)=>k.box(x,y+h/2,z,w,h,d,c,{flat:true}));
addIrongraveFarRoof(f);
const kg=k.litGeo(),fg=f.litGeo(),tri=g=>(g.index?.count??g.attributes.position.count)/3;
assert.equal(tri(kg),960,'bounded additional native facade/roof detail');
assert.equal(tri(fg),96,'bounded matching far roof detail');
assert.equal(k.g.length+f.g.length,0,'no extra glow batch');
kg.dispose();fg.dispose();
for(const {g} of built.groups)g.traverse(o=>o.geometry?.dispose());
console.log('PASS Irongrave: retained 74 original colliders, 8 visible roof boxes, near/far corners, 960/96 added triangles and unchanged draw groups');
