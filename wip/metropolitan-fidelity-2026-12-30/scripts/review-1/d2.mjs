import {imp} from '/home/claude/veyra-burning/tests/node-dom.mjs';
const {G,V3,THREE}=await imp('core.js'),W=await imp('world.js'),F=await imp('metropolitan-plan.js'),M=await imp('metropolitan-fabric.js'),N=await imp('surface-network.js'),{DISTRICTS,buildDistrict}=await imp('districts.js');await imp('crowd.js');await imp('apron-transit.js');
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;G.cargo={};G.credits=0;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true}};
G.api={interact(o){return{...o,remove(){}}},placeAtPoint(){},shop(){},save(){}};
G.places=DISTRICTS.map(d=>({...d,...buildDistrict(d,{surfaceRoads:true}),x:(d.cx+.5)*320,z:(d.cz+.5)*320,zone:'city'}));
N.ensureSurfaceRoads();N.updateSurfaceRoads(V3(-1050,55,-1300),2);
M.updateFabric(V3(-1050,55,-1300),2);let live;W.roots.city.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.color&&!o.geometry.index&&o.geometry.attributes.position.count>5000&&(!live||o.receiveShadow&&o.matrixAutoUpdate))live=live||o});
const pos=live.geometry.attributes.position,col=live.geometry.attributes.color;console.log('tris',pos.count/3,live.name);
W.roots.city.updateMatrixWorld(true);
const ray=new THREE.Raycaster();
for(let x=-1090;x<-1012;x+=5.94){ray.set(V3(x,70,-1308),V3(0,-1,0));ray.far=30;const h=ray.intersectObjects(W.roots.city.children,true).slice(0,3);process.stdout.write(x.toFixed(0)+': '+h.map(q=>q.point.y.toFixed(3)+'#'+Math.round((q.object.geometry.attributes.color?.getX(q.face.a)||0)*255)+(q.object.name||q.object.parent?.name||q.object.type)+(q.instanceId??'')).join(' ')+'\n')}
