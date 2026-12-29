import {imp} from './node-dom.mjs';
const {THREE,G,V3}=await imp('core.js');
const {buildHabesScene}=await imp('habes-scene.js');
const {HZONE,height}=await imp('habes-data.js');
const {addProvider,setFloor,solid,moveBody,pushOut,groundAt}=await imp('world.js');
const {VEH}=await imp('ships.js');
G.zone=HZONE;
const scene=buildHabesScene();
const undoB=addProvider(HZONE,(x,z,r,out)=>{for(const b of scene.boxes)if(b.x1>x-r&&b.x0<x+r&&b.z1>z-r&&b.z0<z+r)out.push(b);});
const undoF=setFloor(HZONE,height);
scene.group.updateMatrixWorld(true);
const radius=VEH.kestrel.r*.55,ray=new THREE.Raycaster();
console.log('cliff bounding colliders',scene.boxes.filter(b=>b.x0>=200&&b.x1<490&&b.z0< -370&&b.z1< -370&&b.y1>50));
const peaks=[];
for(let x=250;x<=455;x+=5)for(let z=-480;z<=-384;z+=4){
 ray.set(V3(x,160,z),V3(0,-1,0));ray.far=100;
 const hit=ray.intersectObject(scene.group,true)[0];if(!hit||hit.point.y<99)continue;
 const p=hit.point.clone(),contact=pushOut(p,radius);
 if(!contact)peaks.push({xyz:hit.point.toArray(),depth:contact?.depth||0,ground:height(x,z)});
}
peaks.sort((a,b)=>b.xyz[1]-a.xyz[1]);console.log('visible peak at centre with no native flight sphere contact',peaks.slice(0,5),'total',peaks.length,'radius',radius);
if(peaks.length){
 const {xyz}=peaks[0],p=V3(xyz[0],xyz[1]+12,xyz[2]);let firstContact=null,passed=null;
 for(let i=0;i<120;i++){
  p.y-=1.2;const h=pushOut(p,radius);if(h){firstContact={i,xyz:p.toArray(),depth:h.depth};break;}
  if(p.y<xyz[1]&&!passed)passed={i,xyz:p.toArray(),penetration:xyz[1]-p.y};
 }
 console.log('native flight collision solver: descent past visible peak',passed,firstContact);
}
for(const [name,x,z,dx,dz] of [['Aulren reservoir',-385,-276,0, -1],['Glassmere forecourt',25,30,0,-1],['Quiet Isle water',-350,312,0,-1]]){
 const b={p:V3(x,height(x,z),z),v:V3(),w:.32,h:1.75,ground:true},samples=[];
 for(let i=0;i<240;i++){b.v.set(dx*3,-.8,dz*3);moveBody(b,1/60);if(i%30===0)samples.push(b.p.toArray());}
 console.log(name,'walk',samples,'end',b.p.toArray(),'ground',b.ground,'boxes',scene.boxes.filter(q=>q.x0<=x&&q.x1>=x&&q.z0<=b.p.z&&q.z1>=b.p.z&&q.y1<1.1));
}
undoB();undoF();scene.dispose();
