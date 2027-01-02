// Original unarmed civil cargo freighter exterior. Module locations, seeded
// colours, missing upper stack, existing frame, bridge and drive anchors are
// untouched. All detail appends to the original shared lit/glow Kit batches.
const section=(z,w,b,t)=>[z,w,t,b];
const FLAT={flat:true},STEEL=0x78848b,SEAL=0x30373a,CREAM=0xddd3b8;
export const FREIGHT_MODULE_ART=Object.freeze(['sealed','pressure','plant','sealed']);
export function buildFreightModule(k,{hull,C},x,y,z,c,s,index,q){
 const kind=FREIGHT_MODULE_ART[index];
 // The non-interactive orbital panorama instances have an explicit coarse
 // display profile. Keep the cargo-family contour and seeded slot/color,
 // while using the original-size end faces and a single pressure collar.
 // Playable/near native craft never request this profile.
 if(q<0){
  if(kind==='pressure'){
   k.cyl(x,y,z,1.83,1.83,4.86,c,{rx:Math.PI/2,seg:8,...FLAT});
   k.cyl(x,y,z,1.92,1.92,.17,STEEL,{rx:Math.PI/2,seg:8,...FLAT});
  }else{
   const nose=kind==='plant'?1.78:1.94,cut=kind==='plant'?.34:.22;
   hull(k,x,[section(z-2.6,nose,y-2+cut,y+2-cut),section(z-2.27,2.2,y-2,y+2),section(z+2.27,2.2,y-2,y+2),section(z+2.6,nose,y-2+cut,y+2-cut)],c,FLAT);
   if(kind==='plant')k.box(x+s*2.14,y,z,.18,2.65,3.96,SEAL,FLAT);
  }
  for(const d of [-2.62,2.62])k.box(x,y,z+d,4.5,4.1,.12,C.dark,FLAT);
  k.box(x+s*2.3,y+1.1,z,.05,.5,1.6,CREAM,FLAT);
  return;
 }
 const end=(dz)=>hull(k,x,[section(z+dz-.06,2.25,y-2.05,y+2.05),section(z+dz+.06,2.25,y-2.05,y+2.05)],C.dark,FLAT);
 // Contoured end frames keep the exact original envelope; each cargo
 // family uses its real distinct sealed/round/vented exterior silhouette.
 if(kind==='pressure'){
  k.cyl(x,y,z,1.83,1.83,4.86,c,{rx:Math.PI/2,seg:12,...FLAT});
  for(const d of [-1.37,1.37])k.cyl(x,y,z+d,1.92,1.92,.17,STEEL,{rx:Math.PI/2,seg:12,...FLAT});
  for(const e of [-1,1])for(const h of [-1.78,1.78])k.box(x+e*1.65,y+h,z,.36,.24,4.93,SEAL,FLAT);
  k.taper(x+s*1.97,y+.13,z,.52,.98,1.9,.84,.82,c,FLAT);
 }else{
  const nose=kind==='plant'?1.78:1.94,cut=kind==='plant'?.34:.22;
  hull(k,x,[section(z-2.6,nose,y-2+cut,y+2-cut),section(z-2.27,2.2,y-2,y+2),section(z+2.27,2.2,y-2,y+2),section(z+2.6,nose,y-2+cut,y+2-cut)],c,FLAT);
  k.box(x+s*2.14,y,z,.18,2.65,3.96,kind==='plant'?SEAL:c,FLAT);
 }
 for(const d of [-2.62,2.62])end(d);
 // Structural side ribs and longitudinal cargo latch rails preserve the
 // original numbered positions without painting fake cargo identifiers.
 for(let i=-2;i<=2;i++)k.box(x+s*2.22,y,z+i,.10,3.48,.24,kind==='pressure'?STEEL:c,FLAT);
 for(const e of [-1,1])k.box(x+s*2.23,y+e*1.56,z,.12,.15,4.84,SEAL,FLAT);
 k.box(x+s*2.3,y+1.1,z,.05,.5,1.6,CREAM,FLAT);
 if(q>=1){
  for(const e of [-1,1]){
   k.box(x+s*2.24,y+e*1.35,z,.12,.15,4.62,STEEL,FLAT);
   k.box(x+s*2.24,y,z+e*2.04,.13,1.5,.24,SEAL,FLAT);
  }
  if(kind==='plant')for(let n=0;n<5;n++)k.box(x+s*2.28,y+.14,z-.88+n*.42,.09,.86,.15,STEEL,FLAT);
  else if(kind==='pressure')k.cyl(x+s*1.91,y+.39,z,.22,.22,.65,CREAM,{rz:Math.PI/2,seg:8,...FLAT});
  else k.box(x+s*2.27,y-.72,z,.08,.34,1.6,C.dark,FLAT);
 }
 if(q>=2){
  k.box(x+s*2.29,y+1.28,z+1.92,.08,.16,.17,STEEL,FLAT);
  k.box(x+s*2.32,y+.30,z,.035,.12,.17,C.ember,FLAT);
  if(kind==='plant')k.box(x+s*2.26,y-.94,z,.12,.28,2.3,STEEL,FLAT);
 }
}
export function dressFreightSystems(k,{hull,C},q){
 if(q<0){
  for(const s of [-1,1])k.box(s*3.9,-3.575,1,3.7,.75,21,STEEL,FLAT);
  return;
 }
 const A=0xaeb2b0;
 for(const s of [-1,1]){
  // Distinct lower cradle belts: continuous contoured keeper underneath
  // the original two cargo lanes, without filling the omitted upper slot.
  hull(k,s*3.9,[section(-10.5,1.85,-3.9,-3.48),section(-9.9,2.02,-3.95,-3.20),section(10.9,2.02,-3.95,-3.20),section(12.5,1.85,-3.9,-3.48)],STEEL,FLAT);
  for(let i=0;i<4;i++)k.taper(s*5.75,-3.32,-8+i*6,.56,.94,1.04,.64,.76,SEAL,FLAT);
  // Molded engine shoulders and heat-exchanger casing around the existing
  // aft louver row, keeping actual nozzle, navigation light and hull anchor.
  hull(k,s*5.38,[section(15.8,.63,.3,1.8),section(16.5,.91,.18,2.38),section(19.2,.91,.18,2.38),section(20.3,.65,.3,1.98)],A,FLAT);
  k.box(s*6.28,.72,17.7,.10,1.78,3.15,SEAL,FLAT);
  for(let n=0;n<5;n++)k.box(s*6.34,.72,16.5+n*.60,.075,1.55,.16,STEEL,FLAT);
  // Cabin side glazing surround and small luggage/service recess.
  k.box(s*4.18,-.9,-16.11,.12,.68,5.02,SEAL,FLAT);
  for(let n=0;n<5;n++)k.box(s*4.20,-.9,-18+n*.95,.12,.63,.66,STEEL,FLAT);
  if(q>=1){
   for(let i=0;i<4;i++)k.box(s*5.72,-3.08,-8+i*6,.38,.21,1.72,STEEL,FLAT);
   for(let n=0;n<3;n++)k.box(s*5.50,2.38,16.65+n*.79,.92,.08,.49,SEAL,FLAT);
   k.box(s*2.57,4.04,-16.07,.12,.53,1.92,SEAL,FLAT);
  }
  if(q>=2){
   for(let i=0;i<4;i++)k.box(s*5.83,-2.92,-8+i*6+.66,.17,.22,.23,CREAM,FLAT);
   for(let n=0;n<2;n++)k.box(s*6.37,.73,16.62+n*1.36,.06,.35,.09,C.ember,FLAT);
  }
 }
 // Raised rim follows existing angled bridge glazing, leaving it visible.
 k.box(0,4.30,-19.10,4.20,.13,.18,STEEL,{rx:-.7,...FLAT});
 k.box(0,3.65,-19.64,4.20,.13,.18,STEEL,{rx:-.7,...FLAT});
}
