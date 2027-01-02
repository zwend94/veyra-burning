import {imp} from '/home/claude/veyra-burning/tests/node-dom.mjs';
const {G,V3}=await imp('core.js'),W=await imp('world.js'),F=await imp('metropolitan-plan.js');await imp('crowd.js');await imp('apron-transit.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=0;G.ents=[];G.places=[];
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};
G.api=new Proxy({interact(o){G.handles.push(o);return{...o,remove(){}}}},{get:(t,k)=>t[k]||(()=>undefined)});
const D=await imp('districts.js');
G.places=D.DISTRICTS.map(d=>({...d,...D.buildDistrict(d,{surfaceRoads:true}),x:(d.cx+.5)*320,z:(d.cz+.5)*320,zone:'city'}));
for(const [f,b] of [['aloft','buildAloft'],['silt','buildSilt'],['deeps','buildDeeps'],['deeplevels','buildDeepLevels'],['footings','buildFootings'],['metro','buildMetroPlaces'],['concord-rows','buildConcordRows'],['drain-road','buildDrainRoad']]){try{const m=await imp(f+'.js');G.places.push(...[m[b]()].flat())}catch(e){console.log('ERR',f,e.message)}}
const near=[];const ins=(p,r=.5)=>{near.length=0;F.fabricNear(p[0],p[2],r,near);return near.filter(b=>p[1]+r>b.y0&&p[1]<b.y1)};
for(const p of G.places){let n=0;const chk=(q,w)=>{if(!q)return;const a=Array.isArray(q)?q:[q.x,q.y,q.z];const h=ins(a);if(h.length){n++;if(n<6)console.log(p.id,w,a.map(v=>+v.toFixed?.(1)),JSON.stringify(h[0]))}};
 (p.nodes||[]).forEach((q,i)=>chk(q,'node'+i));Object.entries(p.spots||{}).forEach(([k,q])=>chk(q,'spot '+k));(p.pads||[]).forEach(q=>chk(q,'pad'));(p.npcs||[]).forEach(q=>chk(q.pos||q,'npc'));(p.lamps||[]).forEach(q=>chk(q,'lamp'));
 for(const b of p.boxes||[])for(const f of (near.length=0,F.fabricNear((b.x0+b.x1)/2,(b.z0+b.z1)/2,Math.max(b.x1-b.x0,b.z1-b.z0)/2,near),near.slice()))if(f.x0<b.x1-.05&&f.x1>b.x0+.05&&f.y0<b.y1-.05&&f.y1>b.y0+.05&&f.z0<b.z1-.05&&f.z1>b.z0+.05){n++;if(n<6)console.log(p.id,'BOX',Object.values(b).filter(Number.isFinite).map(v=>+v.toFixed(1)).join(),'<->',Object.values(f).map(v=>+v.toFixed(1)).join())}
 if(n)console.log(p.id,'total',n);}
console.log(G.places.length,'places');for(const h of G.handles)if(h.pos&&ins([h.pos.x,h.pos.y,h.pos.z]).length)console.log('HANDLE',h.label,h.pos);
// literal coordinate sweep of js/*.js
import fs from 'fs';let m,c=0;const dir='/home/claude/veyra-burning/js/';for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!/metropolitan/.test(f)))fs.readFileSync(dir+f,'utf8').split('\n').forEach((l,i)=>{for(m of l.matchAll(/(-?\d+(?:\.\d+)?), *(-?\d+(?:\.\d+)?), *(-?\d+(?:\.\d+)?)/g)){c++;const a=[+m[1],+m[2],+m[3]];if(ins(a).length)console.log('LIT',f+':'+(i+1),a.join())}});console.log(c,'literals');
