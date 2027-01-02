// Geometry-only acceptance for the actual private native hull builders.
// Reuses the production ships.js helpers by adding a test-only export to an
// in-memory module; no test hook or global is added to runtime. Live quality
// switching/cached ownership wiring requires separate ordinary browser proof.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
const root=new URL('../js/',import.meta.url);
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:${JSON.stringify(new URL('vendor/three/build/three.module.min.js',root).href)},shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {Kit,THREE,C}=await import('../js/core.js');
const {TIER_HULL_FIDELITY}=await import('../js/vehicle-tier-models.js');
const source=readFileSync(new URL('ships.js',root),'utf8')
 .replace(/from\s+['"]\.\/([^'"]+)['"]/g,(_m,p)=>'from '+JSON.stringify(new URL(p,root).href))+'\nexport const authoredBuilders=build; export const authoredHull=hull;\n';
const {authoredBuilders,authoredHull,PAINT,VEH,buildShip,buildCar,trafficGeos}=await import('data:text/javascript,'+encodeURIComponent(source));
const original={vanguard:988,atlas:1328,phantom:1168,meridian:704,viper:692,sovereign:1528,leviathan:1372,spectre:936,regent:728,tempest:724};
const prefix='[direct native geometry plus cached factory quality; no browser claim]';
const hashes=new Set(), results={};
function measure(id,level,build=()=>{}) {
 const k=new Kit();(authoredBuilders[id] ? ()=>authoredBuilders[id](k,PAINT[0],0,level) : ()=>build(k))();
 const lit=k.litGeo(),glow=k.glowGeo(),geos=[lit,glow],h=createHash('sha256'),bounds=new THREE.Box3();
 let triangles=0, bytes=0, draws=0;
 for(const g of geos) {
  const a=g.attributes.position;
  if(!a?.count)continue;
  assert.ok(a.array.every(Number.isFinite),id+' finite positions');
  assert.ok(Object.values(g.attributes).every(x=>x.array.every(Number.isFinite)),id+' finite attributes');
  triangles+=(g.index?.count||a.count)/3;draws++;
  g.computeBoundingBox();bounds.union(g.boundingBox);
  h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  for (const a of Object.values(g.attributes))bytes+=a.array.byteLength;
  if(g.index)bytes+=g.index.array.byteLength;
 }
 const hash=h.digest('hex');assert.ok(!hashes.has(hash),id+' quality needs independent geometry');
 hashes.add(hash);assert.ok(draws<=2);assert.ok(triangles<=15000,id+' unchanged tier limit');
 geos.forEach(g=>g.dispose());
 return {triangles,draws,bytes,min:bounds.min.toArray(),max:bounds.max.toArray(),hash};
}
const reference=buildShip('kestrel');let refTris=0;reference.traverse(o=>{if(o.isMesh)refTris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});
assert.equal(refTris,2792,'original Kestrel reference remains untouched');
for(const id of TIER_HULL_FIDELITY) {
 const levels=[0,1,2].map(q=>measure(id,q)),[low,med,high]=levels;
 assert.ok(low.triangles>original[id],id+' even Low gains actual authored shape');
 assert.ok(low.triangles<med.triangles&&med.triangles<high.triangles,id+' quality geometry strictly ordered');
 // Additional details remain within the same major hull envelope: allow no
 // more than 15cm local change along any axis between Low and High.
 for(const p of ['min','max'])for(let i=0;i<3;i++)assert.ok(Math.abs(high[p][i]-low[p][i])<=.15,id+' detail exceeded shape envelope');
 assert.ok(VEH[id].engines.length&&VEH[id].rest>0,id+' registry anchors still present');
 results[id]=levels.map(({triangles,draws,bytes,hash})=>({triangles,draws,bytes,sha:hash.slice(0,12)}));
}
// Preserve ordinary lightweight NPC models; direct helper models only the
// acquired legacy garage car. Test both on the same production hull helper.
const {LEGACY_SHIP_DETAIL_TYPES,LEGACY_CAR_FIDELITY,buildOwnedLegacyCar}=await import('../js/vehicle-legacy-models.js');
// Independently measured native source 58ffb3da before installation of the legacy wrappers.
const legacyOld={stiletto:2792,heron:1844,skycar:1500,wasp:2224,finch:1140};
const npcOriginal=trafficGeos().map(({lit,glow})=>[lit,glow].reduce((n,g)=>n+(g.index?.count||g.attributes.position.count)/3,0));
// Runtime now installs the wrapper exactly once; use the actual mounted builder.
function check(id,levels,baseline) {
 const [low,med,high]=levels;
 assert.ok(low.triangles>baseline,id+' native shape revision');
 assert.ok(low.triangles<med.triangles&&med.triangles<high.triangles,id+' ordered geometry');
 for(const p of ['min','max'])for(let i=0;i<3;i++)assert.ok(Math.abs(high[p][i]-low[p][i])<=.15,id+' quality changes major envelope');
 results[id]=levels.map(({triangles,draws,bytes,hash})=>({triangles,draws,bytes,sha:hash.slice(0,12)}));
}
for(const id of LEGACY_SHIP_DETAIL_TYPES)check(id,[0,1,2].map(q=>measure(id,q)),legacyOld[id]);
for(const [model,id] of LEGACY_CAR_FIDELITY.entries()){
 check('owned-'+id,[0,1,2].map(q=>measure('owned-'+id,q,k=>assert.equal(buildOwnedLegacyCar(k,model,q,{hull:authoredHull,C}),true))),npcOriginal[model]);
}
for(const [id,levels] of Object.entries(results)){for(let q=0;q<3;q++){const g=id.startsWith('owned-')?buildCar(LEGACY_CAR_FIDELITY.indexOf(id.slice(6)),0x6c724a,{quality:q}):buildShip(id,{quality:q});let triangles=0;g.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});assert.equal(g.userData.quality,q,id+' live factory selected quality');assert.equal(triangles,levels[q].triangles,id+' live cached geometry matches authored source');}}
assert.deepEqual(trafficGeos().map(({lit,glow})=>[lit,glow].reduce((n,g)=>n+(g.index?.count||g.attributes.position.count)/3,0)),npcOriginal,'NPC traffic must remain same');
console.log(prefix,'Kestrel',refTris,'unchanged traffic',JSON.stringify(npcOriginal),JSON.stringify(results));
