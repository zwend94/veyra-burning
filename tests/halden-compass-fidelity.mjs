// Independent before/after actual district builders. Disabling only the new
// additive facade in a separate fresh process retains original source RNG,
 // exact physical layout, all other districts, original named cast and signs.
import assert from 'node:assert/strict';import {register} from 'node:module';import {createHash} from 'node:crypto';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const control=process.argv.includes('--original');
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){if(${control}&&s==='./halden-compass-fidelity.js')return {url:'data:text/javascript,'+encodeURIComponent('export const dressBrokenCompass=()=>{}'),shortCircuit:true};return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>ctx,style:{}})},matchMedia:()=>({matches:false}),addEventListener:noop});
const {G}=await import('../js/core.js'),{DISTRICTS,buildDistrict}=await import('../js/districts.js');G.api={interact:()=>({remove:noop}),save:noop};G.flags={};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const rows=DISTRICTS.map(d=>{
 const b=buildDistrict(d,{surfaceRoads:true}),h=createHash('sha256');let tris=0,bytes=0,meshes=0;
 b.group.traverse(o=>{if(!o.geometry)return;meshes++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;for(const [k,a] of [...Object.entries(o.geometry.attributes),...(o.geometry.index?[['index',o.geometry.index]]:[])]){const raw=Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength);h.update(k).update(raw);bytes+=raw.byteLength;}});
 return {id:d.id,tris,bytes,meshes,geometry:h.digest('hex'),layout:hash({boxes:b.boxes,nodes:b.nodes,npcs:b.npcs,spots:b.spots,lamps:b.lamps,pads:b.pads,parked:b.parked,masses:b.masses,nativePortals:b.nativePortals,nativeCounters:b.nativeCounters,screens:b.screens,links:b.links})};
});
console.log('COMPASS_DISTRICTS '+JSON.stringify(rows));
if(!control){
 const c=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--original'],{encoding:'utf8'});assert.equal(c.status,0,c.stdout+c.stderr);
 const old=JSON.parse(c.stdout.split('\n').find(x=>x.startsWith('COMPASS_DISTRICTS ')).slice('COMPASS_DISTRICTS '.length));
 assert.equal(old.length,rows.length);
 for(let i=0;i<rows.length;i++){
  const a=old[i],b=rows[i];assert.equal(a.id,b.id);assert.equal(a.layout,b.layout,'exact physical layout '+b.id);
  if(b.id!=='halden')assert.deepEqual(a,b,'all other district geometry unchanged '+b.id);
  else {assert.equal(a.meshes,b.meshes,'existing draw batches only');assert.ok(b.tris>a.tris&&b.tris<=a.tris+700);assert.notEqual(a.geometry,b.geometry);console.log('COMPASS_DELTA '+JSON.stringify({old:a,new:b}));}
 }
}
