const base=process.argv[2];const {imp}=await import(base+'/tests/node-dom.mjs');
const {G,V3}=await imp('core.js'),W=await imp('world.js'),N=await imp('surface-network.js'),{DISTRICTS,buildDistrict}=await imp('districts.js');await imp('crowd.js');await imp('apron-transit.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=0;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};G.api={interact(o){return{...o,remove(){}}},placeAtPoint(){},shop(){},save(){}};
G.places=DISTRICTS.map(d=>({...d,...buildDistrict(d,{surfaceRoads:true}),x:(d.cx+.5)*320,z:(d.cz+.5)*320,zone:'city'}));
for(const p of G.places)W.addProvider('city',(x,z,r,out)=>{for(const b of p.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b)});
N.ensureSurfaceRoads();
// random walkers, some jumping / boosting, start on the street line; record falls below their street
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
const starts=[[-1145,30,-1235],[-1130,31.5,-1252],[-1100,35,-1262],[-1060,39.3,-1264],[-1035,42,-1262],[-1008,45,-1252],[-1005,48,-1276],[-1003,50,-1294],[-1008,52,-1308],[-1030,54,-1302],[-1060,57,-1303],[-1080,58.6,-1303],[-1095,60,-1312],[-1095,60,-1322],[-1150,30,-1236],[-1165,30,-1238],[-1200,30,-1238]];
for(const jump of [0,1]){const falls={},stuck={};let nf=0,ns=0;
for(let k=0;k<340;k++){const st=starts[k%starts.length],b={p:V3(st[0],st[1]+.4,st[2]),v:V3(),w:.35,h:1.8,ground:true};let a=rnd()*6.28,last=b.p.clone(),prev=b.p.clone(),idle=0;
 for(let n=0;n<900;n++){if(n%45==0)a=rnd()*6.28;const vy=b.ground?(jump&&rnd()<.03?7.4:-.6):b.v.y-1.1;b.v.set(Math.cos(a)*5,vy,Math.sin(a)*5);W.moveBody(b,.05);if(b.ground)last=b.p.clone();if(b.p.y<20){nf++;const key=[Math.round(last.x/4)*4,Math.round(last.y),Math.round(last.z/4)*4].join();falls[key]=(falls[key]||0)+1;break}
  if(n%45==44){if(b.p.distanceTo(prev)<.05){idle++;if(idle===8){ns++;const key=b.p.toArray().map(v=>Math.round(v)).join();stuck[key]=(stuck[key]||0)+1}}else idle=0;prev.copy(b.p)}}}
console.log('jump',jump,'falls',nf,JSON.stringify(falls),'stuck',ns,JSON.stringify(stuck))}
