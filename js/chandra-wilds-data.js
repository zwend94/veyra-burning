// Original western uplands. Built around an ordinary walkable spur from
// Orchard Rise with a gradual cut and sampled precincts, not a second world.
export const WILD_ROAD=[[-330,160],[-370,143],[-395,104],[-415,65],[-432,20],[-445,-27],[-440,-65],[-420,-100],[-410,-145],[-421,-190],[-440,-231],[-445,-264]];
export const WILD_SPURS=[[[-410,-145],[-432,-145],[-462,-145],[-475,-139],[-480,-139]]];
export const WILD_SITES={reader:[-410,-142],recorder:[-432,-174],sanctuary:[-440,-231],keeper:[-445,-265],cache:[-472,-213],rubbing:[-390,-186],market:[-462,-145],lodge:[-480,-145]};
export const WILD_PLAZAS=[[-410,-145,14,36],[-440,-245,16,44],[-472,-213,8,18],[-390,-186,8,18],[-472,-145,14,27]];
export const WILD_CHART=[
 ['chandra-margin-grove','Margin Grove','A Listener field station and provisions refuge on the western spur.',WILD_SITES.reader],
 ['chandra-hush-sanctuary','Hall of the Folded Sky','An active place of practice amid older stones; attribution remains unresolved.',WILD_SITES.keeper]
];
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const bell=(x,z,cx,cz,s)=>Math.exp(-((x-cx)**2+(z-cz)**2)/s**2);
export function wildHeight(x,z,h,road){
 const w=smooth((-x-340)/60)*smooth((145-z)/45);
 // Tall layered ridges border valleys, with an analytically graded path.
 h+=w*(22*bell(x,z,-505,-85,92)+24*bell(x,z,-375,-325,90)+14*bell(x,z,-518,-260,55)-7*bell(x,z,-431,-100,46));
 const near=smooth((road-5)/22);
 h=h*(.72+.28*near);
 for(let i=0;i<WILD_PLAZAS.length;i++){
  const q=WILD_PLAZAS[i],cx=q[0],cz=q[1],e=q[2],rad=q[3];if(Math.abs(x-cx)>=rad||Math.abs(z-cz)>=rad)continue;
  h=h+(e-h)*(1-smooth((Math.hypot(x-cx,z-cz)-10)/(rad-10)));
 }
 return h;
}
