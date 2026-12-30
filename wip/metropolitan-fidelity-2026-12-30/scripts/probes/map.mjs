const { imp } = await import('file:///home/claude/veyra-burning/tests/node-dom.mjs');
const {DISTRICTS,buildDistrict}=await imp('districts.js');const F=await imp('metropolitan-plan.js');
const d=DISTRICTS.find(d=>d.id==='anchorage'),p=buildDistrict(d,{surfaceRoads:true});
const W=120,H=60,X0=-1240,Z0=-1240,g=Array.from({length:H},()=>Array(W).fill('.'));
const cell=(x,z,c)=>{const i=Math.floor((x-X0)/2),j=Math.floor((z-Z0)/4);if(i>=0&&i<W&&j>=0&&j<H)g[j][i]=c;};
for(const b of p.boxes)if(b.y1>30.3&&b.y0<33)for(let x=b.x0;x<b.x1+.5;x+=1)for(let z=b.z0;z<b.z1+.5;z+=1)cell(x,z,'#');
for(const q of p.pads)for(let a=0;a<6.3;a+=.05)cell(q.x+Math.cos(a)*(q.r||14),q.z+Math.sin(a)*(q.r||14),'O');
for(const n of p.nodes)cell(n[0],n[2],'n');
for(const [k,s] of Object.entries(p.spots||{})){const a=Array.isArray(s)?s:[s.x,s.y,s.z];cell(a[0],a[2],'S');console.log(k,a.map(v=>Math.round(v)).join(','));}
console.log(JSON.stringify(p.parked).slice(0,500));
console.log(p.pads.map(q=>JSON.stringify(q)).join('\n').slice(0,900));
g.forEach((r,j)=>console.log(String(Z0+j*4).padStart(6),r.join('')));
console.log(p.parked?.length,Object.keys(p));
const {linkNodes}=await imp('crowd.js');const l=linkNodes(p.nodes,p.boxes);
for(const [i,a] of l.entries())for(const j of a)if(j>i){const A=p.nodes[i],B=p.nodes[j];if(Math.min(A[0],B[0])<-1110&&Math.max(A[0],B[0])>-1118.8&&A[0]!==B[0])console.log('L',A.map(Math.round).join(),B.map(Math.round).join());}
