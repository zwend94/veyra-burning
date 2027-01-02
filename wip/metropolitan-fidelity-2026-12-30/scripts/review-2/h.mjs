import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
const { G,V3 }=await imp('core.js'),M=await imp('metropolitan-fabric.js'),{roots}=await imp('world.js');globalThis.location??={};G.zone='city';G.places=[];G.time=0;
const n=V3(-1100,40,-1255);for(let i=0;i<4;i++){const t=performance.now();M.updateFabric(n,0);console.log('build ms',(performance.now()-t).toFixed(1));if(i<3)M.updateFabric(V3(5000,0,5000),0)}
let block=0,last=performance.now();const iv=setInterval(()=>{const t=performance.now();block=Math.max(block,t-last);last=t},0);
M.updateFabric(n,2);await new Promise(r=>setTimeout(r,3000));clearInterval(iv);console.log('longest block ms',block.toFixed(1));
let g;roots.city.traverse(o=>{if(o.name==='Market Rise')g=o});g.traverse(o=>{if(o.isMesh)console.log(o.name||o.material.name,o.material.name,o.geometry.attributes.position.count,o.material.customProgramCacheKey().slice(0,40),o.geometry.boundingSphere?.radius)});
