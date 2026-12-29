// Original oceanic architecture: layered bent shells, buttressed tidal
// roofs, sheltered public rooms and native durable surveyed collision.
import {THREE,Kit} from './core.js';
import {REEF_VILLAGE,VILLAGE_SPOTS} from './elyndra-reef-village-data.js';
const C={stone:0xe1d8b8,porcelain:0xe9e1c7,deep:0x29475a,blue:0x456f81,green:0x5faaa4,glass:0x8fc4bf,wood:0x95714d,bronze:0xc6a06b,plant:0x688e64};
const O={flat:true};
export const VILLAGE_PROPS=Object.freeze([
 {id:'holo-table',at:[341.5,226],y:21,solid:false,range:42},
 {id:'zenith-hub-observatory-console',at:[383,215.5],y:21,solid:false,range:38},
 {id:'table-set',at:[375.5,242.5],y:21,solid:false,range:38},
 {id:'table-set',at:[368.5,243],y:21,solid:false,range:38},
 {id:'cargo-crate',at:[384,244],y:21,solid:false,range:33}
]);
export function buildReefVillage(mineral,boxes){
 const k=new Kit(),Y=REEF_VILLAGE.y,outer=new Kit();
 const box=(x,y,z,w,h,d,c,solid=true)=>{k.box(x,y,z,w,h,d,c,O);if(solid)boxes.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});};
 const slab=(x,z,w,d,c)=>k.plate([[x-w/2+2,z-d/2],[x+w/2-2,z-d/2],[x+w/2,z-d/2+2],[x+w/2,z+d/2-2],[x+w/2-2,z+d/2],[x-w/2+2,z+d/2],[x-w/2,z+d/2-2],[x-w/2,z-d/2+2]],Y+.015,.08,c,O);
 // The paved courtyard is shaped to the actual terraced headland rather
 // than a floating rectilinear floor. Its west and south arms are open.
 slab(364,225,31,30,C.porcelain);slab(356,212,14,17,C.stone);
 slab(373,239,23,16,C.porcelain);slab(347,226,20,19,C.porcelain);slab(382,220,19,19,C.porcelain);
 // Subtle radial civic compass and waterlike floor inlays; no neon screen.
 for(const r of [3,6.4])k.tor(364,Y+.075,226,r,.065,C.green,{rx:Math.PI/2,seg:36,rs:5});
 for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const d of [7.5,8.3])k.box(364+Math.cos(a)*d,Y+.075,226+Math.sin(a)*d,1.2,.03,.11,C.bronze,{ry:-a,flat:true});}
 function shell(x,z,w,d,h,rise,tone,entry){
  // A smooth barrel-shell silhouette from thin overlapping ceramic
  // panels, with open clerestory ends, nested tension ribs, and exterior
  // glazing frames. Width axes independent of the local walk route.
  const approx=(a)=>[x+Math.cos(a)*w*.5,Y+h+Math.sin(a)*rise];
  for(let j=0;j<18;j++){const a=j*Math.PI/18,b=(j+1)*Math.PI/18,p=approx(a),q=approx(b),xx=(p[0]+q[0])/2,yy=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   k.box(xx,yy,z,L+.09,.23,d+.85,j%5===0?C.porcelain:tone,{rz:Math.atan2(p[1]-q[1],p[0]-q[0]),flat:true});
   for(const dz of [-d*.40,0,d*.40])k.box(xx,yy+.17,z+dz,L+.1,.19,.21,C.bronze,{rz:Math.atan2(p[1]-q[1],p[0]-q[0]),flat:true});}
  for(const sign of [-1,1]){
   const xw=x+sign*(w/2-.28);
   for(const offset of [-d*.38,0,d*.38]){
    if(entry==='east'&&sign===1&&offset===0||entry==='west'&&sign===-1&&offset===0)continue;
    box(xw,Y+h/2,z+offset,.58,h,1.1,C.stone);
    k.taper(xw,Y+h+.6,z+offset,.9,1.2,1.5,.62,.64,C.porcelain,O);
   }
   for(const dz of [-d*.22,d*.22]){
    box(xw,Y+.6,z+dz,.48,1.2,d*.25,C.deep);
    // Side apertures retain visible ocean glimpses; mullion and
    // shaped fascia are real, rather than opaque painted-on windows.
    k.box(xw,Y+h-.40,z+dz,.32,.50,d*.27,C.glass,O);
   }
  }
  for(const sz of [-1,1]){
   const zz=z+sz*(d/2-.28);
   const gap=entry==='north'&&sz===-1?5.1:entry==='south'&&sz===1?5.1:2.4;
   for(const side of [-1,1]){const len=(w-gap)/2-.35,cx=x+side*(gap/2+len/2);box(cx,Y+.62,zz,len,1.24,.48,C.deep);box(cx,Y+h-.40,zz,len,.78,.53,C.stone);
    for(const t of [.12,.5,.90])box(cx+(t-.5)*len,Y+h*.49,zz,.38,h*.72,.54,C.stone);}
   // Open cross-arches frame the public entry and sheltered interior.
   k.tor(x,Y+h-.12,zz,w*.46,.20,C.porcelain,{arc:Math.PI,seg:22,rs:5,flat:true});
  }
  // Functional original low-level ceiling lighting and doorway fin.
  k.box(x,Y+h+.12,z,d*.04+.20,.23,d*.84,C.glass,{glow:.55});
  outer.cyl(x,Y+h*.45,z,w*.42,w*.48,h*.9,C.stone,{seg:12,flat:true});
  outer.sph(x,Y+h+.08,z,w,rise*1.50,d,C.blue,O);
 }
 shell(347,226,20,18,4.1,4.6,C.blue,'east');
 shell(381,220,18,17,4.5,3.7,C.green,'west');
 shell(372,241,18,13,3.55,2.85,C.blue,'north');
 // Inside the assembly hall, an actual physical chart table and a
 // stepped semicircle of seating. All thresholds/aisles remain clear.
 box(341.5,Y+.55,226,4.2,1.10,2.3,C.deep);
 for(const z of [219.7,232.3]){box(345,Y+.3,z,8.5,.60,1.05,C.stone);k.box(345,Y+.67,z,8.3,.12,1,C.wood,O);}
 for(const z of [221,231])for(const x of [339,343]){k.box(x,Y+2.9,z,.85,2.3,.20,C.deep,O);k.box(x,Y+3.0,z+.13,.65,1.9,.13,C.green,O);}
 // Lab: reagent bench, shelf, physical observation console and pipes.
 box(383,Y+.6,215.5,6.0,1.2,2.0,C.deep);
 for(const x of [376.5,385.5]){box(x,Y+.52,223.6,3,1.04,2,C.stone);for(let j=0;j<3;j++)k.cyl(x-1+j,Y+1.32,223.6,.20,.26,.56+(j%2)*.2,C.green,{seg:9,flat:true});}
 box(388,Y+1.2,220,.55,2.4,4.8,C.deep);for(let i=0;i<3;i++)k.box(387.65,Y+.5+i*.55,220,.18,.12,4.5,C.bronze,O);
 // Shared kitchen: original approved seating sets plus physical counter,
 // dry-storage shelves, copper cups and a useful shaded rest destination.
 for(const x of [368.5,375.5])box(x,Y+.32,243,2.5,.64,2.1,C.wood);
 box(379,Y+.60,239.2,1.2,1.2,3.2,C.stone);k.box(379,Y+1.27,239.2,1.35,.14,3.4,C.wood,O);
 for(let i=0;i<4;i++)k.cyl(379,Y+1.48,238.1+i*.68,.19,.26,.29,C.bronze,{seg:10,flat:true});
 box(384,Y+.46,244,1.5,.92,1.2,C.deep);
 // A modest, distinctive harbour marker overlooks the actual lagoon.
 k.cyl(356,Y+6.25,240.5,1.3,2.4,12.5,C.porcelain,{seg:14,flat:true});
 box(356,Y+5.0,240.5,2.2,10,2.2,C.deep);
 for(let h of [3.4,6.4,9.4])k.tor(356,Y+h,240.5,1.9,.12,C.blue,{rx:Math.PI/2,seg:24,rs:5});
 k.sph(356,Y+12.6,240.5,4,2.6,4,C.green,O);k.tor(356,Y+12.7,240.5,2,.13,C.bronze,{rx:Math.PI/2,seg:20,rs:4});
 outer.cyl(356,Y+6.4,240.5,1.3,2.4,12.8,C.porcelain,{seg:10,flat:true});
 outer.sph(356,Y+12.6,240.5,4,2.6,4,C.green,O);
 // Native garden/bench assemblies outside all courtyard sightlines.
 for(const [x,z] of [[358,217],[362,239],[389,232],[335,218],[340,238]]){
  box(x,Y+.30,z,3.1,.60,2.0,C.stone);
  for(let i=0;i<7;i++){const a=i*2.39996,r=.22+(i%3)*.39;
   k.wedge(x+Math.cos(a)*r,Y+.94+(i%2)*.3,z+Math.sin(a)*r,.66,.21,1.62,.25,.68,i%2?C.plant:0x8daa6c,{ry:a,rx:-.50,flat:true});}
 }
 for(const [x,z] of [[356,206],[362,213],[369,211],[360,232],[381,232],[390,241]]){
  box(x,Y+.36,z,.8,.72,.8,C.deep);k.cyl(x,Y+1.8,z,.13,.24,3.5,C.stone,{seg:8,flat:true});
  k.sph(x,Y+3.6,z,.82,.55,.82,C.glass,{glow:.68});
 }
 // Low coastal rail and seated viewing alcove on the safe, landward rim.
 for(let i=0;i<7;i++){const x=337+i*5.6,z=249-i*.55;box(x,Y+.46,z,.47,.92,.47,C.stone);if(i<6)k.box(x+2.8,Y+.98,z-.28,5.7,.14,.24,C.blue,{ry:.098,flat:true});}
 const detail=k.build({cast:false,receive:true,mat:mineral,staticBuffers:true,pack:true}),far=outer.build({cast:false,receive:false,mat:mineral,staticBuffers:true,pack:true});
 detail.name='Pelagic Terrace glazed reef settlement and working interiors';far.name='Pelagic Terrace coastal silhouette';
 const group=new THREE.Group();group.add(detail,far);far.visible=false;
 return{group,update(cam){const d=cam?Math.hypot(cam.x-REEF_VILLAGE.x,cam.z-REEF_VILLAGE.z):0;detail.visible=d<430;far.visible=d>=430&&d<950;},detail,far};
}
