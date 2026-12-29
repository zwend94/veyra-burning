// Owner-directed provisional fifth world. Local surface metres are independent
// of its system position; the terrain and map share every public route.
import {cleanCivic} from './habes-civic.js';
import {cleanGroundRecords} from './vehicle-state.js';
import {isleHeight,isleFence,isleDry,moleGrade} from './corrowmere-data.js';
export const HZONE='habes', HORBIT='habes-orbit', HPOS=[-29000,3200,-25000], HR=2900, HTOP=1050, EDGE=840;
export const DISTRICTS=[
 {id:'glassmere',name:'Glassmere',x:0,z:0,blurb:'The Kept Crown, its public petition court and gardens.'},
 {id:'aulren-terrace',name:'Aulren Terrace',x:-385,z:-245,blurb:'Terraced reservoirs, stewardship offices and member estates.'},
 {id:'tessivar-quay',name:'Tessivar Quay',x:385,z:260,blurb:'Coastal gardens, passenger manifests and a market.'},
 {id:'silverfall',name:'Silverfall Retreat',x:345,z:-325,blurb:'The hill gardens and a public waterfall overlook.'},
 {id:'quiet-isle',name:'Quiet Isle',x:-350,z:340,blurb:'The island resort and its independent petition lodge.'}
];
// A public bypass around the palace avoids pools, walls and landing pads.
// Public road between the outer terraces, without a return to the Crown.
export const NORTH_PROMENADE=[[-330,-207],[-295,-313],[-130,-390],[0,-412],[155,-370],[285,-287]];
// Passenger quay to the independent island lodge, avoiding the palace hub.
export const SOUTH_PROMENADE=[[325,298],[235,342],[110,374],[-30,402],[-170,397],[-290,378]];
export const DIRECT_ROADS=[NORTH_PROMENADE,SOUTH_PROMENADE];
export const ROADS=[
 [[0,130],[-110,130],[-110,-115],[-330,-207],[-385,-207],[-385,-245]],
 [[0,130],[110,130],[325,298],[385,298],[385,260]],
 [[0,130],[110,130],[110,-115],[285,-287],[345,-287],[345,-325]],
 [[0,130],[-110,130],[-290,378],[-350,378],[-350,340]],
 ...DIRECT_ROADS,
 // From Tessivar's harbour road to the head of the Long Mole (corrowmere-data).
 [[385,298],[412,345],[540,345],[560,330]]
];
export const POINTS={
 regent:[0,-51], registrar:[-31,-18], petitioner:[29,-19], market:[56,59], house:[-56,58],
 yard:[-38,65], pad:[0,103], spawn:[10,91],
 register:[-19,-39], witness:[28,-39], aulren:[-375,-245], tessivar:[375,260], aulrenRep:[-382,-231], tessivarRep:[388,247],
 fall:[345,-325], isle:[-350,340], lodge:[-336,340],
 council:[-35,-47], aulrenPaper:[-409,-261], tessivarPaper:[409,244], silverfallPaper:[369,-341],
 salon:[-326,324], resortShop:[-326,333], archive:[-29,-49], dispatch:[-6,82],
 aulrenDispatch:[-403,-245], tessivarDispatch:[405,260], quietLiaison:[-333,329],
 silverResidence:[321,-334], quayResidence:[361,251], aulrenMarket:[-433,-236], aulrenGame:[-429,-231]
};
const smooth=t=>{const s=Math.max(0,Math.min(1,t));return s*s*(3-2*s);};
export function roadDistance(x,z){
 let best=Infinity;
 for(const q of ROADS)for(let i=1;i<q.length;i++){const [ax,az]=q[i-1],[bx,bz]=q[i];
   const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
   best=Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz));
 }
 if(x>540&&z>300)best=Math.min(best,moleGrade(x,z)[0]);
 return best;
}
// The royal island alone. `height` adds the pilots' isle and the mole to it.
export function homeHeight(x,z){
 const a=Math.hypot(x,z), h=12*Math.sin(x*.006)*Math.sin(z*.008)+28*Math.sin((x+z)*.004)**2;
 const r=DISTRICTS.reduce((m,d)=>Math.min(m,Math.hypot(x-d.x,z-d.z)),Infinity);
 // Public streets and all landing plazas remain level; surrounding hills roll
 // gently toward road shoulders. The coastline is a low dry promenade.
 // The northern rim climbs into mountains; the southern coast falls to a
 // beach and the sea (sea level -22). Outside the fence the same function
 // carries on, so flight collision matches what is drawn.
 const N=smooth((-z/Math.max(a,1)+.1)/.5);
 let y=h*smooth((r-140)/105)*smooth((roadDistance(x,z)-18)/70)+35*smooth((a-680)/160)*N-16*smooth((a-660)/180)*(1-N);
 // The Long Mole runs out through a broad cutting to the shore.
 if(a>600&&a<960&&x>420&&z>200){const [d,h]=moleGrade(x,z);if(d<130){const k=(1-smooth((d-52)/78))*(1-smooth((a-890)/60))*smooth((a-650)/35);y+=(h-.8-y)*k;}}
 y-=carve(x,z);
 if(a>EDGE){
   // Habes is an island (PR #150): past r 995 everything is seabed. A
   // narrow ring of peaks rises behind the northern fence and falls as
   // sea cliffs; the south runs down a beach into the water.
   const ridge=.5+.5*Math.sin(x*.004+1.3*Math.sin(z*.003))*Math.cos(z*.0047+.8*Math.sin(x*.0021)),crest=Math.abs(Math.sin(x*.011+z*.007)+.5*Math.sin(x*.023-z*.019));
   const f=smooth((a-925)/70);
   y=(y+(90+150*ridge+45*crest)*smooth((a-EDGE)/80)*N-(1-N)*30*smooth((a-EDGE)/140))*(1-f)-34*f;
 }
 return y;
}
export function height(x,z){const y=homeHeight(x,z),q=isleHeight(x,z);return q==null?y:Math.max(y,q);}
export const SEA=-22;
// Tessivar's inner harbour and Quiet Isle's lagoon are real hollows in the
// floor, so their water sits below the promenade and quay walls hold the edge.
export const BASIN={x0:432,x1:518,z0:198,z1:328,depth:4.2,water:-1.1};
export const LAGOON={x:-440,z:392,rx:58,rz:78,depth:3.2,water:-.9};
export function carve(x,z){
 let d=0;
 if(x>BASIN.x0-1&&x<BASIN.x1+1&&z>BASIN.z0-1&&z<BASIN.z1+1){const e=Math.min(x-BASIN.x0,BASIN.x1-x,z-BASIN.z0,BASIN.z1-z);d=BASIN.depth*smooth((e+.5)/1.5);}
 const u=(x-LAGOON.x)/LAGOON.rx,v=(z-LAGOON.z)/LAGOON.rz,q=u*u+v*v;
 if(q<1.6)d=Math.max(d,LAGOON.depth*smooth((1.25-q)/.55));
 return d;
}
export const dryGround=(x,z)=>Math.hypot(x,z)<=EDGE||isleDry(x,z);
// The royal island keeps its own circle; past it the isle decides. `flying` widens the strait between them.
export function fence(p,flying=false){
 const d=Math.hypot(p.x,p.z);if(d<=EDGE)return;
 if(flying||d>EDGE+4)return isleFence(p,flying);
 if(isleDry(p.x,p.z))return;
 p.x*=EDGE/d;p.z*=EDGE/d;
}
export const CHOICES=Object.freeze({
 audit:{name:'Publish the accounts and appoint independent auditors',desc:'The public register now gives residents a right to challenge an account. The Crown holds its seat; the auditors hold their evidence.',house:'charter',standing:20},
 joint:{name:'Ratify joint stewardship with published limits',desc:'Both houses sign a single compact. Passage fees are fixed and the Charter Office may revoke a licence.',house:'joint',standing:15},
 crown:{name:'Confirm Crown continuity with a time-limited review',desc:'The regent remains in office. Every renewal requires a recorded public hearing.',house:'crown',standing:12}
});
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
export function cleanHabes(raw){
 const a=plain(raw)?raw:{},step=int(a.step,7),evidence=int(a.evidence,15),choice=Object.hasOwn(CHOICES,a.choice)?a.choice:null;
 let fixed=step,mask=evidence;
 if(fixed>=2&&(evidence&3)!==3)fixed=1;
 if(fixed>=4&&(evidence&12)!==12)fixed=3;
 if(fixed>=6&&!choice)fixed=5;
 if(fixed===0)mask=0;else if(fixed<=2)mask&=3;
 if(fixed===1&&mask===3)fixed=2;if(fixed===3&&mask===15)fixed=4;
 return {step:fixed,evidence:mask,choice:fixed>=6?choice:null,review:fixed===7?int(a.review,3):0,civic:cleanCivic(a.civic),
   ...(plain(a.ground)?{ground:cleanGroundRecords(a.ground)}:{})};
}
// Pure campaign actions; a stale dialogue choice or duplicate witness is a
// no-op. Local political choices do not alter the global campaign index.
export function act(state,action,arg){
 const s=cleanHabes(state),n=s.step;
 if(action==='accept'&&n===0)s.step=1;
 else if(action==='read'&&Number.isInteger(arg)&&arg>=0&&arg<4&&((n===1&&arg<2)||(n===3&&arg>=2))&&!(s.evidence&1<<arg)){
   s.evidence|=1<<arg;if(n===1&&(s.evidence&3)===3)s.step=2;if(n===3&&s.evidence===15)s.step=4;
 } else if(action==='hearing'&&n===2)s.step=3;
 else if(action==='compact'&&n===4)s.step=5;
 else if(action==='choice'&&n===5&&Object.hasOwn(CHOICES,arg)){s.choice=arg;s.step=6;}
 else if(action==='close'&&n===6)s.step=7;
 else if(action==='review'&&n===7&&s.review===0)s.review=1;
 else if(action==='reviewed'&&n===7&&s.review===1)s.review=2;
 else if(action==='reward'&&n===7&&s.review===2)s.review=3;
 else return null;
 return s;
}

export const HABES_MODELS=[
 {id:'zenith-retail-counter',at:[56,0,42],scale:.82,bounds:[[-4.5,0,-1.95],[4.5,4,1.06]],color:0x867b68},
 {id:'zenith-berth-suite',at:[-56,0,43],scale:.86,bounds:[[-3.5,0,-2.5],[3.525,2.5,2.5]],color:0xb9ae91},
 {id:'zenith-dining-booth',at:[-374,0,320],scale:.85,bounds:[[-2,0,-1.61],[2,2.5,.61]],color:0x567766},
 {id:'habes-reception-terrace',at:[375,0,268],scale:1.5,bounds:[[-4,0,-1.75],[4,5.1,1.765]],color:0xd7d3be,open:true}
];
