// Collision-aware station-local directions. Map legs use actual player and
// registered station coordinates; no teleport, no flight chart shortcut.
import { V3 } from './core.js';
import { solid,groundAt } from './world.js';
import { boundedGroundPath } from './surface-path.js';
import { HUB_POINTS,hubDistrictAt } from './zenith-hub.js';
import { zenithContains } from './zenith.js';
export function zenithDirections(me,target,origin,stationBoxes=null){
  if(!origin||!target?.noTaxi||!Number.isFinite(target.y)||!zenithContains(V3(target.x,target.y,target.z)))return null;
  const ox=origin.x,oy=origin.y,oz=origin.z;
  const a=hubDistrictAt(me.y-oy),b=hubDistrictAt(target.y-oy);if(!a||!b)return null;
  const from=[me.x-ox,me.z-oz],to=[target.x-ox,target.z-oz];
  const path=(p,q,d)=>{
    const y=oy+d.y;
    // The actual authored cap boxes are world translated during buildSpace.
    // Filter the floor slab and body-height obstacles once per route rather
    // than enumerate every capital for each sample in the bounded search.
    const support=stationBoxes?.filter(b=>Math.abs(b.y1-y)<.001&&!b.foot&&!b.noland),walls=stationBoxes?.filter(b=>b.y0<y+1.8&&b.y1>y+.2);
    const intersects=(b,x,z,r)=>b.x0<ox+x+r&&b.x1>ox+x-r&&b.z0<oz+z+r&&b.z1>oz+z-r;
    const walkable=(x,z)=>support?support.some(b=>intersects(b,x,z,.10))&&!walls.some(b=>intersects(b,x,z,.45)):groundAt(ox+x,y+.5,oz+z,.10)===y&&!solid(ox+x,y+1,oz+z,.45,.8).length;
    const clear=(x,z)=>Math.abs(x)<44&&z>-87&&z<(d.id==='exchange'?87:14)&&walkable(x,z);
    return boundedGroundPath(p,q,{clear,center:[0,-20],extent:120,step:2});
  };
  const leg=(pts,d)=>({place:'zenith:'+d.id,pts:pts.map(([x,z])=>[x+ox,z+oz])});
  if(a===b){const pts=path(from,to,a);return pts?{steps:['Follow '+a.name+' public aisle and room entrance.'],legs:[leg(pts,a)]}:null;}
  const options=[];
  for(const bank of ['front','directory']){
    const ap=HUB_POINTS['hub-'+a.id+'-'+bank],bp=HUB_POINTS['hub-'+b.id+'-'+bank];
    const p=path(from,[ap[0],ap[2]],a),q=path([bp[0],bp[2]],to,b);if(!p||!q)continue;
    const length=pts=>pts.slice(1).reduce((n,v,i)=>n+Math.hypot(v[0]-pts[i][0],v[1]-pts[i][1]),0);
    options.push({bank,p,q,distance:length(p)+length(q)});
  }
  if(!options.length)return null;
  const r=options.sort((a,b)=>a.distance-b.distance)[0];
  return {steps:['Walk to the '+(r.bank==='front'?'entrance':'rear')+' express lift.','Choose '+b.name+' and follow its public aisle.'],legs:[leg(r.p,a),leg(r.q,b)]};
}
