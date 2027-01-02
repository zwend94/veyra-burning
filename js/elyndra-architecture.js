// Hand-authored extensions to the existing Crownwater and Silent Basin regional batches.
// box is the same render+collision authoring helper as the original six settlements.
import {THREE} from './core.js';
import {groundHeight} from './elyndra-data.js';
import {EMBER} from './elyndra-geography.js';
const C={shell:0xddd9bf,lagoon:0x326b76,teal:0x62bfc1,trim:0x284f57,amber:0xdfb078,obsidian:0x242834,basalt:0x514c52,coal:0x352e34,ember:0xff8548};
const o={flat:true};
export function extendElyndraArchitecture(k,r,box,local,boxes,fallbacks){
 const {x:bx,z:bz,y}=r;
 if(r.kind==='academy'){
  // Pelagic exchange: a broad waterfront avenue, rib vault, working
  // inspection hall and inner residence court. Front doors remain physically open.
  box(92,y-.055,70,76,.12,73,C.shell,false);
  box(59,y-.02,48,33,.12,11,C.lagoon,false);
  box(92,y-.02,44,13,.12,37,C.lagoon,false);
  // Lantern avenue follows the new route, not the existing landing lane.
  for(const z of [49,61,79,91,102])for(const s of [-1,1]){
   const x=92+s*12;box(x,y+.4,z,1.25,.8,1.25,C.trim);
   k.cyl(bx+x,y+2.2,bz+z,.21,.35,3.5,C.shell,{seg:8});
   k.sph(bx+x,y+4.05,bz+z,1.2,.75,1.2,C.teal,{glow:1.1});
  }
  // Research exchange hall is roofed by a scalloped barrel vault and clear
  // central route. Physical wall/desk boxes never occupy the interaction spot.
  const hx=98,hz=68;
  box(hx,y+3.5,hz+17,28,7,.7,C.lagoon);for(const s of [-1,1]){
   box(hx+s*13.65,y+3.5,hz, .7,7,34,C.shell);
   box(hx+s*9.8,y+3.5,hz-17,8,7,.6,C.shell);
   for(const z of [-11,1,13]){box(hx+s*9,y+.8,hz+z,5.8,1.6,3.8,C.trim);box(hx+s*9,y+1.7,hz+z,5.4,.22,3.4,C.teal,false);}
  }
  // Layered curved roof ribs express load-bearing pressure construction.
  for(const dz of [-16,-8,0,8,16]){
   k.tor(bx+hx,y+6.8,bz+hz+dz,14,.42,C.shell,{arc:Math.PI,seg:24,rs:6,flat:true});
   k.tor(bx+hx,y+6.8,bz+hz+dz+.2,14,.13,C.teal,{arc:Math.PI,seg:24,rs:4,glow:1.0});
  }
  for(const dz of [-12,-4,4,12])for(const s of [-1,1]){
   const z=hz+dz;k.wedge(bx+hx+s*8.2,y+16.2,bz+z,11.6,.85,7.5,.82,1,C.lagoon,{rz:s*-.76,flat:true});
  }
  // A hydrograph tower and smaller domes build the capital's skyline.
  for(const [x,z,h,rad] of [[72,79,25,6.2],[126,52,19,5],[125,78,15,4.8]]){
   const base=y+1;k.cyl(bx+x,base+h*.45,bz+z,rad*.72,rad,h*.9,C.shell,{seg:14});
   k.sph(bx+x,base+h*.82,bz+z,rad*2.4,rad*1.4,rad*2.4,C.lagoon,o);
   k.tor(bx+x,base+h*.82,bz+z,rad*1.05,.16,C.teal,{rx:Math.PI/2,seg:24,rs:5,glow:1.2});
   box(x,base+h*.45-.05,z,rad*.95,h*.9-.1,rad*.95,C.shell,true); // core collision, inside the curved exterior and just under its cap
   k.cyl(bx+x,base+h+2,bz+z,.33,.67,4,C.trim,{seg:8});
   k.sph(bx+x,base+h+4,bz+z,1.4,1.1,1.4,C.teal,{glow:1});
  }
  // A continuous, populated-scale coastal frontage rather than a single
  // isolated hall in an empty plain. Public terrace, three adjacent working
  // annexes and native curved ribs repeat a coherent oceanic vocabulary.
  // New columns are beside the path; centreline x=92 stays physically open.
  box(94,y-.075,134,114,.16,55,C.shell,false);
  box(94,y-.015,128,12,.12,54,C.lagoon,false);
  for(const x of [49,139])for(const z of [113,126,139,153]){
    box(x,y+.55,z,1.1,1.15,1.1,C.trim);k.cyl(bx+x,y+2.5,bz+z,.21,.38,3.7,C.shell,{seg:8});
    k.sph(bx+x,y+4.37,bz+z,1.3,.95,1.3,C.teal,{glow:.8});
  }
  for(const [x,z,w,d,h] of [[59,125,20,16,8],[63,149,26,17,8.5],[116,134,30,20,10.5],[131,160,24,16,7.5]]){
    // Walk-through public work rooms with interior quarter benches, low
    // packing shelves, mineral fins and skylight ribs; not opaque boxes.
    box(x,y-.04,z,w,.1,d,C.shell,false);
    box(x,y+h/2,z+d/2,w,h,.7,C.trim);
    for(const side of [-1,1]){
      box(x+side*(w/2-.35),y+h/2,z,.7,h,d,C.shell);
      box(x+side*(w/2-3.1),y+h*.44,z-d/2,6.1,h*.88,.7,C.shell);
      for(let i=0;i<3;i++){
       const wz=z-d*.36+i*d*.33;k.box(bx+x+side*(w/2+.08),y+h*.55,bz+wz,.16,2.8,2.7,C.teal,{flat:true});
       box(x+side*(w/2-2.2),y+.55,wz,2.8,1.1,2.8,C.trim);
       k.box(bx+x+side*(w/2-2.2),y+1.16,bz+wz,2.7,.12,2.7,C.shell,o);
      }
      k.wedge(bx+x+side*(w*.25),y+h+.9,bz+z,w*.55,2,d+1,.76,.76,C.lagoon,{rz:-side*.30,flat:true});
      k.tor(bx+x,y+h-.05,bz+z-d*.52,w*.5,.25,C.shell,{arc:Math.PI,seg:16,rs:4,flat:true});
    }
    for(const xoff of [-w*.25,w*.25]){k.cyl(bx+x+xoff,y+h+2,bz+z,.2,.4,4,C.shell,{seg:6});k.sph(bx+x+xoff,y+h+4,bz+z,.9,.8,.9,C.teal,{glow:.8});}
    k.box(bx+x,y+h*.86,bz+z-d*.53,w*.35,.35,.18,C.teal,{glow:.95});
  }
  // Coastal urban silhouette: organic radial balconies and tapered roof
  // hoods rise over actual service frontage; no accessible room is replaced.
  for(const [x,z,h,r] of [[52,144,35,5.6],[113,119,41,5.2],[138,126,29,4.7],[145,154,24,4.4]]){
    k.cyl(bx+x,y+h*.48,bz+z,r*.54,r,h*.96,C.shell,{seg:12});
    box(x,y+h*.48,z,r*.75,h*.96,r*.75,C.trim,true);
    for(const level of [.23,.46,.72]){
      k.tor(bx+x,y+h*level,bz+z,r*(1.-level*.43),.26,C.lagoon,{rx:Math.PI/2,seg:24,rs:5});
      for(let j=0;j<9;j++){const a=j*Math.PI*2/9;
        k.box(bx+x+Math.cos(a)*r*(1-level*.44),y+h*level+.45,bz+z+Math.sin(a)*r*(1-level*.44),.35,.64,.35,C.teal,{glow:.86});}
    }
    k.sph(bx+x,y+h*.96,bz+z,r*1.5,3.4,r*1.5,C.lagoon,o);
  }
  // Distinct, operational annex interiors. Each has its own work type,
  // furniture language and actual relation to the public waterfront task.
  // The buildings remain open from the original central routes.
  const studyTables=[[59,125,20,16],[63,149,26,17],[116,134,30,20],[131,160,24,16]];
  for(let n=0;n<studyTables.length;n++){
   const [x,z,w,d]=studyTables[n],two=n%2===0;
   for(const s of [-1,1]){
    const tx=x+s*(w*.26),tz=z+1;
    // Real varied furnishings remain outside a six-metre public aisle.
    if(n===0||n===2){ // hydrograph lab/observation room
     for(const dz of [-4,4]){
      box(tx,y+.50,tz+dz,3.6,1,2.0,C.trim);
      k.box(bx+tx,y+1.12,bz+tz+dz,3.4,.24,1.8,C.shell,o);
      for(let j=0;j<3;j++){
       k.cyl(bx+tx-1.1+j*1.1,y+1.46+(j%2)*.2,bz+tz+dz,.21,.34,.46+(j%2)*.4,C.teal,{seg:8});
       k.tor(bx+tx-1.1+j*1.1,y+1.54+(j%2)*.2,bz+tz+dz,.25,.035,C.amber,{rx:Math.PI/2,seg:12,rs:4});
      }
      k.box(bx+tx,y+1.8,bz+tz+dz+.73,2.9,1.1,.12,C.lagoon,o);
      k.box(bx+tx,y+1.79,bz+tz+dz+.66,2.7,.72,.06,C.teal,{glow:.76});
      // Stools sit just outside instrument footprints, not in the public aisle.
      box(tx+s*1.9,y+.26,tz+dz-1.6,.85,.52,.85,C.trim);
     }
    }else if(n===1){ // field equipment packing/outfitter annex
     for(const dz of [-4,3]){
      box(tx,y+.58,tz+dz,3.3,1.16,2.6,C.trim);
      for(let j=0;j<3;j++){
       const xx=tx-1+j;
       k.box(bx+xx,y+1.28,bz+tz+dz,.87,.26,2.3,C.amber,o);
       k.box(bx+xx,y+1.56,bz+tz+dz,.68,.32,1.1,C.shell,o);
      }
     }
     box(tx,y+2.1,z+5,3.2,4.2,.45,C.shell);
     for(let j=0;j<3;j++)k.box(bx+tx,y+1.1+j*.72,bz+z+4.63,2.8,.12,.8,C.trim,o);
    }else{ // shaded workers' tea/rest court
     box(tx,y+.34,z-2,3.8,.68,2.4,C.shell);
     k.box(bx+tx,y+.80,bz+z-2,3.7,.24,2.2,C.teal,o);
     for(const dz of [-1,2]){box(tx,y+.27,z-2+dz*2,3.3,.54,1.1,C.trim);k.box(bx+tx,y+.61,bz+z-2+dz*2,3.25,.14,1.04,C.amber,o);}
     k.cyl(bx+tx,y+1.1,bz+z-2,.38,.52,.36,C.lagoon,{seg:9});
    }
   }
   // Glazed side ports, low panel trim and visible interior wall details.
   for(const s of [-1,1])for(let j=0;j<3;j++){
    const xw=x+s*(w/2-.39),zw=z-d*.35+j*d*.35;
    k.box(bx+xw,y+4.0,bz+zw,.14,2.7,3.3,C.lagoon,o);
    k.box(bx+xw-s*.08,y+4.1,bz+zw,.10,2.2,2.8,C.teal,{glow:.56});
    k.box(bx+xw-s*.12,y+2.75,bz+zw,.26,.21,3.45,C.trim,o);
   }
  }
  // Organic shoreline apron, low planters and railings. Coastal cliff
  // contours remain analytical; these fitted rails match actual collision.
  for(const [x,z] of [[151,114],[154,126],[156,138],[155,151],[147,166],[134,174],[118,178],[100,178],[82,176],[64,173]]){
   const base=groundHeight(bx+x,bz+z);if(base<2)continue;
   box(x,base+.30,z,3.8,.60,3.8,C.shell);
   k.cyl(bx+x,base+.95,bz+z,.24,.36,1.3,C.trim,{seg:7});
   for(let j=0;j<6;j++){
    const ang=j*Math.PI/3; k.wedge(bx+x+Math.cos(ang)*.74,base+1.50,bz+z+Math.sin(ang)*.74,.45,.22,1.65,.15,.55,j%2?0x54866f:0x76a881,{ry:ang,rx:-.55,flat:true});
   }
  }
  const shore=[ [160,97],[164,112],[166,127],[165,144],[159,160],[146,173],[130,181],[109,184],[89,182],[70,180],[52,169] ];
  for(let i=1;i<shore.length;i++){
   const [ax,az]=shore[i-1],[x,z]=shore[i],dx=x-ax,dz=z-az,len=Math.hypot(dx,dz),cx=(x+ax)/2,cz=(z+az)/2,base=groundHeight(bx+cx,bz+cz);if(base<2.5)continue;
   k.box(bx+cx,base+.89,bz+cz,.16,.18,len,C.trim,{ry:Math.atan2(dx,dz),flat:true});
   for(const t of [.12,.50,.88]){
    const px=ax+dx*t,pz=az+dz*t,pbase=groundHeight(bx+px,bz+pz);box(px,pbase+.50,pz,.45,1,.45,C.shell);
   }
  }
  // Hall furnishings within existing obstruction envelopes: real study
  // instruments, chairs, storage and an illuminated hydrograph relief.
  for(const s of [-1,1])for(const dz of [-11,1,13]){
    const x=hx+s*9,z=hz+dz;
    k.box(bx+x,y+2.21,bz+z+1.25,3.2,.78,.18,C.lagoon,o);
    for(let j=0;j<3;j++){
      k.box(bx+x-1.04+j*1.04,y+2.24,bz+z+1.13,.86,.52,.08,j===1?C.teal:C.amber,{glow:.72});
      k.box(bx+x-1.05+j*1.05,y+1.94,bz+z-.35,.7,.18,.52,C.shell,o);
    }
    // Seats and half-height book stack sit behind the counters.
    box(x,y+.3,z-3.05,1.35,.6,1.0,C.trim);
    box(x,y+.92,z-3.44,1.35,.62,.18,C.shell);
  }
  for(const s of [-1,1]){
    k.box(bx+hx+s*7,y+4.8,bz+hz+16.45,8,3,.15,C.trim,o);
    for(let j=0;j<6;j++)k.box(bx+hx+s*7-3.5+j*1.4,y+4.8,bz+hz+16.28,1.0,.4+(j%3)*.35,.10,C.teal,{glow:.9});
    k.tor(bx+hx+s*9,y+3.9,bz+hz,1.75,.075,C.amber,{rx:Math.PI/2,seg:20,rs:4,glow:.65});
  }
  for(const z of [57,64,76,83]){ // shallow floor inlays leave aisle clear
    k.box(bx+hx,y+.048,bz+z,8,.027,.11,C.trim,o);
  }
  // Public room with actual open north door and furnishings. The shared
  // registered residence UI is reached within this accessible entry alcove.
  const sx=76,sz=105;
  box(sx,y+2.7,sz+8,17,5.4,.7,C.shell);for(const s of [-1,1]){
   box(sx+s*8,y+2.7,sz,.7,5.4,16,C.shell);box(sx+s*5.7,y+2.7,sz-8,5,5.4,.7,C.shell);
  }
  box(sx,y+5.6,sz,18,.5,17,C.lagoon);
  box(sx-4.8,y+.41,sz+4,4,.82,2.6,C.trim);box(sx+4.8,y+.65,sz+3,3,1.3,2.2,C.trim);
  // Dock vendor and a cabin cruiser floating below the original quay.
  box(126,y-.03,94,17,.14,15,C.trim,false);box(126,y+1,99,12,2,2.4,C.shell);box(126,y+3.5,97,15,.55,8,C.lagoon);
  k.wedge(220,1.9,34,10,3.4,27,.23,.56,C.shell,{ry:-.5,flat:true});k.sph(223,4.1,32,6,3,10,C.lagoon,o);k.tor(222,4.25,32,3.4,.10,C.teal,{rx:Math.PI/2,seg:20,rs:4,glow:1});
  // Fresnel-like blue fins on the existing dock columns, in the native batch.
  for(const s of [-1,1])for(const x of [117,159,199]){k.tor(x,y-.1,s*5.6,2.2,.16,C.teal,{rx:Math.PI/2,seg:16,rs:4});}
 } else if(r.kind==='ruins'){
  // Cinder Steps and Vesper Cells occupy a second, genuinely walkable
  // basalt ridge beyond the modern survey shelter; original stones remain untouched.
  const X=30;
  for(let z=94;z<=201;z+=8){
   box(X,y,z,15,.12,8.1,C.basalt,false); // court, sanctuary floor and this path step up 3 cm each so none share a plane
   for(const s of [-1,1]){
    const x=X+s*9.5;box(x,y+.3,z,1.45,.6,1.45,C.obsidian);
    if(z%16===14){k.cyl(bx+x,y+1.65,bz+z,.23,.42,2.7,C.coal,{seg:6});k.sph(bx+x,y+3.04,bz+z,.68,.68,.68,C.ember,{glow:1.1});}
   }
  }
  // Open public observation court and gauge.
  box(X,y-.11,104,52,.22,31,C.coal,false);
  for(const s of [-1,1]){const x=X+s*19;for(const z of [94,106,116]){box(x,y+3,z,2.4,6,2.4,C.obsidian);box(x,y+6.45,z,7,.9,6,C.basalt);}}
  box(X-15,y+1.05,101,9,2.1,3.5,C.coal);box(X+16,y+.8,105,9,1.6,3,C.basalt);
  k.cyl(bx+X+3,y+1,bz+103,.54,1.1,2,C.basalt,{seg:8});k.box(bx+X+3,y+2.1,bz+103,.75,.23,.68,C.ember,{glow:1});
  // Recessed sanctuary with angular basalt walls, a quiet nave and a
  // geometric lantern, not a replica of any existing franchise sanctuary.
  const cz=131;box(X,y-.06,cz,38,.18,35,C.obsidian,false);
  // Monumental entry, pale old stone nested in the contemporary local
  // basalt sanctuary. The approved original Listener gate aligns here;
  // these are authoritative pier footprints, not a solid doorway block.
  const gz=111;
  for(const s of [-1,1]){
   const x=X+s*8;boxes.push({x0:bx+x-1.7,x1:bx+x+1.7,y0:y,y1:y+15.3,z0:bz+gz-1.7,z1:bz+gz+1.7});
   for(const d of [3.85,5.05,5.9]){boxes.push({x0:bx+X+s*d-.65,x1:bx+X+s*d+.65,y0:y,y1:y+7,z0:bz+gz-1.7,z1:bz+gz+1.7});k.box(bx+X+s*d,y+3.5,bz+gz,.83,7,1.30,C.basalt,o);}
   k.taper(bx+x,y+7.9,bz+gz,2.0,15.2,2.0,.55,.62,C.coal,o);
   // Large independent native wing buttresses frame the older threshold
   // without duplicate visible modelling at the GLB's footprint.
   box(X+s*11.8,y+7.2,gz,3.5,14.4,3.5,C.obsidian);
   k.taper(bx+X+s*11.8,y+15.1,bz+gz,4.3,1.4,4.2,.70,.71,C.basalt,o);
   k.taper(bx+X+s*11.8,y+19.1,bz+gz,3.0,6.7,3.2,.45,.50,C.obsidian,o);
   for(let j=0;j<4;j++){k.box(bx+X+s*11.8,y+3.4+j*3.2,bz+gz-1.83,2.4,.16,.14,C.amber,{glow:.65});}
  }
  k.box(bx+X,y+14.8,bz+gz,25,.7,3.6,C.basalt,o);
  for(const j of [-1,1])k.taper(bx+X+j*8.8,y+16.1,bz+gz,7.3,1.4,3.8,.80,.7,C.obsidian,o);
  // Broad pointed roof with independently layered copper-patina ribs.
  for(let j=0;j<12;j++){
   const a=(j+.5)*Math.PI/12,x=X+Math.cos(a)*15.4,yy=y+13.3+Math.sin(a)*8.3;
   k.box(bx+x,yy,bz+cz,4.5,.72,35.5,j%3?C.obsidian:C.basalt,{rz:Math.atan2(-8.3*Math.cos(a),15.4*Math.sin(a)),flat:true});
   for(const dz of [-14,-5,5,14])k.box(bx+x,yy+.48,bz+cz+dz,4.5,.20,.48,C.amber,{rz:Math.atan2(-8.3*Math.cos(a),15.4*Math.sin(a)),flat:true});
  }
  // Sculpted central vault crown visible from the crater ridge, and
  // tall aperture glazing on either side of the unchanged central nave.
  k.tor(bx+X,y+22.6,bz+cz,4.4,.18,C.amber,{rx:Math.PI/2,seg:28,rs:5});
  k.taper(bx+X,y+23,bz+cz,8.0,1.55,11.0,.65,.72,C.basalt,o);
  for(const s of [-1,1])for(const dz of [-10,0,10]){
   const x=X+s*17.20,z=cz+dz;
   k.box(bx+x,y+7.8,bz+z,.20,6.2,4.8,C.basalt,o);
   k.box(bx+x-s*.18,y+7.8,bz+z,.09,5.8,4.3,C.amber,{glow:.57});
   for(const q of [-1,0,1])k.box(bx+x-s*.24,y+7.8,bz+z+q*1.3,.12,5.8,.20,C.obsidian,o);
   for(const yy of [5.2,8.0,10.4])k.box(bx+x-s*.3,y+yy,bz+z,.42,.15,4.6,C.basalt,o);
  }
  // Layered terraced seating and carved wall relief. Central eight-metre
  // aisle and the witnessed practice spot remain physically clear.
  for(const side of [-1,1])for(const dz of [-7,1,8]){
   box(X+side*7,y+.29,cz+dz,2.2,.58,3.4,C.coal);
   k.box(bx+X+side*7,y+.67,bz+cz+dz,2.1,.18,3.2,C.basalt,o);
   k.box(bx+X+side*8.01,y+1.12,bz+cz+dz,.22,1.1,3.3,C.obsidian,o);
  }
  for(const z of [122,132,142])for(const s of [-1,1]){
   k.box(bx+X+s*2.5,y+.065,bz+z,.14,.025,7.0,C.amber,{glow:.25});
   k.box(bx+X+s*3.8,y+.064,bz+z,.10,.025,7.0,C.basalt,o);
  }
  // Independent public observation court behind the sanctuary. Use native
  // carved surrounds around the registered shared practice model. Exact
  // obstacle footprints match its seven marker posts and chime frames.
  const px=X+15,pz=160;
  box(px,y-.03,pz,14,.10,14,C.basalt,false);
  for(const side of [-1,1]){
   for(const z of [154,165]){box(px+side*7,y+1.5,z,1.3,3,1.3,C.obsidian);k.box(bx+px+side*7,y+3.15,bz+z,1.55,.25,1.55,C.amber,o);}
   k.box(bx+px+side*7,y+3.45,bz+pz,1.5,.65,13.0,C.coal,o);
  }
  for(let i=0;i<7;i++){const a=i*.9+.3,rr=2.4+(i%2)*.7,x=px+Math.cos(a)*rr,z=pz+Math.sin(a)*rr,h=.5+(i%3)*.35;boxes.push({x0:bx+x-.26,x1:bx+x+.26,y0:y,y1:y+.68+(i%3)*.35,z0:bz+z-.26,z1:bz+z+.26});k.cyl(bx+x,y+.18+h*.45,bz+z,.15,.20,h*.85,C.basalt,{seg:6});}
  for(const side of [-1,1])for(const z of [-3.4,-1,1.4]){boxes.push({x0:bx+px+side*5.4-.16,x1:bx+px+side*5.4+.16,y0:y,y1:y+2.8,z0:bz+pz+z-.16,z1:bz+pz+z+.16});k.cyl(bx+px+side*5.4,y+1.5,bz+pz+z,.075,.09,2.7,C.coal,{seg:5});}
  // Register table in a genuinely open west-side pocket; fallback
  // supports the same footprint when the optional model is unavailable.
  const tx=X-14,tz=167;boxes.push({x0:bx+tx-1.192,x1:bx+tx+1.112,y0:y,y1:y+1,z0:bz+tz-.662,z1:bz+tz+1.172});
  k.cyl(bx+tx,y+.35,bz+tz,.19,.25,.7,C.coal,{seg:6});k.box(bx+tx,y+.79,bz+tz,1.8,.12,1.15,C.basalt,o);

  for(const s of [-1,1]){
   box(X+s*18,y+6.5,cz,1.2,13,35,C.coal);box(X+s*12,y+6.5,cz-17,12,13,1.2,C.obsidian);
   for(const z of [-10,0,10]){
    box(X+s*11,y+4.5,cz+z,2.7,9,2.7,C.basalt);box(X+s*14,y+.62,cz+z,4.4,1.24,3.3,C.coal);
    k.box(bx+X+s*11,y+8.6,bz+cz+z,2.9,.18,2.9,C.ember,{glow:.85});
   }
   k.taper(bx+X+s*12,y+14,bz+cz,13,2,36,.68,.72,C.obsidian,o);
  }
  for(const s of [-1,1])box(X+s*11.5,y+5.5,cz+17,14,11,1.1,C.coal);
  k.plate([[bx+X-8,bz+cz-18],[bx+X+8,bz+cz-18],[bx+X+12,bz+cz+19],[bx+X-12,bz+cz+19]],y+15.8,1.2,C.basalt,o);
  k.tor(bx+X,y+9,bz+cz+16,4.7,.28,C.amber,{seg:24,rs:6,flat:true});
  // Independent workers' Vesper settlement: warm geothermal exchange
  // shelter, cell houses, inspection benches and west-facing overlook.
  for(const side of [-1,1]){
   const xx=X+side*18;
   box(xx,y+3,179,13,6,16,C.obsidian);
   k.taper(bx+xx,y+7,bz+179,15,2,18,.65,.85,C.basalt,o);
   for(let j=0;j<3;j++)k.box(bx+xx-4+j*4,y+3.3,bz+170.8,2,2.4,.15,C.amber,{glow:.75});
   box(X+side*12,y+.65,191,6,1.3,3,C.basalt);
  }
  for(const s of [-1,1]){box(X+s*7,y+3,196,1.2,6,1.2,C.obsidian);box(X+s*7,y+3,187,1.2,6,1.2,C.obsidian);}
  box(X,y+6.3,192,17,.6,13,C.basalt);box(X,y+.8,201,14,1.6,1,C.coal);
  // Layered angular lintels, warm observation slits and glazed mineral
  // lantern blades lift shadow detail without adding per-fixture lights.
  for(const side of [-1,1])for(const z of [112,123,134,145]){
    const x=X+side*18.7;
    k.taper(bx+x,y+6.5,bz+z,2.25,13.2,4.8,.52,.6,C.basalt,{flat:true});
    for(let h=2;h<10;h+=2)k.box(bx+x+side*.9,y+h,bz+z,.15,.23,3.4,C.amber,{glow:.8});
    k.box(bx+x+side*.35,y+12.6,bz+z,2.4,.45,5.3,C.obsidian,o);
  }
  for(const z of [117,128,140])for(const side of [-1,1]){
    k.box(bx+X+side*16.8,y+6,bz+z,.17,5.5,4.2,C.basalt,o);
    k.box(bx+X+side*16.65,y+6,bz+z,.12,.38,3.8,C.amber,{glow:1.2});
    k.box(bx+X+side*16.65,y+4,bz+z,.12,.18,3.8,C.amber,{glow:.95});
  }
  // An archive fitting shares an exact physical obstruction with its
  // existing approved original GLB and compact visual fallback.
  const archive=new k.constructor();
  archive.box(bx+X-14,y+2.9,bz+125,9,5.8,3.8,C.coal,o);
  for(let j=0;j<4;j++){archive.box(bx+X-17.8+j*2.4,y+3,bz+125+1.96,.68,3.4,.18,C.amber,{glow:.48});}
  const archiveFallback=archive.build({compact:true,cast:false,receive:true});local.add(archiveFallback);fallbacks.set('cinder-listener-archive',archiveFallback);
  boxes.push({x0:bx+X-18.5,x1:bx+X-9.5,y0:y,y1:y+5.85,z0:bz+125-1.90,z1:bz+125+1.85});
  // Elevated ring over the central nave, suspended completely above headroom.
  for(const z of [121,138]){
    k.tor(bx+X,y+10.4,bz+z,8,.22,C.amber,{arc:Math.PI,seg:24,rs:5,glow:1.05});
    for(const side of [-1,1])k.box(bx+X+side*7.8,y+9.5,bz+z,.50,1.2,.50,C.ember,{glow:.8});
  }
  for(const z of [122,132,142])k.box(bx+X,y+.053,bz+z,7.6,.045,.16,C.amber,{glow:.23});
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const xx=X+side*18,zz=179-7;
    k.box(bx+xx-4+j*4,y+3.1,bz+zz-.72,2.7,3.1,.26,C.basalt,o);
    k.box(bx+xx-4+j*4,y+3.1,bz+zz-.90,1.6,2.1,.11,C.amber,{glow:.9});
    k.cyl(bx+xx+side*4,y+7.7,bz+179+j*1.8,.25,.4,2.4,C.coal,{seg:7});
  }
  // Geological fissures drape the actual cone flank outside the public path.
  // These glowing mineral cracks are scenic, not a walkable lava bridge;
  // the existing unsafe crater collision/landing and rescue rule stays active.
  for(let branch=0;branch<5;branch++){
    const angle=2.05+branch*.67,pts=[];
    for(let i=0;i<15;i++){
      const radius=46+i*7.3,a=angle+Math.sin(i*.46+branch)*.19+Math.sin(i*.92+branch*2)*.055;
      const x=EMBER.coneX+Math.cos(a)*radius,z=EMBER.coneZ+Math.sin(a)*radius;
      const w=(1.8+Math.sin(i*.48+branch)*.75)*(1-i*.025);
      pts.push([x,z,w]);
    }
    for(let i=1;i<pts.length;i++){
      const [a,b,w]=pts[i-1],[x,z,w2]=pts[i],dx=x-a,dz=z-b,norm=Math.hypot(dx,dz)||1;
      const nx=-dz/norm,nz=dx/norm;
      for(const [scale,c] of [[1.65,0x312324],[.72,0xe55826],[.30,0xffb14e]]){
        const poly=[[a+nx*w*scale,b+nz*w*scale],[x+nx*w2*scale,z+nz*w2*scale],[x-nx*w2*scale,z-nz*w2*scale],[a-nx*w*scale,b-nz*w*scale]];
        // Native strip geometry respects vertical geology rather than floating flat plates.
        const geo=new THREE.BufferGeometry(),v=[];for(const j of [0,1,2,0,2,3]){const [px,pz]=poly[j];v.push(px,groundHeight(px,pz)+.22+(1.65-scale)*.07,pz);}geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();k.add(geo,c,0,0,0,1,1,1,{flat:true,glow:scale<1?1.4:0});geo.dispose();
      }
    }
  }
  // Molten crater surface lies on the actual sampled floor, clearly distinct
  // from traversable basalt. This floor is explicitly unsafe and not landable.
  k.cyl(EMBER.coneX,43.35,EMBER.coneZ,21.8,21.8,.26,0xff7232,{seg:32,glow:1.45,flat:true});
  k.tor(EMBER.coneX,43.54,EMBER.coneZ,13.6,.42,0xffbf56,{rx:Math.PI/2,seg:28,rs:5,glow:1.3});
  k.tor(EMBER.coneX,43.55,EMBER.coneZ,7.0,.28,0xf6a333,{rx:Math.PI/2,seg:22,rs:4,glow:1.1});
  for(let q=0;q<6;q++){
   const a=q*Math.PI/3,x=EMBER.coneX+Math.cos(a)*59,z=EMBER.coneZ+Math.sin(a)*59;
   k.taper(x,105,z,6+q%2*3,9+q%3*4,7,.55,.65,C.obsidian,{ry:a,flat:true});
  }
 }
}
export function extendElyndraSkyline(k,r){
 const y=r.y;
 if(r.kind==='academy'){
  for(const [x,z,h,rad] of [[72,79,25,6.2],[126,52,19,5],[125,78,15,4.8]]){k.cyl(r.x+x,y+h*.45,r.z+z,rad*.72,rad,h*.9,C.shell,{seg:8});k.sph(r.x+x,y+h*.82,r.z+z,rad*2,rad*1.3,rad*2,C.lagoon,o);}
  k.box(r.x+98,y+9,r.z+68,28,5,34,C.lagoon,o);for(const [x,z,h,radius] of [[52,144,35,5.6],[113,119,41,5.2],[138,126,29,4.7],[145,154,24,4.4]]){k.cyl(x,y+h*.48,z,radius*.54,radius,h*.96,C.shell,{seg:8});k.sph(x,y+h*.96,z,radius*1.5,3.4,radius*1.5,C.lagoon,o);}for(const [x,z,w,d,h] of [[59,125,20,16,8],[63,149,26,17,8.5],[116,134,30,20,10.5],[131,160,24,16,7.5]])k.box(x,y+h*.5,z,w,h,d,C.lagoon,o);
 }else if(r.kind==='ruins'){
  k.box(r.x+30,y+7,r.z+131,38,14,35,C.obsidian,o);k.box(r.x+30,y+16,r.z+131,22,2,36,C.basalt,o);
  for(const s of [-1,1])k.box(r.x+30+s*18,y+3.6,r.z+179,13,7,16,C.coal,o);
  k.cyl(EMBER.coneX,43.35,EMBER.coneZ,21.8,21.8,.27,0xff7232,{seg:16,glow:1.25,flat:true});
 }
}
