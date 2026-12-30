import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
const { G, V3 } = await imp('core.js'), W=await imp('world.js'), F = await imp('metropolitan-plan.js');
const { DISTRICTS, buildDistrict } = await imp('districts.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=0;G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};
G.api={interact(o){return o},placeAtPoint(){},shop(){},save(){}};
const p=buildDistrict(DISTRICTS.find(d=>d.id==='anchorage'),{surfaceRoads:true});
W.addProvider('city',(x,z,r,out)=>{for(const b of p.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b)});W.addProvider('city',F.fabricNear);
const SN=await imp('surface-network.js');SN.ensureSurfaceRoads();
let falls={},stuck={},n=0;const k=b=>Math.round(b.p.x/5)*5;
for(let x=-1238;x<-1002;x+=.8)for(const z of [-1244,-1243.8,-1241,-1240.6,-1240.4,-1240.25,-1240.17,-1240,-1239.7]){
 const b={p:V3(x,33.2,z),v:V3(),w:.35,h:1.8,ground:false};
 const over=[];F.fabricNear(x,z,.35,over);if(over.some(q=>q.y0<35&&q.y1>33.2))continue;
 for(let i=0;i<60;i++){b.v.x=0;b.v.z=0;b.v.y-=20/30;W.moveBody(b,1/30)}n++;
 if(b.p.y<29){(falls[z]||=[]).push(+x.toFixed(1));continue}
 if(b.p.y>30.6)continue;
 // can walk away or jump (1.3 m?) in any of 16 dirs
 let best=0,bj=0;for(let a=0;a<16;a++)for(const jump of [0,1]){const c={p:b.p.clone(),v:V3(),w:.35,h:1.8,ground:true};if(jump)c.v.y=8;for(let i=0;i<40;i++){c.v.x=Math.cos(a*Math.PI/8)*5;c.v.z=Math.sin(a*Math.PI/8)*5;c.v.y-=20/30;W.moveBody(c,1/30);if(c.ground&&c.v.y<0)c.v.y=0}const d=c.p.y>29?Math.hypot(c.p.x-b.p.x,c.p.z-b.p.z):0;if(jump)bj=Math.max(bj,d);else best=Math.max(best,d)}
 if(best<1.5)(stuck[z]||=[]).push([+x.toFixed(1),+b.p.y.toFixed(1),+best.toFixed(2),+bj.toFixed(2)]);
}
console.log(n,'falls',JSON.stringify(falls),'\nstuck',JSON.stringify(stuck));
