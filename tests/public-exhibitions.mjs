import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const noop=()=>{},ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
const {DISTRICTS,buildDistrict}=await import('../js/districts.js'),{EXHIBITS,surveyExhibits,boundsFor}=await import('../js/public-exhibitions.js'),{assetCatalogue}=await import('../js/asset-index.js');
const p=buildDistrict(DISTRICTS.find(d=>d.id==='halden'),{surfaceRoads:true}),ok=surveyExhibits(p);
assert.equal(ok.length,10,'ten sites clear against actual district solids and route nodes');assert.equal(new Set(ok.filter(x=>!x.trail).map(x=>x.category)).size,8);
const manifest=JSON.parse(await readFile(new URL('../assets/manifest.json',import.meta.url),'utf8')).assets,a=assetCatalogue(manifest);
for(const e of EXHIBITS){assert.equal(a.find(x=>x.id===e.id)?.category,e.category);assert.ok(boundsFor(e).x0<boundsFor(e).x1);if(e.trail)assert.ok(Math.abs(e.x-87)>5+1.25,'Concord Road clear');}
console.log('PASS ten surveyed public exhibition sites, eight categories, existing road and node clearance, actual manifest models');
