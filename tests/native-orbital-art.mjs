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
 let blue=0,green=0,light=0,min=255,max=0;
 for(let k=0;k<m.data.length;k+=4){
  const [r,g,b,a]=m.data.subarray(k,k+4);const l=(r+g+b)/3;min=Math.min(l,min);max=Math.max(l,max);light+=a/sampleCount;
  if(b>r*1.18&&b>g*1.05)blue++;if(g>r*1.06&&g>b*1.05)green++;
 }
 assert.ok(max-min>80&&light>0&&blue>0&&green>0);
 const seam=(sgn)=>{const c=new THREE.Color(),v=[-Math.cos(1e-8),0,sgn*Math.sin(1e-8)];const a=paint(...v,c);return [...c.toArray(),a]};
 assert.ok(seam(1).every((v,i)=>Math.abs(v-seam(-1)[i])<1e-4),'continuous seam');
 const globe=createLocalGlobe(1,new THREE.Vector3(),sky),tex=globe.material.uniforms.uMap.value;
 assert.equal(tex.image.width,384);assert.equal(tex.image.height,192);
 assert.equal(globe.material.uniforms.uAtmos.value.x,paint.orbitalArt.rimPower);
 let disposed=false;tex.addEventListener('dispose',()=>disposed=true);globe.material.dispose();globe.geometry.dispose();assert.ok(disposed);
 maps.push(m.data);console.log(paint.name,{blue:blue/sampleCount,green:green/sampleCount,light,contrast:max-min});
}
for(let i=0;i<maps.length;i++)for(let j=i+1;j<maps.length;j++){
 let diff=0;for(let k=0;k<maps[i].length;k+=4)for(let c=0;c<3;c++)diff+=Math.abs(maps[i][k+c]-maps[j][k+c]);
 assert.ok(diff/(128*64*3)>18,'meaningfully distinct original maps');
}
console.log('native distinct orbital art, seam, linear map consistency and one-map lifecycle: ok');
