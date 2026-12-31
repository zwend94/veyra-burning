// Emberstrand Harbour: a working quay on the volcanic archipelago, east of
// Cinder Steps. Metres in Elyndra's native surface; pure data, no engine state.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export const HARBOUR=Object.freeze({id:'emberstrand-harbour',name:'Emberstrand Harbour',x:-532,z:808,y:4,
 blurb:'A volcanic-shore harbour of vaulted halls, a vent research station and a public quay. Walk the causeway from the Cinder ridge or take a public ferry.'});
export const QUAY=Object.freeze({x0:-575,x1:-490,z0:775,z1:840,y:4});
// Graded causeway from the existing Cinder ridge down to the west quay gate.
export const CAUSEWAY=Object.freeze([[-672,764,18],[-650,773,14],[-622,787,9],[-598,797,5.5],[-582,801,4],[-573,803,4]]);
export function harbourHeight(x,z,old){
 if(x<=-668||x>=QUAY.x1+14||z<=750||z>=QUAY.z1+14)return old;
 let h=old;
 // The west side grades gently to the causeway; the seaward sides drop
 // behind the tide wall (2m east, 5m north and south).
 const dq=Math.hypot(Math.max(QUAY.x0-x,0,(x-QUAY.x1)*7),Math.max(QUAY.z0-z,0,z-QUAY.z1)*2.8);
 if(dq<14)h=h+(QUAY.y-h)*(1-smooth(dq/14));
 // A submerged rubble bank slopes away to the seabed, so the quay stands on
 // a shore and not on a sheer block.
 const out=Math.hypot(Math.max(QUAY.x0-x,0,x-QUAY.x1),Math.max(QUAY.z0-z,0,z-QUAY.z1));
 if(out>0&&out<14)h=Math.max(h,-1.5-out*1.6-(1-smooth((14-out)/5))*14);
 let best=Infinity,level=0;
 for(let i=1;i<CAUSEWAY.length;i++){
  const a=CAUSEWAY[i-1],b=CAUSEWAY[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  if(d<best){best=d;level=a[2]+(b[2]-a[2])*t;}
 }
 // Six metres of level road each side, then a broad natural shoulder. The
 // first metres stay the ridge's own ground, so no existing floor moves.
 if(best<16){const keep=smooth((-x-662)/6);h=h+(level-h)*(1-smooth((best-6)/10))*(1-keep);}
 return h;
}
// Rooms open onto the central promenade (z=806). `door` is the walk-through
// opening; every counter stands clear of the door-to-counter aisle.
export const ROOMS=Object.freeze({
 hall:{id:'hall',name:'Harbour Hall',sign:'HARBOUR HALL',x:-551,z:787,w:20,d:14,h:5.6,face:1},
 station:{id:'station',name:'Tide and Ember Station',sign:'TIDE & EMBER STATION',x:-521,z:787,w:22,d:14,h:5.2,face:1},
 chandlery:{id:'chandlery',name:'Strand Chandlery',sign:'CHANDLERY',x:-554,z:826,w:16,d:13,h:4.6,face:-1},
 tea:{id:'tea',name:'Net Loft Tea House',sign:'NET LOFT TEA',x:-532,z:826,w:18,d:13,h:4.6,face:-1},
 loft:{id:'loft',name:'Strand Loft',sign:'STRAND LOFTS',x:-510,z:826,w:14,d:13,h:4.4,face:-1},
});
export const PROMENADE_Z=806;
export const doorOf=r=>[r.x,r.z+r.face*r.d/2];
export const HARBOUR_SPOTS=Object.freeze({
 desk:[-551,4,784], bench:[-521,4,784], counter:[-554,4,828], host:[-532,4,828], suite:[-510,4,828],
 ferry:[-483.5,4,806], arrival:[-564,4,806],
});
export const VENTS=Object.freeze([
 {id:'gate',name:'causeway vent',at:[-569,4,797]},
 {id:'shore',name:'south shore vent',at:[-570,4,836]},
 {id:'mole',name:'mole vent',at:[-495,4,796]},
]);
export const REEF_FRAMES=Object.freeze([
 {id:'north',name:'north nursery frame',at:[-494,4,781]},
 {id:'mid',name:'middle nursery frame',at:[-494,4,817]},
 {id:'south',name:'south nursery frame',at:[-494,4,834]},
]);
export const BEACONS=Object.freeze([
 {id:'mole',name:'harbour mole beacon',at:[-495,4,821]},
 {id:'causeway',name:'causeway head beacon',at:[-652,14.63,768]},
 {id:'saddle',name:'Cinder Saddle beacon',at:[-962,45,988]},
]);
// Sealed cargo leaves the Harbour Hall and is handed over at a real desk.
export const CARGO=Object.freeze({
 gaskets:{name:'pump gaskets',to:'the Pelagic quay desk in Crownwater',place:'crownwater',at:[112,8,95],pay:150},
 clay:{name:'thermal clay',to:'the Shattered Coast sorting desk',place:'shattered-coast',at:[670,6,-474],pay:140},
 paper:{name:'tide paper',to:'the Drowned Archive pressure shelter',place:'drowned-archive',at:[676,6,617],pay:135},
});
