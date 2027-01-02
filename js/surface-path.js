// Small in-district navigation grid, derived from existing collision and pad
// footprints. Build only when planning; do not render paths through buildings.
const overlaps=(b,x,z,r,y,h)=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<y+h&&b.y1>y+.05;
// A pedestrian's full footprint may straddle adjoining deck and pad boxes.
// Cover the footprint's rectangle by their union instead of dropping the
// support inset everywhere whenever pad traversal is allowed.
function supportedByUnion(base,x,z,r){
  const x0=x-r,x1=x+r,z0=z-r,z1=z+r;
  if(base.some(b=>b.x0<=x0&&b.x1>=x1&&b.z0<=z0&&b.z1>=z1))return true;
  const nearby=base.filter(b=>b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1);
  if(!nearby.length)return false;
  const cuts=[x0,x1];for(const b of nearby){if(b.x0>x0&&b.x0<x1)cuts.push(b.x0);if(b.x1>x0&&b.x1<x1)cuts.push(b.x1);}
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
    if(cuts[i]===cuts[i-1])continue;
    const mid=(cuts[i]+cuts[i-1])/2,rows=nearby.filter(b=>b.x0<=mid&&b.x1>=mid).sort((a,b)=>a.z0-b.z0);
    let end=z0;for(const b of rows){if(b.z0>end)break;end=Math.max(end,b.z1);if(end>=z1)break;}
    if(end<z1)return false;
  }
  return true;
}
// Verify an entire route segment against expanded live boxes, including a
// corner grazed between the planner's discrete clearance samples.
function crossesBox(a,b,box,r){
  let lo=0,hi=1;
  for(const [i,min,max] of [[0,box.x0-r,box.x1+r],[1,box.z0-r,box.z1+r]]){
    const d=b[i]-a[i];if(!d){if(a[i]<=min||a[i]>=max)return false;continue;}
    const t0=(min-a[i])/d,t1=(max-a[i])/d;lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));if(lo>=hi)return false;
  }
  return lo<hi;
}
export function districtGroundPath(place,from,to,{radius=2.75,step=3,allowPads=false,obstacles=[]}={}){
  if(!place||!from||!to)return null;
  const y=place.y,boxes=place.boxes,base=boxes.filter(b=>Math.abs(b.y1-y)<.01&&b.x1-b.x0>5&&b.z1-b.z0>5);
  const active=b=>b.y0<y+3.4&&b.y1>y+.05;
  const live=obstacles.filter(active),walls=[...boxes.filter(active),...live];
  const clear=(x,z)=>(allowPads?supportedByUnion(base,x,z,radius):base.some(b=>b.x0+radius<=x&&b.x1-radius>=x&&b.z0+radius<=z&&b.z1-radius>=z))
    &&(allowPads||(place.pads||[]).every(p=>Math.hypot(p.x-x,p.z-z)>=16+radius))&&!walls.some(b=>overlaps(b,x,z,radius,y,3.4));
  return boundedGroundPath([from[0],from[2]],[to[0],to[2]],{clear,center:[place.x,place.z],step,extent:155,segmentClear:(a,b)=>!live.some(box=>crossesBox(a,b,box,radius))});
}
// Same finite local path search with an injected support/clearance query.
// Allows graded districts without treating their deck as one flat AABB.
export function boundedGroundPath(a,b,{clear,center,step=3,extent=155,segmentClear=()=>true}){
  const line=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let i=0;i<=n;i++)if(!clear(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return segmentClear(a,b);};
  if(line(a,b))return [a,b];
  const xy=k=>k.split(',').map(Number).map((n,i)=>n*step+center[i]),key=(i,j)=>i+','+j;
  function anchors(p){const x=Math.round((p[0]-center[0])/step),z=Math.round((p[1]-center[1])/step),out=[];
    for(let i=x-2;i<=x+2;i++)for(let j=z-2;j<=z+2;j++){const k=key(i,j);if(line(p,xy(k)))out.push(k);}return out;}
  const start=anchors(a),goal=new Set(anchors(b));if(!start.length||!goal.size)return null;
  const queue=[...start],prev=new Map(start.map(k=>[k,null]));let found=null;
  for(let at=0;at<queue.length;at++){const k=queue[at];if(goal.has(k)){found=k;break;}const [x,z]=k.split(',').map(Number),p=xy(k);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const next=key(x+dx,z+dz);if(prev.has(next)||Math.abs((x+dx)*step)>extent||Math.abs((z+dz)*step)>extent||!line(p,xy(next)))continue;prev.set(next,k);queue.push(next);}
  }
  if(!found)return null;
  const pts=[b];for(let k=found;k!=null;k=prev.get(k))pts.push(xy(k));pts.push(a);pts.reverse();
  const compact=[pts[0]];for(let i=0;i<pts.length-1;){let j=pts.length-1;while(j>i+1&&!line(pts[i],pts[j]))j--;compact.push(pts[j]);i=j;}return compact;
}
