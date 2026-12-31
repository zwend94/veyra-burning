// Emberstrand's optional Format-2 record, nested in flags.elyndra.harbour.
// Every activity pays at most once per real (UTC) day; a clock moved backwards
// cannot reopen a finished one. Pure data.
import {CARGO,VENTS,REEF_FRAMES,BEACONS} from './elyndra-harbour-data.js';
const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const whole=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const day_=n=>whole(n)?n:null;
const work=raw=>{const v=plain(raw)?raw:{},day=day_(v.day);return{day,mask:day!==null&&whole(v.mask,7)?v.mask:0,done:day!==null&&v.done===true};};
export function cleanHarbour(raw){
 const v=plain(raw)?raw:{};
 return{
  cargo:Object.hasOwn(CARGO,v.cargo)?v.cargo:null, shipped:day_(v.shipped),
  vents:work(v.vents), reef:work(v.reef), beacons:work(v.beacons),
  lantern:day_(v.lantern), trips:whole(v.trips,99999)?v.trips:0,
 };
}
// The day's vent readings. Exactly one vent runs hot, with sulphur to match.
export function ventReadings(day){
 const hot=(day*7+3)%VENTS.length, base=41+(day%5);
 return VENTS.map((v,i)=>({id:v.id,name:v.name,
  heat:+(base+((day+i*3)%4)*.2+(i===hot?9+(day%4):0)).toFixed(1),
  sulphur:12+((day+i)%3)+(i===hot?17:0),hot:i===hot}));
}
export const REEF_WORK=Object.freeze({
 silted:{seen:'Fine grey ash has settled over the young fronds.',fix:'brush'},
 snagged:{seen:'A drift line is looped tight around the frame.',fix:'free'},
 healthy:{seen:'The fronds are open and small fish shelter between them.',fix:'leave'},
});
const STATES=Object.keys(REEF_WORK);
export const reefCondition=(day,i)=>STATES[(day*5+i*2+Math.floor(day/3))%STATES.length];
const today=(w,day)=>w.day===day?w:{day,mask:0,done:false};
const stale=(w,day)=>w.day!==null&&w.day>day;
export function harbourAct(raw,action,arg,day){
 if(!whole(day))return null;
 const s=cleanHarbour(raw);
 if(action==='accept'){
  if(s.cargo||!Object.hasOwn(CARGO,arg)||(s.shipped!==null&&s.shipped>=day))return null;
  s.cargo=arg;
 }else if(action==='cancel'){
  if(!s.cargo)return null;s.cargo=null;
 }else if(action==='deliver'){
  if(!s.cargo||s.cargo!==arg||(s.shipped!==null&&s.shipped>=day))return null;
  s.cargo=null;s.shipped=day;s.trips=Math.min(99999,s.trips+1);
 }else if(action==='lantern'){
  if(s.lantern!==null&&s.lantern>=day)return null;s.lantern=day;
 }else{
  const key={sample:'vents',classify:'vents',tend:'reef','file-reef':'reef',light:'beacons','file-beacons':'beacons'}[action];
  if(!key||stale(s[key],day))return null;
  const w=today(s[key],day);if(w.done)return null;
  if(action==='sample'||action==='light'){
   const list=action==='sample'?VENTS:BEACONS,i=list.findIndex(q=>q.id===arg);
   if(i<0||(w.mask&1<<i))return null;w.mask|=1<<i;
  }else if(action==='tend'){
   const i=REEF_FRAMES.findIndex(q=>q.id===arg?.frame);
   if(i<0||(w.mask&1<<i)||REEF_WORK[reefCondition(day,i)].fix!==arg.fix)return null;w.mask|=1<<i;
  }else{
   if(w.mask!==7)return null;
   if(action==='classify'&&!ventReadings(day).some(r=>r.hot&&r.id===arg))return null;
   w.done=true;
  }
  s[key]=w;
 }
 return s;
}
