import assert from 'node:assert/strict';import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'' :any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),addEventListener:noop,matchMedia:()=>({matches:false})});
const {surveyNearest}=await import('../js/finds.js');
const rows=[{id:'e',kind:'echo',x:1,y:0,z:0},{id:'got',kind:'crate',found:true,x:2,y:0,z:0},{id:'good',kind:'crate',x:0,y:0,z:-20},{id:'far',kind:'roof',x:-70,y:0,z:0}];
assert.equal(surveyNearest(rows,{x:0,y:0,z:0},10),null);
const q=surveyNearest(rows,{x:0,y:0,z:0},30);assert.equal(q.id,'good');assert.equal(q.direction,'north');assert.equal(q.d,20);assert.equal(rows[2].found,undefined);
console.log('PASS genuine ordinary salvage locator; hidden Hush and collected rewards excluded, direction and range correct');
