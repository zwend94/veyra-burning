import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const {paintElyndra,paintChandra,paintHabes}=await import('../js/planet-art.js');
const {paintMap}=await import('../js/celestial.js');
const {createLocalGlobe}=await import('../js/celestial-view.js');
const {THREE}=await import('../js/core.js');
const color=new THREE.Color(),encode=(c,d,k)=>{const r=c.clone().convertLinearToSRGB();d[k]=Math.round(r.r*255);d[k+1]=Math.round(r.g*255);d[k+2]=Math.round(r.b*255)};
const maps=[];
for(const paint of [paintElyndra,paintChandra,paintHabes]){
 const sky={paint,air:[.4,.7,.8],dusk:[.7,.5,.3],glow:[.8,1,.8]};
 const m=paintMap(sky,128,color,encode),m2=paintMap(sky,128,color,encode);
 assert.deepEqual(m.data,m2.data,'deterministic original surface');
 const sampleCount=m.width*m.height;
 let blue=0,green=0,light=0,min=255,max=0,warm=0,teal=0,indigo=0,forest=0;
 for(let k=0;k<m.data.length;k+=4){
  const [r,g,b,a]=m.data.subarray(k,k+4);const l=(r+g+b)/3;min=Math.min(l,min);max=Math.max(l,max);light+=a/sampleCount;
  if(b>r*1.18&&b>g*1.05)blue++;if(g>r*1.06&&g>b*1.05)green++;if(r>g*1.06&&g>b*1.10)warm++;if(g>r*1.35&&b>r*1.25&&g>=b*.92)teal++;if(b>g*1.22&&b>r*1.18)indigo++;if(g>r*1.22&&g>b*1.30)forest++;
 }
 const stats={blue:blue/sampleCount,green:green/sampleCount,warm:warm/sampleCount,teal:teal/sampleCount,indigo:indigo/sampleCount,forest:forest/sampleCount,light,contrast:max-min};
 assert.ok(max-min>80&&light>0,'retain original contrast and settlement-light checks');
 // Identity-specific positive and negative coverage replaces the old requirement
 // that all three worlds contain both blue-Earth ocean and green-Earth land.
 if(paint===paintElyndra)assert.ok(stats.forest>.60&&stats.teal>.45&&stats.blue<.03,'dark-teal sea and predominant rich green alien forest');
 if(paint===paintChandra)assert.ok(stats.warm>.30&&stats.green>.14&&stats.blue<.02,'warm gilded civic landforms and jade basins; no Earth-blue oceans');
 if(paint===paintHabes)assert.ok(stats.indigo>.60&&stats.green>.18&&stats.forest<.05,'indigo channels, opal and jade royal landscape');
 console.log(paint.name,stats);
 const seam=(sgn)=>{const c=new THREE.Color(),v=[-Math.cos(1e-8),0,sgn*Math.sin(1e-8)];const a=paint(...v,c);return [...c.toArray(),a]};
 assert.ok(seam(1).every((v,i)=>Math.abs(v-seam(-1)[i])<1e-4),'continuous seam');
 const globe=createLocalGlobe(1,new THREE.Vector3(),sky),tex=globe.material.uniforms.uMap.value;
 assert.equal(tex.image.width,384);assert.equal(tex.image.height,192);
 assert.equal(globe.material.uniforms.uAtmos.value.x,paint.orbitalArt.rimPower);
 const ring=globe.getObjectByName('local-original-ring');
 if(paint===paintChandra){
  assert.ok(ring&&ring.material.transparent&&ring.material.depthTest&&!ring.material.depthWrite);
  assert.equal(ring.geometry.index.count/3,160,'ring uses one low-poly draw');
  assert.deepEqual(ring.material.uniforms.uRing.value.toArray(),[paint.orbitalArt.ring.inner,paint.orbitalArt.ring.outer]);
  const normal=new THREE.Vector3(0,0,1).applyQuaternion(ring.quaternion);
  assert.ok(normal.distanceTo(new THREE.Vector3(...paint.orbitalArt.ring.normal).normalize())<1e-8);
 }else assert.equal(ring,undefined,'unringed native silhouettes unchanged');
 let disposed=0,ringGeo=0,ringMat=0;tex.addEventListener('dispose',()=>disposed++);
 ring?.geometry.addEventListener('dispose',()=>ringGeo++);ring?.material.addEventListener('dispose',()=>ringMat++);
 globe.material.dispose();globe.geometry.dispose();assert.equal(disposed,1);
 assert.equal(ringGeo,ring?1:0);assert.equal(ringMat,ring?1:0);assert.equal(globe.children.length,0,'owned ring removed by existing material disposal');
 maps.push(m.data);
}
for(let i=0;i<maps.length;i++)for(let j=i+1;j<maps.length;j++){
 let diff=0;for(let k=0;k<maps[i].length;k+=4)for(let c=0;c<3;c++)diff+=Math.abs(maps[i][k+c]-maps[j][k+c]);
 assert.ok(diff/(128*64*3)>18,'meaningfully distinct original maps');
}
console.log('native distinct orbital art, seam, linear map consistency and one-map lifecycle: ok');
