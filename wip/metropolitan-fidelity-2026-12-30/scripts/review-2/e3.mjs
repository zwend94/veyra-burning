import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
import {readFile} from 'node:fs/promises';
let fail=null,delay=0;const log=[];
globalThis.fetch=async(u)=>{u=new URL(u);log.push(u.pathname.split('/').pop());if(delay)await new Promise(r=>setTimeout(r,delay));if(fail&&fail.test(u.pathname))return new Response('',{status:404});u.search='';return new Response(await readFile(u))};
const { G, V3, THREE } = await imp('core.js');const F=await imp('metropolitan-plan.js'),M=await imp('metropolitan-fabric.js'),A=await imp('asset-library.js');
globalThis.location??={};G.zone='city';G.places=[];G.time=0;

const near=V3(-1100,40,-1255),wait=ms=>new Promise(r=>setTimeout(r,ms)),st=t=>{const s=M.fabricStats(),r=A.assetResources();console.log(t,'models',s.models,'draws',s.modelDraws,'tri',s.streetTriangles,'leases',r.leases,'resident',r.resident,'bytes',r.bytes)};
M.updateFabric(near,0);st('q0 (no models)');
M.updateFabric(near,2);await wait(4000);st('q2');M.updateFabric(near,1);await wait(2500);st('q1');
delay=30;for(const q of [2,1,2,0,2,1])  {M.updateFabric(near,q);await wait(20)}await wait(4000);st('thrash end q1');
M.updateFabric(near,2);await wait(40);M.updateFabric(V3(5000,0,5000),2);await wait(2500);st('left mid-load');
M.updateFabric(near,2);await wait(40);M.releaseFabric();await wait(2500);st('released mid-load');
fail=/crew-bus/;delay=0;M.updateFabric(near,1);await wait(3000);st('one fail');const n=log.length;for(let i=0;i<5;i++){M.updateFabric(near,1);await wait(50)}console.log('retries after fail',log.length-n);
const g=[];const {roots}=await imp('world.js');roots.city.traverse(o=>{if(/Market Rise/.test(o.name))g.push(o.name+' vis='+o.visible)});console.log(g.join(' | '));
M.updateFabric(V3(5000,0,5000),1);fail=/\.glb/;M.updateFabric(near,1);await wait(1500);st('all fail');fail=null;for(let i=0;i<5;i++){M.updateFabric(near,1);await wait(100)}st('network back, still near');M.updateFabric(V3(5000,0,5000),1);await wait(200);st('gone');
