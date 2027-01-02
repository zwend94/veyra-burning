// Production native civil freight geometry, actual mounted quality and factory reuse.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';import {register} from 'node:module';
const root=new URL('../js/',import.meta.url);
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:${JSON.stringify(new URL('vendor/three/build/three.module.min.js',root).href)},shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {THREE}=await import('../js/core.js');
const {buildShip,updateVehicleVisual,VEH}=await import('../js/ships.js');
const source=readFileSync(new URL('ships.js',root),'utf8').replace('build.freighter = (k,_cols,_paint,q=1) => {','build.freighter = (k) => {').replace('    buildFreightModule(k,{hull,C},x,y,z,c,s,i,q);',"    k.box(x, y, z, 4.4, 4, 5.2, c);\n    for (let q = -2; q <= 2; q++) k.box(x + s * 2.22, y, z + q * 1.0, 0.1, 3.6, 0.25, c);\n    for (const d of [-2.62, 2.62]) k.box(x, y, z + d, 4.5, 4.1, 0.12, D);\n    k.box(x + s * 2.3, y + 1.1, z, 0.05, 0.5, 1.6, C.bone);").replace('  dressFreightSystems(k,{hull,C},q);','').replace(/from\s+['"]\.\/([^'"]+)['"]/g,(_m,p)=>'from '+JSON.stringify(new URL(p,root).href));
const old=await import('data:text/javascript,'+encodeURIComponent(source));
function inspect(g){
 const box=new THREE.Box3().setFromObject(g),h=createHash('sha256');let tris=0,bytes=0,draws=0;
 g.traverse(o=>{if(!o.isMesh)return;draws++;const p=o.geometry.attributes.position;assert.ok(p.array.every(Number.isFinite));tris+=(o.geometry.index?.count??p.count)/3;
 h.update(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength));for(const a of Object.values(o.geometry.attributes)){assert.ok(a.array.every(Number.isFinite));bytes+=a.array.byteLength;}});
 return {tris,bytes,draws,bounds:[...box.min.toArray(),...box.max.toArray()],hash:h.digest('hex')};
}
const baseline=inspect(old.buildShip('freighter')),rows=[0,1,2,3].map(q=>inspect(buildShip('freighter',{quality:q})));
assert.deepEqual(VEH.freighter,old.VEH.freighter,'physical and traffic spec unchanged');
for(const m of rows){assert.equal(m.draws,baseline.draws);assert.equal(m.draws,2);assert.deepEqual(m.bounds,baseline.bounds,'exact major envelope');assert.ok(m.tris>baseline.tris&&m.tris<=baseline.tris+4800);}
assert.ok(rows[0].tris<rows[1].tris&&rows[1].tris<rows[2].tris);
assert.equal(new Set(rows.slice(0,3).map(r=>r.hash)).size,3);assert.deepEqual(rows[2],rows[3],'existing native Ultra clamping unchanged');
const first=buildShip('freighter',{quality:0}),same=buildShip('freighter',{quality:0}),other=buildShip('freighter',{quality:2});
assert.equal(first.userData.lit.geometry,same.userData.lit.geometry);
const lit=first.userData.lit,glow=first.userData.glow;const pos=first.position.clone(),rot=first.quaternion.clone();
for(const q of [2,1,0,2,0]){assert.equal(updateVehicleVisual(first,'freighter',{},null,q),true);assert.equal(first.userData.quality,q);assert.equal(first.userData.lit,lit);assert.equal(first.userData.glow,glow);assert.ok(first.position.equals(pos)&&first.quaternion.equals(rot));assert.deepEqual(inspect(first),rows[q]);}
assert.equal(other.userData.lit.geometry,buildShip('freighter',{quality:2}).userData.lit.geometry);
assert.deepEqual(inspect(buildShip('kestrel')),inspect(old.buildShip('kestrel')),'Kestrel geometry preserved');
assert.deepEqual(inspect(buildShip('shuttle')),inspect(old.buildShip('shuttle')),'Passenger geometry preserved');
const {FREIGHT_MODULE_ART}=await import('../js/vehicle-freighter-fidelity.js');
assert.deepEqual(FREIGHT_MODULE_ART,['sealed','pressure','plant','sealed']);
const src=readFileSync(new URL('ships.js',root),'utf8');assert.ok(src.includes('if (i === 2 && s === 1 && j === 1) continue;'));assert.ok(src.includes('const x = s * 3.9, y = -1.9 + j * 4.3, z = -8 + i * 6, c = cols[(r() * cols.length) | 0];'));
// The exact same previously verified full craft tiers must survive the
// panorama specialization, with one independent bounded shared coarse key.
assert.deepEqual(rows.map(r=>r.tris),[6976,8292,8832,8832]);
assert.deepEqual(rows.map(r=>r.hash),['548fe7f0e3369bf10a653a18b4d23950e49ab18b80db63f0b3706f4b3dca698b','1b6631e2e66ca38c79aae2b483ff535c5a7db79728ddbce2d45f1be84963268e','f1399b6cdb00fd64c0c4df822f077e847f274156cba42916aa6fb3c42874f79c','f1399b6cdb00fd64c0c4df822f077e847f274156cba42916aa6fb3c42874f79c']);
const pan0=buildShip('freighter',{panorama:true,quality:0}),pan2=buildShip('freighter',{panorama:true,quality:2}),panorama=inspect(pan0);
console.log(JSON.stringify({baseline,panorama,rows,stableGeometry:true,actualNativeFactory:true}));
assert.equal(panorama.draws,baseline.draws);assert.deepEqual(panorama.bounds,baseline.bounds);assert.ok(panorama.tris<=baseline.tris&&panorama.bytes<=baseline.bytes);
assert.notEqual(panorama.hash,baseline.hash);assert.deepEqual(inspect(pan2),panorama);assert.equal(pan0.userData.lit.geometry,pan2.userData.lit.geometry);assert.notEqual(pan0.userData.lit.geometry,first.userData.lit.geometry);
assert.equal(pan0.userData.panorama,true);assert.equal(pan0.userData.quality,undefined);assert.equal(updateVehicleVisual(pan0,'freighter',{},null,2),false);

