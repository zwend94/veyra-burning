// Production native shuttle geometry, actual mounted quality and factory reuse.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';import {register} from 'node:module';
const root=new URL('../js/',import.meta.url);
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:${JSON.stringify(new URL('vendor/three/build/three.module.min.js',root).href)},shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {THREE}=await import('../js/core.js');
const {buildShip,updateVehicleVisual,VEH}=await import('../js/ships.js');
const source=readFileSync(new URL('ships.js',root),'utf8').replace('mountPassengerFidelity(build,{C});','').replace(/from\s+['"]\.\/([^'"]+)['"]/g,(_m,p)=>'from '+JSON.stringify(new URL(p,root).href));
const old=await import('data:text/javascript,'+encodeURIComponent(source));
function inspect(g){
 const box=new THREE.Box3().setFromObject(g),h=createHash('sha256');let tris=0,bytes=0,draws=0;
 g.traverse(o=>{if(!o.isMesh)return;draws++;const p=o.geometry.attributes.position;assert.ok(p.array.every(Number.isFinite));tris+=(o.geometry.index?.count??p.count)/3;
 h.update(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength));for(const a of Object.values(o.geometry.attributes)){assert.ok(a.array.every(Number.isFinite));bytes+=a.array.byteLength;}});
 return {tris,bytes,draws,bounds:[...box.min.toArray(),...box.max.toArray()],hash:h.digest('hex')};
}
const baseline=inspect(old.buildShip('shuttle')),rows=[0,1,2,3].map(q=>inspect(buildShip('shuttle',{quality:q})));
assert.deepEqual(VEH.shuttle,old.VEH.shuttle,'physical and traffic spec unchanged');
for(const m of rows){assert.equal(m.draws,baseline.draws);assert.equal(m.draws,2);assert.deepEqual(m.bounds,baseline.bounds,'exact major envelope');assert.ok(m.tris>baseline.tris&&m.tris<=baseline.tris+800);}
assert.ok(rows[0].tris<rows[1].tris&&rows[1].tris<rows[2].tris);
assert.equal(new Set(rows.slice(0,3).map(r=>r.hash)).size,3);assert.deepEqual(rows[2],rows[3],'existing native Ultra clamping unchanged');
const first=buildShip('shuttle',{quality:0}),same=buildShip('shuttle',{quality:0}),other=buildShip('shuttle',{quality:2});
assert.equal(first.userData.lit.geometry,same.userData.lit.geometry);
const lit=first.userData.lit,glow=first.userData.glow;const pos=first.position.clone(),rot=first.quaternion.clone();
for(const q of [2,1,0,2,0]){assert.equal(updateVehicleVisual(first,'shuttle',{},null,q),true);assert.equal(first.userData.quality,q);assert.equal(first.userData.lit,lit);assert.equal(first.userData.glow,glow);assert.ok(first.position.equals(pos)&&first.quaternion.equals(rot));assert.deepEqual(inspect(first),rows[q]);}
assert.equal(other.userData.lit.geometry,buildShip('shuttle',{quality:2}).userData.lit.geometry);
assert.deepEqual(inspect(buildShip('kestrel')),inspect(old.buildShip('kestrel')),'Kestrel geometry preserved');
console.log(JSON.stringify({baseline,rows,stableGeometry:true,actualNativeFactory:true}));
