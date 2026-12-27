// Reusable, renderer-independent road strip construction. No route is mounted
// by this module. Content supplies approved centreline, width and elevation.
const finite = v => typeof v === 'number' && Number.isFinite(v);
const cross = (a,b,c) => (b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
const lerp = (a,b,t) => a.map((x,i)=>x+(b[i]-x)*t);
const EPS = 1e-7;
export function overlapBox(a,b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0 && a.z0 < b.z1 && a.z1 > b.z0;
}
const bounds = (ps, bottom=0, top=0) => ({
  x0:Math.min(...ps.map(p=>p[0])),x1:Math.max(...ps.map(p=>p[0])),
  y0:Math.min(...ps.map(p=>p[1]))-bottom,y1:Math.max(...ps.map(p=>p[1]))+top,
  z0:Math.min(...ps.map(p=>p[2])),z1:Math.max(...ps.map(p=>p[2])),
});
export function roadPlan(points, {halfWidth, halfWidths, maxStep=2, maxGrade=.15, miterLimit=2}={}) {
  if (!Array.isArray(points) || points.length<2 || points.some(p=>!Array.isArray(p)||p.length!==3||!p.every(finite)) ||
    ![halfWidth,maxStep,maxGrade,miterLimit].every(finite) || halfWidth<=0 || maxStep<=0 || maxGrade<0 || miterLimit<1) throw new Error('Invalid road dimensions');
  if(halfWidths!=null&&(!Array.isArray(halfWidths)||halfWidths.length!==points.length||halfWidths.some(w=>!finite(w)||w<=0)))throw new Error('Invalid road widths');
  const legs=points.slice(1).map((b,i)=>{
    const a=points[i],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
    if (length<EPS || Math.abs(b[1]-a[1])/length>maxGrade+EPS) throw new Error('Invalid road grade or zero-length leg');
    return {length,n:[-dz/length,dx/length]};
  });
  const offsets=points.map((_,i)=>{
    const p=legs[Math.max(0,i-1)].n,q=legs[Math.min(i,legs.length-1)].n;
    const denom=1+p[0]*q[0]+p[1]*q[1];
    if (denom<EPS) throw new Error('Road reverses direction');
    const w=halfWidths?.[i]??halfWidth,o=[w*(p[0]+q[0])/denom,w*(p[1]+q[1])/denom];
    if (Math.hypot(...o)>w*miterLimit+EPS) throw new Error('Road corner exceeds miter limit');
    return o;
  });
  const edges=points.map((p,i)=>{
    const [x,z]=offsets[i]; return [[p[0]+x,p[1],p[2]+z],[p[0]-x,p[1],p[2]-z]];
  });
  const rows=[{center:[...points[0]],left:edges[0][0],right:edges[0][1],distance:0}], strips=[];
  let distance=0;
  for (let i=0;i<legs.length;i++) {
    const {length}=legs[i],steps=Math.ceil(length/maxStep);
    for(let j=1;j<=steps;j++) {
      const t=j/steps, prev=rows.at(-1), row={center:lerp(points[i],points[i+1],t),left:lerp(edges[i][0],edges[i+1][0],t),right:lerp(edges[i][1],edges[i+1][1],t),distance:distance+length*t};
      const corners=[prev.left,prev.right,row.left,row.right];
      // An inverted strip would create an overlapping/unsupported ramp at a
      // short or excessively sharp turn. Reject rather than silently cross it.
      if(cross(corners[0],corners[1],corners[2])<=EPS || cross(corners[2],corners[1],corners[3])<=EPS) throw new Error('Road strip folds at a bend');
      strips.push({corners, bounds:bounds(corners), from:prev.distance,to:row.distance});
      rows.push(row);
    }
    distance+=length;
  }
  return {rows,strips,length:distance,halfWidth,maxGrade:Math.max(...legs.map((l,i)=>Math.abs(points[i+1][1]-points[i][1])/l.length))};
}
function triangleHeight(a,b,c,x,z) {
  const area=cross(a,b,c),u=((b[0]-x)*(c[2]-z)-(b[2]-z)*(c[0]-x))/area;
  const v=((x-a[0])*(c[2]-a[2])-(z-a[2])*(c[0]-a[0]))/area,w=1-u-v;
  return u>=-EPS&&v>=-EPS&&w>=-EPS ? u*a[1]+v*b[1]+w*c[1] : -Infinity;
}
function heightInStrip(s,x,z,ceiling) {
  const b=s.bounds;
  if(x<b.x0-EPS||x>b.x1+EPS||z<b.z0-EPS||z>b.z1+EPS) return -Infinity;
  const [a,c,d,e]=s.corners, y0=triangleHeight(a,c,d,x,z),y1=triangleHeight(d,c,e,x,z);
  return Math.max(y0<=ceiling+EPS?y0:-Infinity,y1<=ceiling+EPS?y1:-Infinity);
}
// Exact top surface of the indexed strip triangles. A ceiling stops callers
// from snapping onto a deck above the vehicle/player.
export function roadHeight(plan,x,z,ceiling=Infinity) {
  let h=-Infinity;
  for(const s of plan.strips) h=Math.max(h,heightInStrip(s,x,z,ceiling));
  return h;
}
export function roadMeshBuffers(plan,first=0,end=plan.strips.length) {
  if(!Number.isInteger(first)||!Number.isInteger(end)||first<0||end>plan.strips.length||end<=first) throw new Error('Invalid road strip range');
  const count=end-first,positions=new Float32Array((count+1)*6);
  for(let i=0;i<=count;i++){const r=plan.rows[first+i];positions.set(r.left,i*6);positions.set(r.right,i*6+3);}
  const Index=(count+1)*2>65535?Uint32Array:Uint16Array,indices=new Index(count*6);
  for(let i=0;i<count;i++){const k=i*2;indices.set([k,k+2,k+1,k+2,k+3,k+1],i*6);}
  return {positions,indices}; // upward-facing triangles, shared edge vertices
}
// Rendering owns each strip once, grouped in contiguous runs by midpoint cell.
// Adjacent batches share only a seam row; broadphase roadCells is deliberately
// separate because one strip can touch more than one collision cell.
export function roadBatches(plan,size=320) {
  if(!finite(size)||size<=0) throw new Error('Invalid road batch size');
  const runs=[];
  for(let i=0;i<plan.strips.length;i++){
    const a=plan.rows[i].center,b=plan.rows[i+1].center;
    const key=Math.floor((a[0]+b[0])/(2*size))+','+Math.floor((a[2]+b[2])/(2*size));
    const run=runs.at(-1);
    if(run?.key===key)run.end=i+1;
    else runs.push({key,first:i,end:i+1});
  }
  return runs.map(run=>({...run,...roadMeshBuffers(plan,run.first,run.end)}));
}
export const roadEnvelope=(plan,{below=0,above=0}={})=>plan.strips.map(s=>bounds(s.corners,below,above));
export function roadCells(plan,size) {
  if(!finite(size)||size<=0) throw new Error('Invalid road cell size');
  const cells=new Map();
  plan.strips.forEach((s,i)=>{
    const b=s.bounds;
    for(let x=Math.floor(b.x0/size);x<=Math.floor(b.x1/size);x++) for(let z=Math.floor(b.z0/size);z<=Math.floor(b.z1/size);z++){
      const key=x+','+z; if(!cells.has(key))cells.set(key,[]); cells.get(key).push(i);
    }
  });
  return cells;
}
// The controller's repeated support queries should visit only candidate strips
// in one local cell, not allocate or traverse the complete corridor.
export function makeRoadSupport(plan,size=32) {
  const cells=roadCells(plan,size);
  return (x,z,ceiling=Infinity)=>{
    let h=-Infinity;
    for(const i of cells.get(Math.floor(x/size)+','+Math.floor(z/size))||[]) h=Math.max(h,heightInStrip(plan.strips[i],x,z,ceiling));
    return h;
  };
}
// Carve a rectangular opening through a specific wall's lower portion only.
// Return jambs and lintel as boxes; never mutate the supplied original.
export function portalPieces(wall,{axis,lo,hi,top}) {
  if(!['x','z'].includes(axis)||![lo,hi,top].every(finite)||lo>=hi) throw new Error('Invalid portal');
  const a=axis+'0',b=axis+'1';
  if(lo<=wall[a]||hi>=wall[b]||top<=wall.y0||top>=wall.y1) throw new Error('Portal must leave jambs and lintel');
  return [{...wall,[b]:lo},{...wall,[a]:hi},{...wall,[a]:lo,[b]:hi,y0:top}];
}
