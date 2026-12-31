// Irongrave's existing industrial shelters use the same native Kit batch,
// built from reclaimed plate and roof-monitor forms. The extra solid pieces
// are all above the original roofs, within their XY footprints. No original
// wall, entrance, room, ground collider, service or registry is altered.
const DARK=0x465052, IRON=0x647377, OCHRE=0x9b8b6f, RUST=0x9b6243,
      GLASS=0x8fa8a1, PALE=0xb9b9a2, FLAT={flat:true};
export const IRONGRAVE_MONITORS=Object.freeze([
  // Raised clerestory over the public reclamation hall; a double-width
  // welded cap gives it a recognizable monitor silhouette above the yard.
  {id:'hall',x:-24,z:40,base:5.35,w:9.2,d:18.6,h:.84,capW:10.2,capD:19.2,capH:.24,colour:IRON,cap:OCHRE},
  // Different roof rhythms for the three existing open-front shelters.
  {id:'west',x:-26.2,z:-17,base:3.3,w:8.9,d:10.4,h:.61,capW:9.5,capD:11,capH:.24,colour:DARK,cap:RUST},
  {id:'east',x:21.6,z:-17,base:3.3,w:6.8,d:9.9,h:1.03,capW:7.4,capD:10.5,capH:.22,colour:IRON,cap:PALE},
  {id:'yard',x:21.4,z:20,base:3.2,w:8.2,d:8.6,h:.68,capW:8.8,capD:9.3,capH:.24,colour:DARK,cap:OCHRE},
].map(Object.freeze));
export const IRONGRAVE_ROOF_PIECES=Object.freeze(IRONGRAVE_MONITORS.flatMap(m=>[
  {id:m.id+'-monitor',x:m.x,z:m.z,w:m.w,d:m.d,y:m.base,h:m.h,colour:m.colour},
  {id:m.id+'-cap',x:m.x,z:m.z,w:m.capW,d:m.capD,y:m.base+m.h,h:m.capH,colour:m.cap},
]).map(Object.freeze));

export function addIrongraveExterior(k,solid){
  // These exact physical cuboids also drive the far silhouette. Flight
  // collision is not left behind when the visible roof becomes taller.
  for(const p of IRONGRAVE_ROOF_PIECES) solid(p.x,p.z,p.w,p.d,p.h,p.colour,p.y);
  for(const m of IRONGRAVE_MONITORS){
    const mid=m.base+m.h*.52, n=m.id==='hall'?4:3, dz=(m.d-1)/(n);
    // Shallow recessed vent plates, seated into the monitor's steel body.
    // They deliberately do not touch the player-sized room underneath.
    for(const s of [-1,1]){
      k.box(m.x+s*(m.w/2+.035),mid,m.z,.10,m.h*.56,m.d-1.0,DARK,FLAT);
      for(let j=0;j<n;j++){
        const at=m.z+(j-(n-1)/2)*dz;
        k.box(m.x+s*(m.w/2+.085),mid+.04,at,.08,.08,dz-.51,GLASS,FLAT);
      }
    }
    // End plate, joined to the physical cap and monitor (not an airborne sign).
    for(const s of [-1,1]){
      k.box(m.x,m.base+m.h*.53,m.z+s*(m.d/2+.025),m.w-.60,.14,.08,m.cap,FLAT);
    }
  }
  // A visible welded eave and paired upper jamb shoulders frame the actual
  // open-front shelters. No new floor-level posts, steps or obstacles.
  for(const [x,z,w,d,roofY,face,trim] of [
    [-25,-17,14,13,3.1,1,RUST],[20,-17,14,13,3.1,1,PALE],[23,20,14,11,3,-1,OCHRE],
  ]){
    const edge=z+face*(d/2-.05);
    k.box(x,roofY+.09,edge,w-.12,.16,.22,trim,FLAT);
    for(const s of [-1,1]){
      k.box(x+s*(w/2-.5),roofY-.30,edge-face*.45,.45,.56,.28,IRON,FLAT);
      k.box(x+s*(w/2-.59),roofY-.62,z,.18,.19,d-1.6,trim,FLAT);
    }
  }
  // The reclamation hall's two existing north piers receive purposeful
  // upper welded ribs and a shoulder plate. The full nine-metre gap stays
  // clear; the existing luminous register sign is left in its original place.
  for(const x of [-31,-17]){
    k.box(x,3.74,29.47,4.20,.89,.14,IRON,FLAT);
    for(const dx of [-1.32,1.32])k.box(x+dx,3.74,29.36,.17,1.32,.24,OCHRE,FLAT);
    k.box(x,4.38,29.44,4.12,.16,.20,PALE,FLAT);
  }
  // Back and east steel wall ribbing, above foot traversal; the west
  // cargo alcove and its resident GLB placement are intentionally untouched.
  for(const x of [-30,-24,-18])k.box(x,3.74,50.54,.26,2.18,.16,OCHRE,FLAT);
  for(const z of [33,40,47])k.box(-14.46,3.74,z,.16,2.18,.26,IRON,FLAT);
  k.box(-14.46,4.48,40,.16,.16,18.4,PALE,FLAT);
}
export function addIrongraveFarRoof(k){
  for(const p of IRONGRAVE_ROOF_PIECES) k.box(p.x,p.y+p.h/2,p.z,p.w,p.h,p.d,p.colour,FLAT);
}
