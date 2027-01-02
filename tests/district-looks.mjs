// Every surface district has its own art direction, and neighbours in the list cannot drift into one look.
// node tests/district-looks.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const { LOOKS } = await import('data:text/javascript,' + encodeURIComponent(read('looks.js')));
const src = read('districts.js');
const ids = [...src.matchAll(/\{ id: '(\w+)', name:/g)].map(m => m[1]).filter(id => id !== 'hollow'); // the Hollow is its own cave
const deck = Object.fromEntries([...src.matchAll(/\n  (\w+): \{ deck: (0x[0-9a-f]+)/g)].map(m => [m[1], +m[2]]));
const rgb = h => [16, 8, 0].map(k => (h >> k) & 255), far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
assert.equal(ids.length, 11);
for (const id of ids) {
  const l = LOOKS[id];
  assert.ok(l, id + ' has a look');
  for (const k of ['surface', 'air', 'pool', 'cloth', 'metal', 'stock', 'leaf', 'signs', 'posters']) assert.ok(l[k], `${id}.${k}`);
  for (const k of ['fogDay', 'fogNight', 'tint', 'density', 'sunDay', 'hemiDay', 'hemiNight', 'exposure', 'reflect']) assert.ok(Number.isFinite(l.air[k]), `${id}.air.${k}`);
  assert.ok(l.cloth.length && l.leaf.length && l.posters.length, id + ' palettes are not empty');
}
assert.equal(new Set(ids.map(id => LOOKS[id].seed)).size, ids.length, 'art seeds are distinct');
// floor or haze must differ clearly between any two districts, by day and by night
for (const [i, a] of ids.entries()) for (const b of ids.slice(i + 1)) {
  const A = LOOKS[a].air, B = LOOKS[b].air;
  assert.ok(far(deck[a], deck[b]) + far(A.fogDay, B.fogDay) > 60, `${a} and ${b} look alike by day`);
  assert.ok(far(deck[a], deck[b]) + far(A.fogNight, B.fogNight) > 40, `${a} and ${b} look alike by night`);
}
console.log('ok    district looks');


// The restored Foundry markings are a bounded paint-only surface detail.
// Survey the actual authored district, not a mock rectangle or collision map.
const {register}=await import('node:module');
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{},ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {DISTRICTS,buildDistrict,FOUNDRY_HAUL_PAINT}=await import('../js/districts.js');
const foundry=buildDistrict(DISTRICTS.find(d=>d.id==='foundry')),[ox,oy,oz]=foundry.group.position.toArray();
assert.equal(FOUNDRY_HAUL_PAINT.length,58);
assert.equal(new Set(FOUNDRY_HAUL_PAINT.map(m=>m.x+','+m.z)).size,58);
for(const m of FOUNDRY_HAUL_PAINT){
 const x=ox+m.x,z=oz+m.z,rx=m.width/2+.35,rz=m.length/2+.4;
 assert.ok(!foundry.boxes.some(b=>b.y1>oy+.04&&b.y0<oy+1.75&&b.x0<x+rx&&b.x1>x-rx&&b.z0<z+rz&&b.z1>z-rz),'painted aisle remains clear of solid equipment');
 assert.ok(foundry.pads.every(p=>Math.hypot(p.x-x,p.z-z)>17),'paint outside all three landing circles');
}
const painted=[];foundry.group.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position)painted.push(o);});
for(const m of FOUNDRY_HAUL_PAINT){
 let vertices=0,faces=0;
 for(const o of painted){
  const a=o.geometry.attributes.position,idx=o.geometry.index,hit=new Set();
  for(let i=0;i<a.count;i++)if(Math.abs(a.getY(i)-.048)<1e-5&&Math.abs(Math.abs(a.getX(i)-m.x)-m.width/2)<1e-4&&Math.abs(Math.abs(a.getZ(i)-m.z)-m.length/2)<1e-4)hit.add(i);
  vertices+=hit.size;
  for(let i=0;i<(idx?.count??a.count);i+=3)if([i,i+1,i+2].every(j=>hit.has(idx?idx.getX(j):j)))faces++;
 }
 assert.equal(vertices,4,'each mark has four native batched vertices');
 assert.equal(faces,2,'each mark is exactly two native paint triangles');
}
console.log('ok    Foundry paint: 58 native batched marks, 116 triangles, clear solid and pad envelopes');
