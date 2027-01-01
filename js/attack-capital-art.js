// Regional native attack-capital design kit. All geometry uses the existing
// Ship fore/aft Kit batches, metres +Y up, bow -Z. Physical rooms stay at human
// scale and the aft mouth remains open. No active registration or state.
import { graphicsLevel } from './graphics-quality.js';
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';
const SIDES=[-1,1],flat={flat:true},HALF=Math.PI/2;

// Profile columns: length fraction, inner fraction, outer fraction, deck mass
// thickness multiplier. Each regional profile is a different primary plan,
// not simply side ornaments on the same uninterrupted rectangular plate.
const CONTOURS=Object.freeze({
 stepped:[[0,.12,.24,.48],[.14,.04,.51,.78],[.34,0,.84,1],[.61,.02,1,1],[.82,.11,.83,.9],[1,.2,.7,.8]],
 ribbed:[[0,.4,.52,.42],[.12,.2,.72,.8],[.27,.08,.96,1],[.39,.52,.69,.52],[.53,.07,1,1.04],[.65,.55,.72,.48],[.81,.06,.94,.96],[1,.13,.85,.82]],
 arched:[[0,.24,.34,.48],[.15,.45,.63,.72],[.34,.68,.93,.85],[.53,.63,1,.96],[.69,.48,.88,.88],[.84,.15,.72,.85],[1,.08,.52,.7]],
 lattice:[[0,.5,.62,.55],[.16,.63,.8,.7],[.32,.13,.46,.62],[.48,.1,.93,1],[.62,.5,.68,.56],[.78,.48,1,.88],[1,.27,.58,.73]],
 crescent:[[0,.72,.8,.48],[.12,.61,.87,.62],[.28,.38,1,.88],[.5,.12,.84,.94],[.68,.03,.53,.8],[.84,.14,.56,.75],[1,.48,.81,.72]],
});
const mix=(a,b,t)=>a+(b-a)*t;
const interp=(rows,u)=>{const i=rows.findIndex((r,j)=>j&&r[0]>=u),b=rows[i<1?rows.length-1:i],a=rows[(i<1?rows.length-1:i)-1],t=(u-a[0])/(b[0]-a[0]);return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)];};
export function authorAttackCapitalHull(S,id,quality,dock){
 const d=ATTACK_CAPITAL_DEFS[id];if(!d)throw new RangeError('Unknown higher-tier attack hull: '+id);
 const q=graphicsLevel(quality),P=d.palette,rank=d.rank,large=rank-2,aft=72,bow=aft-d.length,rear=30,
  outer=d.beam/2-2,span=outer-56,deep=37+large*13,len=rear-bow,
  contour=CONTOURS[d.style],heavy=d.variant==='line';
 const box=(x,y,z,w,h,l,c)=>S.box(x,y,z,w,h,l,c,flat);
 const house=(x,y,z,w,h,l,c)=>S.solid(x,y,z,w,h,l,c,flat);
 const glow=(x,y,z,w,h,l,c=P.g)=>S.box(x,y,z,w,h,l,c,{glow:1.5});
 const taper=(x,y,z,w,h,l,c,tx=.7,tz=.8)=>S.taper(x,y,z,w,h,l,tx,tz,c,flat);
 const plate=(pts,y,h,c,col=true)=>{
  const zs=pts.map(p=>p[1]),xs=pts.map(p=>p[0]),z0=Math.min(...zs),z1=Math.max(...zs),x0=Math.min(...xs),x1=Math.max(...xs);
  S.k((z0+z1)/2).plate(pts,y,h,c,flat);
  if(col)S.col((x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0);
 };
 if(!dock?.areas?.length||dock.areas.some(a=>Math.max(Math.abs(a.x0),Math.abs(a.x1))>=56||a.y1>31||a.y0<0||a.z0<=bow+5))
  throw new Error('Higher-tier shell cannot surround this deck: '+id);

 // The occupied deck itself remains the established sealed room chain. The
 // surrounding keel/roof breaks down into a narrowing prow and tapering
 // tails rather than extending one ship-sized solid slab around the void.
 const deckFore=dock.bounds.z0-4,coreRows=[[bow,heavy?30:15],[Math.min(deckFore,bow+len*.17),heavy?49:37],[deckFore,54],[rear,49]];
 const coreZ=coreRows.filter((r,i,a)=>!i||r[0]>a[i-1][0]);
 for(let i=1;i<coreZ.length;i++){
  const [z0,w0]=coreZ[i-1],[z1,w1]=coreZ[i],pts=[[-w0,z0],[w0,z0],[w1,z1],[-w1,z1]];
  plate(pts,-12-deep*.1,10+deep*.2,P.c);
  plate(pts,38+deep*.1,10+deep*.2,P.a);
 }
 // Distinct outer primary forms: stepped metropolitan armored wedges,
 // modular ribbed workframe, swept living arc, angular open lattice, and
 // curved double crescent. Inboard rails support the shell but leave the
 // entire collision reservation clear. All major profile facets are solid.
 const local=u=>{const [lo,hi,h]=interp(contour,u);return [56+span*lo,56+span*(heavy?hi:mix(lo,hi,.86)),h];};
 for(const sx of SIDES){
  for(let i=1;i<contour.length;i++){
   const u0=contour[i-1][0],u1=contour[i][0],z0=bow+len*u0,z1=bow+len*u1,
    [lo0,hi0,h0]=local(u0),[lo1,hi1,h1]=local(u1),z=(z0+z1)/2,w=(hi0-lo0+hi1-lo1)/2,
    x=sx*(lo0+hi0+lo1+hi1)/4,h=deep*(h0+h1)*.5;
   const pts=[[sx*lo0,z0],[sx*hi0,z0],[sx*hi1,z1],[sx*lo1,z1]];
   plate(pts,8,h,i%2?P.a:P.b);
   // Deep inset bevel and contrasting underside structure follow the same
   // primary silhouette. Raised panel is a geometry facet even at Low.
   const shrink=.23,inner0=mix(lo0,hi0,shrink),inner1=mix(lo1,hi1,shrink),out0=mix(lo0,hi0,.84),out1=mix(lo1,hi1,.84);
   plate([[sx*inner0,z0+1],[sx*out0,z0+1],[sx*out1,z1-1],[sx*inner1,z1-1]],8-h*.42,h*.25,P.c);
   const seg=z1-z0;
   taper(x,8+h*.5+1.5,z,w*.72,3,seg*.75,P.b,.76,.73);
   glow(x,8+h*.5+3.1,z,w*.46,.36,seg*.63,P.t);
   // Roof armor upgrades use actual stepped/beveled facets with material
   // channels, not line-only or colour-only changes. All detail fits within
   // the Low silhouette envelope and adds no new collision.
   for(let level=1;level<=q;level++){
    const dz=seg/(3+level),y=8+h*.5+1.2;
    for(let k=0;k<level+1;k++){
     const z2=z0+seg*(k+1)/(level+2),x2=x+sx*((k%2?1:-1)*w*.15);
     taper(x2,y,z2,w*.26,2.1,dz*.55,P.c,.55,.7);
     box(x2,y+1.14,z2,w*.16,.55,dz*.35,P.t);
     if(level>=2){
      for(const v of [-1,1])box(x2+sx*v*w*.14,y+.45,z2,1.1,1.2,dz*.54,P.b);
      glow(x2,y+1.5,z2,w*.12,.18,dz*.29,P.win[0]);
     }
    }
   }
   // Material windows on each local facet, supporting the changing contour.
   for(const v of [.28,.7]){
    const u=mix(u0,u1,v),[lo,hi]=local(u),z2=bow+len*u;
    box(sx*(hi-.32),8,z2,.58,h*.42,seg*.23,P.c);
    glow(sx*(hi+.04),8+h*.12,z2,.24,1.3,seg*.18,P.win[0]);
   }
  }
  // Link plate segments to the physical central ship without filling any
  // deck volume. Exposed ribs, diagonal braces, and through-space negative
  // shapes are deliberate on the arched, lattice, and crescent families.
  const linkUs=d.style==='stepped'?[.24,.46,.69,.84]:d.style==='ribbed'?[.22,.51,.77]:d.style==='arched'?[.14,.42,.76]:d.style==='lattice'?[.2,.45,.69,.88]:[.13,.33,.62,.9];
  for(const u of linkUs){
   const [lo,hi,h]=local(u),z=bow+len*u,y=37+deep*.1;
   const x=sx*lo,base=sx*49;
   S.bar([base,y,z-9],[x,8+deep*h*.5,z+9],5+large,P.b);
   S.bar([base,y-5,z+9],[x,8+deep*h*.5-5,z-9],2.5,P.t);
   if(d.style==='arched'||d.style==='crescent')S.tor(sx*(lo+hi)/2,8+deep*h*.5+3,z,Math.max(3,(hi-lo)*.33),.7,P.t,{rx:HALF,seg:24,rs:4});
  }
  // Heavy variants introduce a second armor deck across a broad local
  // shoulder; light variants have long narrow upper outriggers.
  const u=heavy?.58:.37,[lo,hi,h]=local(u),cx=sx*(lo+hi)/2,z=bow+len*u,w=hi-lo;
  if(heavy){
   taper(cx,8+deep*h*.5+8,z,w*.92,11+large*3,len*.20,P.b,.7,.88);
   taper(cx,8+deep*h*.5+15+large,z,w*.7,5,len*.14,P.c,.62,.64);
   glow(cx,8+deep*h*.5+18+large,z,w*.47,.4,len*.11,P.t);
  }else{
   plate([[sx*lo,z-len*.13],[sx*hi,z+len*.07],[sx*hi,z+len*.14],[sx*lo,z+len*.06]],8+deep*h*.5+6,6+large*1.6,P.b,false);
   glow(cx,8+deep*h*.5+10+large,z,w*.24,.4,len*.13,P.win[1]);
  }
  // The stern reads differently per maker and rank: staggered narrow pods,
  // one large industrial bell plus auxiliaries, paired vertical arc bells,
  // angular two-pod bridges, or curved outward triple nacelles.
  const count=d.style==='ribbed'?(rank>=4?2:1):d.style==='crescent'?(rank>=4?3:2):d.style==='arched'?2:d.style==='lattice'?(rank>=4?3:2):(rank>=4?3:2),
   vertical=d.style==='arched',center=56+span*.54,
   rad=Math.min((vertical?span*.37:span/(count*2.9)),12+large*4),
   elen=27+large*4;
  for(let j=0;j<count;j++){
   const delta=j-(count-1)/2,ex=sx*(center+(vertical?0:delta*rad*2.12)),ey=vertical?9+delta*rad*1.72:d.style==='ribbed'?-5+j*2:d.style==='crescent'?12+Math.abs(delta)*3:8,
    z=aft-elen;
   const casing=rad*1.18;
   S.zcyl(ex,ey,z-8,casing,casing,16,P.c,{seg:12});
   S.col(ex,ey,z-8,casing*2,casing*2,16);
   S.nozzle(ex,ey,z,rad,elen,P);
   S.col(ex,ey,z+elen/2,rad*2,rad*2,elen);
   if(d.style==='lattice')taper(ex,ey+rad*.8,z-5,casing*2.1,6,18,P.b,.72,.82);
   if(d.style==='crescent'||d.style==='arched')S.tor(ex,ey,z+elen*.35,casing*.83,.55,P.t,{seg:24,rs:5});
   if(q>=1)for(const v of [-1,1])box(ex+v*rad*.8,ey,z+elen*.28,1.5,rad*.7,elen*.3,P.b);
  }
  const widest=contour.find(r=>r[2]===1)?.[0]??.5;
  glow(sx*(local(widest)[1]+.6),8,bow+len*widest,1,1,1,sx<0?0xff3939:0x4aff80);
 }
 // Tier-specific silhouettes: compact raised command island, cruiser stacked
 // deckhouse, carrier's broad axial operations deck and dreadnought's layered
 // command spine. The real bridge stays in the native forward room; decorative
 // superstructure does not advertise extra inaccessible rooms.
 const top=43+deep*.2,mid=bow+len*(heavy?.63:.43);
 let anchorY=top;
 if(rank===2){
  taper(0,top+9,mid,54,18,len*.18,P.b,.53,.75);anchorY=top+18;
  glow(0,top+9,mid-len*.09-.3,31,2.6,.45,P.win[0]);
 }else if(rank===3){
  taper(0,top+11,mid,72,22,len*.26,P.b,.7,.76);taper(0,top+28,mid-len*.035,44,12,len*.17,P.c,.5,.8);anchorY=top+34;
  for(const sx of SIDES)glow(sx*18,top+25,mid-len*.12,12,2,.45,P.win[0]);
 }else if(rank===4){
  const deckLen=len*.34,deckW=90;
  plate([[-deckW*.44,mid-deckLen*.5],[deckW*.44,mid-deckLen*.5],[deckW*.63,mid+deckLen*.5],[-deckW*.63,mid+deckLen*.5]],top+8,16,P.b);
  taper(0,top+24,mid-len*.03,64,16,len*.14,P.c,.55,.7);anchorY=top+32;
  for(const sx of SIDES)glow(sx*27,top+15,mid,3,.45,deckLen*.82,P.g);
 }else{
  for(const [j,w,h,u] of [[0,102,30,.33],[1,76,22,.21],[2,47,20,.12]]){
   const y=top+15+j*25; taper(0,y,mid-len*j*.04,w,h,len*u,j===1?P.c:P.b,.65-j*.12,.65);
   glow(0,y,mid-len*j*.04-len*u*.5-.3,w*.6,3,.45,P.win[0]);anchorY=y+h/2;
  }
 }
 // Regional roof crest, distinct from the regional side contour.
 if(d.style==='stepped')taper(0,anchorY+4,mid,18,8,len*.07,P.t,.6,.6);
 if(d.style==='ribbed')for(const sx of SIDES)S.zcyl(sx*13,anchorY+3,mid,5,5,len*.084,P.b,{seg:12});
 if(d.style==='arched')S.sph(0,anchorY+4,mid,24,9,28,P.b,{flat:true});
 if(d.style==='lattice'){S.bar([-18,anchorY+1,mid],[0,anchorY+14,mid],3,P.b);S.bar([18,anchorY+1,mid],[0,anchorY+14,mid],3,P.t);}
 if(d.style==='crescent')S.tor(0,anchorY+5,mid,12,2.1,P.t,{rx:HALF,seg:36,rs:6});
 glow(0,anchorY+2,mid,4,.8,3,P.g);
 return d;
}
