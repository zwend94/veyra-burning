import * as P from '/home/claude/veyra-burning/js/metro-plan.js';
const low=P.parts.filter(p=>p.y<178&&p.shape!=='sign'&&p.shape!=='anchor').map(p=>({y0:p.y,y1:p.y+(p.h||0),x:p.x,z:p.z,w:p.w??2*p.r,d:p.dz??2*p.r,s:p.solid,sh:p.shape,far:p.far}));
console.log(P.BLOCK,P.DECK,low.length);const g={};for(const p of low){const k=[Math.round(p.y0),Math.round(p.y1)];(g[k]??=[]).push(p)}for(const k in g)console.log(k,g[k].length,JSON.stringify(g[k].slice(0,6).map(p=>[p.x,p.z,p.w,p.d].map(Math.round))));
for(const r of P.METRO_ROADS)console.log(r.name||r.from+'-'+r.to,JSON.stringify(r.points),r.width);
for(const y of [-75,-53,105,127,170,192,250])console.log(y,P.liftLane(-1600,y,-1280),P.liftLane(-1280,y,-1280),P.liftLane(-1100,y,-1280));
