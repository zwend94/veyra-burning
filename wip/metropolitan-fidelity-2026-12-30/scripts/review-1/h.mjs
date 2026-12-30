const base=process.argv[2];const {imp}=await import(base+'/tests/node-dom.mjs');
const {G,V3}=await imp('core.js'),W=await imp('world.js'),N=await imp('surface-network.js'),{DISTRICTS,buildDistrict}=await imp('districts.js');const Cr=await imp('crowd.js');await imp('apron-transit.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=0;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};G.api={interact(o){return{...o,remove(){}}},placeAtPoint(){},shop(){},save(){}};
G.places=DISTRICTS.map(d=>({...d,...buildDistrict(d,{surfaceRoads:true}),x:(d.cx+.5)*320,z:(d.cz+.5)*320,zone:'city'}));
for(const p of G.places)W.addProvider('city',(x,z,r,out)=>{for(const b of p.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b)});
N.ensureSurfaceRoads();
const line=[];for(let x=-1138;x<=-1010;x+=2)line.push([x,30+(x+1145)*15/137,-1252]);for(let z=-1252;z>=-1308;z-=2)line.push([-1008,45+(-1252-z)*7/56,z]);for(let x=-1010;x>=-1094;x-=2)line.push([x,52+(-1008-x)*8/87,-1308]);for(let z=-1308;z>-1322;z-=2)line.push([-1095,60,z]);for(let z=-1252;z<-1236;z+=2)line.push([-1145,30,z]);
const falls={};let c=0;for(const st of line)for(let k=0;k<24;k++){const a=k*Math.PI/12,b={p:V3(st[0],st[1]+.3,st[2]),v:V3(),w:.35,h:1.8,ground:true};let last=null;for(let n=0;n<160;n++){b.v.set(Math.cos(a)*5,b.ground?-.6:b.v.y-1.1,Math.sin(a)*5);W.moveBody(b,.05);if(b.ground)last=b.p.clone();if(last&&last.y-b.p.y>6){c++;const key=[Math.round(last.x),Math.round(last.y),Math.round(last.z)].join();falls[key]=(falls[key]||0)+1;break}}}
console.log('grounded straight-walk falls',c,JSON.stringify(falls));
console.log('front of Tariff',[-1236,-1220,-1200,-1180,-1162,-1156].map(x=>[x,...[-1239,-1241,-1243,-1245].map(z=>W.groundAt(x,31,z))].join('|')).join('  '));
if(!base.endsWith('before')){const F=await imp('metropolitan-plan.js');const M=await imp('metropolitan-fabric.js');
 let l=0,s=0;for(const u of F.UNDER){const d=F.UNDERSTORY.find(q=>q.id===u.id);for(const b of [...u.hull,...u.shacks])if(b.y1>d.y-95&&b.w>8&&b.d>8&&W.groundAt(b.x+b.w/2-3,b.y1+1,b.z+b.d/2-3)===b.y1&&b.y1<d.y-14)l++}console.log('landable tops within 95 of deck',l);
 // crowd join after a routine plan
 const CR=await imp('civilian-routines.js');for(const id of ['anchorage','glass']){const p=G.places.find(q=>q.id===id);p.links=Cr.linkNodes(p.nodes,p.boxes);console.log(id,'routines',CR.supportsCivilianRoutines(p),'nodes',p.nodes.length);const plan=CR.routinePlan(p,Cr.linkNodes);M.updateFabric(V3(-1100,40,-1255),2);console.log('after join nodes',p.nodes.length,'plan.links',plan?.links.length)}
}
