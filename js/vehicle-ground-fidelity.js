// Original native local-ground art, selected before the chassis Kit is
// merged. No wheel, seat, control, collision, ownership or transport changes.
const F={flat:true},S=[-1,1],DARK=0x292a2c,STEEL=0x7b858b,GLASS=0x395967,TEAL=0x558a88,
      LIGHT=0xffe4a8,RED=0xb9574d,WOOD=0x887354;
const level=q=>Math.max(0,Math.min(2,Number.isFinite(q)?Math.trunc(q):1));
const panel=(k,x,y,z,w,h,d,c,tx=.84,tz=.86)=>k.taper(x,y,z,w,h,d,tx,tz,c,F);
const beam=(k,x,y,z,w,h,d,c=STEEL,o={})=>k.box(x,y,z,w,h,d,c,{flat:true,...o});
const lamp=(k,x,y,z,w,h,d,c=LIGHT)=>k.box(x,y,z,w,h,d,c,{glow:1.25});
const hatch=(k,x,y,z,w,d,c)=>{
 panel(k,x,y,z,w,.07,d,DARK);panel(k,x,y+.044,z,w*.81,.043,d*.8,c);
};
const grille=(k,x,y,z,w,d,n)=>{
 beam(k,x,y,z,w,.055,d,DARK);
 for(let i=1;i<=n;i++)beam(k,x,y+.039,z-d/2+i*d/(n+1),w*.87,.04,.055,STEEL);
};
// Compatibility for the five pre-existing buildRover(color) factories only.
// New/custom paints must use a stable explicit variant id; arbitrary paint
// never changes class or physics. Existing exact canonical color call sites
// remain untouched to avoid conflicting with active planetary owners.
const CANONICAL=Object.freeze({
 [0xb08a5a]:'dustrunner',[0x67948e]:'apron',[0x74a49a]:'tiderunner',
 [0xc5d7c2]:'civic-carriage',[0x547d75]:'glassmere'
});
export const LOCAL_ROVER_FIDELITY=Object.freeze(['dustrunner','apron','tiderunner','civic-carriage','glassmere']);
export const legacyRoverVariant=color=>CANONICAL[color]||'dustrunner';
function seat(k,x,y,z,c){
 panel(k,x,y,z,.47,.22,.72,c,.88,.9);
 panel(k,x,y+.3,z-.25,.43,.46,.16,c,.78,.86);
 panel(k,x,y+.6,z-.28,.29,.13,.15,DARK);
}
function frontierShade(k,{top=2.40,we=1.68,c=0x75685b,front=.78,back=-.9}={}){
 // Two sloped sandcloth panels replace the old two thin rails. Four
 // existing supports rise with the shade; its underside clears the actual
 // seated player rig, front visor and the retained access from either side.
 const rise=(top-1.95)/2;
 for(const s of S){
  beam(k,s*we*.46,1.28+rise,front,.07,top-.55,.095,c,{rx:-.11});
  beam(k,s*we*.46,1.23+rise,back,.075,top-.48,.095,c,{rx:.08});
  k.taper(s*we*.25,top+.015,(front+back)/2,we*.53,.09,front-back-.05,.90,.94,s<0?0xc3a37c:0xb3956d,{rz:-s*.09,...F});
 }
 beam(k,0,top-.01,front,we,.09,.1,c);beam(k,0,top-.01,back,we,.09,.1,c);
}
function frontierFilter(k,q){
 // Hood-mounted dust cartridge: same primitive budget as the old grille,
 // but a raised tapered housing and distinct exposed rib assembly.
 const n=q===2?6:3;
 panel(k,0,1.145,1.43,.88,.14,.63,0x6c5742,.72,.80);
 for(let i=1;i<=n;i++)beam(k,0,1.225,1.43-.315+i*.63/(n+1),.62,.055,.055,0x817f70,{rx:.09});
}
function curveFender(k,s,z,x,w,c,y=.79){
 // The three-dimensional ends taper: real curved-looking faceted fender
 // covers, not coincident rectangles on existing wheel planes.
 panel(k,s*x,y,z,w,.25,1.24,c,.67,.88);
 panel(k,s*x,y-.19,z-.55,w*.72,.3,.26,c,.8,.7);
 panel(k,s*x,y-.19,z+.55,w*.72,.3,.26,c,.8,.7);
}
function localDeck(k,color){
 k.wedge(0,.62,.15,1.91,.62,3.9,.64,.8,color,{dy:.1,flat:true});
 beam(k,0,.36,.12,1.72,.23,4.08,DARK);
 for(const s of S)beam(k,s*.97,.71,.05,.14,.43,3.8,STEEL);
}
function marker(k,c){
 for(const s of S){
  lamp(k,s*.55,.58,2.08,.21,.16,.07);
  lamp(k,s*.63,.61,-2.09,.22,.13,.07,RED);
 }
 lamp(k,-.94,2.99,-.88,.07,.09,.035,c);
}
export function authorLocalRoverShell(k,variant,color,q){
 q=level(q);
 if(!LOCAL_ROVER_FIDELITY.includes(variant))throw Error('Unknown local ground art '+variant);
 localDeck(k,color);
 switch(variant){
 case 'dustrunner':{
  // Kharuun frontier: visibly repairable roll cage, open seats, strapped
  // cargo bed and water drum, a pitched sunshade and dust-filtration hood.
  frontierShade(k);
  k.wedge(0,.83,1.48,1.6,.42,1.14,.61,.78,color,{dy:.09,flat:true});
  k.wedge(0,1.29,.91,1.5,.55,.075,1,.55,GLASS,{dy:-.04,flat:true});
  panel(k,0,.99,-1.06,1.72,.29,1.49,WOOD);
  for(const s of S){
   beam(k,s*.94,.94,-1.03,.13,.56,1.63,0x7f6b53);
   seat(k,s*.4,.99,.16,0x6e493a);
   curveFender(k,s,1.55,1.025,.46,color,1.01);
   curveFender(k,s,-1.55,1.025,.46,color,1.01);
  }
  for(let i=0;i<3;i++)panel(k,-.52+i*.38,1.18,-1.04,.32,.37,1.23,[0x9c7d54,0xc79859,0x817860][i]);
  for(const z of [-1.62,-.48])beam(k,0,1.43,z,1.45,.055,.095,DARK);
  k.cyl(.74,1.4,-1.18,.22,.24,.66,0x8a6a4c,{seg:q===2?14:10});k.cyl(.74,1.77,-1.18,.1,.1,.1,STEEL,{seg:8});
  if(q>=1){frontierFilter(k,q);hatch(k,-.3,1.4,-.92,.42,.47,STEEL);}
  if(q===2){for(const s of S)for(const z of [-1.43,-.16,1.29])beam(k,s*1.07,.63,z,.07,.11,.29,0x665746);}
  marker(k,RED);break;
 }
 case 'apron':{
  // Apron: commercial transfer runabout, broad tapered urban bumper,
  // weather canopy with open sides, inset door sills and empty parcel tray.
  k.wedge(0,.76,1.54,1.71,.39,1.12,.74,.65,color,{dy:.05,flat:true});
  panel(k,0,.71,-1.68,1.78,.48,.79,0x577772);
  panel(k,0,.96,-1.12,1.62,.26,1.29,0x455f61);
  for(const s of S){
   seat(k,s*.4,.99,.15,0x71878a);
   curveFender(k,s,1.55,1.05,.47,0x7a9c98,.98);
   curveFender(k,s,-1.55,1.05,.47,0x7a9c98,.98);
   beam(k,s*.91,.82,.07,.12,.19,2.18,TEAL);
   beam(k,s*.79,1.47,.73,.085,1.16,.09,STEEL,{rx:-.16});
   beam(k,s*.8,1.49,-.82,.085,1.17,.09,STEEL,{rx:.1});
   beam(k,s*.88,1.1,-1.07,.13,.37,1.38,DARK);
  }
  panel(k,0,2.01,-.025,1.74,.16,1.73,0x789496,.91,.91);
  k.wedge(0,1.3,.8,1.52,.57,.075,.98,.64,GLASS,{dy:-.03,flat:true});
  panel(k,0,1.11,1.04,1.37,.15,.2,DARK);lamp(k,-.36,1.2,.91,.26,.04,.09,0xa8dfd9);
  panel(k,0,.66,2.07,1.72,.2,.26,DARK);
  if(q>=1){grille(k,0,.94,1.79,1.01,.39,q===2?5:3);hatch(k,0,1.16,-1.19,1.06,.7,STEEL);}
  if(q===2)for(const s of S){beam(k,s*.97,.79,-1.48,.065,.2,.47,STEEL);lamp(k,s*.86,.98,-.82,.07,.07,.17,0x9bd9ce);}
  marker(k,GREEN);break;
 }
 case 'tiderunner':{
  // Elyndra dry-land survey transport: sealed sample cabinets and broad
  // fenders, sea-weather shield and open access. Not a water vehicle.
  k.wedge(0,.81,1.34,1.8,.56,1.46,.65,.72,color,{dy:.07,flat:true});
  panel(k,0,1.12,-1.09,1.73,.62,1.63,0xc0d5cb,.92,.86);
  panel(k,0,1.47,-1.08,1.61,.17,1.53,0x617d79);
  for(const s of S){
   seat(k,s*.4,1.03,.17,0x76918a);
   curveFender(k,s,1.55,1.03,.5,0xe5e6da,1.03);
   curveFender(k,s,-1.55,1.03,.5,0xe5e6da,1.03);
   beam(k,s*.92,1.05,-1.11,.13,.47,1.11,color);
   beam(k,s*.84,1.57,.64,.1,1.17,.1,DARK,{rx:-.13});
   beam(k,s*.83,1.55,-.63,.1,1.2,.1,DARK,{rx:.12});
   for(const z of [-1.57,-.68])beam(k,s*.96,1.24,z,.075,.14,.25,STEEL);
  }
  panel(k,0,2.16,.04,1.76,.19,1.51,0xb7d0c6);
  k.wedge(0,1.49,.8,1.55,.77,.087,.94,.72,GLASS,{dy:-.07,flat:true});
  panel(k,0,1.29,1.52,1.24,.13,.51,0xe0e3d6);
  k.cyl(-.59,1.78,-1.2,.16,.18,.4,STEEL,{seg:q===2?14:10});
  k.cyl(-.59,2.01,-1.2,.09,.08,.08,DARK,{seg:8});
  if(q>=1){grille(k,0,1.41,1.53,.86,.46,q===2?6:3);hatch(k,.42,1.59,-1.12,.61,.93,color);}
  if(q===2){for(const s of S)beam(k,s*.85,1.93,.18,.07,.18,.45,STEEL);lamp(k,-.59,2.07,-1.2,.08,.08,.08,0x9fd9d1);}
  marker(k,GREEN);break;
 }
 case 'civic-carriage':{
  // Chandra civic visitor carriage: sweeping pale shell and restrained
  // dark roof, closed cargo locker with arc lamp accents.
  k.wedge(0,.89,1.39,1.78,.52,1.4,.67,.72,color,{dy:.03,flat:true});
  panel(k,0,1.08,-1.34,1.76,.48,1.15,0x95ad9b,.79,.91);
  panel(k,0,1.31,-1.32,1.65,.13,1.08,color,.78,.87);
  for(const s of S){
   seat(k,s*.4,1.06,.13,0x748a73);
   curveFender(k,s,1.55,1.025,.47,color,1.04);
   curveFender(k,s,-1.55,1.025,.47,color,1.04);
   beam(k,s*.93,.85,.09,.14,.22,1.94,0x677a6c);
   beam(k,s*.77,1.52,.64,.08,1.08,.09,0x606e65,{rx:-.13});
   beam(k,s*.76,1.52,-.71,.08,1.05,.09,0x606e65,{rx:.14});
   panel(k,s*.82,.98,.2,.24,.14,1.3,color);
  }
  panel(k,0,1.99,-.02,1.68,.15,1.55,0x99b7a8,.87,.92);
  k.wedge(0,1.42,.84,1.49,.61,.06,.9,.6,GLASS,{dy:-.05,flat:true});
  panel(k,0,1.3,1.42,1.12,.12,.48,0x91b09f);
  if(q>=1){hatch(k,0,1.43,-1.33,1.03,.68,0x748d7c);grille(k,0,1.38,1.47,.77,.4,q===2?5:3);}
  if(q===2)for(const s of S){beam(k,s*.72,2.1,-.01,.07,.07,1.26,STEEL);lamp(k,s*.81,1.48,.61,.065,.06,.07,0xa8ccbb);}
  marker(k,GREEN);break;
 }
 case 'glassmere':{
  // Habes estate runabout: deep jade, warm wood-backed cargo platform,
  // cream roof cap and old-fashioned ivory shield. Estate utility, not limo.
  k.wedge(0,.8,1.46,1.69,.47,1.27,.58,.72,color,{dy:.08,flat:true});
  panel(k,0,1.0,-1.09,1.69,.24,1.51,WOOD,.91,.88);
  for(const s of S){
   seat(k,s*.4,1.01,.11,0x94886c);
   curveFender(k,s,1.55,1.05,.49,0x8d9d8c,1.01);
   curveFender(k,s,-1.55,1.05,.49,0x8d9d8c,1.01);
   beam(k,s*.87,.99,-1.12,.14,.47,1.44,color);
   beam(k,s*.75,1.52,.6,.12,1.09,.12,WOOD,{rx:-.13});
   beam(k,s*.75,1.53,-.67,.12,1.09,.12,WOOD,{rx:.13});
   panel(k,s*.84,.94,.13,.19,.16,.79,0x6e8b78);
  }
  panel(k,0,2.08,-.04,1.65,.21,1.57,0xd8d3b6,.81,.91);
  k.wedge(0,1.37,.81,1.46,.63,.065,.9,.62,GLASS,{dy:-.05,flat:true});
  panel(k,0,1.2,1.36,.99,.18,.52,0x9a9b7b);
  for(let i=0;i<3;i++)beam(k,-.49+i*.49,1.14,-1.14,.09,.055,1.39,0xa79a71);
  if(q>=1){hatch(k,0,1.37,1.35,.71,.4,STEEL);panel(k,0,1.28,-1.72,1.43,.17,.14,0xa39475);}
  if(q===2)for(const s of S){beam(k,s*.8,2.18,-.06,.085,.06,1.25,0x9d926d);for(const z of [-1.49,-.8])beam(k,s*.97,1.04,z,.075,.23,.11,STEEL);}
  marker(k,0xf5db85);break;
 }
 }
 // A common old antenna (same <=3.43m clearance envelope) provides
 // silhouette/readability and retains the historical visual obstruction.
 k.cyl(-.94,2.57,-.88,.015,.02,1.46,DARK,{seg:4});
 panel(k,-.94,3.33,-.88,.14,.13,.035,0xd94a3a,.62,.8);
}
const GREEN=0x7bdf9d;
// Distinct professional/elite Kharuun ground hull revisions. The original
// front direction is -Z for these two types; chassis/axle motion is unchanged.
export function authorTierGroundShell(k,id,q){
 q=level(q);if(id!=='nomad'&&id!=='titan')throw Error('Unknown tier ground art '+id);
 const heavy=id==='titan',color=heavy?0x647a78:0xb68e59;
 if(heavy){
  k.wedge(0,.13,0,2.25,.77,4.75,.84,.89,color,{dy:.06,flat:true});
  panel(k,0,.77,-1.35,2.15,.94,1.74,color,.84,.81);
  for(const s of S){
   k.wedge(s*.58,1.11,-1.67,.93,.64,.12,.92,.9,GLASS,{dy:.03,flat:true});
   beam(k,s*1.0,1.02,-.99,.095,.62,1.32,GLASS);
   beam(k,s*1.09,1.02,-.94,.08,.68,.14,DARK);
  }
  panel(k,0,1.45,-1.07,2.04,.24,1.89,DARK,.81,.93);
  // Sealed expedition module: dust-shedding shoulders and a close-fitting
  // cap seat the existing survey covers. The two-part count is unchanged.
  panel(k,0,.885,1.25,2.12,1.07,2.12,0x9d8e68,.76,.81);
  panel(k,0,1.48,1.25,1.98,.18,1.97,color,.88,.86);
  for(const s of S){
   for(const z of [-2.02,0,2.02])curveFender(k,s,z,1.37,.48,color,.83);
   beam(k,s*1.18,.85,1.22,.14,.54,2.05,DARK);
   // Existing door pockets become tapered, accessible-looking service
   // lockers above the wheel arches, not hidden in the fender meshes.
   for(const z of [.53,1.73])panel(k,s*1.15,1.18,z,.17,.32,.68,0x825f47,.67,.82);
   beam(k,s*1.21,.05,.04,.13,.15,3.67,STEEL);
   beam(k,s*1.06,.1,-.25,.2,.16,.78,DARK);
   if(q>=1){hatch(k,s*.57,1.6,1.19,.54,.79,DARK);grille(k,s*.65,1.57,-1.08,.32,.61,q===2?6:3);}
   if(q===2){for(const z of [.61,1.78])beam(k,s*1.235,1.21,z,.065,.13,.22,STEEL);lamp(k,s*.81,1.5,-1.44,.09,.07,.08,LIGHT);}
  }
  if(q>=1)grille(k,0,.8,-2.24,.84,.4,q===2?6:3);
 }else{
  // Nomad: practical two-axle scout; sloped visor, exposed roof roll bars,
  // open sample tray with raised tapered dust walls and lighter trail fenders.
  k.wedge(0,.18,-.1,1.88,.68,4.45,.6,.80,color,{dy:.1,flat:true});
  panel(k,0,.59,-1.56,1.69,.5,1.04,color,.55,.68);
  k.wedge(0,.77,-1.05,1.5,.45,.12,.94,.76,GLASS,{dy:.03,flat:true});
  panel(k,0,.73,-.27,1.53,.38,1.72,GLASS,.85,.88);
  panel(k,0,.95,-.5,1.68,.17,1.73,DARK,.84,.94);
  // Survey cargo lies below the raised weather guards, rather than
  // the original visually solid slab. Same one tapered floor piece.
  panel(k,0,.50,1.3,1.55,.27,1.61,0x756247,.89,.87);
  for(const s of S){
   for(const z of [-1.67,1.67])curveFender(k,s,z,1.15,.43,color,.71);
   beam(k,s*.76,.83,.18,.11,1.2,.12,DARK);
   panel(k,s*.76,.72,1.29,.23,.55,1.55,0xb69361,.52,.76);
   beam(k,s*.9,.19,-.44,.18,.17,1.21,STEEL);
   if(q>=1){hatch(k,s*.42,.668,1.44,.49,.78,DARK);grille(k,s*.49,.88,-1.57,.43,.46,q===2?5:3);}
   if(q===2)for(const z of [-1.02,.63,1.74])beam(k,s*1.12,.57,z,.08,.1,.19,STEEL);
  }
  beam(k,0,1.47,1.05,1.2,.1,.37,GLASS);k.cyl(-.72,1.63,.8,.035,.035,.75,DARK,{seg:5});
 }
 for(const s of S){
  lamp(k,s*.62,.26,-2.18,.48,.15,.1);
  lamp(k,s*.65,.22,2.2,.32,.13,.08,RED);
  for(const z of heavy?[-2.02,0,2.02]:[-1.67,1.67])beam(k,s*(heavy?1.37:1.15),.04,z,.54,.22,.55,DARK);
 }
}

// Each mounted rover owns its chassis buffers. A graphics setting change can
// replace those buffers in place while the existing chassis object, wheel
// poses, rig, parking and physics remain untouched. Update the owner's Set
// so old geometry is released once and final teardown owns only live buffers.
export function groundChassisQuality(chassis, owned, build, initial) {
  const level=q=>Math.max(0,Math.min(2,Number.isFinite(q)?Math.trunc(q):1));
  let current=level(initial);
  return next=>{
    next=level(next);if(next===current)return false;
    const fresh=build(next),before=['lit','glow'].map(id=>chassis.userData[id]),after=['lit','glow'].map(id=>fresh.userData[id]);
    if(before.some((m,i)=>!!m!==!!after[i])){fresh.traverse(m=>m.geometry?.dispose());return false;}
    for(let i=0;i<before.length;i++)if(before[i]){
      const old=before[i].geometry,replacement=after[i].geometry;
      before[i].geometry=replacement;owned.delete(old);owned.add(replacement);old.dispose();
    }
    current=next;return true;
  };
}
