import {reefVillageHeight} from './elyndra-reef-village-data.js';
// Analytic native geography, in metres. Legacy settlements remain at their
// established datum; these elongated headlands, chains, reefs and calderas
// occupy the once-empty ocean. The same heights drive every ground query.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const SEA=-29;
// These run hundreds of thousands of times per arrival, so the loops index
// their rows and skip what cannot reach the point: no iterators, no garbage.
const blob=(x,z,q)=>{
 const cx=q[0],cz=q[1],rx=q[2],rz=q[3],angle=q[4],peak=q[5],seed=q[6];
 const dx=x-cx,dz=z-cz;if(Math.abs(dx)>rx+rz||Math.abs(dz)>rx+rz)return SEA;
 const ca=Math.cos(angle),sa=Math.sin(angle),u=(dx*ca+dz*sa)/rx,v=(-dx*sa+dz*ca)/rz,a=Math.atan2(v,u),r=Math.hypot(u,v);
 const lip=1+.14*Math.sin(a*3+seed)+.08*Math.cos(a*5-seed*2)+.045*Math.sin(a*9+seed);
 const rn=r/lip,shape=1-smooth(rn);
 // Higher islands have a lopsided raised shoulder with eroded parallel
 // strata rather than a uniform smooth dome. The surveyed trails still
 // use the same exact height and locally grade their approach.
 const shoulder=peak>62?(1-smooth((rn-.34)/.72))*smooth(rn/.42)*Math.max(6,peak*.19):0;
 const grain=(Math.sin((x+z)*.025+seed)*Math.cos(z*.041-seed));
 const ridges=peak>60?(Math.abs(Math.sin(u*10.0+v*3.4+seed))-.56)*Math.sin(v*7.0-seed)*Math.min(14,peak*.10)*shape:0;
 const fold=grain*(peak>65?7.0:3.3)*shape+shoulder+ridges;
 return SEA+(peak-SEA)*shape+fold;
};
// Different geological axes, not a set of identical radial island discs.
const COASTAL=[
 [257,199,170,103,-.48,34,1.7],[373,193,141,90,-.78,42,2.3],[388,79,117,86,.34,52,4.8],
 [429,274,119,70,.17,27,3.8],[490,134,108,42,-.38,-3,2.6],[306,102,108,76,.21,-5,5.4],
 [520,238,102,62,-.17,7,1.1],[357,360,101,56,.49,26,3.3],
];
const VERDANT=[
 [-948,-541,238,139,.43,122,2.4],[-1076,-693,166,112,.61,106,1.2],[-1220,-760,111,82,.58,57,3.4],
 [-1025,-390,127,101,-.38,96,4.5],[-1152,-901,118,75,.23,70,5.1],
 [-1300,-1015,81,67,.42,32,1.8],[-950,-778,100,65,.14,-4,2.4]
];
const EAST=[
 [864,-420,205,114,.53,78,3.6],[1006,-316,167,103,.49,53,1.3],[1105,-166,128,88,1.10,63,4.8],
 [1065,15,150,70,-.24,-4,2.2],[1172,82,112,86,.87,20,3.2],[1002,212,132,81,.24,14,1.4],
 [1064,461,194,113,-.64,69,5.4],[908,574,185,91,-.34,35,2.7],[1205,613,118,66,.61,-3,4.5],
 [1122,744,123,78,-.45,32,3.8],[919,819,144,77,-.85,-2,1.2]
];
const FIRE=[
 [-921,927,205,100,-.58,98,1.7],[-1087,914,161,95,.52,111,3.3],[-1172,1171,149,112,-.32,106,4.6],
 [-924,1140,172,105,.64,74,3.8],[-1312,1004,96,78,.25,60,2.3],[-1230,785,105,77,.59,54,5.1]
];
export const ARCH_CALDERA=Object.freeze({x:-1110,z:1030,core:32});
export const GEOGRAPHIC_TRAILS=Object.freeze([
 {id:'crownwater-reef-trail',points:[[147,142,8],[152,157,8],[165,172,8],[180,188,11],[205,202,13],[244,215,17],[286,222,18],[330,215,21],[368,193,19]]},
 {id:'pelagic-lagoon-descent',points:[[368,193,19],[385,183,18],[391,172,14],[387,156,8],[378,143,4],[372,130,2.6]]},
 {id:'verdant-headland-trail',points:[[-750,-464,16],[-786,-479,19],[-815,-500,26],[-864,-514,33],[-912,-543,39],[-960,-574,43],[-1005,-600,46],[-1040,-610,46]]},
 {id:'shattered-east-trail',points:[[750,-420,6],[785,-401,8],[810,-381,13],[855,-353,18],[900,-330,22],[940,-307,24],[975,-285,25]]},
 {id:'cinder-saddle-trail',points:[[-717,764,18],[-723,778,18],[-728,803,22],[-728,823,23],[-759,844,25],[-803,879,30],[-847,910,38],[-905,959,47],[-966,995,45]]},
]);
export const GEOGRAPHIC_SITES=Object.freeze([
 {id:'pelagic-reef-overlook',name:'Pelagic Reef Overlook',kind:'reef',x:368,z:193,y:19,blurb:'An elevated view into a protected tidal lagoon and broad crescent reef. Continue past the working quay along the headland trail.'},
 {id:'verdant-high-canopy',name:'Verdant High Canopy',kind:'forest',x:-1040,z:-610,y:46,blurb:'A sheltered headland high above fern woodland, with a distant rocky ridge and seabird channels.'},
 {id:'shattered-east-watch',name:'Shattered East Watch',kind:'salvage',x:975,z:-285,y:25,blurb:'A sea-facing survey point on the long fractured island chain; no claims on unregistered wrecks.'},
 {id:'cinder-saddle-watch',name:'Cinder Saddle Watch',kind:'volcanic',x:-966,z:995,y:45,blurb:'A safe observation saddle between two volcanic fields. The western hot caldera is not landable.'}
]);
export const LAGOON_PLATFORM=Object.freeze({id:'pelagic-lagoon-platform',name:'Pelagic Lagoon Observation Platform',x:350,z:130,y:1.8,kind:'platform',blurb:'A walkable offshore observation deck reached by the eastern headland and the supported boardwalk.'});
const PROTECTED=[
 [0,0,112,188],[-670,-460,92,170],[670,-440,95,172],[0,-1000,112,200],[-730,570,110,185],[700,575,128,208],
 // Preserve the actual existing extended native frontage and Cinder
 // sanctuary/worker ridge exactly; only add geography beyond their edges.
 [94,112,69,100],[94,165,69,89],[-700,675,39,75],[-700,741,40,72],[-700,764,32,48],[-875,792,52,85]
];
function protection(x,z){
 let p=0;
 for(let i=0;i<PROTECTED.length;i++){
  const q=PROTECTED[i],dx=x-q[0],dz=z-q[1],outer=q[3];if(Math.abs(dx)>=outer||Math.abs(dz)>=outer)continue;
  p=Math.max(p,1-smooth((Math.hypot(dx,dz)-q[2])/(outer-q[2])));
 }
 return p;
}
const TRAIL_BOUNDS=GEOGRAPHIC_TRAILS.map(row=>{const xs=row.points.map(p=>p[0]),zs=row.points.map(p=>p[1]);return{row,minX:Math.min(...xs)-80,maxX:Math.max(...xs)+80,minZ:Math.min(...zs)-80,maxZ:Math.max(...zs)+80};});
export function geographicTrail(x,z){
 let best=Infinity,near=Infinity,h=SEA,id=null; // near: best squared, a hair wide
 for(let k=0;k<TRAIL_BOUNDS.length;k++){const q=TRAIL_BOUNDS[k];if(x<q.minX||x>q.maxX||z<q.minZ||z>q.maxZ)continue;const row=q.row;for(let i=1;i<row.points.length;i++){
  const a=row.points[i-1],b=row.points[i],ax=a[0],az=a[1],ay=a[2],by=b[2],dx=b[0]-ax,dz=b[1]-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),ox=x-ax-dx*t,oz=z-az-dz*t;
  if(ox*ox+oz*oz>near)continue;const d=Math.hypot(ox,oz);
  if(d<best){best=d;near=d*d*1.000001;h=mix(ay,by,t);id=row.id;}
 }}
 return {distance:best,height:h,blend:1-smooth((best-(id==='pelagic-lagoon-descent'?8:10))/(id==='pelagic-lagoon-descent'?20:33)),id};
}
function secondCaldera(x,z){
 const {x:cx,z:cz}=ARCH_CALDERA,d=Math.hypot(x-cx,z-cz),a=Math.atan2(z-cz,x-cx);
 if(d>235)return SEA;
 const rim=1-smooth((d-52)/(154+18*Math.sin(a*3)));
 const bowl=(1-smooth((d-21)/(31+4*Math.cos(a*3))))*112;
 return SEA+190*rim-bowl+7*rim*Math.sin(a*6+d*.031);
}
function chain(group,x,z,field){for(let i=0;i<group.length;i++)field=Math.max(field,blob(x,z,group[i]));return field;}
export function archipelagoHeight(x,z,old){
 let field=SEA;
 if(x>130&&x<650&&z>8&&z<470)field=chain(COASTAL,x,z,field);
 if(x< -720&&z< -300)field=chain(VERDANT,x,z,field);
 if(x>740&&z> -690&&z<970)field=chain(EAST,x,z,field);
 if(x< -730&&z>805)field=chain(FIRE,x,z,field);
 if(x< -870&&z>805)field=Math.max(field,secondCaldera(x,z));
 const t=geographicTrail(x,z);if(field<=old&&!t.blend)return old;
 const keep=protection(x,z);
 let result=mix(Math.max(old,field),old,keep);
 if(t.blend>0){
  // Preserve original public recovery plates; beyond them the surveyed
  // trail is real graded terrain with a broad smooth natural shoulder.
  const routeKeep=t.id==='crownwater-reef-trail'&&z>155?keep*(1-smooth((x-151)/14)):keep;
  result=mix(result,t.height,t.blend*(1-routeKeep));
 }
 for(let i=0;i<GEOGRAPHIC_SITES.length;i++){const q=GEOGRAPHIC_SITES[i],dx=x-q.x,dz=z-q.z;if(Math.abs(dx)>=28||Math.abs(dz)>=28)continue;const d=Math.hypot(dx,dz);if(d<28)result=mix(result,q.y,1-smooth((d-10)/18));}
 return reefVillageHeight(x,z,result,t.distance);
}
export function archipelagoVolcanic(x,z){
 const d=Math.hypot(x-ARCH_CALDERA.x,z-ARCH_CALDERA.z);
 return Math.max(1-smooth((d-150)/110),smooth((-x-784)/100)*smooth((z-770)/110)*(1-smooth((-x-1370)/70))*(1-smooth((z-1340)/80)));
}
export const archipelagoHot=(x,z)=>Math.hypot(x-ARCH_CALDERA.x,z-ARCH_CALDERA.z)<ARCH_CALDERA.core;
