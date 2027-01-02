const base=process.argv[2];const {imp}=await import(base+'/tests/node-dom.mjs');
const {G,V3}=await imp('core.js'),W=await imp('world.js'),N=await imp('surface-network.js'),{DISTRICTS,buildDistrict}=await imp('districts.js');const Cr=await imp('crowd.js');await imp('apron-transit.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=0;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};G.api={interact(o){return{...o,remove(){}}},placeAtPoint(){},shop(){},save(){}};
G.places=DISTRICTS.map(d=>({...d,...buildDistrict(d,{surfaceRoads:true}),x:(d.cx+.5)*320,z:(d.cz+.5)*320,zone:'city'}));
for(const p of G.places)W.addProvider('city',(x,z,r,out)=>{for(const b of p.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b)});
N.ensureSurfaceRoads();
const CR=await imp('civilian-routines.js'),M=await imp('metropolitan-fabric.js'),F=await imp('metropolitan-plan.js'),{THREE}=await imp('core.js');const scene=new THREE.Scene();Cr.initCrowd(scene);G.cam=new THREE.PerspectiveCamera();
for(const order of ['join-first','plan-first']){const p={...G.places.find(q=>q.id==='glass')};p.nodes=p.nodes.map(n=>[...n]);p.npcs??=[];p.pos=V3(p.x,p.y,p.z);p.links=Cr.linkNodes(p.nodes,p.boxes);p.seed=18;Cr.populate(p);const base=p.nodes.length;G.places=[p];const eye=V3(-1050,57,-1306);
 const run=n=>{let on=0,mx=0;for(let i=0;i<n;i++){G.time+=.05;Cr.updateCrowd(eye,.05);const c=p.people.filter(a=>a.n>=base).length;mx=Math.max(mx,c);on+=c}return [+(on/n).toFixed(1),mx]};
 try{if(order==='join-first')M.updateFabric(eye,2);else{G.time=5;run(1);M.updateFabric(eye,2)}G.time+=5;const r=run(6000);const plan=CR.routinePlan(p);console.log(order,'people',p.people.length,'on rise avg/max',r,'rise nodes with plan links',plan.links.slice(base).filter(l=>l.length).length,'/',p.nodes.length-base, 'join link',JSON.stringify(plan.links[base]),'nan',p.people.some(a=>!Number.isFinite(a.x)))}catch(e){console.log(order,'THROW',e.message,e.stack.split('\n')[1])}}
