// Dormant original Veyran exterior kit; integration must supply a matching
// physical deck, collision contract and catalogue entry. Metres, +Y up, bow -Z.
// Leave shared dock volume x=-48..48, y=0..29, z=-110..65 clear.
import { Kit, mats } from './core.js';
import { graphicsLevel } from './graphics-quality.js';
const freeze=Object.freeze;
const P=freeze({hull:0x505660,armor:0x87919e,inset:0x272e38,trim:0xa28b69,engine:0x88d4ff,window:0xd4e5ee});
const descriptors={
 'veyra-attack-corvette-a':{planet:'veyra',tier:'corvette',name:'Needlewatch',profile:'forked-skirmisher',length:244,beam:132,style:'needle',mountPads:[[-56,39,-105],[56,39,-105],[-56,39,6],[56,39,6]]},
 'veyra-attack-corvette-b':{planet:'veyra',tier:'corvette',name:'Wardstone',profile:'armored-bastion',length:258,beam:168,style:'ward',mountPads:[[-72,43,-74],[72,43,-74],[-72,43,-12],[72,43,-12]]}
};
export const ATTACK_HULL_ART=freeze(Object.fromEntries(Object.entries(descriptors).map(([id,d])=>[id,freeze({...d,mountPads:freeze(d.mountPads.map(freeze))})])));
// Emit into the existing native Kit. Mount pads are visual sockets only;
// authoritative gameplay locations and collision belong to the capital runtime.
export function authorAttackHull(kit,id,quality=2){
 const d=ATTACK_HULL_ART[id]; if(!d)throw new RangeError('Unknown attack hull art: '+id);
 const q=graphicsLevel(quality),p=P,f={flat:true};
 const box=(x,y,z,w,h,depth,c)=>kit.box(x,y,z,w,h,depth,c,f);
 const wedge=(x,y,z,w,h,depth,fx,fy,c)=>kit.wedge(x,y,z,w,h,depth,fx,fy,c,f);
 const cylinder=(x,y,z,r0,r1,len,c,seg=12)=>kit.cyl(x,y,z,r0,r1,len,c,{...f,rx:Math.PI/2,seg});
 const light=(x,y,z,w,h,depth,c)=>kit.box(x,y,z,w,h,depth,c,{glow:1.5});
 const plate=(x,y,z,w,depth)=>{kit.taper(x,y,z,w,1.4,depth,.88,.86,p.armor,f);box(x,y+.85,z,w*.66,.28,depth*.69,p.inset);};
 const nose=d.style==='needle'?-171:-185;
 box(0,-7,-23,88,8,176,p.inset);
 wedge(0,-7,(nose-111)/2,88,8,-111-nose,.26,.45,p.hull);
 box(0,33,-29,92,7,176,p.hull);
 wedge(0,33,(nose-117)/2,92,7,-117-nose,.3,.55,p.armor);
 for(const s of [-1,1]){
   box(s*50.5,14,-27,5,28,176,p.inset);
   // Keep all side pieces outside reserved volume.
   for(const z of [-87,-51,-15,21]){
     box(s*51.4,14,z,.8,16,27,p.hull);
     box(s*51.95,14,z,.18,2.1,21,p.trim);
     light(s*52.1,21,z,.18,.8,14,p.window);
   }
 }
 if(d.style==='needle'){
   for(const s of [-1,1]){
     const x=s*58;
     wedge(x,15,-131,14,20,80,.18,.35,p.hull);
     box(x,15,-31,14,22,120,p.armor);
     for(const z of [-104,-65,-26,13])plate(x,27,z,13,22);
     cylinder(x,14,39,8,7,38,p.inset,16);
     cylinder(x,14,58,7.3,8.5,8,p.armor,16);
     cylinder(x,14,63,5.8,5.8,1.6,p.engine,16);
     kit.tor(x,14,64,4.8,.42,p.engine,{seg:16,rs:4,glow:2});
   }
 }else{
   for(const s of [-1,1]){
     const x=s*68;
     wedge(x,16,-107,32,32,84,.4,.65,p.armor);
     box(x,16,-36,32,32,58,p.hull);
     wedge(x,16,8,32,32,30,.9,.9,p.inset);
     for(const z of [-90,-54,-18])plate(x,33,z,29,28);
     for(const z of [-72,-24])box(s*84.1,16,z,.8,26,27,p.inset);
     for(const u of [-1,1]){
       const ex=x+u*8;
       cylinder(ex,17,40,7,6,34,p.inset,16);
       cylinder(ex,17,59,6,7.2,8,p.armor,16);
       cylinder(ex,17,64,4.5,4.5,1,p.engine,16);
       kit.tor(ex,17,64.4,3.7,.35,p.engine,{seg:16,rs:4,glow:2});
     }
   }
 }
 for(const [x,y,z] of d.mountPads){
   const top=d.style==='needle'?26:32;
   box(x,(top+y-6)/2,z,8,y-6-top,10,p.hull);
   kit.cyl(x,y-5.5,z,4.1,5.5,2.5,p.inset,{seg:12,flat:true});
   kit.cyl(x,y-3.5,z,3.4,4.1,1.6,p.armor,{seg:12,flat:true});
   box(x,y-2.2,z,4.4,1.2,4.4,p.trim);
   light(x,y-1.5,z,2,.2,2,p.window);
 }
 for(const z of [-95,-60,-25,10])plate(0,37.3,z,32,27);
 light(-d.beam/2-.7,15,-20,1,1,1,0xff3b30);
 light(d.beam/2+.7,15,-20,1,1,1,0x39ff6a);
 light(0,33,59,1,1,1,0xffffff);
 for(let l=1;l<=q;l++)for(const s of [-1,1])for(let z=-97;z<=13;z+=22){
   box(s*(21+l*5),37.0+l*.08,z,3.2,.15,12,p.trim);
   box(s*(21+l*5),37.3+l*.08,z+7,2.5,.24,1.8,p.inset);
 }
 return d;
}
// Standalone native witness; production should author into existing fore/aft
// batches and retain the shared releaseMesh lifecycle.
export function buildAttackHullPreview(id,quality){
 const kit=new Kit();authorAttackHull(kit,id,quality);
 const group=kit.build({mat:mats.hull,pack:'color'});group.name=id;return group;
}
