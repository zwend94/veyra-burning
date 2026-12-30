import {register} from 'node:module';
import {fileURLToPath} from 'node:url';
// REPO picks another checkout; without it, the one this file sits in.
export const R=process.env.REPO||fileURLToPath(new URL('../..',import.meta.url)).replace(/\/$/,'');
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:'file://${R}/js/vendor/three/build/three.module.min.js',shortCircuit:true}:next(s,c);}`));
const noop=()=>{};const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
