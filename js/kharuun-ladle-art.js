// Original Ashwater Last Ladle: the reused transport hull has a fitted
// end-frame, a wall-mounted service shade and deliberate aperture joinery.
// Native three terrain/object Kit batches stay authoritative; no new object,
// collider, sign, merchant or runtime lease.
export function dressLastLadle({wall:S,metal:M,trim:T},W){
 const x=38.5,z=-22,r=6,flat={flat:true};
 // A formed rib follows the existing vault's elliptical hull exactly; the
 // original roof and central lettering remain visible. Thin, non-coplanar
 // ribs end on existing low wall edges rather than adding street obstacles.
 const n=16,seg=Math.PI*r/n+.055;
 for(let i=0;i<n;i++){
  const a=(i+.5)*Math.PI/n,y=1.2+Math.sin(a)*r*.8,Z=z+Math.cos(a)*r,rx=Math.atan2(Math.cos(a)*.8,Math.sin(a));
  M.box(x-.10,y,Z,.24,.19,seg,W.iron,{rx,...flat});
  T.box(x-.23,y,Z,.045,.12,seg*.92,W.woodPale,{rx,...flat});
  if(i%3===0)M.box(x-.265,y,Z,.07,.29,.16,W.rust,{rx,...flat});
 }
 // Purposeful canopy below the sign, never across the standing path.
 M.box(x-.58,3.24,z,1.05,.13,3.35,W.iron,{rz:.13,...flat});
 T.box(x-1.11,3.17,z,.14,.17,3.48,W.woodPale,flat);
 for(const s of [-1,1]){
  M.box(x-.46,3.03,z+s*1.43,.91,.11,.13,W.iron,{rz:.48,...flat});
  M.box(x-.07,2.96,z+s*1.43,.12,.46,.17,W.rust,flat);
  // Framed existing glazed returns and original door panels, no extra
  // fake openings. Frame offsets are within surface-mounted wall relief.
  const Z=z+s*3;
  T.box(x-.105,2.4,Z+s*.52,.13,1.08,.12,W.woodPale,flat);
  T.box(x-.105,2.4,Z-s*.52,.13,1.08,.12,W.woodPale,flat);
  T.box(x-.16,1.89,Z,.28,.13,1.23,W.woodPale,flat);
  M.box(x-.12,2.96,Z,.22,.14,1.24,W.iron,flat);
  // Ground-level original wall band, outside the active service opening.
  S.box(x-.045,.6,z+s*3.4,.087,.46,2.1,W.shade,flat);
  for(let j=0;j<3;j++)M.box(x-.10,.6,z+s*(2.7+j*.65),.06,.19,.32,W.rust,flat);
 }
}
