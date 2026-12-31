// Emberstrand Harbour's architecture: basalt tide courses, pale ash-lime
// walls, arcaded loggias facing one promenade, copper-green vaults and a
// lantern dome that can be steered for from the water. Original forms built
// from the shared Kit; the walls that are drawn are the walls that collide.
import {THREE,Kit} from './core.js';
import {HARBOUR,QUAY,ROOMS,PROMENADE_Z,BEACONS,VENTS,REEF_FRAMES,CARGO,doorOf} from './elyndra-harbour-data.js';
import {groundHeight} from './elyndra-data.js';
const C={lime:0xddd3bd,shade:0xb9ad97,basalt:0x453c42,dark:0x2a272e,copper:0x4f8a79,verdigris:0x6fae97,rust:0x9c5a3c,amber:0xf4b267,wood:0x80603f,cloth:0xb4533f,linen:0xe7dcc2,glass:0x86b9b6,green:0x5d8a5c,paper:0xefe6cc,brass:0xc7a15e};
const F={flat:true};

// One canvas holds every sign, so the harbour's lettering costs one draw.
const SIGNS=[...Object.values(ROOMS).map(r=>r.sign),'EMBERSTRAND HARBOUR'];
function signAtlas(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=64*SIGNS.length;
 const c=canvas.getContext('2d');
 SIGNS.forEach((t,i)=>{c.fillStyle='#2a272e';c.fillRect(0,i*64,512,64);c.fillStyle='#c7a15e';c.fillRect(0,i*64+3,512,3);c.fillRect(0,i*64+58,512,3);
  c.fillStyle='#f3e9cf';c.font='600 36px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,256,i*64+33,488);});
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
}
function signMesh(owned){
 const map=signAtlas(),mat=new THREE.MeshBasicMaterial({map});owned.add(map);owned.add(mat);
 const pos=[],uv=[],n=SIGNS.length;
 // A quad centred on (x,y,z), readable from the direction (nx,nz).
 const quad=(i,x,y,z,w,h,nx,nz)=>{
  const rx=nz,rz=-nx,p=(s,t)=>[x+rx*s*w/2,y+t*h/2,z+rz*s*w/2],v0=1-(i+1)/n,v1=1-i/n;
  for(const [s,t,u,v] of [[-1,-1,0,v0],[1,-1,1,v0],[1,1,1,v1],[-1,-1,0,v0],[1,1,1,v1],[-1,1,0,v1]]){pos.push(...p(s,t));uv.push(u,v);}
 };
 // Signboards hang under each loggia lintel, clear of heads and the canopy.
 Object.values(ROOMS).forEach((r,i)=>{const [x,z]=doorOf(r);quad(i,x,HARBOUR.y+3.04,z+r.face*2.6,4.8,.6,0,r.face);});
 quad(n-1,QUAY.x0+.52,HARBOUR.y+4.45,PROMENADE_Z-3,8,1,-1,0);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
 const m=new THREE.Mesh(g,mat);m.name='Emberstrand painted signs';return m;
}

export function buildHarbour(mineral,boxes,owned){
 const Y=HARBOUR.y,k=new Kit(),far=new Kit(),group=new THREE.Group();group.name='Emberstrand Harbour';
 const solid=(x,y,z,w,h,d)=>boxes.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});
 const box=(x,y,z,w,h,d,c,hard=true)=>{k.box(x,y,z,w,h,d,c,F);if(hard)solid(x,y,z,w,h,d);};
 const lamp=(x,z,h=3.1)=>{k.cyl(x,Y+h/2,z,.09,.16,h,C.dark,{seg:6,flat:true});solid(x,Y+h/2,z,.3,h,.3);k.box(x,Y+h+.22,z,.42,.46,.42,C.amber,{glow:1.2});k.taper(x,Y+h+.62,z,.72,.34,.72,.1,.1,C.copper,F);};

 // ---- quay, promenade and rails
 // Paving layers step by at least 2.5cm so none of them flicker at range.
 box((QUAY.x0+QUAY.x1)/2,Y-.04,(QUAY.z0+QUAY.z1)/2,QUAY.x1-QUAY.x0-.1,.12,QUAY.z1-QUAY.z0-.1,C.shade,false);
 k.box((QUAY.x0+QUAY.x1)/2,Y+.045,PROMENADE_Z,QUAY.x1-QUAY.x0-2,.02,7,C.lime,F);
 for(const s of [-1,1])k.box((QUAY.x0+QUAY.x1)/2,Y+.048,PROMENADE_Z+s*3.7,QUAY.x1-QUAY.x0-2,.02,.35,C.rust,F);
 for(let x=QUAY.x0+6;x<QUAY.x1-4;x+=8)k.box(x,Y+.072,PROMENADE_Z,.3,.02,6.6,C.basalt,F);
 const rail=(x,z,w,d)=>{box(x,Y+.38,z,w,.76,d,C.basalt);k.box(x,Y+.86,z,w+.1,.18,d+.1,C.lime,F);};
 rail((QUAY.x0+QUAY.x1)/2,QUAY.z0+.25,QUAY.x1-QUAY.x0,.5);rail((QUAY.x0+QUAY.x1)/2,QUAY.z1-.25,QUAY.x1-QUAY.x0,.5);
 rail(QUAY.x1-.25,(QUAY.z0+QUAY.z1)/2,.5,QUAY.z1-QUAY.z0-1);
 rail(QUAY.x0+.25,(QUAY.z0+796)/2,.5,796-QUAY.z0);rail(QUAY.x0+.25,(815+QUAY.z1)/2,.5,QUAY.z1-815);
 // Tide wall courses fall into the water below the rails.
 for(const [x,z,w,d] of [[(QUAY.x0+QUAY.x1)/2,QUAY.z0-.2,QUAY.x1-QUAY.x0,.6],[(QUAY.x0+QUAY.x1)/2,QUAY.z1+.2,QUAY.x1-QUAY.x0,.6],[QUAY.x1+.2,(QUAY.z0+QUAY.z1)/2,.6,QUAY.z1-QUAY.z0]]){
  k.box(x,Y-2.6,z,w,5.2,d,C.basalt,F);k.box(x,Y-1.3,z,w+.1,.14,d+.1,C.shade,F);k.box(x,Y-2.9,z,w+.1,.14,d+.1,C.shade,F);}
 // West gate: two piers and the harbour's name over the causeway.
 for(const z of [797,815]){box(QUAY.x0+.7,Y+2.2,z,1.5,4.4,1.5,C.basalt);k.taper(QUAY.x0+.7,Y+4.8,z,1.9,.8,1.9,.3,.3,C.copper,F);}
 k.box(QUAY.x0+.7,Y+4.45,PROMENADE_Z-3,.3,1.2,8.6,C.wood,F);k.box(QUAY.x0+.7,Y+5.2,PROMENADE_Z,.5,.34,19,C.lime,F);
 // Lamps stand between the doors, never in front of one.
 for(const x of [-565,-537,-505])lamp(x,PROMENADE_Z-4.4);
 for(const x of [-565,-543,-521,-500])lamp(x,PROMENADE_Z+4.4);

 // ---- rooms: open door on the promenade, loggia in front, curved roof
 for(const r of Object.values(ROOMS)){
  const {x,z,w,d,h,face}=r,front=z+face*d/2,back=z-face*d/2,gap=5.2,side=(w-gap)/2;
  box(x,Y+.005,z,w,.09,d,C.linen,false);
  box(x,Y+h/2,back-face*-.25,w,h,.5,C.lime);
  for(const s of [-1,1]){
   box(x+s*(w/2-.25),Y+h/2,z,.5,h,d-.9,C.lime);
   box(x+s*(gap/2+side/2),Y+h/2,front-face*.25,side,h,.5,C.lime);
   // Basalt tide course, deep windows and copper hoods.
   k.box(x+s*(w/2+.02),Y+.5,z,.08,1,d,C.basalt,F);
   k.box(x+s*(gap/2+side/2),Y+.5,front+face*.02,side,1,.08,C.basalt,F);
   for(const t of [-.26,.2]){k.box(x+s*(w/2+.05),Y+2.5,z+t*d,.1,1.8,1.9,C.glass,{glow:.28});k.box(x+s*(w/2+.22),Y+3.55,z+t*d,.5,.14,2.3,C.copper,F);k.box(x+s*(w/2+.14),Y+1.52,z+t*d,.34,.16,2.2,C.shade,F);}
   k.box(x+s*(gap/2+side/2),Y+2.4,front+face*.05,Math.max(1.4,side-2.2),1.6,.1,C.glass,{glow:.3});
   // Loggia columns stand clear of the door line.
   for(const cx of [x+s*(gap/2+.45),x+s*(w/2-.5)]){const cz=front+face*2.3;k.cyl(cx,Y+1.6,cz,.2,.3,3.2,C.lime,{seg:8,flat:true});solid(cx,Y+1.6,cz,.55,3.2,.55);k.box(cx,Y+3.28,cz,.7,.18,.7,C.shade,F);}
  }
  k.box(x,Y+h-.35,front-face*.25,gap,.7,.54,C.shade,F);
  k.tor(x,Y+h-.7,front+face*.04,gap/2,.16,C.rust,{arc:Math.PI,seg:16,rs:4,flat:true});
  k.box(x,Y+3.5,front+face*2.3,w-.2,.26,.5,C.lime,F);
  k.box(x,Y+3.72,front+face*1.25,w+.2,.14,2.7,C.copper,{rx:face*.09,flat:true});
  // Ribbed vault: overlapping copper panels on an elliptical curve.
  const rise=r.id==='hall'?2.2:1.7,pt=a=>[x+Math.cos(a)*(w/2+.2),Y+h+Math.sin(a)*rise];
  for(let j=0;j<10;j++){const a=pt(j*Math.PI/10),b=pt((j+1)*Math.PI/10),L=Math.hypot(b[0]-a[0],b[1]-a[1]),rz=Math.atan2(a[1]-b[1],a[0]-b[0]);
   k.box((a[0]+b[0])/2,(a[1]+b[1])/2,z,L+.08,.2,d+.5,j%3===1?C.verdigris:C.copper,{rz,flat:true});
   for(const e of [-1,0,1])k.box((a[0]+b[0])/2,(a[1]+b[1])/2+.14,z+e*(d/2),L+.1,.14,.22,C.brass,{rz,flat:true});}
  // Gable infill under the arch at both ends.
  for(const end of [front-face*.25,back+face*.25])for(let j=1;j<=3;j++){const t=j/4,half=(w/2)*Math.sqrt(1-t*t);k.box(x,Y+h+rise*(t-.125),end,half*2,rise*.26,.3,C.lime,F);}
  k.box(x,Y+h-.1,z,.5,.2,d*.7,C.amber,{glow:.55});
  far.box(x,Y+h/2,z,w,h,d,C.lime,F);far.taper(x,Y+h+rise/2,z,w+.4,rise,d,.45,1,C.copper,F);
 }

 // ---- Harbour Hall: lantern dome, harbourmaster's desk, notices, benches
 { const {x,z,h}=ROOMS.hall;
  k.cyl(x,Y+h+2.7,z,3,3.3,1.8,C.lime,{seg:12,flat:true});
  for(let i=0;i<8;i++){const a=i*Math.PI/4;k.box(x+Math.cos(a)*3.12,Y+h+2.8,z+Math.sin(a)*3.12,.5,1,.5,C.amber,{glow:.9});}
  k.sph(x,Y+h+3.7,z,6.4,3.6,6.4,C.copper,F);k.cyl(x,Y+h+6.2,z,.12,.3,1.8,C.brass,{seg:6,flat:true});k.sph(x,Y+h+7.2,z,.8,.8,.8,C.amber,{glow:1.4});
  far.sph(x,Y+h+3.7,z,6.4,3.6,6.4,C.copper,F);
  box(x,Y+.55,z-4.8,5.4,1.1,1.2,C.wood);k.box(x,Y+1.16,z-4.8,5.7,.12,1.45,C.brass,F);
  for(let i=0;i<4;i++)k.box(x-2+i*.9,Y+1.3,z-4.8,.55,.16,.8,[C.cloth,C.copper,C.paper,C.basalt][i],F);
  k.box(x,Y+2.9,z-6.42,8,2.4,.12,C.wood,F);
  for(let i=0;i<10;i++)k.box(x-3.2+(i%5)*1.6,Y+2.35+Math.floor(i/5)*1.05,z-6.33,1.05,.72,.06,i%3?C.paper:C.linen,{rz:((i%4)-1.5)*.05,flat:true});
  for(const s of [-1,1]){box(x+s*8.3,Y+.3,z,1,.6,8,C.basalt);k.box(x+s*8.3,Y+.68,z,1.1,.16,8.2,C.wood,F);k.box(x+s*9.3,Y+1.5,z,.3,1.1,7.6,C.cloth,F);}
 }
 // ---- Station: sample bench, instruments, heat chart and vent stacks
 { const {x,z,h,w}=ROOMS.station;
  box(x,Y+.52,z-4.9,8,1.04,1.3,C.basalt);k.box(x,Y+1.1,z-4.9,8.2,.12,1.5,C.lime,F);
  for(let i=0;i<9;i++){const vx=x-3.4+i*.85;k.cyl(vx,Y+1.4+(i%3)*.06,z-4.9,.12,.17,.5+(i%3)*.12,i%2?C.glass:C.verdigris,{seg:7,flat:true});k.cyl(vx,Y+1.72+(i%3)*.12,z-4.9,.06,.06,.14,C.brass,{seg:6,flat:true});}
  k.box(x,Y+3,z-6.42,9,2.3,.12,C.dark,F);
  for(let i=0;i<14;i++){const ht=.25+((i*5)%7)*.2;k.box(x-3.9+i*.6,Y+2.05+ht/2,z-6.33,.32,ht,.05,i===9?C.amber:C.glass,{glow:i===9?1:.4});}
  for(const s of [-1,1]){box(x+s*(w/2-1.8),Y+.5,z-.5,2,1,5.6,C.wood);
   for(let j=0;j<3;j++){const bz=z-2.4+j*1.9;k.box(x+s*(w/2-1.8),Y+1.2,bz,1.1,.4,1,C.shade,F);k.tor(x+s*(w/2-1.8),Y+1.55,bz,.34,.06,C.brass,{rx:Math.PI/2,seg:12,rs:4,flat:true});}
   // The radio's pale calibration mat provides readable contrast on the west bench.
   if(s===-1)k.box(x+s*(w/2-1.8),Y+1.011,z-1.45,.72,.022,.86,C.linen,F);
   // Heat chimneys cap the roof: the station is warmed from the shore.
   const cx=x+s*(w*.3);k.cyl(cx,Y+h+2.6,z-3,.55,.75,3.2,C.basalt,{seg:8,flat:true});k.cyl(cx,Y+h+4.35,z-3,.8,.55,.35,C.rust,{seg:8,flat:true});
   far.cyl(cx,Y+h+2.6,z-3,.55,.75,3.2,C.basalt,{seg:5,flat:true});}
 }
 // ---- Chandlery: counter, shelving, coiled line and casks
 { const {x,z,w}=ROOMS.chandlery;
  box(x,Y+.55,z+4.4,6,1.1,1,C.wood);k.box(x,Y+1.16,z+4.4,6.3,.12,1.2,C.lime,F);
  for(let i=0;i<5;i++)k.cyl(x-2+i,Y+1.42,z+4.4,.18,.2,.4,[C.cloth,C.brass,C.glass,C.rust,C.copper][i],{seg:8,flat:true});
  for(const s of [-1,1]){const sx=x+s*(w/2-1.1);box(sx,Y+1.4,z+.5,1.2,2.8,7,C.basalt);
   for(let j=0;j<3;j++)for(let i=0;i<4;i++)k.box(sx-s*.68,Y+.55+j*.9,z-2+i*1.7,.35,.55,1.1,[C.linen,C.rust,C.verdigris][(i+j)%3],F);
   k.tor(sx-s*.2,Y+2.96,z-1.5,.55,.14,C.brass,{rx:Math.PI/2,seg:14,rs:5,flat:true});}
  for(const [dx,dz] of [[-4.6,4.4],[4.6,4.4]]){k.cyl(x+dx,Y+.65,z+dz,.55,.55,1.3,C.wood,{seg:10,flat:true});solid(x+dx,Y+.65,z+dz,1.1,1.3,1.1);for(const t of [.3,1])k.tor(x+dx,Y+t,z+dz,.57,.05,C.dark,{rx:Math.PI/2,seg:12,rs:4,flat:true});}
 }
 // ---- Tea house: low tables, cushions, hearth and hanging lanterns
 { const {x,z,w,h}=ROOMS.tea;
  box(x,Y+.55,z+4.5,5.4,1.1,.9,C.basalt);k.box(x,Y+1.16,z+4.5,5.7,.12,1.1,C.wood,F);
  k.sph(x-1.6,Y+1.5,z+4.5,.7,.62,.7,C.brass,F);k.cyl(x-1.22,Y+1.6,z+4.5,.05,.09,.45,C.brass,{seg:6,rz:-.7,flat:true});
  for(let i=0;i<4;i++)k.cyl(x+i*.55,Y+1.32,z+4.5,.14,.1,.18,C.linen,{seg:8,flat:true});
  for(const s of [-1,1])for(const t of [-2.6,1.4]){const tx=x+s*(w/2-3),tz=z+t;box(tx,Y+.3,tz,2,.6,1.6,C.wood);k.box(tx,Y+.66,tz,2.2,.12,1.8,C.linen,F);
   // The western table receives the native tea service over a dark woven mat.
   if(s===-1&&t===-2.6)k.box(tx,Y+.731,tz,1.6,.022,.92,C.copper,F);
   for(const c of [-1,1])k.cyl(tx+c*1.55,Y+.16,tz,.45,.5,.28,c>0?C.cloth:C.copper,{seg:9,flat:true});
   k.cyl(tx,Y+h-.7,tz,.02,.02,1.4,C.dark,{seg:4,flat:true});k.sph(tx,Y+h-1.55,tz,.6,.5,.6,C.amber,{glow:1});}
 }
 // ---- Strand Loft: the lettable room
 { const {x,z,w}=ROOMS.loft;
  box(x-w/2+2.2,Y+.35,z+2.6,2.4,.7,4,C.wood);k.box(x-w/2+2.2,Y+.8,z+2.6,2.2,.2,3.8,C.linen,F);k.box(x-w/2+2.2,Y+1,z+4,1.6,.24,.7,C.cloth,F);
  box(x+w/2-1.8,Y+.5,z+3,1.6,1,2.8,C.basalt);k.box(x+w/2-1.8,Y+1.08,z+3,1.75,.14,2.95,C.brass,F);
  box(x+w/2-2.4,Y+.45,z-2.4,2,.9,2,C.wood);k.box(x+w/2-2.4,Y+.96,z-2.4,2.3,.12,2.3,C.lime,F);k.cyl(x+w/2-2.4,Y+1.2,z-2.4,.16,.2,.34,C.glass,{seg:8,flat:true});
  k.box(x,Y+2.6,z+5.96,3.4,1.9,.1,C.glass,{glow:.45});for(const s of [-1,0,1])k.box(x+s*1.7,Y+2.6,z+5.9,.12,2,.12,C.dark,F);
 }

 // ---- mole beacon with old tide marks, nursery frames, vent stones, cargo
 { const x=-491.4,z=PROMENADE_Z;
  k.cyl(x,Y+3.4,z,.8,1.25,6.8,C.lime,{seg:10,flat:true});solid(x,Y+3.4,z,2,6.8,2);
  for(const t of [1.1,1.9,3.4])k.tor(x,Y+t,z,1.24-t*.064,.07,t===3.4?C.rust:C.basalt,{rx:Math.PI/2,seg:18,rs:4,flat:true});
  k.cyl(x,Y+7.3,z,.9,.9,1,C.amber,{glow:1.5,seg:8});k.taper(x,Y+8.25,z,2.4,.9,2.4,.15,.15,C.copper,F);
  far.cyl(x,Y+3.6,z,.8,1.25,7.2,C.lime,{seg:5,flat:true});far.box(x,Y+7.6,z,1.8,1.2,1.8,C.amber,F);
 }
 // Raised seawater basins where young reef is reared before planting out.
 for(const q of REEF_FRAMES){const [,,z]=q.at,x=q.at[0]+2.2;
  box(x,Y+.34,z,1.8,.68,2.6,C.basalt);k.box(x,Y+.73,z,1.6,.06,2.4,C.glass,{glow:.22});
  for(const s of [-1,1]){k.box(x+s*.92,Y+.78,z,.16,.16,2.76,C.brass,F);k.box(x,Y+.78,z+s*1.32,1.68,.16,.16,C.brass,F);}
  for(let i=0;i<9;i++){const a=i*2.39996,d=.15+(i%3)*.27;k.wedge(x+Math.cos(a)*d,Y+1,z+Math.sin(a)*d*1.5,.16,.3,.6,.2,.4,[C.green,C.verdigris,C.rust][i%3],{ry:a,rx:-1.1,flat:true});}
 }
 for(const v of VENTS){const [x,y,z]=v.at;
  for(let i=0;i<6;i++){const a=i*Math.PI/3;k.taper(x+Math.cos(a)*.95,y+.18,z+Math.sin(a)*.95,.62,.4,.5,.55,.55,i%2?C.basalt:C.dark,{ry:-a,flat:true});}
  k.cyl(x,y+.06,z,.55,.62,.1,C.rust,{seg:9,glow:.75});
 }
 // Each delivery desk is a small lectern at a real destination.
 for(const c of Object.values(CARGO)){const [x,y,z]=c.at;
  box(x+1.7,y+.5,z,.8,1,1.1,C.basalt);k.box(x+1.7,y+1.08,z,1,.16,1.3,C.brass,F);k.box(x+1.7,y+1.24,z,.6,.16,.7,C.paper,F);
  k.cyl(x+1.7,y+2,z+.4,.04,.05,1.6,C.dark,{seg:5,flat:true});k.box(x+1.7,y+2.9,z+.4,.34,.34,.34,C.amber,{glow:1});
 }

 const detail=k.build({cast:false,receive:true,mat:mineral,staticBuffers:true,pack:true});detail.name='Emberstrand quay, halls and furnished rooms';
 const signs=signMesh(owned);detail.add(signs);
 const distant=far.build({cast:false,receive:false,mat:mineral,staticBuffers:true,pack:true});distant.name='Emberstrand coastal silhouette';
 group.add(detail,distant);
 // The two walking beacons beyond the quay keep their own small batches.
 const posts=BEACONS.filter(b=>b.id!=='mole').map(b=>{
  const p=new Kit(),x=b.at[0]+1.7,z=b.at[2],y=groundHeight(x,z);
  p.taper(x,y+.4,z,1.2,.8,1.2,.7,.7,C.basalt,F);p.cyl(x,y+2,z,.12,.18,2.6,C.lime,{seg:7,flat:true});p.box(x,y+3.5,z,.55,.55,.55,C.amber,{glow:1.3});p.taper(x,y+4,z,.9,.45,.9,.12,.12,C.copper,F);
  solid(x,y+1.9,z,1,3.8,1);
  const mesh=p.build({cast:false,receive:false,mat:mineral,staticBuffers:true,pack:true});mesh.name=b.name;group.add(mesh);return{mesh,x,z};
 });
 distant.visible=false;
 function update(cam){
  const d=cam?Math.hypot(cam.x-HARBOUR.x,cam.z-HARBOUR.z):0;
  detail.visible=d<230;distant.visible=d>=230&&d<620;
  for(const p of posts)p.mesh.visible=!cam||Math.hypot(cam.x-p.x,cam.z-p.z)<200;
 }
 return{group,detail,distant,update};
}
