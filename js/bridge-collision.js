// Closed road deck collision. The same strip top drives the mesh, walking
// support and driving support; only actual exterior faces take ray/sphere hits.
import {THREE,V3} from './core.js';
import {roadCells,makeRoadSupport} from './road.js';
export function bridgeCollider(plan,{thickness=.5,cellSize=64}={}) {
  if(!(Number.isFinite(thickness)&&thickness>0))throw new Error('Invalid deck thickness');
  const support=makeRoadSupport(plan,cellSize),cells=roadCells(plan,cellSize);
  const B=plan.strips.reduce((a,s)=>({x0:Math.min(a.x0,s.bounds.x0),x1:Math.max(a.x1,s.bounds.x1),z0:Math.min(a.z0,s.bounds.z0),z1:Math.max(a.z1,s.bounds.z1),y0:Math.min(a.y0,s.bounds.y0-thickness),y1:Math.max(a.y1,s.bounds.y1)}),{x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity,y0:Infinity,y1:-Infinity});
  const tri=(a,b,c)=>new THREE.Triangle(a,b,c);
  // Triangles are made for a strip the first time something comes near it: a world's roads have thousands, most never touched.
  const faces=(s,i)=>{
    const [a,b,c,d]=s.corners.map(p=>V3(...p)),[A,B,C,D]=[a,b,c,d].map(p=>p.clone().add(V3(0,-thickness,0)));
    const faces=[tri(a,c,b),tri(c,d,b),tri(A,B,C),tri(C,B,D),
      tri(A,c,a),tri(A,C,c),tri(B,b,d),tri(B,d,D)];
    if(i===0)faces.push(tri(a,b,A),tri(A,b,B));
    if(i===plan.strips.length-1)faces.push(tri(c,C,d),tri(C,D,d));
    return faces;
  };
  const strips=plan.strips.map((s,i)=>({made:null,get faces(){return this.made??=faces(s,i);},bounds:{...s.bounds,y0:s.bounds.y0-thickness}}));
  function candidates(x0,z0,x1,z1){
    const out=new Set();
    for(let x=Math.floor(x0/cellSize);x<=Math.floor(x1/cellSize);x++)for(let z=Math.floor(z0/cellSize);z<=Math.floor(z1/cellSize);z++)for(const i of cells.get(x+','+z)||[])out.add(i);
    return out;
  }
  const ray=new THREE.Ray(),point=V3(),closest=V3(),normal=V3(),best=V3(),bestPoint=V3(),end=V3();
  const inside=p=>{const h=support(p.x,p.z);return Number.isFinite(h)&&p.y<=h&&p.y>=h-thickness;};
  return {support,thickness,
    rayHit(o,d,max){
      if(inside(o))return 0;
      ray.origin.copy(o);ray.direction.copy(d);end.copy(o).addScaledVector(d,max);
      if(Math.max(o.x,end.x)<B.x0||Math.min(o.x,end.x)>B.x1||Math.max(o.z,end.z)<B.z0||Math.min(o.z,end.z)>B.z1||Math.max(o.y,end.y)<B.y0||Math.min(o.y,end.y)>B.y1)return Infinity;
      let hit=Infinity;
      for(const i of candidates(Math.min(o.x,end.x),Math.min(o.z,end.z),Math.max(o.x,end.x),Math.max(o.z,end.z))){
        const s=strips[i];
        if(s.bounds.y0>Math.max(o.y,end.y)||s.bounds.y1<Math.min(o.y,end.y))continue;
        for(const t of s.faces)if(ray.intersectTriangle(t.a,t.b,t.c,false,point)){const distance=point.distanceTo(o);if(distance<=max&&distance<hit)hit=distance;}
      }
      return hit;
    },
    sphereContact(p,r){
      if(p.x+r<B.x0||p.x-r>B.x1||p.z+r<B.z0||p.z-r>B.z1||p.y+r<B.y0||p.y-r>B.y1)return null;
      const inner=inside(p);let distance=Infinity;
      for(const i of candidates(p.x-r,p.z-r,p.x+r,p.z+r)){
        const {faces,bounds:b}=strips[i];
        if(p.y+r<b.y0||p.y-r>b.y1)continue;
        for(const t of faces){
          t.closestPointToPoint(p,closest);const d=p.distanceTo(closest);
          if(d<distance){distance=d;bestPoint.copy(closest);if(inner||d<1e-7)t.getNormal(best);else best.copy(p).sub(closest).divideScalar(d);}
        }
      }
      if(!Number.isFinite(distance)||(!inner&&distance>=r))return null;
      normal.copy(best);return {depth:inner?r+distance:r-distance,n:normal,point:bestPoint};
    },
  };
}
