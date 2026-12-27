// Real input event handlers, no renderer or game state shortcuts beyond mode.
import assert from 'node:assert/strict';
import {register} from 'node:module';
const root=new URL('..',import.meta.url).pathname.replace(/\/$/,'');
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:${JSON.stringify('file://'+root+'/js/vendor/three/build/three.module.min.js')},shortCircuit:true}:n(s,c)}`));
const handlers={}, mouse={}, events={}, doc={pointerLockElement:null,addEventListener(k,f){events[k]=f;},exitPointerLock(){this.pointerLockElement=null;}};
Object.assign(globalThis,{document:doc,window:globalThis,matchMedia:()=>({matches:false}),addEventListener:(k,f)=>(handlers[k]??=[]).push(f)});
const {G}=await import('../js/core.js');
const I=await import('../js/input.js');
G.mode='foot'; G.flags={}; G.sens=1;
let playing=true;
let requests=0; const canvas={addEventListener:(k,f)=>mouse[k]=f,requestPointerLock(){requests++;}};
I.initInput(canvas,()=>playing);
const key=(k,code,repeat=false)=>handlers[k].forEach(f=>f({code,repeat,preventDefault(){}}));
const a=I.aimKey();assert.equal(a,'KeyU');
key('keydown',a);assert(I.down('aim'));assert(I.hit('aim'));
key('keydown',a,true);assert(!I.hit('aim'));
key('keyup','KeyN');assert(I.down('aim'),'unrelated key release cannot clear aim');
key('keyup',a);assert(!I.down('aim'));
assert(!I.setAimKey('KeyW'),'movement conflict refused');
assert(I.setAimKey('KeyN'));key('keydown',a);assert(!I.down('aim'));
key('keydown','KeyN');assert(I.down('aim'));I.setAimKey('KeyK');assert(!I.down('aim'));
key('keydown','KeyK');assert(I.down('aim'));handlers.blur.forEach(f=>f());assert(!I.down('aim'));
playing=false;key('keydown','KeyK');assert(!I.down('aim'));playing=true;
G.mode='fly';key('keydown','KeyK');assert(!I.down('aim'));assert(!I.hit('aim'),'foot aim cannot fire a missile');
G.mode='foot';mouse.mousedown({button:2});assert(I.down('aim'));key('keydown','KeyK');key('keyup','KeyK');assert(I.down('aim'),'mouse and keyboard independent');
handlers.mouseup.forEach(f=>f({button:2}));assert(!I.down('aim'));
// Delayed cinematic pointer unlock arrives after a fast skip. It must
// never inject a Pause edge, and the prior lock receives one retry.
I.releaseAll(); requests=0;
doc.pointerLockElement=canvas; events.pointerlockchange(); assert.equal(I.inp.locked,true);
playing=false;assert.ok(I.releaseCinematicPointer());
playing=true;I.returnCinematicPointer(true);assert.equal(requests,0);
events.pointerlockchange();assert.equal(requests,1);assert.equal(I.hit('menu'),false);
doc.pointerLockElement=canvas;events.pointerlockchange();doc.pointerLockElement=null;events.pointerlockchange();
assert.equal(I.hit('menu'),true,'ordinary pointer unlock still opens pause');
// A request made just before the cue can finish after its modal opens.
playing=false; requests=0; assert.equal(doc.pointerLockElement,null);
assert.equal(I.releaseCinematicPointer(),false);
doc.pointerLockElement=canvas; events.pointerlockchange();
assert.equal(doc.pointerLockElement,null,'late lock must immediately release while cinematic owns input');
playing=true; I.returnCinematicPointer(false); events.pointerlockchange();
assert.equal(I.hit('menu'),false); assert.equal(requests,0,'prior unlocked state does not acquire lock');
console.log('ok    cinematic late unlock/return, ordinary unlock pause edge, aim remapping, conflict rejection, keyup, blur, menu isolation, flight isolation and mouse source');
