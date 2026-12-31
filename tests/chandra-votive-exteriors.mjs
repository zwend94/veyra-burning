// Literal native Kit vertices: the six facade replacements stay within the
// existing civic wing envelope, with no added lit mesh group or triangle cost.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(_t,k)=>k===Symbol.toPrimitive?()=>'' : any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {Kit}=await import('../js/core.js');
const {VENUES}=await import('../js/chandra-data.js');
const {addVotiveFacade,VOTIVE_FACADE_KINDS}=await import('../js/chandra-votive-exteriors.js');
const seen=[],signatures=new Set(),counts={};
for(const row of VENUES){
  const [,x,z,w,d,h,kind]=row, k=new Kit();
  if(!VOTIVE_FACADE_KINDS.includes(kind)){
    assert.equal(addVotiveFacade(k,row),false,kind);
    assert.equal(k.l.length+k.g.length,0,'Assembly/market retain existing geometry');
    continue;
  }
  assert.equal(addVotiveFacade(k,row),true);
  seen.push(kind);
  assert.ok(k.l.length>0);
  assert.equal(k.g.length,0,'no new glow batch');
  const tris=k.l.reduce((n,q)=>n+q.p.length/9,0);
  assert.ok(tris<=240,kind+' triangle-neutral replacement: '+tris);
  counts[kind]=tris;
  // Each emitted native vertex is above normal walking height and outside
  // the central eight-metre aperture. Relief is within existing pillar depth.
  // Side strip vertices are seated into the corresponding original side wall.
  const sig=[];
  for(const q of k.l){
    const points=q.p;
    for(let i=0;i<points.length;i+=3){
      const u=points[i]-x,v=points[i+1],r=points[i+2]-z;
      assert.ok(Math.abs(u)>=4.35&&Math.abs(u)<=w/2+.68,kind+' wing envelope x '+u);
      assert.ok(v>3.4&&v<h*.78,kind+' elevated surface y '+v);
      if(Math.abs(u)<w/2+.49)
        assert.ok(r>=d/2+.52&&r<=d/2+1.15,kind+' frontage depth '+r);
      else assert.ok(Math.abs(r)<=d/2-1.9,kind+' anchored side relief '+r);
      sig.push(Math.round(u*100),Math.round(v/h*1000),Math.round(r*100));
    }
  }
  signatures.add(JSON.stringify(sig));
  const group=k.build({compact:true,cast:false,staticBuffers:true});
  assert.equal(group.children.length,1,'one static lit batch');
  const mesh=group.children[0];
  assert.equal((mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3,tris);
  mesh.geometry.dispose();
}
assert.deepEqual(seen.sort(),[...VOTIVE_FACADE_KINDS].sort());
assert.equal(signatures.size,6,'distinct architectural geometry, not recolours');
console.log('PASS native Votive frontages: six distinct bounded, triangle-neutral Kit batches',JSON.stringify(counts));
