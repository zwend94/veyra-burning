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
  // Original regional outboard propulsion silhouettes. Their shapes are
  // visual game components; the existing shared flight authority is unchanged.
  const roundDrive=(x,y,radius,segments=16,band=p.trim)=>{
   mass(x,y,47,radius*2+3,radius*2+3,29,p.inset);
   kit.cyl(x,y,60,radius,radius*1.12,8,p.armor,{rx:Math.PI/2,seg:segments,flat:true});
   kit.cyl(x,y,64.5,radius*.68,radius*.68,1,p.engine,{rx:Math.PI/2,seg:segments,glow:2});
   kit.tor(x,y,64.8,radius*.91,.65,band,{seg:segments,rs:4,flat:true});
  };
  const slitDrive=(x,y,w,h)=>{
   mass(x,y,47,w,h,29,p.inset);
   wedge(x,y,58,w,h,13,.72,.65,p.armor);
   box(x,y,64.65,w*.74,h*.68,.7,p.inset);
   light(x,y,65.05,w*.67,h*.24,.2,p.engine);
  };
  switch(d.style){
   case 'ridge': slitDrive(sign*r,9,18,22);box(sign*r,22,42,15,5,33,p.trim);break;
   case 'ribbed':
    for(const y of [5,24])slitDrive(sign*(r-1),y,22,15);
    light(sign*r,15,65.1,16,.8,.18,p.window);break;
   case 'arc': roundDrive(sign*(r-2),16,10,20,p.armor); break;
   case 'terrace': for(const y of [7,25])roundDrive(sign*(r-2),y,6.5,16,p.trim);break;
   case 'prism':
    slitDrive(sign*(r-3),15,23,18);
    for(const x of [sign*(r-8),sign*(r+2)])light(x,15,65.2,1.1,12,.2,p.engine);
    break;
   case 'buttress':
    for(const x of [sign*(r-10),sign*(r+4)])slitDrive(x,13,12,24);
    box(sign*(r-3),30,49,28,5,26,p.armor);break;
   case 'crescent': roundDrive(sign*(r-4),14,9,20,p.trim);kit.taper(sign*(r-4),26,46,22,6,36,.46,.7,p.armor,f);break;
   case 'crown':
    for(const x of [sign*(r-12),sign*(r+3)])roundDrive(x,10,6.7,16,p.trim);
    roundDrive(sign*(r-5),28,7.2,16,p.trim);break;
  }
  light(sign*(half+.7),13,-25,1,1,1,sign<0?0xff3b30:0x39ff6a);
  // Join every protective keel panel to a continuous outboard structural
  // rail instead of floating detached pads.
  mass(sign*(half-8),-8.5,-29,11,7,145,p.inset);
  for(const z of [-91,-56,-21,14,39]){
   kit.taper(sign*(half-8),-13,z,13,4,26,.77,.69,p.armor,f);
   box(sign*(half-8),-15.1,z,8,.4,17,p.trim);
  }
 }
 // The compact physical deck roof is retained as infrastructure only.
 // Major regional structure is authored OVER it, not as a recolored row
 // of identical rectangular roof plates. Collision approximates actual
 // convex shapes with bounded cross-sections, all above the shared rooms.
 const panel=(pts,y,h,c)=>{
  kit.plate(pts,y,h,c,f);
  const zs=pts.map(p=>p[1]),lo=Math.min(...zs),hi=Math.max(...zs);
  // Slice at each polygon vertex as well as eight intervals; each proxy
  // covers just the portion of the panel that exists in that strip.
  const marks=[...new Set([lo,hi,...zs,...Array.from({length:7},(_,i)=>lo+(hi-lo)*(i+1)/8)])].sort((a,b)=>a-b);
  const at=z=>{
   const xs=[];
   for(let i=0;i<pts.length;i++){
    const [a,b]=pts[i],[c,e]=pts[(i+1)%pts.length];
    if(z<Math.min(b,e)-.001||z>Math.max(b,e)+.001)continue;
    if(b===e){xs.push(a,c);continue;}
    xs.push(a+(c-a)*(z-b)/(e-b));
   }
   return xs;
  };
  for(let i=1;i<marks.length;i++){
   const za=marks[i-1],zb=marks[i],xs=[...at(za),...at(zb)];
   if(xs.length&&zb>za){const mn=Math.min(...xs),mx=Math.max(...xs);if(mx>mn)kit.col?.((mn+mx)/2,y,(za+zb)/2,mx-mn,h,zb-za);}
  }
 };
 const raised=(x,y,z,w,h,depth,tx,tz,c)=>{kit.taper(x,y,z,w,h,depth,tx,tz,c,f);kit.col?.(x,y,z,w,h,depth);};
 const oval=(rx,rz,z)=>Array.from({length:12},(_,i)=>[rx*Math.cos(i*Math.PI/6),z+rz*Math.sin(i*Math.PI/6)]);
 const ring=(y,z,radius,tube,c)=>{
  kit.tor(0,y,z,radius,tube,c,{rx:Math.PI/2,seg:32,rs:6,flat:true});
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,b=(i+1)*Math.PI/8,x0=radius*Math.cos(a),x1=radius*Math.cos(b),z0=z+radius*Math.sin(a),z1=z+radius*Math.sin(b);
   kit.col?.((x0+x1)/2,y,(z0+z1)/2,Math.abs(x1-x0)+2*tube,2*tube,Math.abs(z1-z0)+2*tube);
  }
 };
 const tall=half+3;
 switch(d.style){
  case 'ridge':
   // Long twin ridge spars and an angular dorsal observation spine.
   for(const sign of [-1,1]){
    panel([[sign*23,-153],[sign*half,-100],[sign*(half+5),12],[sign*55,43],[sign*24,4]],41,6,p.armor);
    panel([[sign*30,-132],[sign*(half-4),-81],[sign*(half-3),8],[sign*47,-8]],47,4,p.hull);
    raised(sign*37,51,-63,15,14,114,.45,.65,p.inset);
    for(const z of [-103,-68,-32])box(sign*37,59,z,11,2,16,p.trim);
   }
   raised(0,48,-71,24,23,132,.36,.55,p.hull);
   box(0,60,-76,7,3,85,p.trim);
   break;
  case 'ribbed':
   // Broad, stepped and bridged protective roof rather than a long box.
   panel([[-tall,-122],[-tall,7],[-52,43],[52,43],[tall,7],[tall,-122],[37,-151],[-37,-151]],42,9,p.hull);
   raised(0,55,-66,118,18,160,.72,.8,p.armor);
   for(const z of [-113,-72,-32,9]){
    mass(0,65,z,92,7,10,p.inset);
    box(0,69,z,73,1.8,6,p.trim);
   }
   raised(0,73,-75,42,9,89,.68,.85,p.hull);
   break;
  case 'arc':
   // Elevated open orbital ring, curved inspection shell and the three
   // structural gallery ties that carry it above the existing bridge.
   raised(0,43,-53,49,12,127,.78,.68,p.inset);
   ring(55,-46,half+7,5.7,p.armor);
   for(const sign of [-1,1]){
    mass(sign*(half*.54),50,-46,half*.96,7,14,p.hull);
    mass(sign*30,48,-103,34,7,20,p.hull);
    panel([[sign*22,-136],[sign*(half-6),-91],[sign*(half+8),-19],[sign*42,16],[sign*26,-17]],38,4,p.hull);
   }
   ring(56,-46,half+7,1.4,p.trim);
   break;
  case 'terrace':
   // Three distinct wide observation terraces, progressively rounded in plan.
   panel(oval(half+2,91,-55),42,9,p.hull);
   panel(oval(half*.76,72,-64),52,9,p.armor);
   panel(oval(half*.49,51,-76),62,9,p.hull);
   panel(oval(half*.28,34,-82),69,5,p.trim);
   for(const sign of [-1,1])for(const z of [-104,-70,-36,2])light(sign*half*.65,55,z,.35,1.6,16,p.window);
   break;
  case 'prism':
   // Tall twin prismatic sails with civic pale ceramic edges, angular
   // silhouettes intentionally unlike the rounded Elyndran families.
   for(const sign of [-1,1]){
    panel([[sign*11,-155],[sign*(half+6),-87],[sign*half,18],[sign*36,28],[sign*20,-10]],41,5,p.hull);
    raised(sign*37,59,-66,38,38,115,.08,.38,p.armor);
    raised(sign*38,71,-70,13,14,67,.25,.55,p.hull);
    light(sign*38,80,-70,3,.9,47,p.window);
   }
   mass(0,49,-36,48,10,38,p.inset);
   box(0,55,-36,33,2,28,p.trim);
   break;
  case 'buttress':
   // Open civic frame with three independent raised colonnade arches.
   panel([[-67,-143],[-tall,13],[-56,45],[56,45],[tall,13],[67,-143]],42,7,p.armor);
   for(const z of [-104,-52,0]){
    for(const sign of [-1,1]){
     raised(sign*44,58,z,21,42,22,.60,.75,p.hull);
     box(sign*44,81,z,17,3,21,p.armor);
    }
    mass(0,82,z,94,9,20,p.armor);
    box(0,87,z,71,2.5,14,p.trim);
   }
   break;
  case 'crescent':
   // Low crescent wings made from joined curved sweep panels; not a ring.
   for(const sign of [-1,1]){
    const h=half+12;
    panel([[sign*16,-150],[sign*56,-127],[sign*h,-57],[sign*(h-9),3],[sign*46,-6],[sign*25,-56]],43,6,p.armor);
    panel([[sign*46,-6],[sign*(h-9),3],[sign*(half-15),49],[sign*20,38],[sign*25,1]],43,6,p.hull);
    panel([[sign*41,-115],[sign*(h-8),-55],[sign*(h-15),-3],[sign*32,-32]],47,3,p.hull);
    box(sign*39,44,-113,32,5,15,p.inset);
   }
   panel(oval(25,105,-53),48,12,p.hull);
   panel(oval(15,86,-59),56,6,p.trim);
   break;
  case 'crown':
   // A tall layered processional spire and twin terraced private-yacht
   // shoulders make the silhouette distinct from every other capital.
   panel(oval(half+2,96,-52),42,8,p.armor);
   for(const sign of [-1,1]){
    raised(sign*52,54,-79,43,18,118,.58,.75,p.hull);
    raised(sign*53,69,-81,31,17,83,.59,.66,p.armor);
    raised(sign*53,81,-90,18,8,55,.72,.8,p.trim);
   }
   panel(oval(34,69,-73),58,10,p.hull);
   panel(oval(28,47,-87),68,9,p.armor);
   raised(0,83,-105,31,22,43,.4,.7,p.hull);
   box(0,95,-105,11,3,26,p.trim);
   break;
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
 // Higher tiers add coarse readable surface construction rather than
 // changing the actual physical envelope. Medium adds deep upper side vents
 // and High adds layered rail/fitting strips with sufficient physical width
 // to remain visible at ordinary gameplay distance.
 light(0,34,58.5,.8,.8,.8,0xffffff);
 for(let l=1;l<=q;l++)for(const sign of [-1,1])for(let z=-100;z<=24;z+=25){
  const x=sign*(half-6);
  if(l===1){
   box(x,29,z,8,3,15,p.inset);
   for(const off of [-4,0,4])box(x,31,z+off,7,1.2,1.4,p.trim);
  }else if(l===2){
   kit.taper(x,33,z,11,4,18,.74,.8,p.armor,f);
   box(x,35.2,z,6,.8,12,p.inset);
   light(x,35.7,z,5,.15,1.2,p.window);
  }else{
   box(x,36,z,7,2.2,14,p.hull);
   for(const off of [-4,0,4])box(x,37.3,z+off,6,.4,1.2,p.trim);
  }
 }
 return d;
}
// Standalone native witness; production should author into existing fore/aft
// batches and retain the shared releaseMesh lifecycle.
export function buildAttackHullPreview(id,quality){
 const kit=new Kit();authorAttackHull(kit,id,quality);
 const group=kit.build({mat:mats.hull,pack:'color'});group.name=id;return group;
}
