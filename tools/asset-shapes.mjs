// Hard-surface pieces on top of the profile writer: single faces, bevelled boxes,
// convex prisms and light ribbons. Metres, Y up. Shading is baked into vertex
// colour so the same two or three materials cover every model.
import * as T from '../js/vendor/three/build/three.module.min.js';
import {make,C,MATTE,GLOW,METAL} from './asset-profile.mjs';
export {C,MATTE,GLOW,METAL};

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const lin=(hex,f=1)=>{const c=new T.Color(hex);return [c.r*f,c.g*f,c.b*f].map(v=>Math.min(1,v));};
// Faces toward the sky read lighter, undersides darker.
export const facing=n=>{const l=Math.hypot(...n)||1;const y=n[1]/l;return y>.5?1.12:y<-.5?.62:Math.abs(n[2])>Math.abs(n[0])?.96:.86;};

// `shared` leaves out the per-face tint so corners are shared: about half the bytes.
export function workshop(name,title=name,{shared=false}={}) {
  const m=make(title,{lean:true}),root=m.group(name),tint=n=>shared?1:facing(n);
  const tri=(node,p,cols,bucket)=>m.tri(node,p,cols,bucket);
  function pen(node=root,offset=[0,0,0]) {
    const at=p=>[p[0]+offset[0],p[1]+offset[1],p[2]+offset[2]];
    // a,b,c,d run anticlockwise seen from the visible side. `colour` is a hex,
    // or four hexes for a baked gradient.
    function quad(a,b,c,d,colour,{bucket=MATTE,shade=1,both=false}={}) {
      const cols=(Array.isArray(colour)?colour:[colour,colour,colour,colour]).map(h=>lin(h,shade));
      const P=[a,b,c,d].map(at);
      tri(node,[P[0],P[1],P[2]],[cols[0],cols[1],cols[2]],bucket);
      tri(node,[P[0],P[2],P[3]],[cols[0],cols[2],cols[3]],bucket);
      if(both){tri(node,[P[2],P[1],P[0]],[cols[2],cols[1],cols[0]],bucket);tri(node,[P[3],P[2],P[0]],[cols[3],cols[2],cols[0]],bucket);}
    }
    function convex(faces,colour,bucket) {
      const all=faces.flat(),mid=[0,1,2].map(k=>all.reduce((s,p)=>s+p[k],0)/all.length);
      for(const face of faces){
        for(let i=1;i<face.length-1;i++){
          let p=[face[0],face[i],face[i+1]];
          let n=cross(sub(p[1],p[0]),sub(p[2],p[0]));
          if(dot(n,sub(p[0],mid))<0){p=[p[0],p[2],p[1]];n=n.map(v=>-v);}
          const col=lin(colour,bucket===GLOW?1:tint(n));
          tri(node,p.map(at),[col,col,col],bucket);
        }
      }
    }
    // Box by extents. `open` lists faces never seen ('-y' is the underside).
    function box(x0,x1,y0,y1,z0,z1,colour,{bevel=0,bucket=MATTE,open=[]}={}) {
      const lo=[x0,y0,z0],hi=[x1,y1,z1],b=Math.min(bevel,(x1-x0)/2.2,(y1-y0)/2.2,(z1-z0)/2.2);
      // Point on the face of `axis`, pulled in from the other two edges.
      const v=(sx,sy,sz,axis)=>[sx,sy,sz].map((s,k)=>(s?hi[k]:lo[k])+(k===axis?0:(s?-b:b)));
      const faces=[];
      for(let axis=0;axis<3;axis++)for(const side of [0,1]){
        if(open.includes((side?'+':'-')+'xyz'[axis]))continue;
        const [u,w]=[0,1,2].filter(k=>k!==axis);
        faces.push([[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const s=[0,0,0];s[axis]=side;s[u]=i;s[w]=j;return v(...s,axis);}));
      }
      if(b>0){
        for(let axis=0;axis<3;axis++){
          const [u,w]=[0,1,2].filter(k=>k!==axis);
          for(const i of [0,1])for(const j of [0,1]){
            if(open.includes((i?'+':'-')+'xyz'[u])||open.includes((j?'+':'-')+'xyz'[w]))continue;
            const s=k=>{const c=[0,0,0];c[axis]=k;c[u]=i;c[w]=j;return c;};
            faces.push([v(...s(0),u),v(...s(1),u),v(...s(1),w),v(...s(0),w)]);
          }
        }
        for(const i of [0,1])for(const j of [0,1])for(const k of [0,1]){
          if([[i,0],[j,1],[k,2]].some(([s,a])=>open.includes((s?'+':'-')+'xyz'[a])))continue;
          faces.push([v(i,j,k,0),v(i,j,k,1),v(i,j,k,2)]);
        }
      }
      // Orientation is judged from the closed box's middle, also when faces are left out.
      const mid=[0,1,2].map(k=>(lo[k]+hi[k])/2);
      for(const face of faces)for(let i=1;i<face.length-1;i++){
        let p=[face[0],face[i],face[i+1]],n=cross(sub(p[1],p[0]),sub(p[2],p[0]));
        if(dot(n,sub(p[0],mid))<0){p=[p[0],p[2],p[1]];n=n.map(x=>-x);}
        const col=lin(colour,bucket===GLOW?1:tint(n));
        tri(node,p.map(at),[col,col,col],bucket);
      }
    }
    // Convex outline extruded along an axis. Points are the two other
    // coordinates in x,y,z order.
    function prism(axis,pts,a0,a1,colour,{bucket=MATTE,caps=[true,true]}={}) {
      const k='xyz'.indexOf(axis),full=(p,a)=>{const q=[...p];q.splice(k,0,a);return q;};
      const faces=pts.map((p,i)=>{const n=pts[(i+1)%pts.length];return [full(p,a0),full(n,a0),full(n,a1),full(p,a1)];});
      if(caps[0])faces.push(pts.map(p=>full(p,a0)));
      if(caps[1])faces.push(pts.map(p=>full(p,a1)));
      convex(faces,colour,bucket);
    }
    const ngon=(u,w,r,n=8,turn=.5)=>Array.from({length:n},(_,i)=>{const a=Math.PI*2*(i+turn)/n;return [u+r*Math.cos(a),w+r*Math.sin(a)];});
    // Flat strip between two points, visible from both sides: holograms, cables, blades.
    function ribbon(a,b,width,up,colour,bucket=GLOW) {
      const d=sub(b,a),s=cross(d,up),l=Math.hypot(...s)||1,h=s.map(v=>v/l*width/2);
      const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],neg=h.map(v=>-v);
      quad(add(a,neg),add(b,neg),add(b,h),add(a,h),colour,{bucket,both:true});
    }
    return {quad,box,prism,ngon,ribbon,node};
  }
  return {m,root,pen,tint,encode:()=>m.encode()};
}

// Mix two hex colours: t=0 is a, t=1 is b.
export const mix=(a,b,t)=>{const ch=(h,s)=>(h>>s)&255,c=s=>Math.round(ch(a,s)+(ch(b,s)-ch(a,s))*t);return (c(16)<<16)|(c(8)<<8)|c(0);};

// Collects quads and y-axis prisms, then fits their extents onto `target` = [x0,x1,z0,z1,y1]
// before drawing them. A landform or plant can then gain detail without moving its
// committed collision box, dimensions or placement fit (the original bounds are the target).
export function fitted(p,[x0,x1,z0,z1,y1]) {
  const quads=[],prisms=[];
  return {
    quad:(a,b,c,d,colour,o)=>quads.push([[a,b,c,d],colour,o]),
    prism:(pts,ya,yb,colour,o)=>prisms.push([pts,ya,yb,colour,o]),
    emit() {
      const xs=[],zs=[],ys=[];
      for(const [q] of quads)for(const v of q){xs.push(v[0]);ys.push(v[1]);zs.push(v[2]);}
      for(const [pts,ya,yb] of prisms){for(const v of pts){xs.push(v[0]);zs.push(v[1]);}ys.push(ya,yb);}
      const lo=Math.min(...xs),hi=Math.max(...xs),zlo=Math.min(...zs),zhi=Math.max(...zs),yhi=Math.max(...ys);
      const fx=x=>x0+(x-lo)*(x1-x0)/(hi-lo),fz=z=>z0+(z-zlo)*(z1-z0)/(zhi-zlo),fy=y=>y*y1/yhi;
      for(const [q,colour,o] of quads)p.quad(...q.map(v=>[fx(v[0]),fy(v[1]),fz(v[2])]),colour,o);
      for(const [pts,ya,yb,colour,o] of prisms)p.prism('y',pts.map(([x,z])=>[fx(x),fz(z)]),fy(ya),fy(yb),colour,o);
    },
  };
}
