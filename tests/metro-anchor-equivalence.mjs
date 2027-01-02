// Freeze the pre-relocation Glassway collision, routes, map and visible geometry.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
import {createHash} from 'node:crypto';
const J=await import('../js/glassway-neighborhood.js');
const {LEGACY_SURFACE_ROAD_PROPOSALS:SURFACE_ROAD_PROPOSALS}=await import('../js/surface-road-plan.js');
const {GLASSWAY_MERCHANT_SPOT}=await import('../js/glassway-layout.js');
const r=SURFACE_ROAD_PROPOSALS.find(x=>x.from==='anchorage'&&x.to==='glass');
const marks=J.glasswayMap(()=> 'street');
const samples=[];
for(let x=1870;x<=1970;x+=2)for(let z=-110;z<=110;z+=2)samples.push([J.glasswayClear(x,z),J.glasswayRampFootprint(x,z),J.glasswayNear({x,z,y:J.glasswayY(z)})]);
const payload={bounds:J.GLASSWAY,ramp:J.GLASSWAY_RAMP,shop:J.GLASSWAY_SHOP,merchant:GLASSWAY_MERCHANT_SPOT,markers:J.GLASSWAY_MARKERS,boxes:J.glasswayBoxes,road:J.glasswayRoad(r,r.points),map:J.glasswayMapArea(()=> 'street'),roads:J.glasswayRoadMap(()=> 'street'),paths:marks.map(m=>J.glasswayPath(m)),samples};
const sha=createHash('sha256').update(JSON.stringify(payload)).digest('hex');
console.log(sha);
assert.equal(sha,'269014886ebcf68fe9686421c24b10de88ad979a20b943b794b3b693196fc814','legacy anchor must preserve all surveyed data and sampled traversal');
const {G,V3}=await import('../js/core.js'),{roots}=await import('../js/world.js');
G.zone='city';G.mode='foot';G.quality=0;
const geometry=[];
for(const phase of [null,'ready','docks','market']){
 G.flags=phase?{glasswaySupper:phase}:{};
 J.updateGlassway(V3(1920,48,0),0);
 const mesh=roots.city.children.find(o=>o.name==='Glassway Terrace');
 assert.ok(mesh);
 const hash=createHash('sha256');
 mesh.traverse(o=>{if(!o.isMesh)return;for(const key of Object.keys(o.geometry.attributes).sort()){
  const arr=o.geometry.attributes[key].array;hash.update(key);hash.update(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength));
 }});
 geometry.push(hash.digest('hex'));
}
J.releaseGlassway();
console.log(JSON.stringify(geometry));
assert.deepEqual(geometry,[
 'f7b8af109cfd1136a0a35b08a726e9c7e1906f49dfbbde1238805de7c73827e8',
 'c0a565413a5cd5cfe965a45904bef0df064f7a7afc2e4a8ab07e002655307c00',
 'ce58db28386e82abf7fe2e22c65f00157d1e0bd45b6153f0c145fa105fb2d19a',
 '70d12537852fccda57afe0bb4136f9044a9b1f3daf2dd5adfea4eeb41c7793bb'
],'all four saved supper states keep byte-identical mesh attributes');
console.log('Legacy Glassway data, routes, collisions and four visual states unchanged.');
