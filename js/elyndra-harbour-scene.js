// Emberstrand Harbour's architecture: basalt tide courses, pale ash-lime
// walls, arcaded loggias facing one promenade, copper-green vaults and a
// lantern dome that can be steered for from the water. Original forms built
// from the shared Kit; the walls that are drawn are the walls that collide.
import {THREE,Kit,G} from './core.js';
import {addDisplay} from './live-displays.js';
import {HARBOUR_HEAT_DISPLAY,harbourHeatPage} from './elyndra-harbour-display.js';
import {HARBOUR,QUAY,ROOMS,PROMENADE_Z,BEACONS,VENTS,REEF_FRAMES,CARGO,doorOf} from './elyndra-harbour-data.js';
import {groundHeight} from './elyndra-data.js';
const C={lime:0xddd3bd,shade:0xb9ad97,basalt:0x6f6367,dark:0x454049,copper:0x4f8a79,verdigris:0x6fae97,rust:0x9c5a3c,amber:0xf4b267,wood:0x80603f,cloth:0xb4533f,linen:0xe7dcc2,glass:0x86b9b6,sky:0xbfe0dc,floor:0xc9bda3,slate:0x8d8a8c,plank:0x9c7a54,green:0x5d8a5c,paper:0xefe6cc,brass:0xc7a15e};
const F={flat:true};

// One canvas holds every sign, so the harbour's lettering costs one draw.
const SIGNS=[...Object.values(ROOMS).map(r=>r.sign),'PUBLIC FERRY','EMBERSTRAND HARBOUR','REEF NURSERY','VENT SURVEY · READINGS AT BENCH'];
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
 quad(SIGNS.indexOf('EMBERSTRAND HARBOUR'),QUAY.x0+.52,HARBOUR.y+4.45,PROMENADE_Z-3,8,1,-1,0);quad(SIGNS.indexOf('EMBERSTRAND HARBOUR'),QUAY.x0+.88,HARBOUR.y+4.45,PROMENADE_Z-3,8,1,1,0);
 for(const s of [-1,1])quad(SIGNS.indexOf('PUBLIC FERRY'),QUAY.x1-.25+s*.2,HARBOUR.y+3.05,PROMENADE_Z,4.6,.55,s,0);
 quad(SIGNS.indexOf('REEF NURSERY'),REEF_FRAMES[1].at[0]+2.08,HARBOUR.y+2.05,REEF_FRAMES[1].at[2]-2.6,2.6,.45,-1,0);
 // Truthful standby label shares this existing sign atlas and is covered only
 // by the slightly-forward live screen when its shared atlas cell is active.
 quad(SIGNS.indexOf('VENT SURVEY · READINGS AT BENCH'),ROOMS.station.x,HARBOUR.y+3,ROOMS.station.z-6.345,8.2,.72,0,1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
 const m=new THREE.Mesh(g,mat);m.name='Emberstrand painted signs';return m;
}

// A solid gable under a vault: the roof's own cross-section, extruded.
function gable(curve,base,z,depth){
 const v=[],front=z+depth/2,back=z-depth/2,n=curve.length-1,mid=(curve[0][0]+curve[n][0])/2;
 for(let i=0;i<n;i++){const [ax,ay]=curve[i],[bx,by]=curve[i+1];
  v.push(mid,base,front,ax,ay,front,bx,by,front, mid,base,back,bx,by,back,ax,ay,back, ax,ay,front,ax,ay,back,bx,by,back, ax,ay,front,bx,by,back,bx,by,front);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return g;
}

export function buildHarbour(mineral,boxes,owned){
 const Y=HARBOUR.y,k=new Kit(),far=new Kit(),group=new THREE.Group();group.name='Emberstrand Harbour';
 const solid=(x,y,z,w,h,d)=>boxes.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2});
 const box=(x,y,z,w,h,d,c,hard=true)=>{k.box(x,y,z,w,h,d,c,F);if(hard)solid(x,y,z,w,h,d);};
 const lamp=(x,z,h=3.1)=>{k.cyl(x,Y+h/2,z,.09,.16,h,C.dark,{seg:6,flat:true});solid(x,Y+h/2,z,.3,h,.3);k.box(x,Y+h+.22,z,.42,.46,.42,C.amber,{glow:1.2});k.taper(x,Y+h+.62,z,.72,.34,.72,.1,.1,C.copper,F);};

 const tin=(x,y,z,c)=>{k.cyl(x,y+.18,z,.15,.15,.36,c,{seg:7,flat:true});k.cyl(x,y+.18,z,.158,.158,.13,C.paper,{seg:7,flat:true});k.box(x,y+.39,z,.17,.06,.17,C.brass,{ry:.78,flat:true});};
 const kettle=(x,y,z)=>{k.cyl(x,y+.05,z,.2,.17,.1,C.dark,{seg:10,flat:true});k.cyl(x,y+.2,z,.27,.22,.22,C.brass,{seg:10,flat:true});k.cyl(x,y+.38,z,.14,.27,.14,C.brass,{seg:10,flat:true});k.cyl(x,y+.49,z,.05,.07,.1,C.dark,{seg:8,flat:true});k.cyl(x+.33,y+.27,z,.035,.07,.34,C.brass,{seg:8,rz:-.9,flat:true});k.tor(x,y+.4,z,.22,.025,C.dark,{arc:Math.PI,seg:12,rs:5,flat:true});};
 // Framed panels on the customer face of a counter.
 const panels=(x,z,w,n)=>{const step=w/n;for(let i=0;i<n;i++){const px=x-w/2+step*(i+.5);k.box(px,Y+.55,z,step-.24,.7,.05,C.plank,F);k.box(px,Y+.55,z+.03,step-.5,.44,.04,C.wood,F);}k.box(x,Y+.08,z+.02,w+.1,.16,.08,C.dark,F);};
 const cup=(x,y,z)=>{k.cyl(x,y+.015,z,.13,.13,.03,C.copper,{seg:10,flat:true});k.cyl(x,y+.11,z,.1,.07,.16,C.paper,{seg:10,flat:true});};
 // ---- quay, promenade and rails
 // Paving layers step by at least 2.5cm so none of them flicker at range.
 box((QUAY.x0+QUAY.x1)/2,Y-.04,(QUAY.z0+QUAY.z1)/2,QUAY.x1-QUAY.x0-.1,.12,QUAY.z1-QUAY.z0-.1,C.shade,false);
 k.box((QUAY.x0+QUAY.x1)/2,Y+.045,PROMENADE_Z,QUAY.x1-QUAY.x0-2,.02,7,C.lime,F);
 for(const s of [-1,1])k.box((QUAY.x0+QUAY.x1)/2,Y+.048,PROMENADE_Z+s*3.7,QUAY.x1-QUAY.x0-2,.02,.35,C.rust,F);
 for(let x=QUAY.x0+6;x<QUAY.x1-4;x+=8)k.box(x,Y+.072,PROMENADE_Z,.3,.02,6.6,C.basalt,F);
 const rail=(x,z,w,d)=>{box(x,Y+.38,z,w,.76,d,C.basalt);k.box(x,Y+.86,z,w+.1,.18,d+.1,C.lime,F);
  // Block joints along the parapet.
  const along=w>d,n=Math.floor((along?w:d)/2.4);for(let i=1;i<n;i++){const o=-(along?w:d)/2+i*(along?w:d)/n;k.box(x+(along?o:0),Y+.4,z+(along?0:o),along?.09:w+.06,.7,along?d+.06:.09,C.shade,F);}};
 rail((QUAY.x0+QUAY.x1)/2,QUAY.z0+.25,QUAY.x1-QUAY.x0,.5);rail((QUAY.x0+QUAY.x1)/2,QUAY.z1-.25,QUAY.x1-QUAY.x0,.5);
 // The arch posts fill the ends of these two runs flush, so nothing protrudes to climb.
 rail(QUAY.x1-.25,(QUAY.z0+.5+799.4)/2,.5,799.4-QUAY.z0-.5);rail(QUAY.x1-.25,(812.6+QUAY.z1-.5)/2,.5,QUAY.z1-.5-812.6);
 rail(QUAY.x0+.25,(QUAY.z0+796)/2,.5,796-QUAY.z0);rail(QUAY.x0+.25,(815+QUAY.z1)/2,.5,QUAY.z1-815);
 // Tide wall courses fall into the water below the rails.
 for(const [x,z,w,d] of [[(QUAY.x0+QUAY.x1)/2,QUAY.z0-.2,QUAY.x1-QUAY.x0,.6],[(QUAY.x0+QUAY.x1)/2,QUAY.z1+.2,QUAY.x1-QUAY.x0,.6],[QUAY.x1+.2,(QUAY.z0+QUAY.z1)/2,.6,QUAY.z1-QUAY.z0]]){
  k.box(x,Y-2.6,z,w,5.2,d,C.basalt,F);k.box(x,Y-1.3,z,w+.1,.14,d+.1,C.shade,F);k.box(x,Y-2.9,z,w+.1,.14,d+.1,C.shade,F);}
 // The promenade carries on through the gate, ending where the causeway starts to climb.
 k.box(QUAY.x0-3,Y+.045,PROMENADE_Z-3,6,.02,7,C.lime,F);for(const s of [-1,1])k.box(QUAY.x0-3,Y+.075,PROMENADE_Z-3+s*3.7,6,.02,.35,C.rust,F);
 k.box(QUAY.x0-6.2,Y+.07,PROMENADE_Z-3,.4,.05,7.75,C.shade,F);
 // West gate: two piers and the harbour's name over the causeway.
 for(const z of [797,815]){box(QUAY.x0+.75,Y+2.2,z,1.5,4.4,1.5,C.basalt);for(const h of [.3,1.4,2.5,3.6,4.35])k.box(QUAY.x0+.7,Y+h,z,1.66,.14,1.66,C.shade,F);k.taper(QUAY.x0+.7,Y+4.8,z,1.9,.8,1.9,.3,.3,C.copper,F);}
 k.box(QUAY.x0+.7,Y+4.45,PROMENADE_Z-3,.3,1.2,8.6,C.wood,F);k.box(QUAY.x0+.7,Y+5.2,PROMENADE_Z,.5,.34,19,C.lime,F);
 // ---- East landing: the public ferry berths off a timber pier.
 {const x0=QUAY.x1-.5,x1=QUAY.x1+8,cx=(x0+x1)/2,w=x1-x0,z=PROMENADE_Z,fx=x1+2.55;
  solid(cx,Y-.25,z,w,.5,9);k.box(cx,Y-.28,z,w,.5,9,C.wood,F);/* timber sits below the planks */for(let px=x0+.75;px<x1;px+=1.4)k.box(px,Y+.03,z,1.3,.03,8.8,C.plank,F);
  for(const px of [x0+2.5,x1-.6])for(const s of [-1,1])k.cyl(px,Y-4,z+s*4,.3,.36,7.5,C.basalt,{seg:6,flat:true});
  const fence=(x,zz,fw,fd)=>{solid(x,Y+.55,zz,fw,1.1,fd);const along=fw>fd,L=along?fw:fd,n=Math.round(L/2.2);
   for(let i=0;i<=n;i++){const o=-L/2+i*L/n;k.box(x+(along?o:0),Y+.55,zz+(along?0:o),.16,1.1,.16,C.wood,F);}
   for(const h of [.62,1.08])k.box(x,Y+h,zz,along?fw:.1,.09,along?.1:fd,C.brass,F);};
  fence(cx+.2,z-4.4,w-.4,.2);fence(cx+.2,z+4.4,w-.4,.2);fence(x1-.1,z,.2,8.6);
  for(const s of [-1,1]){k.cyl(x1-.9,Y+.3,z+s*2.8,.16,.22,.6,C.dark,{seg:8,flat:true});k.cyl(x1-.9,Y+.64,z+s*2.8,.28,.2,.12,C.dark,{seg:8,flat:true});solid(x1-.9,Y+.35,z+s*2.8,.5,.7,.5);
   k.tor(x1-2,Y+.1,z+s*3.3,.45,.09,C.cloth,{rx:Math.PI/2,seg:10,rs:3,flat:true});}
  box(x0+2,Y+.4,z-3.4,1.1,.8,1.1,C.plank);box(x0+3.2,Y+.3,z-3.5,.9,.6,.9,C.wood);
  // Arch over the pier entrance carries the ferry sign.
  for(const s of [-1,1]){box(QUAY.x1-.25,Y+1.9,z+s*6.3,.5,3.8,.6,C.basalt);k.taper(QUAY.x1-.25,Y+4.05,z+s*6.3,.85,.5,.85,.2,.2,C.copper,F);}
  k.box(QUAY.x1-.25,Y+3.62,z,.34,.26,12,C.wood,F);for(const s of [-1,1])k.box(QUAY.x1-.25,Y+3.4,z+s*2.3,.1,.3,.1,C.dark,F);
  // The ferry itself, alongside the pier head: hull, wheelhouse, benches, gangway.
  k.box(fx,1.6,z,4.4,4,11,C.basalt,F);k.wedge(fx,1.6,z-6.6,4.4,4,2.2,.15,1,C.basalt,F);k.wedge(fx,1.6,z+6.3,4.4,4,1.6,.55,1,C.basalt,{ry:Math.PI,flat:true});
  k.box(fx,.6,z,4.55,.3,11.05,C.rust,F);k.box(fx,3.66,z,4.7,.12,11.1,C.plank,F);solid(fx,1.7,z,4.7,4.2,14);
  k.box(fx+.3,4.9,z+2.6,3,2.4,4,C.lime,F);k.box(fx+.3,5.25,z+2.6,3.08,.9,3.4,C.glass,{glow:.3});k.box(fx+.3,5.25,z+2.6,2.3,.9,4.08,C.glass,{glow:.3});
  k.taper(fx+.3,6.35,z+2.6,3.5,.5,4.6,.6,.85,C.copper,F);k.cyl(fx+.3,7.1,z+3.6,.06,.08,1.2,C.brass,{seg:5,flat:true});k.box(fx+.3,7.75,z+3.6,.3,.3,.3,C.amber,{glow:1.2});
  for(const s of [-1,1]){k.box(fx+s*1.2,4.1,z-2.4,.6,.12,3.4,C.cloth,F);k.box(fx+s*1.2,3.9,z-2.4,.4,.36,3,C.wood,F);k.box(fx+s*2.25,4.3,z,.12,.12,11,C.brass,F);for(const e of [-5.4,-2.7,0,2.7,5.4])k.box(fx+s*2.25,4,z+e,.1,.6,.1,C.brass,F);}
  k.box(x1+.2,3.86,z,1.1,.1,1.5,C.wood,{rz:-.2,flat:true});
  far.box(cx,Y-.25,z,w,.5,9,C.plank,F);far.box(fx,1.6,z,4.6,4,13,C.basalt,F);far.box(fx+.3,4.9,z+2.6,3,2.4,4,C.lime,F);}
 // Lamps stand between the doors, never in front of one.
 for(const x of [-565,-537,-505])lamp(x,PROMENADE_Z-4.4);
 for(const x of [-565,-543,-521,-500])lamp(x,PROMENADE_Z+4.4);

 // Stone tiles or timber planks over each floor, a darker border and, in the
 // homely rooms, rugs. Joints stand 2.5cm proud so nothing flickers.
 const floor=({id,x,z,w,d})=>{
  const timber=id!=='hall'&&id!=='station',joint=timber?C.wood:C.slate,iw=w-1,idp=d-1;
  if(timber)for(let i=1;i<idp/.9;i++){const pz=z-idp/2+i*.9;k.box(x,Y+.07,pz,iw,.012,.045,joint,F);for(let q=-iw/2+1.5+(i%3);q<iw/2;q+=3.2)k.box(x+q,Y+.07,pz+.45,.045,.012,.86,joint,F);}
  else{for(let q=-iw/2+1.6;q<iw/2;q+=1.6)k.box(x+q,Y+.07,z,.05,.012,idp,joint,F);for(let q=-idp/2+1.6;q<idp/2;q+=1.6)k.box(x,Y+.07,z+q,iw,.012,.05,joint,F);}
  for(const s of [-1,1]){k.box(x+s*(iw/2-.2),Y+.084,z,.4,.012,idp,C.basalt,F);k.box(x,Y+.084,z+s*(idp/2-.2),iw-.8,.012,.4,C.basalt,F);}
 };
 const rug=(x,z,w,d,c)=>{k.box(x,Y+.1,z,w,.014,d,C.linen,F);k.box(x,Y+.128,z,w-.3,.014,d-.3,c,F);};
 // ---- rooms: open door on the promenade, loggia in front, curved roof
 for(const r of Object.values(ROOMS)){
  const {x,z,w,d,h,face}=r,front=z+face*d/2,back=z-face*d/2,gap=5.2,side=(w-gap)/2;
  box(x,Y+.005,z,w,.09,d,r.id==='hall'?C.floor:r.id==='station'?C.shade:C.plank,false);
  box(x,Y+h/2,back-face*-.25,w,h,.5,C.lime);
  for(const s of [-1,1]){
   box(x+s*(w/2-.25),Y+h/2,z,.5,h,d-.9,C.lime);
   for(const t of [-.26,.2]){const ix=x+s*(w/2-.53),iz=z+t*d;k.box(ix,Y+2.5,iz,.05,1.7,1.8,C.glass,{glow:.35});k.box(ix-s*.035,Y+3.02,iz,.02,.6,1.6,C.sky,{glow:.45});
    for(const o of [-.9,0,.9])k.box(ix-s*.06,Y+2.5,iz+o,.04,1.82,.09,C.wood,F);for(const o of [-.85,.15,.85])k.box(ix-s*.06,Y+2.5+o,iz,.04,.09,1.9,C.wood,F);k.box(ix-s*.1,Y+1.56,iz,.24,.12,2.1,C.shade,F);}
   k.box(x+s*(w/2-.52),Y+3.75,z,.06,.16,d-1.1,C.wood,F);
   box(x+s*(gap/2+side/2),Y+h/2,front-face*.25,side,h,.5,C.lime);
   // Basalt tide course, deep windows and copper hoods.
   k.box(x+s*(w/2+.02),Y+.5,z,.08,1,d,C.basalt,F);
   k.box(x+s*(gap/2+side/2),Y+.5,front+face*.02,side,1,.08,C.basalt,F);
   for(const t of [-.26,.2]){k.box(x+s*(w/2+.05),Y+2.5,z+t*d,.1,1.8,1.9,C.glass,{glow:.28});k.box(x+s*(w/2+.11),Y+3.02,z+t*d,.04,.7,1.7,C.sky,{glow:.4});k.box(x+s*(w/2+.15),Y+2.5,z+t*d,.05,1.8,.09,C.dark,F);k.box(x+s*(w/2+.15),Y+2.66,z+t*d,.05,.09,1.9,C.dark,F);k.box(x+s*(w/2+.22),Y+3.55,z+t*d,.5,.14,2.3,C.copper,F);k.box(x+s*(w/2+.14),Y+1.52,z+t*d,.34,.16,2.2,C.shade,F);}
   {const wx=x+s*(gap/2+side/2),ww=Math.max(1.4,side-2.2);k.box(wx,Y+2.4,front+face*.05,ww,1.6,.1,C.glass,{glow:.3});k.box(wx,Y+2.88,front+face*.11,ww-.2,.56,.04,C.sky,{glow:.4});
   for(let m=1;m<3;m++)k.box(wx-ww/2+m*ww/3,Y+2.4,front+face*.15,.09,1.6,.05,C.dark,F);k.box(wx,Y+2.55,front+face*.15,ww,.09,.05,C.dark,F);
   k.box(wx,Y+1.54,front+face*.14,ww+.3,.14,.3,C.shade,F);}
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
  // One gable per end, cut to the vault's own segments so no sky shows.
  const curve=[...Array(11)].map((_,j)=>pt(j*Math.PI/10));
  for(const end of [front-face*.25,back+face*.25])k.add(gable(curve,Y+h-.02,end,.5),C.lime,0,0,0,1,1,1,F);
  // A timber lining under the panels keeps the ceiling and its ribs readable.
  for(let j=0;j<10;j++){const a=curve[j],b=curve[j+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]),rz=Math.atan2(a[1]-b[1],a[0]-b[0]);
   let nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;if(nx*(x-mx)+ny*(Y+h-my)<0){nx=-nx;ny=-ny;}
   k.box(mx+nx*.17,my+ny*.17,z,L+.02,.06,d-1.1,j%2?C.plank:C.wood,{rz,glow:j%2?.4:.34});}
  k.box(x,Y+h-.1,z,.34,.26,d-1,C.wood,{glow:.5});
  for(const e of [-.28,0,.28])k.box(x,Y+h-.3,z+e*d,.46,.14,.46,C.amber,{glow:1});
  floor(r);
  far.box(x,Y+h/2,z,w,h,d,C.lime,F);far.taper(x,Y+h+rise/2,z,w+.4,rise,d,.45,1,C.copper,F);
  far.box(x,Y+.6,z,w+.5,1.2,d+.5,C.basalt,F);far.box(x,Y+3.5,front+face*2.3,w,.45,.7,C.lime,F);
  for(const s of [-1,1]){far.box(x+s*(w*.3),Y+2.4,front+face*.3,w*.22,1.6,.3,C.glass,F);far.box(x+s*(w/2+.3),Y+2.5,z,.3,1.7,d*.6,C.glass,F);}
 }

 // ---- Harbour Hall: lantern dome, harbourmaster's desk, notices, benches
 { const {x,z,h}=ROOMS.hall;
  k.cyl(x,Y+h+2.7,z,3,3.3,1.8,C.lime,{seg:12,flat:true});
  for(let i=0;i<8;i++){const a=i*Math.PI/4;k.box(x+Math.cos(a)*3.12,Y+h+2.8,z+Math.sin(a)*3.12,.5,1,.5,C.amber,{glow:.9});}
  k.sph(x,Y+h+3.7,z,6.4,3.6,6.4,C.copper,F);k.cyl(x,Y+h+6.2,z,.12,.3,1.8,C.brass,{seg:6,flat:true});k.sph(x,Y+h+7.2,z,.8,.8,.8,C.amber,{glow:1.4});
  far.sph(x,Y+h+3.7,z,6.4,3.6,6.4,C.copper,F);
  box(x,Y+.55,z-4.8,5.4,1.1,1.2,C.wood);k.box(x,Y+1.16,z-4.8,5.7,.12,1.45,C.brass,F);
  panels(x,z-4.18,5.4,5);
  for(let i=0;i<4;i++)k.box(x-2+i*.9,Y+1.3,z-4.8,.55,.16,.8,[C.cloth,C.copper,C.paper,C.basalt][i],F);
  k.box(x,Y+2.9,z-6.42,8,2.4,.12,C.wood,F);
  for(let i=0;i<10;i++)k.box(x-3.2+(i%5)*1.6,Y+2.35+Math.floor(i/5)*1.05,z-6.33,1.05,.72,.06,i%3?C.paper:C.linen,{rz:((i%4)-1.5)*.05,flat:true});
  for(const s of [-1,1]){solid(x+s*8.3,Y+.38,z,1,.76,8);
   for(const e of [-3.9,-1.3,1.3,3.9]){k.box(x+s*8.3,Y+.3,z+e,.95,.6,.16,C.wood,F);k.box(x+s*7.85,Y+.86,z+e,.14,.3,.14,C.wood,F);k.box(x+s*9.3,Y+.86,z+e,.18,.36,.18,C.wood,F);k.box(x+s*8.25,Y+1.02,z+e,.95,.1,.2,C.wood,F);}
   k.box(x+s*8.3,Y+.62,z,1.1,.12,8.2,C.plank,F);for(const e of [-2.6,0,2.6]){k.box(x+s*8.3,Y+.76,z+e,.92,.18,2.4,C.cloth,F);k.box(x+s*9.28,Y+1.4,z+e,.22,.8,2.4,C.cloth,F);}
   k.box(x+s*9.3,Y+1.92,z,.3,.12,8,C.wood,F);}
 }
 // ---- Station: sample bench, instruments, heat chart and vent stacks
 { const {x,z,h,w}=ROOMS.station;
  box(x,Y+.52,z-4.9,8,1.04,1.3,C.basalt);k.box(x,Y+1.1,z-4.9,8.2,.12,1.5,C.lime,F);
  panels(x,z-4.23,8,7);
  for(let i=0;i<9;i++){const vx=x-3.4+i*.85;k.cyl(vx,Y+1.4+(i%3)*.06,z-4.9,.12,.17,.5+(i%3)*.12,i%2?C.glass:C.verdigris,{seg:7,flat:true});k.cyl(vx,Y+1.72+(i%3)*.12,z-4.9,.06,.06,.14,C.brass,{seg:6,flat:true});}
  // Preserve the actual wall chassis; replace fabricated bars with a fitted
  // brass/copper frame and shared, read-only atlas showing real observations.
  k.box(x,Y+3,z-6.42,9,2.3,.12,C.dark,F);
  for(const a of [-1,1]){
   k.box(x+a*4.38,Y+3,z-6.34,.15,2.18,.06,C.copper,F);
   k.box(x,Y+3+a*1.06,z-6.34,8.92,.13,.06,C.brass,F);
  }
  const heat=addDisplay({id:HARBOUR_HEAT_DISPLAY,zone:'elyndra',pos:new THREE.Vector3(x,Y+3,z-6.30),yaw:0,w:8.58,h:1.94,wide:true,reach:18,pages:()=>[harbourHeatPage(G.flags)]});
  owned.add({dispose:()=>heat.remove()});
  for(const s of [-1,1]){const cx0=x+s*(w/2-1.8);solid(cx0,Y+.5,z-.5,2,1,5.6);k.box(cx0,Y+.95,z-.5,2.1,.1,5.7,C.lime,F);
   for(const e of [-2.7,-.9,.9,2.7])k.box(cx0,Y+.46,z-.5+e,1.9,.9,.14,C.wood,F);
   for(const e of [-1.8,0,1.8]){k.box(cx0+s*.1,Y+.55,z-.5+e,1.6,.66,1.66,C.plank,F);k.box(cx0-s*.72,Y+.7,z-.5+e,.06,.08,.6,C.brass,F);k.box(cx0-s*.72,Y+.4,z-.5+e,.06,.08,.6,C.brass,F);}
   for(let j=0;j<3;j++){const bz=z-2.4+j*1.9;k.box(x+s*(w/2-1.8),Y+1.2,bz,1.1,.4,1,C.shade,F);k.tor(x+s*(w/2-1.8),Y+1.55,bz,.34,.06,C.brass,{rx:Math.PI/2,seg:12,rs:4,flat:true});}
   // The radio's pale calibration mat provides readable contrast on the west bench.
   if(s===-1)k.box(x+s*(w/2-1.8),Y+1.011,z-1.45,.72,.022,.86,C.linen,F);
   // Heat chimneys cap the roof: the station is warmed from the shore.
   const cx=x+s*(w*.3);k.cyl(cx,Y+h+2.95,z-3,.55,.75,3.2,C.basalt,{seg:8,flat:true});k.cyl(cx,Y+h+4.7,z-3,.8,.55,.35,C.rust,{seg:8,flat:true});
   far.cyl(cx,Y+h+2.95,z-3,.55,.75,3.2,C.basalt,{seg:5,flat:true});}
 }
 // ---- Chandlery: panelled counter, shelves of tins, line and lidded crates
 { const {x,z,w}=ROOMS.chandlery;
  box(x,Y+.55,z+4.4,6,1.1,1,C.wood);k.box(x,Y+1.16,z+4.4,6.3,.12,1.2,C.lime,F);
  for(let i=0;i<5;i++)k.box(x-2.4+i*1.2,Y+.55,z+3.87,.9,.7,.06,C.plank,F);
  for(let i=0;i<5;i++)tin(x-2+i,Y+1.22,z+4.4,[C.cloth,C.brass,C.glass,C.rust,C.copper][i]);
  for(const s of [-1,1]){const sx=x+s*(w/2-1.1);box(sx+s*.5,Y+1.4,z+.5,.16,2.8,7,C.basalt);solid(sx,Y+1.4,z+.5,1.2,2.8,7);
   for(const e of [-3.45,0,3.45])k.box(sx,Y+1.4,z+.5+e,1.15,2.8,.12,C.wood,F);
   for(let j=0;j<3;j++){const sy=Y+.3+j*.9;k.box(sx,sy,z+.5,1.15,.09,7,C.plank,F);
    for(let i=0;i<4;i++){const gz=z-2+i*1.7,kind=(i+j+(s>0))%3;
     if(kind===0)for(let c=0;c<3;c++)k.tor(sx-s*.1,sy+.11+c*.11,gz,.36-c*.03,.065,C.brass,{rx:Math.PI/2,seg:8,rs:3,flat:true});
     else if(kind===1)for(const o of [-.32,.06,.44])tin(sx-s*.1,sy+.05,gz+o,o>0?C.verdigris:C.rust);
     else{k.box(sx-s*.05,sy+.3,gz,.7,.48,1,C.plank,F);k.box(sx-s*.05,sy+.58,gz,.78,.09,1.08,C.wood,F);k.box(sx-s*.42,sy+.3,gz,.05,.5,.18,C.dark,F);k.box(sx-s*.43,sy+.33,gz+.28,.04,.16,.26,C.paper,F);}
    }}}
  for(const [dx,dz] of [[-4.6,4.4],[4.6,4.4]]){k.cyl(x+dx,Y+.65,z+dz,.5,.5,1.3,C.wood,{seg:12,flat:true});k.cyl(x+dx,Y+.65,z+dz,.58,.58,.6,C.plank,{seg:12,flat:true});solid(x+dx,Y+.65,z+dz,1.1,1.3,1.1);for(const t of [.3,1])k.tor(x+dx,Y+t,z+dz,.57,.05,C.dark,{rx:Math.PI/2,seg:12,rs:4,flat:true});}
  rug(x,z+2.4,6,1.8,C.copper);
 }
 // ---- Tea house: footed tables, stools, kettle and hanging lanterns
 { const {x,z,w,h}=ROOMS.tea;
  box(x,Y+.55,z+4.5,5.4,1.1,.9,C.basalt);k.box(x,Y+1.16,z+4.5,5.7,.12,1.1,C.wood,F);
  for(let i=0;i<5;i++)k.box(x-2.2+i*1.1,Y+.55,z+4.02,.8,.72,.06,C.plank,F);
  kettle(x-1.6,Y+1.22,z+4.5);
  for(let i=0;i<4;i++)cup(x+i*.55,Y+1.22,z+4.5);
  for(const s of [-1,1])for(const t of [-2.6,1.4]){const tx=x+s*(w/2-3),tz=z+t;rug(tx,tz,4.2,2.6,s*t>0?C.cloth:C.copper);
   solid(tx,Y+.36,tz,2,.72,1.6);
   k.box(tx,Y+.67,tz,2.2,.1,1.7,C.plank,F);k.box(tx,Y+.58,tz,2,.1,1.5,C.wood,F);
   for(const a of [-1,1])for(const c of [-1,1])k.taper(tx+a*.85,Y+.35,tz+c*.6,.16,.48,.16,1.5,1.5,C.wood,F);
   // The western table receives the native tea service over a dark woven mat.
   if(s===-1&&t===-2.6)k.box(tx,Y+.731,tz,1.6,.022,.92,C.copper,F);
   else{kettle(tx,Y+.72,tz);for(const c of [-1,1])cup(tx+c*.6,Y+.72,tz+c*.35);}
   for(const c of [-1,1]){const sx=tx+c*1.6;k.cyl(sx,Y+.16,tz,.26,.34,.06,C.dark,{seg:10,flat:true});k.cyl(sx,Y+.3,tz,.09,.09,.3,C.wood,{seg:8,flat:true});k.cyl(sx,Y+.5,tz,.44,.38,.14,C.wood,{seg:8,flat:true});k.cyl(sx,Y+.61,tz,.36,.42,.1,c>0?C.cloth:C.copper,{seg:12,flat:true});}
   k.cyl(tx,Y+h-.7,tz,.02,.02,1.4,C.dark,{seg:4,flat:true});k.sph(tx,Y+h-1.55,tz,.6,.5,.6,C.amber,{glow:1});k.cyl(tx,Y+h-1.3,tz,.2,.26,.1,C.copper,{seg:8,flat:true});k.cyl(tx,Y+h-1.83,tz,.2,.12,.1,C.copper,{seg:8,flat:true});}
 }
 // ---- Strand Loft: the lettable room
 { const {x,z,w}=ROOMS.loft;
  // Bed with frame, headboard, folded blanket and pillow.
  const bx=x-w/2+2.2,bz=z+2.6;solid(bx,Y+.35,bz,2.4,.7,4);
  for(const a of [-1,1])for(const c of [-1,1])k.box(bx+a*1.1,Y+.25,bz+c*1.9,.2,.5,.2,C.wood,F);
  k.box(bx,Y+.48,bz,2.4,.18,4,C.wood,F);k.box(bx,Y+.69,bz,2.2,.24,3.8,C.linen,F);
  k.box(bx,Y+.84,bz-.7,2.28,.1,2.4,C.cloth,F);k.box(bx,Y+.91,bz+.42,2.3,.08,.34,C.paper,F);
  k.sph(bx,Y+.93,bz+1.35,1.5,.34,.7,C.paper,F);
  k.box(bx,Y+1.1,bz+2.05,2.5,1.4,.16,C.wood,F);k.cyl(bx,Y+1.82,bz+2.05,.1,.1,2.5,C.brass,{seg:8,rz:Math.PI/2,flat:true});
  // Sideboard with drawers (the native vase stands on it), then a writing table with a chair and lamp.
  const cx=x+w/2-1.8;box(cx,Y+.5,z+3,1.6,1,2.8,C.wood);k.box(cx,Y+1.08,z+3,1.75,.14,2.95,C.plank,F);k.box(cx,Y+.06,z+3,1.7,.12,2.9,C.dark,F);
  for(const o of [-.9,0,.9])for(const h of [.36,.74]){k.box(cx-.83,Y+h,z+3+o,.06,.3,.8,C.plank,F);k.box(cx-.88,Y+h,z+3+o,.05,.06,.24,C.brass,F);}
  const tx=x+w/2-2.4,tz=z-2.4;solid(tx,Y+.45,tz,2,.9,2);k.box(tx,Y+.92,tz,2.2,.1,1.6,C.plank,F);for(const a of [-1,1])for(const c of [-1,1])k.box(tx+a*.95,Y+.45,tz+c*.65,.14,.86,.14,C.wood,F);
  k.box(tx-1.5,Y+.55,tz,.7,.1,.7,C.cloth,F);k.box(tx-1.82,Y+1,tz,.1,.9,.7,C.wood,F);for(const a of [-1,1])for(const c of [-1,1])k.box(tx-1.5+a*.28,Y+.28,tz+c*.28,.08,.5,.08,C.wood,F);
  k.cyl(tx,Y+1.15,tz,.05,.14,.36,C.brass,{seg:8,flat:true});k.cyl(tx,Y+1.45,tz,.14,.26,.28,C.amber,{seg:10,glow:.9});k.box(tx+.5,Y+1,tz+.2,.55,.05,.4,C.paper,F);
  k.box(x,Y+2.6,z+5.96,3.4,1.9,.1,C.glass,{glow:.45});k.box(x,Y+3.15,z+5.91,3.2,.6,.03,C.sky,{glow:.5});for(const s of [-1,0,1])k.box(x+s*1.7,Y+2.6,z+5.9,.12,2,.12,C.dark,F);k.box(x,Y+2.6,z+5.9,3.4,.1,.08,C.dark,F);
  for(const s of [-1,1])k.box(x+s*2.1,Y+2.6,z+5.88,.6,2.3,.14,C.copper,F);
  rug(x,z-.2,4.4,3.4,C.copper);
 }
 rug(ROOMS.hall.x,ROOMS.hall.z-2.6,6.4,2.2,C.cloth);rug(ROOMS.station.x,ROOMS.station.z-2.7,7.4,2,C.copper);
 // The nursery's placard post beside the middle basin.
 { const [x,,z]=REEF_FRAMES[1].at;k.box(x+2.2,Y+1.05,z-2.6,.14,2.1,.14,C.wood,F);k.box(x+2.2,Y+2.05,z-2.6,.2,.55,2.75,C.wood,F);solid(x+2.2,Y+1.05,z-2.6,.3,2.1,.3); }

 // ---- mole beacon with old tide marks, nursery frames, vent stones, cargo
 { const x=-491.4,z=BEACONS[0].at[2]; // south of the pier entrance
  k.cyl(x,Y+3.4,z,.8,1.25,6.8,C.lime,{seg:10,flat:true});solid(x,Y+3.4,z,2,6.8,2);
  for(const t of [1.1,1.9,3.4])k.tor(x,Y+t,z,1.24-t*.064,.07,t===3.4?C.rust:C.basalt,{rx:Math.PI/2,seg:18,rs:4,flat:true});
  k.cyl(x,Y+7.3,z,.9,.9,1,C.amber,{glow:1.5,seg:8});k.taper(x,Y+8.25,z,2.4,.9,2.4,.15,.15,C.copper,F);
  far.cyl(x,Y+3.6,z,.8,1.25,7.2,C.lime,{seg:5,flat:true});far.box(x,Y+7.6,z,1.8,1.2,1.8,C.amber,F);
 }
 // Raised seawater basins where young reef is reared before planting out.
 for(const q of REEF_FRAMES){const [,,z]=q.at,x=q.at[0]+2.2;
  box(x,Y+.34,z,1.8,.68,2.6,C.basalt);k.box(x,Y+.73,z,1.6,.06,2.4,C.glass,{glow:.22});
  k.box(x,Y+.08,z,2.1,.16,2.9,C.shade,F);k.box(x,Y+.56,z,1.9,.1,2.7,C.brass,F);for(const e of [-.9,0,.9])k.box(x-.93,Y+.36,z+e,.06,.4,.7,C.shade,F);
  for(const s of [-1,1]){k.box(x+s*.92,Y+.78,z,.16,.16,2.76,C.brass,F);k.box(x,Y+.78,z+s*1.32,1.68,.16,.16,C.brass,F);}
  for(let i=0;i<7;i++){const a=i*2.39996,d=.12+(i%3)*.24,cx=x+Math.cos(a)*d,cz=z+Math.sin(a)*d*1.6,c=[C.green,C.amber,C.cloth,C.verdigris][i%4];
   if(i%3===2){k.sph(cx,Y+.86,cz,.34,.24,.34,c,F);continue;}
   k.cyl(cx,Y+.92,cz,.04,.07,.34,c,{seg:6,flat:true});
   for(const [rz,dx,dy] of [[.7,-.09,.1],[-.6,.09,.14]]){k.cyl(cx+dx,Y+.92+dy,cz,.022,.04,.26,c,{seg:5,rz,flat:true});k.box(cx+dx*1.8,Y+1.02+dy,cz,.07,.07,.07,c,{ry:.8,rz,flat:true});}
   k.box(cx,Y+1.11,cz,.08,.08,.08,c,{ry:.8,rz:.6,flat:true});}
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

 // What the harbour keeps from the air: paved deck, promenade, parapet, gate.
 {const cx=(QUAY.x0+QUAY.x1)/2,cz=(QUAY.z0+QUAY.z1)/2,w=QUAY.x1-QUAY.x0,d=QUAY.z1-QUAY.z0;
  far.box(cx,Y,cz,w-1,.4,d-1,C.shade,F);far.box(cx,Y+.35,PROMENADE_Z,w-3,.3,7,C.lime,F);
  for(const s of [-1,1]){far.box(cx,Y-1.6,cz+s*d/2,w,5,.8,C.basalt,F);if(s>0)far.box(QUAY.x1,Y-1.6,cz,.8,5,d,C.basalt,F);}
  for(const z of [797,815])far.box(QUAY.x0+.7,Y+2.4,z,1.6,4.8,1.6,C.basalt,F);far.box(QUAY.x0+.7,Y+5.1,PROMENADE_Z,.7,.5,19,C.lime,F);}
 const detail=k.build({cast:true,receive:true,mat:mineral,staticBuffers:true,pack:true});detail.name='Emberstrand quay, halls and furnished rooms';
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
