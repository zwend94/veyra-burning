// Exact original exterior source retained as a non-runtime fixture. The new exterior must preserve
// the original authored collision registration, bounds, and two shared batches.
import assert from 'node:assert/strict';import {register} from 'node:module';import {createHash} from 'node:crypto';
const root=new URL('../js/',import.meta.url);
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:${JSON.stringify(new URL('vendor/three/build/three.module.min.js',root).href)},shortCircuit:true}:next(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {THREE,Kit}=await import('../js/core.js'),{dressMarrowlightExterior}=await import('../js/habes-palace-art.js');
const make=fn=>{const K=new Kit(),boxes=[],solid=(x,y,z,w,h,d)=>boxes.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});fn(K,solid,boxes);const g=K.build({cast:false}),bounds=new THREE.Box3().setFromObject(g),h=createHash('sha256');let tris=0,bytes=0,draws=0;g.traverse(o=>{if(!o.isMesh)return;draws++;for(const a of Object.values(o.geometry.attributes)){assert.ok(a.array.every(Number.isFinite));bytes+=a.array.byteLength;}const a=o.geometry.attributes.position;tris+=(o.geometry.index?.count??a.count)/3;h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));});let disposed=0;g.traverse(o=>{if(o.geometry){o.geometry.addEventListener('dispose',()=>disposed++);o.geometry.dispose();}});assert.equal(disposed,draws);return {boxes,tris,bytes,draws,bounds:[...bounds.min.toArray(),...bounds.max.toArray()],hash:h.digest('hex')};};
const original=(K,solid,boxes)=>{const o={flat:true},pos={x:0,y:0,z:0},IV=0xe6dcc4,BR=0xc39a4e,JD=0x2c6e62,JL=0x86e8cc;
const add=(x,y,z,w,h,d,c)=>{K.box(x,y,z,w,h,d,c,o);solid(x,y,z,w,h,d);};
    add(0,62,-60,96,18,150,IV);K.box(0,71.6,-60,100,1.4,154,BR,o);add(0,80,-70,60,18,90,IV);K.box(0,89.6,-70,64,1.4,94,BR,o);
    for(let k=-4;k<=4;k++){K.box(k*10.5,62,15.3,7,7,.4,JL,{glow:1.4});K.box(k*6.5,80,-24.7,4.5,6,.4,JL,{glow:1.4});}
    K.cyl(0,118,-70,9,12,58,IV,{seg:16,flat:true});K.cyl(0,152,-70,.6,11,12,JD,{seg:16,flat:true});K.cyl(0,166,-70,.2,.9,16,BR,{seg:6,flat:true});
    boxes.push({x0:pos.x-12,x1:pos.x+12,y0:pos.y+89,y1:pos.y+158,z0:pos.z-82,z1:pos.z-58});
    for(const s of [-1,1]){
      add(s*87,0,-50,16,34,190,IV);K.box(s*95.3,0,-50,.4,8,170,JL,{glow:1.3});K.box(s*87,17.6,-50,18,1.2,192,BR,o);
      for(const z of [-140,40]){K.cyl(s*87,48,z,7,8,62,IV,{seg:12,flat:true});K.cyl(s*87,84,z,.4,8,12,JD,{seg:12,flat:true});for(const y of [30,50,66])K.cyl(s*87,y,z,8.4,8.4,1.2,BR,{seg:12,flat:true});
        boxes.push({x0:pos.x+s*87-8,x1:pos.x+s*87+8,y0:pos.y+17,y1:pos.y+90,z0:pos.z+z-8,z1:pos.z+z+8});}
    }
};
const before=make(original),after=make(dressMarrowlightExterior),again=make(dressMarrowlightExterior);
console.log(JSON.stringify({before,after}));assert.equal(after.draws,before.draws);assert.equal(after.draws,2);assert.deepEqual(after.boxes,before.boxes);assert.deepEqual(after.bounds,before.bounds);assert.notEqual(after.hash,before.hash);assert.deepEqual(after,again);assert.ok(after.tris>before.tris&&after.tris<=before.tris+3000);assert.ok(after.bytes<=before.bytes+350000);
console.log('Marrowlight exterior exact collision, bounds, deterministic batching and disposal PASS');
