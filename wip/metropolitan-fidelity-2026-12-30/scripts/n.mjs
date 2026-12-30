import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
const {DISTRICTS,buildDistrict}=await imp('districts.js'),{linkNodes}=await imp('crowd.js'),W=await imp('world.js');
for(const [id,j] of [['anchorage',[-1145,-1234]],['glass',[-1095,-1323.5]]]){const d=DISTRICTS.find(d=>d.id===id),b=buildDistrict(d,{surfaceRoads:true}),L=linkNodes(b.nodes,b.boxes);
console.log(id,b.nodes.map((n,i)=>[Math.round(Math.hypot(n[0]-j[0],n[2]-j[1])),i,n.map(Math.round),L[i].length]).sort((a,b)=>a[0]-b[0]).slice(0,7).map(x=>JSON.stringify(x)).join(' '));
const near=b.boxes.filter(q=>q.y1>d.y+.5&&q.y0<d.y+2&&q.x0<j[0]+30&&q.x1>j[0]-30&&q.z0<j[1]+40&&q.z1>j[1]-5&&(id==='anchorage'));console.log(near.map(q=>[q.x0,q.x1,q.z0,q.z1].map(Math.round).join()).join(' | '));}
