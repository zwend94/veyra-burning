// Hand-authored extensions to the existing Crownwater and Silent Basin regional batches.
// box is the same render+collision authoring helper as the original six settlements.
import {EMBER} from './elyndra-geography.js';
const C={shell:0xddd9bf,lagoon:0x326b76,teal:0x62bfc1,trim:0x284f57,amber:0xdfb078,obsidian:0x242834,basalt:0x514c52,coal:0x352e34,ember:0xff8548};
const o={flat:true};
export function extendElyndraArchitecture(k,r,box){
 const {x:bx,z:bz,y}=r;
 if(r.kind==='academy'){
  // Pelagic exchange: a broad waterfront avenue, rib vault, working
  // inspection hall and inner residence court. Front doors remain physically open.
  box(92,y-.055,70,76,.12,73,C.shell,false);
  box(59,y-.035,48,33,.12,11,C.lagoon,false);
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
   box(x,base+h*.45,z,rad*.95,h*.9,rad*.95,C.shell,true); // core collision, visually inside curved exterior
   k.cyl(bx+x,base+h+2,bz+z,.33,.67,4,C.trim,{seg:8});
   k.sph(bx+x,base+h+4,bz+z,1.4,1.1,1.4,C.teal,{glow:1});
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
   box(X,y-.035,z,15,.12,8.1,C.basalt,false);
   for(const s of [-1,1]){
    const x=X+s*9.5;box(x,y+.3,z,1.45,.6,1.45,C.obsidian);
    if(z%16===14){k.cyl(bx+x,y+1.65,bz+z,.23,.42,2.7,C.coal,{seg:6});k.sph(bx+x,y+3.04,bz+z,.68,.68,.68,C.ember,{glow:1.1});}
   }
  }
  // Open public observation court and gauge.
  box(X,y-.08,104,52,.22,31,C.coal,false);
  for(const s of [-1,1]){const x=X+s*19;for(const z of [94,106,116]){box(x,y+3,z,2.4,6,2.4,C.obsidian);box(x,y+6.45,z,7,.9,6,C.basalt);}}
  box(X-15,y+1.05,101,9,2.1,3.5,C.coal);box(X+16,y+.8,105,9,1.6,3,C.basalt);
  k.cyl(bx+X+3,y+1,bz+103,.54,1.1,2,C.basalt,{seg:8});k.box(bx+X+3,y+2.1,bz+103,.75,.23,.68,C.ember,{glow:1});
  // Recessed sanctuary with angular basalt walls, a quiet nave and a
  // geometric lantern, not a replica of any existing franchise sanctuary.
  const cz=131;box(X,y-.065,cz,38,.18,35,C.obsidian,false);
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
  k.box(r.x+98,y+9,r.z+68,28,5,34,C.lagoon,o);
 }else if(r.kind==='ruins'){
  k.box(r.x+30,y+7,r.z+131,38,14,35,C.obsidian,o);k.box(r.x+30,y+16,r.z+131,22,2,36,C.basalt,o);
  for(const s of [-1,1])k.box(r.x+30+s*18,y+3.6,r.z+179,13,7,16,C.coal,o);
  k.cyl(EMBER.coneX,43.35,EMBER.coneZ,21.8,21.8,.27,0xff7232,{seg:16,glow:1.25,flat:true});
 }
}
