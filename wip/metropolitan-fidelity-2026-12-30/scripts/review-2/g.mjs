import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
const { G,V3 }=await imp('core.js'),F=await imp('metropolitan-plan.js');
// plain stand vs collision: any stand/props solid mismatch; overlaps of new walls with solid pieces; clear width under roof
const near=(z,x0,x1)=>{const o=F.fabricBoxes.filter(b=>b.y1>30.3&&b.y0<31.8&&b.x1>x0&&b.x0<x1&&b.z0<z+.05&&b.z1>z-.05).sort((a,b)=>a.x0-b.x0);let c=x0,m=0;for(const b of o){m=Math.max(m,b.x0-c);c=Math.max(c,b.x1)}return Math.max(m,x1-c)};
let w=9;for(let z=-1188;z<-1024;z+=.25)w=Math.min(w,near(z,-1118.4,-1110.6));console.log('min clear under roof',w.toFixed(2));
const R=F.fabricBoxes.filter(b=>b.y0>33.5&&b.y0<35&&b.z0>-1240&&b.x0>-1200);console.log('roof solids',R.length,R.filter(b=>b.noland).length,'widths',R[0]);
console.log('gate square gaps z-1223:',F.fabricBoxes.filter(b=>b.y1>30.3&&b.y0<31.8&&b.z0<-1206&&b.z1>-1238&&b.x0>-1170&&b.x1<-1130).map(b=>[b.x0,b.x1,b.z0,b.z1].map(v=>v.toFixed(1)).join()).join(' | '));
