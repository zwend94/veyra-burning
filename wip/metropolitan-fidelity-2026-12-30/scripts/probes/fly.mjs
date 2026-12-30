const { imp } = await import('file:///home/claude/veyra-burning/tests/node-dom.mjs');
const W=await imp('world.js'),F=await imp('metropolitan-plan.js'),C=await imp('city.js');const {DISTRICTS,buildDistrict}=await imp('districts.js');const {frontageBoxes}=await imp('compact-frontage.js');const {compactBoulevardPlan}=await imp('connected-worlds-plan.js');
const all=[...F.fabricBoxes.map(b=>['fabric',b]),...frontageBoxes.map(b=>['front',b]),...DISTRICTS.flatMap(d=>buildDistrict(d,{surfaceRoads:true}).boxes.map(b=>[d.id,b]))];
const pts=[[-1145,40,-1180],[-1145,38,-1225],[-1145,36,-1252],[-1012,50,-1252],[-1008,57,-1300],[-1012,58,-1308],[-1095,66,-1308],[-1100,82,-1400]];const seen=new Map();
for(let k=1;k<pts.length;k++)for(let t=0;t<=1;t+=.02){const x=pts[k-1].map((a,i)=>a+(pts[k][i]-a)*t);for(const [n,b] of all)if(b.x0<x[0]+3&&b.x1>x[0]-3&&b.y0<x[1]+1.5&&b.y1>x[1]-1.5&&b.z0<x[2]+3&&b.z1>x[2]-3)seen.set(n+JSON.stringify(b),x.map(Math.round));}
console.log(seen.size,[...seen].slice(0,8));
