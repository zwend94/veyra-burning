// Fixture-only navigation. B.face aims from the offset camera (correct for
// shooting); walking moves along yaw from the avatar's actual body.
export function walkTurn(P,G,x,z,k=.65){
  const dx=x-P.body.p.x,dz=z-P.body.p.z,yaw=Math.atan2(-dx,-dz),
    error=Math.atan2(Math.sin(yaw-P.camYaw),Math.cos(yaw-P.camYaw));
  return -error*k/(.0022*G.sens);
}

// Named-place crowd links are pruned before hangar terminals, parked objects
// and storefronts finish mounting. Check the live collision corridor before
// using an authored link or entering/leaving it. No new world or position.
export function liveWalkRoute(nodes,links,start,goal,V3,lineClear){
  const A=V3(),B=V3();
  const clear=(a,b)=>{
    const dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1;
    return [.55,1.2].every(h=>[-.45,0,.45].every(o=>
      lineClear(A.set(a[0]-dz/L*o,a[1]+h,a[2]+dx/L*o),B.set(b[0]-dz/L*o,b[1]+h,b[2]+dx/L*o))));
  };
  const live=links.map((l,i)=>l.filter(j=>clear(nodes[i],nodes[j])));
  const near=q=>{
    let best=-1,d=Infinity;
    for(let i=0;i<nodes.length;i++){
      const n=nodes[i],d0=Math.hypot(n[0]-q.x,n[2]-q.z);
      if(live[i].length&&Math.abs(n[1]-q.y)<3&&d0<d&&clear([q.x,q.y,q.z],n)){d=d0;best=i;}
    }
    return best;
  };
  const from=near(start),to=near(goal);
  if(from<0||to<0)return null;
  const prev=new Map([[to,-1]]),queue=[to];for(let i=0;i<queue.length&&!prev.has(from);i++)for(const j of live[queue[i]])if(!prev.has(j)){prev.set(j,queue[i]);queue.push(j);}
  if(!prev.has(from))return null;
  const route=[];for(let i=from;i!==-1;i=prev.get(i))route.push(nodes[i]);
  route.push([goal.x,goal.y,goal.z]);return route;
}
