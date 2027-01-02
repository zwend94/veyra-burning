import { imp } from '/home/claude/veyra-burning/tests/node-dom.mjs';
const {G,V3}=await imp('core.js'),W=await imp('world.js'),{DISTRICTS,buildDistrict}=await imp('districts.js'),N=await imp('surface-network.js'),{compactBoulevardPlan}=await imp('connected-worlds-plan.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3()}};G.api={interact:o=>({remove(){}})};
G.places=[];for(const id of['anchorage','glass']){const d=DISTRICTS.find(d=>d.id===id);for(const b of buildDistrict(d,{surfaceRoads:true}).boxes)W.addProvider('city',(x,z,r,out)=>{if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});}
N.ensureSurfaceRoads();const at={};let n=0;
for(const r of compactBoulevardPlan().rows)for(let a=0;a<24;a++){const b={p:V3(r.center[0],r.center[1]+.05,r.center[2]),v:V3(),w:.35,h:1.8,ground:true},c=Math.cos(a*Math.PI/12)*6,s=Math.sin(a*Math.PI/12)*6;let last=b.p.clone();for(let i=0;i<160;i++){b.v.set(c,b.ground?-.6:b.v.y-.9,s);W.moveBody(b,.05);if(b.ground)last=b.p.clone();if(b.p.y<last.y-3){n++;const k=[Math.round(last.x/2)*2,Math.round(last.z/2)*2].join();at[k]=(at[k]||0)+1;break;}}}
console.log(n,JSON.stringify(at));
