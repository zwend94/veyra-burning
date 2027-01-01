// Actual native deck construction using the same private Ship and buildDock
// constructors as registered capital hulls. No registration side-effects.
import { buildDeck } from './capital-deck.js';
import { hullProbe } from './capital-hulls.js';
import { graphicsLevel } from './graphics-quality.js';
import { ATTACK_CAPITAL_DEFS } from './attack-capital-definitions.js';
import { authorAttackCapitalHull } from './attack-capital-art.js';
export { ATTACK_CAPITAL_DEFS,applyAttackCapitalRole,applyAttackCapitalMounts } from './attack-capital-definitions.js';

// Native upper-room and bridge fittings deliberately clear all service and
// crew lanes. Regional shape vocabulary carries through the actual playable
// halls: angled ribs, ribbed bands, vaulted rings, diagonals or curved arches.
function dressAttackDeck(S,dock,d,quality){
 const P=d.palette,q=graphicsLevel(quality),f={flat:true};
 const box=(x,y,z,w,h,l,c)=>S.box(x,y,z,w,h,l,c,f);
 const light=(x,y,z,w,h,l,c=P.g)=>S.box(x,y,z,w,h,l,c,{glow:1.2});
 for(const r of dock.rooms){
  const mid=r.cz,half=r.half,h=r.h,z0=r.z0+6,z1=r.z1-6,len=z1-z0;
  if(len<12)continue;
  const n=r.kind==='bridge'?3+Math.min(2,d.rank-2):Math.min(3,2+Math.floor(len/50));
  for(let i=0;i<n;i++){
   const z=z0+len*(i+.5)/n;
   for(const sx of [-1,1]){
    if(d.style==='stepped'){
     box(sx*(half-.36),h-2,z,.45,3.4,4.8,P.c);
     S.bar([sx*(half-.5),h-3.3,z],[sx*(half-6),h-.9,z],.68,P.b);
     light(sx*(half-.59),h-2.2,z,.12,.32,3.2,P.g);
    }else if(d.style==='ribbed'){
     for(const u of [-1.65,0,1.65])box(sx*(half-.3),h-2.5,z+u,.42,4.1,.75,P.b);
     box(sx*(half-2.8),h-.6,z,5.1,.9,1.15,P.c);
     light(sx*(half-.55),h-1.2,z,.12,.28,4.0,P.t);
    }else if(d.style==='arched'){
     // Vaulted upper edge only, far above crew and below the roof.
     S.bar([sx*(half-.45),h-4.1,z],[sx*(half-2.5),h-1.6,z],.58,P.b);
     S.bar([sx*(half-2.5),h-1.6,z],[sx*(half-6.0),h-.8,z],.62,P.b);
     light(sx*(half-3.4),h-1.46,z,3.2,.16,.22,P.g);
    }else if(d.style==='lattice'){
     S.bar([sx*(half-.47),h-4,z-2],[sx*(half-.47),h-.75,z+2],.52,P.t);
     S.bar([sx*(half-.47),h-4,z+2],[sx*(half-.47),h-.75,z-2],.52,P.b);
     light(sx*(half-.75),h-2.5,z,.12,.56,.6,P.g);
    }else{
     S.bar([sx*(half-.6),h-3.6,z],[sx*(half-2.1),h-1.9,z],.45,P.t);
     S.bar([sx*(half-2.1),h-1.9,z],[sx*(half-5.6),h-.9,z],.45,P.t);
     box(sx*(half-3.8),h-.7,z,3.3,.28,.8,P.b);
     light(sx*(half-4),h-.93,z,2.8,.12,.32,P.win[0]);
    }
    if(q>=1)box(sx*(half-.22),h-1,z+.9,.24,.7,1.05,P.t);
    if(q>=2)light(sx*(half-.39),h-1,z+.95,.1,.21,.62,P.win[0]);
   }
  }
  if(r.kind==='bridge'){
   // Captain's existing forward viewport, approach and seated position are
   // untouched. These raised rank friezes distinguish the room from service halls.
   const y=h-1.3,wide=Math.min(half*1.38,48);
   S.taper(0,y,r.z0+7,wide,1.5,3.3,.82,.7,P.b,f);
   for(let i=0;i<d.rank;i++)light((i-(d.rank-1)/2)*3.4,y-.83,r.z0+8.5,2.6,.1,.6,P.g);
  }
 }
}
export function buildAttackCapitalFitout(id,quality,Ship,buildDock){
 const d=ATTACK_CAPITAL_DEFS[id];if(!d)throw new RangeError('Unknown higher-tier attack hull: '+id);
 const P=d.palette, S=new Ship(d.seed,-Math.round(d.length*.28));
 S.dens=Math.min(.42,210/d.length);
 const dock=buildDeck(S,buildDock(S,0,30,P,'owned-deck'),d.plan,P);
 if(!dock.spots.briefCapitalHangar||!dock.spots.briefCapitalNav||!dock.spots[d.station])
  throw new Error('Missing native service for '+id);
 dressAttackDeck(S,dock,d,quality);
 dock.hullFrom=S.boxes.length;
 hullProbe.exterior?.(S,dock);
 authorAttackCapitalHull(S,id,quality,dock);
 return Object.assign(S.out(d.length,dock),{palette:P});
}
