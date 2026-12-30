import {imp} from '/home/claude/veyra-burning/tests/node-dom.mjs';
const {rng}=await imp('core.js'),F=await imp('metropolitan-plan.js'),C=await imp('city.js'),{DISTRICTS}=await imp('districts.js'),W=await imp('world.js'),Co=await imp('core.js');
import fs from 'fs';
const src=fs.readFileSync('/home/claude/veyra-burning/js/missions.js','utf8');
console.log(src.match(/const CITY *=.*/)?.[0], src.match(/rings.*\n?.*/)?.[0].slice(0,400));
const CITY=eval(src.match(/const CITY *= *(\[[^\]]*\])/)?.[1]||'null')||DISTRICTS.map(d=>d.id);
const near=[];const hit=(x,y,z,r)=>{near.length=0;F.fabricNear(x,z,r,near);return near.filter(b=>y+r>b.y0&&y-r<b.y1)};
for(const id of CITY){const d=DISTRICTS.find(d=>d.id===id);if(!d){console.log('no',id);continue}
 const c={x:(d.cx+.5)*320,y:d.y,z:(d.cz+.5)*320},q=rng(CITY.indexOf(id)*101+7);
 const pts=Array.from({length:8},(_,i)=>{const a=c.x+Math.cos(i/8*6.283)*(130+q()*90),y=c.y+25+q()*70,z=c.z+Math.sin(i/8*6.283)*(130+q()*90);return[a,y,z]});
 pts.forEach((p,i)=>{const h=hit(...p,14);const inn=hit(...p,.1);if(h.length)console.log('RING',id,i,p.map(Math.round).join(),inn.length?'INSIDE':'touch',JSON.stringify(h[0]));
  const n=pts[(i+1)%8];let c2=0;for(let t=0;t<=1;t+=.02){if(hit(p[0]+(n[0]-p[0])*t,p[1]+(n[1]-p[1])*t,p[2]+(n[2]-p[2])*t,4).length)c2++}if(c2)console.log('  leg',id,i,'blocked samples',c2)});}
