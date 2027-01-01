// Bounded, original native exterior shell for the higher-tier attack catalogue.
// Metres +Y up; bow -Z, stern +Z. All occupied deck voids are reserved.
// Primitive output enters the existing Ship batches (no extra meshes/materials).
import { graphicsLevel } from './graphics-quality.js';
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';
const SIDES=[-1,1],flat={flat:true},HALF=Math.PI/2;

// Hull and deck dimensions are deliberately independent. The same connected
// human-scale rooms sit inside a much larger tier-specific hull.
export function authorAttackCapitalHull(S,id,quality,dock){
 const d=ATTACK_CAPITAL_DEFS[id];if(!d)throw new RangeError('Unknown higher-tier attack hull: '+id);
 const q=graphicsLevel(quality),P=d.palette,rank=d.rank,large=rank-2,aft=72,bow=aft-d.length,half=d.beam/2,
  outer=half-2,sideWidth=outer-56,sideX=56+sideWidth/2,deep=36+large*13,
  rear=30,fore=bow+d.length*.15,bodyLen=rear-fore;
 const house=(x,y,z,w,h,l,c)=>S.solid(x,y,z,w,h,l,c,flat);
 const wedge=(x,y,z,w,h,l,fx,fy,c)=>{
  S.wedge(x,y,z,w,h,l,fx,fy,c,flat);
  // Native hull collision is a segmented proxy; every segment stays outside
  // the room/approach reservation independently of its quality.
  for(let i=0;i<5;i++){const f=(i+1)/5;S.col(x,y,z-l/2+(i+.5)*l/5,w*(fx+(1-fx)*f),h*(fy+(1-fy)*f),l/5);}
 };
 const box=(...args)=>S.box(...args);
 const glow=(x,y,z,w,h,l,c=P.g)=>box(x,y,z,w,h,l,c,{glow:1.5});
 const band=(x,y,z,w,l,c=P.t)=>box(x,y,z,w,.8,l,c,flat);
 if(!dock?.areas?.length||dock.areas.some(a=>Math.max(Math.abs(a.x0),Math.abs(a.x1))>=56||a.y1>31||a.y0<0||a.z0<=bow+5))
  throw new Error('Higher-tier shell cannot surround this deck: '+id);

 // Common armored floor and crown wrap the native dock without filling it.
 // Leave the entire approach axis open aft of the existing mouth (+65).
 house(0,-11-deep*.1,(bow+rear)/2,112,10+deep*.2,rear-bow,P.c);
 house(0,37+deep*.10,(bow+rear)/2,112,10+deep*.2,rear-bow,P.a);
 for(const sx of SIDES){
  const x=sx*sideX, baseY=8;
  house(x,baseY,(fore+rear)/2,sideWidth,deep,bodyLen,P.a);
  wedge(x,baseY,(bow+fore)/2,sideWidth,deep,fore-bow,d.variant==='rapid'?.25:.63,.66,P.b);
  house(x,baseY-deep*.33,(fore+rear)/2,sideWidth*.78,deep*.35,bodyLen*.82,P.c);
  // Purposeful exterior window troughs and guard rails stay outside local deck geometry.
  for(let j=0;j<5+large;j++){
   const z=fore+bodyLen*(j+.5)/(5+large);
   box(sx*outer,baseY,z,.8,deep*.56,bodyLen/(8+large),P.c,flat);
   glow(sx*(outer+.48),baseY+deep*.12,z,.34,1.5,bodyLen/(10+large),P.win[0]);
   band(x,baseY+deep*.5+.5,z,sideWidth*.86,bodyLen/(7+large),P.t);
  }
  // Different layouts and silhouettes by planetary yard; these are not recolors.
  if(d.style==='stepped'){
   for(let j=0;j<2+large;j++){
    const z=fore+bodyLen*(j+.5)/(2+large),w=sideWidth*(.7-j*.09);
    house(x,deep*.65+8+j*3,z,w,9+j*3,bodyLen/(3.5+large),P.b);
   }
  }else if(d.style==='ribbed'){
   for(let j=0;j<4+large;j++){
    const z=fore+bodyLen*(j+.5)/(4+large);
    house(sx*(sideX+sideWidth*.12),deep*.43+10,z,sideWidth*.76,12,8+large*3,P.b);
    band(x,deep*.43+16.4,z,sideWidth*.7,5,P.t);
   }
  }else if(d.style==='arched'){
   for(let j=0;j<2+large;j++){
    const z=fore+bodyLen*(j+.5)/(2+large),r=Math.min(sideWidth*.35,19+large*5);
    S.sph(x,deep*.65+8,z,r*2,r*.9,r*2,P.b,{flat:true});
    S.tor(x,deep*.65+7,z,r,.9,P.t,{rx:HALF,seg:28,rs:4});
    glow(x,deep*.65+9,z,r*.9,.65,r*.38,P.win[0]);
   }
  }else if(d.style==='lattice'){
   for(let j=0;j<3+large;j++){
    const z=fore+bodyLen*(j+.5)/(3+large),span=sideWidth*.38,y=deep*.62+10;
    S.bar([x-span,y,z-15],[x+span,y+8,z+15],3,P.b);
    S.bar([x+span,y,z-15],[x-span,y+8,z+15],3,P.t);
    house(x,y-2,z,sideWidth*.78,4,8,P.c);
   }
  }else{
   // Segmented curved upper crown and deliberately visible gaps.
   let prev=null;
   for(let j=0;j<7;j++){
    const t=j/6,z=fore+bodyLen*(.1+t*.8),
     cx=x+sx*Math.sin(t*Math.PI)*sideWidth*.24,y=deep*.58+10;
    if(prev)S.bar(prev,[cx,y,z],4+large,P.b);
    glow(cx,y+2,z,2.2,.7,8,P.win[1]);prev=[cx,y,z];
   }
   house(x,deep*.43+8,fore+bodyLen*.55,sideWidth*.8,7,bodyLen*.22,P.t);
  }
  if(d.variant==='rapid'){
   // Narrow forward continuation gives the light variant a pronounced split bow.
   const fx=sx*(56+sideWidth*.27),depth=bodyLen*.38;
   wedge(fx,deep*.56+8,fore+depth*.5,sideWidth*.42,9+large*5,depth,.22,.7,P.b);
   glow(fx,deep*.56+13+large*2.5,fore+depth*.55,2,.5,depth*.65,P.g);
  }else{
   // Broad outer armor shoulders and stepped raised terrace.
   house(x,deep*.64+12,fore+bodyLen*.63,sideWidth*.93,11+large*4,bodyLen*.42,P.b);
   house(sx*(sideX+sideWidth*.2),deep*.8+19,fore+bodyLen*.72,sideWidth*.47,8,bodyLen*.22,P.c);
  }
  // Existing visual nozzle constructor, with rank-dependent count and size.
  // All exhaust housings are outside the registered hangar approach.
  const count=rank>=4?2:1,rad=Math.min(sideWidth/(count*2.5),12+large*3);
  const len=30+large*4;
  for(let j=0;j<count;j++){
   const ex=x+sx*((j-(count-1)/2)*rad*2.1);
   S.zcyl(ex,baseY,aft-len-8,rad,rad,16,P.c,{seg:12});
   S.col(ex,baseY,aft-len-8,2*rad,2*rad,16);
   S.nozzle(ex,baseY,aft-len,rad,len,P);
   S.col(ex,baseY,aft-len/2,2*rad,2*rad,len);
  }
  glow(sx*(outer+.6),baseY,fore,1,1,1,sx<0?0xff3939:0x4aff80);
  // Quality only adds bounded surface seams. Main silhouette and collisions
  // have identical envelopes at every level.
  for(let level=1;level<=q;level++)for(let j=0;j<5+large;j++){
   const z=fore+bodyLen*(j+.5)/(5+large);
   box(sx*(outer+.9),baseY-deep*.3+level*3,z,.4,1.3,bodyLen/(12+large),P.t,flat);
  }
 }
 // Rank-distinct, central superstructure on the roof, not in the bridge.
 for(let j=0;j<=large;j++){
  const z=fore+bodyLen*(.24+j*.18),width=58-j*7,h=9+j*3;
  house(0,45+deep*.2+h/2,z,width,h,bodyLen/(4+large),P.b);
  band(0,45+deep*.2+h+.45,z,width*.84,bodyLen/(5+large),P.t);
 }
 glow(0,38+deep*.2,bow+.45,8,1,.5,P.win[0]);
 return d;
}
