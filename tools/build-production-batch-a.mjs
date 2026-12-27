// Original production fittings; metres, floor origin, no gameplay collision.
import {writeFileSync} from 'node:fs';
import {workshop,MATTE,GLOW,METAL} from './asset-shapes.mjs';
const rows=[];
function model(id,path,fn){const w=workshop(id,id,{shared:true}),p=w.pen();
  const box=(x,y,z,a,b,d,c,bucket=MATTE,bevel=0)=>p.box(x-a/2,x+a/2,y,y+b,z-d/2,z+d/2,c,{bucket,bevel});
  fn(box,p);writeFileSync(new URL('../assets/'+path+'.glb',import.meta.url),w.encode());rows.push(id);
}
const ink=0x242637,ivory=0xc8c6b9,stone=0x889296,brass=0x99875f,cyan=0x35d9ef,violet=0xb66cff,glass=0x25485b,teal=0x48aaa5;
function portal(id,path,height,depth,opening,tint,accent){
 model(id,path,b=>{
    // Visual frame exactly follows existing surveyed geometry: x +/- 4..8, lintel above y=opening.
    for(const s of [-1,1]){
      b(s*6,0,0,4,height,depth,tint);
      for(const z of [-depth/2+.1,depth/2-.1]){
        b(s*6,0,z,3.7,.55,.17,stone,METAL);
        b(s*6,.6,z,2.55,height-.6,.17,ink);
        b(s*6,.7,z,.45,height-.95,.18,accent,GLOW);
        for(const y of [2.8,opening+1,height-1.2])b(s*6,y,z,3.7,.23,.17,brass,METAL);
      }
    }
    b(0,opening,0,8,height-opening,depth,tint);
    for(const z of [-depth/2+.1,depth/2-.1]){
      b(0,opening+.4,z,7.8,.34,.19,accent,GLOW);
      b(0,opening+1.1,z,7.8,.32,.19,brass,METAL);
      for(let x=-3;x<=3;x++)b(x,opening+2,z, .22,height-opening-2.5,.19,ink);
    }
 });
}
portal('dominion-assembly-portal-fit','buildings/dominion-assembly-portal-fit',16,6,8,ivory,cyan);
portal('listener-portal-fit','buildings/listener-portal-fit',18,4,9,stone,teal);
model('dominion-standard-fit','props/dominion-standard-fit',b=>{
 b(0,0,-.09,.7,13,.52,ink);b(0,.12,-.09,.68,.35,.52,brass,METAL);
 // Fixed ceremonial plate/banner, no borrowed emblem; overall 2.4 x 13 x 0.7 exactly.
 b(0,4.5,.19,2.4,8,.12,0x34294f);
 b(0,4.5,.30,2.3,.14,.1,brass,METAL);
 b(0,12.35,.30,2.3,.14,.1,brass,METAL);
 for(const s of [-1,1])b(s*.6,6,.3,.13,4.3,.1,violet,GLOW);
 b(0,8.3,.3,1.4,.11,.1,violet,GLOW);
});
model('zenith-hub-lift-door','interiors/zenith-hub-lift-door',b=>{
 // Open overlay: 3 m x 4 m clear aperture; not a moving door or collision.
 for(const s of [-1,1]){
 b(s*1.75,0,0,.5,4.4,.4,ink);
 b(s*1.75,.4,.14,.12,3.4,.1,violet,GLOW);
 b(s*1.75,1.1,.14,.3,.45,.1,glass,METAL);
 }
 b(0,4,0,3, .4,.4,ink);b(0,4.12,.15,2.8,.08,.1,cyan,GLOW);
});
function console(id,path,maintenance){
 model(id,path,b=>{
  const trim=maintenance?brass:0x77768a,accent=maintenance?teal:violet;
  b(0,0,0,5.6,.15,1.7,ink);b(0,.15,-.08,5.15,.89,1.38,ink);b(0,1.04,0,5.8,.1,1.8,trim,METAL);
  for(const x of [-1.8,0,1.8]){
    b(x,.81,.65,1.5,.1,.06,accent,GLOW);
    b(x,1.14,-.49,1.52,.12,.62,glass);
    for(let i=0;i<6;i++)b(x-.6+i*.24,1.26,-.49,.12,.04,.3,i%2?accent:cyan,GLOW);
  }
  for(const x of [-2.4,2.4])b(x,.29,.66,.18,.42,.08,cyan,GLOW);
 });
}
console('zenith-hub-observatory-console','props/zenith-hub-observatory-console',false);
console('zenith-hub-maintenance-console','props/zenith-hub-maintenance-console',true);
