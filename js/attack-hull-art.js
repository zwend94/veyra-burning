// Dormant original Veyran exterior kit; integration must supply a matching
// physical deck, collision contract and catalogue entry. Metres, +Y up, bow -Z.
// Leave shared dock volume x=-48..48, y=0..29, z=-110..65 clear.
import { Kit, mats } from './core.js';
import { graphicsLevel } from './graphics-quality.js';
const freeze=Object.freeze;
export const ATTACK_ART_PALETTE=freeze({hull:0x505660,armor:0x87919e,inset:0x272e38,trim:0xa28b69,engine:0x88d4ff,window:0xd4e5ee});
import { ATTACK_HULL_ART } from './attack-corvette-definitions.js';
export { ATTACK_HULL_ART } from './attack-corvette-definitions.js';
// Emit into the existing native Kit. Mount pads are visual sockets only;
// authoritative gameplay locations and collision belong to the capital runtime.
// Opt-in physical command cabin skin. Legacy visual witnesses retain their
// original exterior exactly; the fit-out reconciles the forward structure
// against the actual shared bridge room, not against a decorative-only model.
export function attackHullPalette(id,operational=false){
 const regional=ATTACK_HULL_ART[id]?.palette;
 if(regional){
  const [hull,armor,inset,trim,engine,window]=regional;
  return Object.freeze({hull,armor,inset,trim,engine,window});
 }
 if(!operational)return ATTACK_ART_PALETTE;
 if(id==='veyra-attack-corvette-a')return Object.freeze({...ATTACK_ART_PALETTE,hull:0x466579,armor:0x9ab0be,inset:0x243847,trim:0x8cc1c5,engine:0x72dfff});
 if(id==='veyra-attack-corvette-b')return Object.freeze({...ATTACK_ART_PALETTE,hull:0x685d55,armor:0xb3a08c,inset:0x393332,trim:0xd6a76b,engine:0xffb86b});
 throw new RangeError('Unknown attack hull art: '+id);
}
export function authorAttackHull(kit,id,quality=2,{operational=false}={}){
 const d=ATTACK_HULL_ART[id]; if(!d)throw new RangeError('Unknown attack hull art: '+id);
 if(d.palette)return authorRegionalCorvette(kit,id,d,quality);
 const q=graphicsLevel(quality),p=attackHullPalette(id,operational),f={flat:true};
 const box=(x,y,z,w,h,depth,c)=>kit.box(x,y,z,w,h,depth,c,f);
 const mass=(x,y,z,w,h,depth,c)=>{box(x,y,z,w,h,depth,c);kit.col?.(x,y,z,w,h,depth);};
 const wedge=(x,y,z,w,h,depth,fx,fy,c)=>{
   kit.wedge(x,y,z,w,h,depth,fx,fy,c,f);
   // Match the native axis-aligned collision proxy to narrowing sections.
   // The wider end of each segment encloses the sloped exterior; no collider
   // crosses the reserved walkable deck.
   for(let i=0;i<5;i++){
     const t=(i+1)/5;
     kit.col?.(x,y,z-depth/2+depth*(i+.5)/5,w*(fx+(1-fx)*t),h*(fy+(1-fy)*t),depth/5);
   }
 };
 const cylinder=(x,y,z,r0,r1,len,c,seg=12)=>{
   kit.cyl(x,y,z,r0,r1,len,c,{...f,rx:Math.PI/2,seg});
   // Native collision uses bounded coarse boxes for propulsion housings.
   if(len>10)kit.col?.(x,y,z,2*Math.max(r0,r1),2*Math.max(r0,r1),len);
 };
 const light=(x,y,z,w,h,depth,c)=>kit.box(x,y,z,w,h,depth,c,{glow:1.5});
 const plate=(x,y,z,w,depth)=>{kit.taper(x,y,z,w,1.4,depth,.88,.86,p.armor,f);box(x,y+.85,z,w*.66,.28,depth*.69,p.inset);};
 const nose=d.style==='needle'?-171:-185;
 mass(0,-7,-23,88,8,176,p.inset);
 wedge(0,-7,(nose-111)/2,88,8,-111-nose,.26,.45,p.hull);
 mass(0,33,-29,92,7,176,p.hull);
 wedge(0,33,(nose-117)/2,92,7,-117-nose,.3,.55,p.armor);
 for(const s of [-1,1]){
   mass(s*50.5,14,-27,5,28,176,p.inset);
   // Keep all side pieces outside reserved volume.
   for(const z of [-87,-51,-15,21]){
     box(s*51.4,14,z,.8,16,27,p.hull);
     box(s*51.95,14,z,.18,2.1,21,p.trim);
     light(s*52.1,21,z,.18,.8,14,p.window);
   }
 }
 if(d.style==='needle'){
   // Deep, compact axial bridge collar and a swept, tapered forward keel.
   // The wedge remains ahead of the common dock; the slim booms frame it.
   if(operational){
     // The real forward bridge occupies x ±24, z -155..-99, y 0..12.
     // Remove only the obstructing cosmetic nose mass; side armored shoulders
     // and roof/keel remain, and the sealed short prow begins beyond its wall.
     for(const s of [-1,1])wedge(s*36,11,-141,22,40,60,.38,.45,p.hull);
     wedge(0,12,-165.5,44,30,11,.15,.4,p.armor);
   }else wedge(0,11,-141,48,40,60,.16,.34,p.hull);
   wedge(0,31,-137,32,6,34,.28,.7,p.armor);
   box(0,11,-171.2,7,3,.5,p.inset);
   light(0,11,-171.6,5.5,1.4,.18,p.window);
   for(const s of [-1,1]) {
     // Swept upper fairing with purpose-built coolant ribs and inlaid stripe.
     const poly=[[s*17,-92],[s*49,-42],[s*49,-100],[s*27,-136]];
     kit.plate(poly,33,3.5,p.armor,f);
     box(s*36,35.1,-76,4,.45,24,p.trim);
     for(const z of [-83,-75,-67])box(s*37,35.55,z,5,.6,1.1,p.inset);
   }
   for(const s of [-1,1]){
     const x=s*58;
     wedge(x,15,-131,14,20,80,.18,.35,p.hull);
     mass(x,15,-31,14,22,120,p.armor);
     for(const z of [-104,-65,-26,13])plate(x,27,z,13,22);
     cylinder(x,14,39,8,7,38,p.inset,16);
     cylinder(x,14,58,7.3,8.5,8,p.armor,16);
     cylinder(x,14,63,5.8,5.8,1.6,p.engine,16);
     kit.tor(x,14,64,4.8,.42,p.engine,{seg:16,rs:4,glow:2});
   }
 }else{
   // Broad stepped armor prow, distinctly different from the Needlewatch spine.
   if(operational){
     for(const s of [-1,1])wedge(s*37,10,-151,26,38,68,.65,.72,p.hull);
     wedge(0,10,-172,92,38,26,.67,.72,p.hull);
   }else wedge(0,10,-151,92,38,68,.67,.72,p.hull);
   wedge(0,32,-148,70,9,58,.62,.82,p.armor);
   wedge(0,39,-143,40,8,35,.75,.8,p.inset);
   for(const s of [-1,1]){
     kit.plate([[s*35,-104],[s*68,-86],[s*68,-133],[s*39,-157]],35,5,p.armor,f);
     box(s*23,43,-141,9,.8,24,p.armor);
     light(s*23,43.2,-151,7,.25,1.5,p.window);
     for(const z of [-143,-137,-131])box(s*23,43.7,z,6,.45,1.25,p.trim);
   }
   for(const s of [-1,1]){
     const x=s*68;
     wedge(x,16,-107,32,32,84,.4,.65,p.armor);
     mass(x,16,-36,32,32,58,p.hull);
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
 if(operational){
   for(const s of [-1,1]){
     // Distinct physical fairing detail, with no reliance on High graphics.
     if(d.style==='needle'){
       kit.plate([[s*19,-86],[s*48,-46],[s*48,-8],[s*26,-37]],37.5,1.3,p.inset,f);
       for(const z of [-110,-72,-34,4]){
         box(s*64.9,19,z,.5,8,20,p.inset);
         light(s*65.2,20,z,.18,.8,12,p.window);
       }
       for(const z of [-71,-28,15])box(s*55,28.1,z,10,.6,18,p.trim);
     }else{
       for(const z of [-85,-48,-11]){
         kit.taper(s*69,35.5,z,29,2.8,29,.82,.9,p.inset,f);
         box(s*69,37.1,z,21,.7,19,p.trim);
         for(const off of [-7,0,7])box(s*84.5,26,z+off,1.2,5,1.3,p.armor);
       }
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
// Regional styling uses the exact existing dock and bridge void. Every
// solid piece below the ceiling is either outboard of x=48, under the floor,
// or ahead of the forward bridge. Fore/aft bays and leases remain native.
function authorRegionalCorvette(kit,id,d,quality){
 const p=attackHullPalette(id),
   q=graphicsLevel(quality),f={flat:true},half=d.beam/2,nose=65-d.length;
 const box=(x,y,z,w,h,depth,c)=>kit.box(x,y,z,w,h,depth,c,f);
 const light=(x,y,z,w,h,depth,c)=>kit.box(x,y,z,w,h,depth,c,{glow:1.5});
 const mass=(x,y,z,w,h,depth,c)=>{box(x,y,z,w,h,depth,c);kit.col?.(x,y,z,w,h,depth);};
 const wedge=(x,y,z,w,h,depth,fx,fy,c)=>{
   kit.wedge(x,y,z,w,h,depth,fx,fy,c,f);
   for(let i=0;i<5;i++){const t=(i+1)/5;kit.col?.(x,y,z-depth/2+depth*(i+.5)/5,w*(fx+(1-fx)*t),h*(fy+(1-fy)*t),depth/5);}
 };
 const deckFront=-164, bodyFront=-110, bodyBack=58,span=bodyBack-bodyFront,bodyMid=(bodyFront+bodyBack)/2;
 mass(0,-6,(deckFront+bodyBack)/2,91,7,bodyBack-deckFront,p.inset);
 mass(0,33,(deckFront+bodyBack)/2,93,7,bodyBack-deckFront,p.hull);
 wedge(0,12,(nose+deckFront)/2,90,36,deckFront-nose,.21,.3,p.armor);
 // Continuous side cheeks provide the same reliable collision envelope
 // around the actual physical hangar. No centreline obstacle aft of the bay.
 mass(50.5,14,bodyMid,5,28,span,p.inset);mass(-50.5,14,bodyMid,5,28,span,p.inset);
 for(const sign of [-1,1]){
  const side=sign*50.5;
  for(let z=-96;z<48;z+=28){
   box(side+sign,14,z,1,17,24,p.hull);
   box(side+sign*1.6,18,z,.3,1.2,20,p.trim);
   light(side+sign*1.85,22,z,.12,.6,14,p.window);
  }
  const c=half-13,r=half-9;
  // Distinct outboard profiles, all authored volumes outside shared rooms.
  switch(d.style){
   case 'ridge':
    wedge(sign*c,10,-103,22,20,102,.12,.55,p.hull);
    mass(sign*c,10,-14,22,20,76,p.armor);
    for(let z=-52;z<38;z+=18)box(sign*c,21,z,20,3,7,p.trim);
    break;
   case 'ribbed':
    mass(sign*c,14,-34,26,34,145,p.hull);
    for(let z=-94;z<42;z+=25)mass(sign*c,14,z,30,42,7,p.armor);
    wedge(sign*c,14,-125,26,34,42,.32,.5,p.trim);
    break;
   case 'arc':
    for(let i=0;i<6;i++){
     const z=-112+i*25,x=54+(c-54)*Math.sin(i/5*Math.PI);
     mass(sign*x,13,z,10+i%2*2,18,24,p.hull);
     box(sign*x,23,z,9,2.5,22,p.armor);
    }
    wedge(sign*c,5,-10,20,14,100,.4,.5,p.inset);
    break;
   case 'terrace':
    for(let i=0;i<3;i++){
     const z=-87+i*48,h=16+i*8;
     mass(sign*c,8+h/2,z,26,h,45,p.hull);
     mass(sign*c,10+h,z,29,4,43,p.armor);
    }
    wedge(sign*c,9,-130,26,24,40,.4,.4,p.inset);
    break;
   case 'prism':
    wedge(sign*c,17,-92,26,32,102,.14,.45,p.armor);
    mass(sign*c,17,-12,26,32,56,p.hull);
    for(let z=-55;z<35;z+=23)kit.taper(sign*c,34,z,24,6,19,.34,.58,p.armor,f);
    break;
   case 'buttress':
    mass(sign*c,12,-46,30,28,128,p.hull);
    for(let z=-92;z<35;z+=38){
     kit.taper(sign*c,29,z,30,17,23,.42,.65,p.armor,f);
     box(sign*c,40,z,12,5,17,p.trim);
    }
    wedge(sign*c,12,-122,30,28,42,.5,.6,p.inset);
    break;
   case 'crescent':
    for(let i=0;i<7;i++){
     const z=-125+i*25,x=58+(c-58)*Math.sin(i/6*Math.PI/2);
     mass(sign*x,15,z,16,25,26,p.hull);
     box(sign*x,29,z,15,3,23,p.armor);
    }
    break;
   case 'crown':
    mass(sign*c,16,-29,30,36,149,p.hull);
    for(let z=-90;z<38;z+=31){
      kit.taper(sign*c,40,z,29,13,26,.58,.7,p.armor,f);
      box(sign*c,48,z,13,3,18,p.trim);
    }
    wedge(sign*c,17,-126,30,35,46,.42,.68,p.inset);
    break;
  }
  // Layered propulsion shells and sparse persistent navigation accents.
  mass(sign*r,11,48,15,17,31,p.inset);
  kit.cyl(sign*r,11,61.5,6,7,6,p.armor,{rx:Math.PI/2,seg:16,flat:true});
  kit.cyl(sign*r,11,64.7,4.5,4.5,.8,p.engine,{rx:Math.PI/2,seg:16,glow:2});
  light(sign*(half+.7),13,-25,1,1,1,sign<0?0xff3b30:0x39ff6a);
  // A consistently authored outboard keel profile and visible seam detailing.
  for(const z of [-102,-65,-28,9,39]){
   kit.taper(sign*(half-8),-10,z,13,4,26,.72,.66,p.armor,f);
   box(sign*(half-8),-12.1,z,8,.4,17,p.trim);
  }
 }
 for(const [x,y,z] of d.mountPads){
  // The visible station plinth is tied to the solid side cheek; the
  // shared deck stays physically clear and no fitting floats above it.
  mass(x,(8+y-5)/2,z,9,y-5-8,10,p.hull);
  const inner=Math.sign(x)*53;
  mass((inner+x)/2,17,z,Math.abs(x-inner)+3,5,8,p.inset);
  kit.cyl(x,y-3.8,z,4.4,5.2,2,p.inset,{seg:12,flat:true});
  kit.cyl(x,y-1.8,z,3.4,4.1,1.6,p.armor,{seg:12,flat:true});
  light(x,y-.75,z,2,.2,2,p.window);
 }
 // Top bands and safe command collar are kept in Low; incremental
 // quality adds only surface detailing, never collision or envelopes.
 for(const z of [-130,-94,-58,-22,14,42]){
  kit.taper(0,37,z,38,2,26,.82,.85,p.armor,f);
  box(0,38.1,z,24,.3,16,p.inset);
 }
 light(0,34,58.5,.8,.8,.8,0xffffff);
 for(let l=1;l<=q;l++)for(const sign of [-1,1])for(let z=-100;z<=24;z+=22){
  box(sign*(18+5*l),36.75+l*.08,z,3,.14,11,p.trim);
  box(sign*(18+5*l),36.97+l*.08,z+7,2.4,.15,1.5,p.inset);
 }
 return d;
}
// Standalone native witness; production should author into existing fore/aft
// batches and retain the shared releaseMesh lifecycle.
export function buildAttackHullPreview(id,quality){
 const kit=new Kit();authorAttackHull(kit,id,quality);
 const group=kit.build({mat:mats.hull,pack:'color'});group.name=id;return group;
}
