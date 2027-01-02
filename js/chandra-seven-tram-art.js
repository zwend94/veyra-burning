// Original civilian civic tram exterior for Sevenbridge's existing Tram Hall.
// This is the visible parked tram, not a new vehicle/boarding system. The
// conductor's existing paid transport stays authoritative. The single old
// collision box and the station's platform, RNG and batch ownership stay.
export function dressSevenbridgeTram(F,T){
 const b=-9.4;
 F.solid(2,.5,b,24,3.5,2.8);
 // Chassis, bevelled lower shell, passenger cabin and shaped cab endcaps.
 F.box(2,.5,b,23.3,.46,2.56,T.dark);
 F.taper(2,.96,b,24,1.02,2.8,.985,.975,T.persimmon);
 F.box(2,1.98,b,20.4,1.94,2.72,T.persimmon);
 for(const s of [-1,1]){
  const end=2+s*11.1;
  F.taper(end,1.98,b,1.8,1.94,2.72,.72,.82,T.persimmon);
  // The end-facing glass is a true cabin detail, not a HUD glyph.
  F.box(end+s*.73,2.12,b,.13,1.25,2.08,T.dark);
  F.box(end+s*.81,2.23,b,.10,1.03,1.86,T.ink);
  F.box(end+s*.87,2.19,b,.055,1.10,.1,T.bronze);
  for(const e of [-1,1])F.glow(end+s*.92,1.56,b+e*.88,.07,.28,.35,T.lampW,1.2);
 }
 // The original roof envelope survives, but the roof profile now narrows
 // smoothly into a formed cap instead of a thick flat slab.
 F.taper(2,3.95,b,24.4,.45,3.1,.94,.72,T.plum);
 for(const s of [-1,1]){
  const face=b+s*1.41;
  F.box(2,1.08,face,22.9,.18,.08,T.ivory);
  F.box(2,3.68,face,20.5,.12,.10,T.bronze);
  for(const a of [-7.6,-4.8,-2,6.4,9.2]){
   F.box(a,2.00,face,2.26,1.56,.12,T.dark);
   F.box(a,2.14,face+s*.074,1.97,1.29,.08,T.ink);
   F.glow(a,3.28,face+s*.12,1.82,.09,.03,T.lampW,1.08);
   F.box(a,2.14,face+s*.12,.09,1.29,.03,T.bronze);
  }
  // Central paired doors remain visually distinct from windows; they do not
  // add a fake interaction, and never protrude into the boarding aisle.
  for(const a of [.8,3.6]){
   F.box(a,1.19,face,2.26,2.39,.12,T.jade);
   F.box(a,2.10,face+s*.075,1.74,1.19,.08,T.dark);
   F.box(a,2.22,face+s*.12,1.47,.95,.04,T.ink);
   F.box(a+.82,1.59,face+s*.12,.09,.41,.04,T.bronze);
  }
  for(const a of [-5.8,9.8]){
   F.box(a,.56,b+s*1.24,3.35,.37,.18,T.dark);
   F.box(a,.66,b+s*1.35,2.66,.12,.08,T.bronze);
  }
 }
}
