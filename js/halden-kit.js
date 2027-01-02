// Visual kit for Halden Terrace (Veyra's representative district): three-variant street furniture,
// multi-variant market stalls, tessellated landing decks, natural botanical planters, overhead
// utility spans, and the central Orrery-Beacon. Preserves all colliders, spots, screens, and RNG streams.
import { THREE, packSurface } from './core.js';
import { freeReplaced, indexStaticBatch, markStaticGeometry } from './static-buffers.js';
import { SURF, LEAVES } from './urban.js';
import { makeNatural } from './natural-kit.js';
import { HABITATS } from './natural-habitats.js';

const PI = Math.PI, H = PI / 2;
const M = { surf: SURF.metal }, P = { surf: SURF.paint }, C = { surf: SURF.cloth }, W = { surf: SURF.wood }, S_MA = { surf: SURF.masonry }, FO = { surf: SURF.foliage };
const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
const oct = new THREE.CylinderGeometry(.5, .5, 1, 8).toNonIndexed();
const diamond = new THREE.OctahedronGeometry(.5, 0).toNonIndexed();
const arch = new THREE.TorusGeometry(1, .06, 4, 16).toNonIndexed();
// Native Veyra species; the normal field of the leafy sprays comes from the
// crown, not from their thin polygon faces. Preserve actual source colours
// and normals in a single packed static batch. A normal-flattening Kit or
// single tint would turn organic crowns back into hard geometric stand-ins.
function haldenTreeGeometry(seed){
  const recipe=HABITATS.veyra.tree.plane;
  const source=makeNatural('tree',{...recipe,crown:{...recipe.crown,detail:2,leafy:84}},seed,0,1);
  const {position:p,normal:n,color:c}=source.attributes, core=new Map(), isSpray=new Uint8Array(p.count/3);
  const v=i=>[p.getX(i),p.getY(i),p.getZ(i)], key=i=>v(i).join(',');
  // Identify actual crown-facing normals supplied by the native leaf-spray
  // generator. Smooth only the mass's shared green vertices, not the trunk
  // or the authored spray normals; smaller overlapping individual leaves
  // break up the old large angular crowns at walking distance.
  for(let i=0;i<p.count;i+=3){
    const a=v(i),b=v(i+1),d=v(i+2),u=b.map((x,j)=>x-a[j]),w=d.map((x,j)=>x-a[j]);
    const face=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],len=Math.hypot(...face)||1;
    const dot=(face[0]*n.getX(i)+face[1]*n.getY(i)+face[2]*n.getZ(i))/len;
    const green=c.getY(i)+c.getY(i+1)+c.getY(i+2)>c.getX(i)+c.getX(i+1)+c.getX(i+2);
    if(!green)continue;
    if(dot<.98){isSpray[i/3]=1;continue;}
    for(let j=0;j<3;j++){
      const k=key(i+j);if(!core.has(k))core.set(k,[0,0,0,[]]);
      const q=core.get(k);q[0]+=face[0];q[1]+=face[1];q[2]+=face[2];q[3].push(i+j);
    }
  }
  for(const [x,y,z,indices] of core.values()){
    const len=Math.hypot(x,y,z)||1;for(const i of indices)n.setXYZ(i,x/len,y/len,z/len);
  }
  // Native sprays arrive as consecutive triangles with a common diagonal,
  // normal and tint. Shrink each pair around the shared base to preserve its
  // attachment and silhouette while denser native sprays provide leaf detail.
  for(let i=0;i<p.count-5;i+=3){
    if(!isSpray[i/3]&&!isSpray[i/3+1])continue;
    if(key(i+1)!==key(i+3)||key(i+2)!==key(i+5))continue;
    if(Math.abs(n.getX(i)-n.getX(i+3))>.0001||Math.abs(n.getY(i)-n.getY(i+3))>.0001||Math.abs(n.getZ(i)-n.getZ(i+3))>.0001)continue;
    const base=v(i);
    for(let j=1;j<6;j++){const q=v(i+j);p.setXYZ(i+j,base[0]+(q[0]-base[0])*.68,base[1]+(q[1]-base[1])*.68,base[2]+(q[2]-base[2])*.68);}
    i+=3;
  }
  source.computeBoundingSphere();source.computeBoundingBox();return source;
}
const NATURAL_TREES=[101,202,303].map(haldenTreeGeometry);
const TREE_MATERIAL = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:THREE.DoubleSide});
export function buildHaldenTrees(places){
  if(!places.length)return null;
  let n=0;for(const p of places)n+=NATURAL_TREES[p.variant].attributes.position.count;
  const position=new Float32Array(n*3),normal=new Float32Array(n*3),color=new Float32Array(n*3);
  let k=0;
  for(const {variant,x,y,z,s} of places){
    const a=NATURAL_TREES[variant].attributes;
    for(let i=0;i<a.position.count;i++,k+=3){
      position[k]=x+a.position.getX(i)*s;position[k+1]=y+a.position.getY(i)*s;position[k+2]=z+a.position.getZ(i)*s;
      normal[k]=a.normal.getX(i);normal[k+1]=a.normal.getY(i);normal[k+2]=a.normal.getZ(i);
      color[k]=a.color.getX(i);color[k+1]=a.color.getY(i);color[k+2]=a.color.getZ(i);
    }
  }
  const geo=new THREE.BufferGeometry();
  for(const [name,v] of Object.entries({position,normal,color}))geo.setAttribute(name,new THREE.BufferAttribute(v,3));
  freeReplaced(geo,()=>{indexStaticBatch(geo);packSurface(geo);});markStaticGeometry(geo);
  geo.computeBoundingSphere();
  const mesh=new THREE.Mesh(geo,TREE_MATERIAL);mesh.name='Halden organic tree batch';mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

// ------------------------------------------------------------ 1. Tessellated landing decks (3 families)
// Single tessellated surface with recessed joints (no stacked flat quads, no z-fighting) filling the 32x32 m pad at (0, 136).
const PAD_TONES = {
  civic:   { field: [0x6e5a4c, 0x625044, 0x7a6454], band: [0x8c4a24, 0x783e1e], outer: [0x4e443e, 0x443c36], mark: 0xffb45e, joint: 0x2a221e },
  service: { field: [0x4c545c, 0x444c54, 0x565e66], band: [0x2e363e, 0x363e46], outer: [0x78746c, 0x6c6860], mark: 0xd9861f, joint: 0x22262a },
  transit: { field: [0x7d634a, 0x705842, 0x8a6e54], band: [0x3d5c5a, 0x466866], outer: [0x62686e, 0x565c62], mark: 0x43e0d4, joint: 0x2c2824 },
};
export const PAD_FAMILY = ['civic', 'service', 'transit', 'service']; // S (arrival), E (freight), N (transit), W (freight)
const hash2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const pickH = (list, a, b) => list[Math.floor(hash2(a, b) * list.length)];

// Partition every plate into disjoint polygons before coloring. Joints are
// recessed strips of the same mesh, never overlapping marking overlays.
// Return color buckets because Kit.add intentionally ignores per-vertex colors.
export function buildDeckGeometry(kind) {
  const T = PAD_TONES[kind], TOP = .01, JOINT = -.025, GAP = .038;
  const buckets = new Map();
  const quad = (hex, a, b, c, d) => {
    if (!buckets.has(hex)) buckets.set(hex, []);
    const pos = buckets.get(hex);
    for (const [p,q,r] of [[a,b,c],[a,c,d]]) {
      const up = (q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);
      if (Math.abs(up)<1e-8) continue;
      for (const v of [p,up>0?q:r,up>0?r:q]) pos.push(...v);
    }
  };
  const face = (hex, x0,x1,z0,z1,y=TOP) => quad(hex,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]);
  const marks = [];
  const mark = (hex,x0,x1,z0,z1) => marks.push({hex,x0,x1,z0,z1});
  const rect = (hex, x0,x1,z0,z1) => {
    const ax=x0+GAP,bx=x1-GAP,az=z0+GAP,bz=z1-GAP;
    if (ax>=bx || az>=bz) return;
    // Four disjoint beveled seams meet the inset top at their shared edges.
    const hi=(x,z)=>[x,TOP,z], lo=(x,z)=>[x,JOINT,z];
    quad(T.joint,lo(x0,z0),lo(x1,z0),hi(bx,az),hi(ax,az));
    quad(T.joint,lo(x1,z1),lo(x0,z1),hi(ax,bz),hi(bx,bz));
    quad(T.joint,lo(x0,z1),lo(x0,z0),hi(ax,az),hi(ax,bz));
    quad(T.joint,lo(x1,z0),lo(x1,z1),hi(bx,bz),hi(bx,az));
    const overlap=marks.filter(m=>m.x1>ax && m.x0<bx && m.z1>az && m.z0<bz);
    const cuts=(lo,hi,edges)=>[...new Set([lo,...edges.filter(v=>v>lo&&v<hi),hi])].sort((a,b)=>a-b);
    const xs=cuts(ax,bx,overlap.flatMap(m=>[m.x0,m.x1])), zs=cuts(az,bz,overlap.flatMap(m=>[m.z0,m.z1]));
    for(let i=0;i<xs.length-1;i++) for(let j=0;j<zs.length-1;j++){
      const x=(xs[i]+xs[i+1])*.5,z=(zs[j]+zs[j+1])*.5;
      const m=overlap.findLast(m=>x>m.x0&&x<m.x1&&z>m.z0&&z<m.z1);
      face(m?.hex??hex,xs[i],xs[i+1],zs[j],zs[j+1]);
    }
  };
  if(kind==='civic'){
    // Forty radial sectors (including the four square corners). Each strip
    // extends from a ring to the next; the outermost meets the square rim.
    const N=40, rings=[0,2.2,5.6,10.6,13.4];
    for(let i=0;i<N;i++){
      const a=i*2*PI/N,b=(i+1)*2*PI/N;
      const pt=(r,t,y=TOP)=>[Math.cos(t)*r,y,Math.sin(t)*r];
      const edge=t=>16/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)));
      for(let n=0;n<rings.length;n++){
        const r=rings[n], next=rings[n+1], A=next??edge(a), B=next??edge(b);
        const hex=n===0?T.band[0]:n===1?(i%5===0?T.mark:T.field[0]):n===2?pickH(T.field,i,3):n===3?T.band[i%2]:pickH(T.outer,i,4);
        const endA=next?A-GAP:A,endB=next?B-GAP:B;
        quad(hex,pt(r,a),pt(endA,a),pt(endB,b),pt(r,b));
        if(next)quad(T.joint,pt(endA,a),pt(A,a),pt(B,b),pt(endB,b));
      }
    }
  }else if(kind==='service'){
    mark(T.band[0],-4,4,-4,4);mark(T.mark,-1.6,1.6,-1.6,1.6);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      mark(T.mark,sx*9-1.5,sx*9+1.5,sz*9-.5,sz*9+.5);
      mark(T.mark,sx*9-.5,sx*9+.5,sz*9-1.5,sz*9+1.5);
    }
    for(let x=-16;x<16;x+=4)for(let z=-16;z<16;z+=4){
      const edge=Math.abs(x+2)>11||Math.abs(z+2)>11,drain=x===-12||x===8;
      rect(drain?T.joint:edge?pickH(T.outer,x,z):pickH(T.field,x,z),x,x+4,z,z+4);
    }
  }else{
    for(const s of [-1,1])mark(T.mark,s*10-.4,s*10+.4,-8,8);
    mark(T.mark,-2,2,-.5,.5);
    for(let x=-16;x<16;x+=4)for(let z=-16;z<16;z+=4){
      if(Math.abs(x+2)<5&&Math.abs(z+2)<5){rect(T.band[0],x,x+4,z,z+4);continue;}
      const alongX=((x+z)/4)&1;
      for(let k=0;k<2;k++)if(alongX)rect(pickH(T.field,x+k,z),x,x+4,z+k*2,z+(k+1)*2);
      else rect(pickH(T.field,x,z+k),x+k*2,x+(k+1)*2,z,z+4);
    }
  }
  return [...buckets].map(([tone,positions])=>{
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    return {tone,geo};
  });
}
const PAD_GEOS = {};

export function haldenPad(P_frame, padRing, faceIndex, S) {
  const kind = PAD_FAMILY[faceIndex % PAD_FAMILY.length];
  const plates = PAD_GEOS[kind] || (PAD_GEOS[kind] = buildDeckGeometry(kind));
  for (const {tone,geo} of plates) P_frame.add(geo,tone,0,.02,136,1,1,1,{flat:true,surf:kind==='service'?SURF.metal:kind==='transit'?SURF.wood:SURF.paving});
  // The existing raised torus is a physical perimeter light, not the painted deck top.
  P_frame.add(padRing,S.glow,0,.055,136,1,1,.16,{rx:H,glow:1.15});
  P_frame.add(padRing,0xe8dcc0,0,.04,136,.55,.55,.10,{rx:H});
  // Purposeful edge props on outer corners (clear of the 14 m landing circle and pad entry)
  for (const e of [-1, 1]) {
    P_frame.b(e * 13.8, 136 - 13.8, 1.1, .6, 0, .85, 0x3a3e44, M);
    P_frame.b(e * 13.8, 136 - 13.8, .7, .25, .85, 1.05, kind === 'transit' ? 0x43e0d4 : 0xffb45e, { glow: 1.2 });
    P_frame.b(e * 14.5, 136 + 13.5, .45, .45, 0, .75, 0xd9a441, M);
  }
}

// ------------------------------------------------------------ 2. Multi-variant street furniture (3 variants each)
export function haldenLampPost(F, x, z, variant, S, U, look) {
  const v = variant % 3;
  if (v === 0) {
    // Bracketed cast-iron mast with angled arm, copper hood & hanging amber lantern
    F.cyl(x, 2.35, z, .08, .13, 4.7, 0x2a2c32, { seg: 6, ...M });
    F.b(x, z, .55, .55, 0, .38, 0x4a4644, S_MA);
    F.b(x + .32, z, .72, .12, 4.55, 4.68, 0x2a2c32, M);
    F.b(x + .62, z, .46, .46, 4.38, 4.55, 0x9c5a32, M);
    F.b(x + .62, z, .34, .34, 4.02, 4.38, S.lamp, { glow: 1.65 });
  } else if (v === 1) {
    // Twin-arm industrial sodium post with ribbed collar
    F.cyl(x, 2.4, z, .1, .16, 4.8, 0x363a40, { seg: 6, ...M });
    F.b(x, z, .6, .6, 0, .42, 0x5a4a3c, M);
    F.b(x, z, .34, .34, 2.2, 2.35, 0xd9a441, M);
    F.b(x, z, 1.5, .14, 4.65, 4.8, 0x2c2e34, M);
    for (const e of [-1, 1]) {
      F.b(x + e * .65, z, .42, .32, 4.48, 4.65, 0x2c2e34, M);
      F.b(x + e * .65, z, .34, .24, 4.32, 4.48, e > 0 ? S.lamp : 0x6ff0e0, { glow: 1.55 });
    }
  } else {
    // Fluted pylon lamp with stepped masonry plinth & caged globe
    F.b(x, z, .68, .68, 0, .55, 0x6a5c52, S_MA);
    F.b(x, z, .48, .48, .55, .9, 0x4a423e, S_MA);
    F.cyl(x, 2.65, z, .11, .15, 3.5, 0x2e3036, { seg: 8, ...M });
    F.b(x, z, .58, .58, 4.35, 4.5, 0x2e3036, M);
    F.b(x, z, .44, .44, 4.5, 4.92, S.lamp, { glow: 1.7 });
    F.b(x, z, .54, .54, 4.92, 5.08, 0x8a5a3c, M);
  }
  F.col(x, z, .3, .3, 0, 4.6);
  if (U) U.pool(F, x, z, 4.8, 4.8, look.pool.lamp);
}

export function haldenBench(F, x, z, alongX, variant) {
  const v = variant % 3, w = alongX ? 2.6 : .7, d = alongX ? .7 : 2.6;
  const put = (dx, dz, bw, bd, y0, y1, col, o) => F.b(x + (alongX ? dx : dz), z + (alongX ? dz : dx), alongX ? bw : bd, alongX ? bd : bw, y0, y1, col, o);
  if (v === 0) {
    // Timber-slat bench with cast-iron backrest & armrests
    put(0, 0, 2.55, .64, .42, .52, 0x7c583e, W);
    put(0, -.26, 2.55, .1, .56, .96, 0x6e4e36, W);
    for (const e of [-1.05, 0, 1.05]) put(e, 0, .14, .62, 0, .42, 0x2c2e34, M);
    for (const e of [-1.2, 1.2]) { put(e, -.26, .1, .1, .52, .98, 0x2c2e34, M); put(e, .02, .1, .58, .66, .74, 0x2c2e34, M); }
  } else if (v === 1) {
    // Carved sandstone plinth bench with brass edge trim
    put(0, 0, 2.6, .7, 0, .4, 0x8a7a6a, S_MA);
    put(0, 0, 2.48, .62, .4, .52, 0x9c724c, W);
    put(0, 0, 2.54, .68, .38, .42, 0xb0863f, M);
  } else {
    // Low dockside bench: clear timber seat, open arms and a narrow brass end light
    put(0, 0, 2.4, .64, .4, .52, 0x735844, W);
    for (const e of [-1.08, 1.08]) {
      put(e, 0, .16, .64, 0, .4, 0x32363c, M);
      put(e, 0, .1, .58, .5, .72, 0x32363c, M);
    }
    put(1.25, 0, .2, .42, .42, .78, 0x7d6a4a, M);
    put(1.25, 0, .18, .18, .78, .96, 0xffb45e, { glow: 1.1 });
  }
  F.col(x, z, w, d, 0, .6);
}

export function haldenTree(F,x,z,scale,y,variant,solid,places){
  const [ax,az]=F.at(x,z);
  places.push({x:ax,y,z:az,s:scale*1.08,variant:variant%NATURAL_TREES.length});
  if(solid)F.col(x,z,.5,.5,y,y+2.6*scale);
}

export function haldenVending(F, x, z, ry, variant, frame0, S) {
  const v = variant % 3, dir = frame0(F, x, z, ry);
  if (v === 0) {
    // Drinks/noodle dispenser with corrugated awning hood & lit bottle rack
    dir.b(0, 0, 1.4, .9, 0, 2.3, 0xc4562a, P);
    dir.win(-.12, 1.45, .46, .85, 1.18, 0xffd79a, 0, { glow: 1.05 });
    dir.b(0, .55, 1.48, .38, 2.18, 2.34, 0x2b6e73, C);
    dir.b(.48, .47, .22, .03, .9, 1.5, 0x15161c, M);
    dir.b(0, .47, .9, .04, .35, .6, 0x15161c, M);
  } else if (v === 1) {
    // Cell-charger & comms cabinet with twin glowing status bars & conduit
    dir.b(0, 0, 1.4, .9, 0, 2.3, 0x2b6e73, M);
    dir.b(0, 0, 1.42, .92, 0, .22, 0x2c2e34, M);
    dir.win(0, 1.48, .44, .92, .72, 0x59d8ff, 0, { glow: 1.2 });
    dir.b(-.48, .44, .12, .04, .6, 1.9, 0xffb45e, { glow: 1.1 });
    dir.b(0, .52, 1.0, .22, .85, .94, 0x3a3e44, M);
  } else {
    // Transit ticket & route terminal with cantilevered visor & backlit map
    dir.b(0, 0, 1.4, .9, 0, 2.3, 0x3a4a6a, P);
    dir.b(0, .52, 1.48, .42, 2.28, 2.42, 0xd9a441, M);
    dir.win(0, 1.5, .46, 1.05, .96, S.win[0], 0, { glow: 1.1 });
    dir.b(0, .48, 1.05, .14, .82, .94, 0x20242a, M);
  }
  dir.col(0, 0, 1.4, .9, 0, 2.3);
}

export function haldenKiosk(F, x, z, ry, variant, frame0, S, screen) {
  const v = variant % 3, k = frame0(F, x, z, ry);
  if (v === 0) {
    // Pitched-awning news & transit booth
    k.b(0, 0, 2.2, 2.2, 0, 2.6, 0xa4573a, P);
    k.b(0, 0, 2.9, 2.9, 2.6, 2.85, S.trim, M);
    k.b(0, 0, 1.7, 1.7, 2.85, 3.25, 0x2b6e73, P);
    k.b(0, 1.35, 2.35, .65, 2.35, 2.55, 0xc4562a, C);
  } else if (v === 1) {
    // Stepped-metal cargo dispatch booth with amber beacon
    k.b(0, 0, 2.2, 2.2, 0, 2.6, 0x4a5458, M);
    k.b(0, 0, 2.5, 2.5, 2.55, 2.8, 0x2c2e34, M);
    k.b(0, 0, 1.2, 1.2, 2.8, 3.15, 0xd9a441, M);
    k.b(0, 0, .36, .36, 3.15, 3.45, 0xffb45e, { glow: 1.6 });
  } else {
    // Chamfered timber-and-glass street booth
    k.b(0, 0, 2.2, 2.2, 0, 2.6, 0x6f5a4c, W);
    k.b(0, 0, 2.85, 2.85, 2.6, 2.82, 0x3f6a68, P);
    k.b(0, 0, 1.5, 1.5, 2.82, 3.2, 0x8a4a32, W);
    k.b(0, -1.12, 1.8, .08, .8, 2.1, 0x3a322c, W);
  }
  k.col(0, 0, 2.2, 2.2, 0, 2.6);
  k.win(0, 1.6, 1.12, 1.7, 1, S.win[0], 0, { glow: 1 });
  k.win(0, 1.6, -1.12, 1.7, 1, 0x3b777a, PI, { glow: .9 });
  k.sign(['PUBLIC NOTICES','CARGO DISPATCH','TRANSIT INFORMATION'][v],1.6,'#ffd79a',0,1.6,-1.16,PI);
  screen(k, 0, 1.6, 1.14, 1.62, .92);
  k.b(0, 1.2, 1.9, .3, .95, 1.05, 0x2c2c32, M);
}

// ------------------------------------------------------------ 3. Multi-variant market stalls (3 variants)
export function haldenStall(F, x, z, ry, col, variant, frame0, S, U, look, between, pk) {
  const v = variant % 3, k = frame0(F, x, z, ry), wood = 0x6a4a34, iron = 0x363a40;
  const goods = Array.from({ length: 4 }, () => ({
    h: between(.15, .45),
    col: pk([0xe0622d, 0xd9a441, 0x6fae58, 0xe85d9a, 0x58d8d0]),
  }));
  const wall = pk(S.walls), windows = Array.from({ length: 3 }, () => pk(S.win));
  // Shared counter colliders & base footprint preserved across all 3 variants
  for (const e of [-1, 1]) {
    k.b(e * 2, 1.3, 1.7, .9, 0, 1, v === 1 ? iron : wood, v === 1 ? M : W);
    k.b(e * 2, 1.3, 1.8, 1, 1, 1.08, S.trim, M);
    k.col(e * 2.15, 1.3, 2, 1, 0, 1.1);
  }
  k.solid(0, -2.05, 6.3, .6, 0, 2.6, wall, P);

  if (v === 0) {
    // Variant 0: Produce & Spice — double-pitched striped canvas canopy + angled display bins
    for (const e of [-1, 1]) {
      k.b(e * 3, -1.8, .22, .22, 0, 3.2, wood, W);
      k.b(e * 3, 1.4, .22, .22, 0, 3.2, wood, W);
      for (const i of [-1, 1]) {
        const g = goods[(e < 0 ? 0 : 2) + (i > 0 ? 1 : 0)];
        k.b(e * 2 + i * .4, 1.3, .42, .52, 1.08, 1.08 + g.h, g.col, P);
      }
    }
    for (let i = 0; i < 5; i++) {
      k.b(-2.8 + i * 1.4, .1, 1.4, 4.2, 3.2, 3.45, i & 1 ? 0xe8dcc0 : col, C);
      k.win(-2.8 + i * 1.4, 2.96, 2.22, 1.3, .48, i & 1 ? col : 0xe8dcc0);
    }
    k.b(0, .1, 6.4, .2, 3.45, 3.72, col, C);
  } else if (v === 1) {
    // Variant 1: Hardware & Parts — corrugated-iron lean-to roof on steel struts, pegboard & tool crates
    for (const e of [-1, 1]) {
      k.b(e * 3, -1.8, .24, .24, 0, 3.3, iron, M);
      k.b(e * 3, 1.4, .24, .24, 0, 3.05, iron, M);
      k.b(e * 2, 1.3, .55, .45, 1.08, 1.48, 0x7d8590, M);
    }
    for (let i = 0; i < 6; i++) k.b(-2.75 + i * 1.1, .1, 1.08, 4.1, 3.05 + (i & 1) * .08, 3.25 + (i & 1) * .08, i & 1 ? 0x59636a : 0x7d8590, M);
    k.b(0, -1.72, 5.4, .1, 1.2, 2.4, 0x4a423e, M);
    for (let i = -2; i <= 2; i++) k.b(i * 1.0, -1.65, .28, .08, 1.4, 2.1, i & 1 ? 0xd9a441 : 0x8a4a32, M);
  } else {
    // Variant 2: Broth & Tea — timber eaves, hanging amber lanterns, steaming kettle urns
    for (const e of [-1, 1]) {
      k.b(e * 3, -1.8, .22, .22, 0, 3.25, wood, W);
      k.b(e * 3, 1.4, .22, .22, 0, 3.25, wood, W);
      k.b(e * 2.1, 1.3, .44, .44, 1.08, 1.62, 0xb0863f, M);
      k.b(e * 2.1, 1.3, .22, .22, 1.62, 1.78, 0x2c2e34, M);
    }
    k.b(0, .1, 6.8, 4.3, 3.22, 3.42, 0x4a342a, W);
    k.b(0, .1, 6.9, 4.4, 3.42, 3.56, 0x2b6e73, P);
    for (const e of [-2.2, 0, 2.2]) {
      k.b(e, 2.0, .06, .06, 2.75, 3.22, 0x2c2e34, M);
      k.b(e, 2.0, .34, .34, 2.42, 2.75, 0xffb45e, { glow: 1.5 });
    }
  }
  for (let i = -1; i <= 1; i++) k.win(i * 1.6, 1.9, -1.73, .8, .6, windows[i + 1], 0, { glow: 1 });
  k.b(0, 1.9, 5, .08, 3.05, 3.12, 0xffd9a0, { glow: 1.6 });
  if (U) { U.pool(k, 0, 2.4, 4.4, 3, look.pool.shop); U.sign(k, 0, 3.75, 2.25, 3.4); }
}

// ------------------------------------------------------------ 4. Natural vegetation (no primitive gem/blob)
export function haldenPlanter(F, x, z, w, d, green, R3, look, layout) {
  const v = Math.floor(R3() * 3);
  const rimCol = v === 1 ? 0x7a5240 : v === 2 ? 0x5c5854 : 0x6a625c;
  F.solid(x, z, w, d, 0, .7, rimCol, S_MA);
  F.b(x, z, w + .12, d + .12, .64, .74, 0x8a7a6a, S_MA);
  F.b(x, z, w - .3, d - .3, .68, .75, 0x3a2c22, S_MA);
  if (!green) return;
  const leaves = look?.leaf || [0x5a8440, 0x74943e, 0x4a7240];
  const pk3 = a => a[Math.floor(R3() * a.length)];
  const turns = layout?.turns || [R3() * 3, R3() * 3, R3() * 3];
  const baseLeaf = layout?.leaf || pk3(leaves);
  if (v === 0) {
    // Clipped boxwood cushions + marigold blooms
    for (let i = -1; i <= 1; i++) {
      const px = x + i * w * .24, pz = z + (i & 1 ? .12 : -.12) * d;
      F.add(LEAVES, baseLeaf, px, 1.05, pz, 1.15, .85, 1.15, { ry: turns[i + 1], ...FO });
      F.add(LEAVES, layout?.bloom || pk3([0xe2a63c, 0xd9573f, 0xf2d060]), px + .15, 1.38, pz - .1, .42, .32, .42, { ry: R3() * 3, ...FO });
    }
  } else if (v === 1) {
    // Flowering thorn sapling in deep planter
    F.cyl(x, 1.25, z, .06, .1, 1.1, 0x4a3628, { seg: 5, ...W });
    F.add(LEAVES, baseLeaf, x, 1.95, z, 1.4, 1.05, 1.4, { ry: turns[0], ...FO });
    F.add(LEAVES, layout?.bloom || pk3([0xe3b3ae, 0xa8657a, 0x74943e]), x + .22, 2.25, z - .15, .95, .7, .95, { ry: R3() * 3, ...FO });
  } else {
    // Tiered herb & fern trough
    for (let i = 0; i < 4; i++) {
      const px = x + (R3() - .5) * w * .48, pz = z + (R3() - .5) * d * .48;
      F.add(LEAVES, i < 3 ? baseLeaf : pk3(leaves), px, .98 + (i % 2) * .16, pz, .95, .72, .95, { ry: turns[i % 3], ...FO });
    }
  }
}

export function haldenParkBush(F, x, z, R3, look, layoutLeaf) {
  const leaves = look?.leaf || [0x5a8440, 0x74943e, 0x4a7240];
  const c = layoutLeaf || leaves[Math.floor(R3() * leaves.length)];
  F.add(LEAVES, c, x, .82, z, 1.35, .95, 1.35, { ry: R3() * 3, ...FO });
  F.add(LEAVES, leaves[Math.floor(R3() * leaves.length)], x + .25, 1.08, z - .2, .9, .68, .9, { ry: R3() * 3, ...FO });
}

export function haldenDoorPots(F, look, layoutLeaves = []) {
  const fallback = look?.leaf?.[0] || 0x5a8440;
  for (const [i, e] of [-1, 1].entries()) {
    F.b(e * 5, 15, 1.2, 1.2, 0, .52, 0x7a5240, S_MA);
    F.b(e * 5, 15, 1.3, 1.3, .46, .56, 0x8a7a6a, S_MA);
    F.add(LEAVES, layoutLeaves[i] || fallback, e * 5, .92, 15, 1.15, .85, 1.15, { ry: e > 0 ? .8 : 2.1, ...FO });
  }
}

// ------------------------------------------------------------ 5. Central Plaza: Halden Orrery-Beacon (no blob)
export function haldenCentre(F, frame0, basin, S, U) {
  // Copper dispatch tabs hang over the basin rim on the cantina side (first-watch.js)
  F.spot('watchSlip', 0, 8, .55);
  for (let j = -2; j <= 2; j++) {
    F.b(j * .54, 7.63, .45, .66, .45, .51, 0xbc743c, M);
    F.b(j * .54, 7.63, .29, .36, .51, .535, 0xffcf77, { glow: 1.5 });
  }
  basin(F, 0x8a6a52);
  // Stepped octagonal plinth & corner bollards
  F.add(oct, 0x6a5648, 0, 1.3, 0, 5.2, .6, 5.2, S_MA);
  F.add(oct, 0x8a6a52, 0, 1.85, 0, 4.0, .5, 4.0, S_MA);
  F.cyl(0, 3.8, 0, .82, 1.25, 4.8, 0x6a5648, { seg: 10, ...S_MA });
  F.cyl(0, 6.4, 0, 2.25, 1.25, .6, 0x8a6a52, { seg: 10, ...S_MA });
  F.cyl(0, 6.72, 0, 1.95, 1.95, .05, 0x3ac0c8, { seg: 10, glow: 1 });
  for (let i = 0; i < 4; i++) {
    const k = frame0(F, 0, 0, i * H);
    k.b(0, 2.1, .12, .12, 1, 6.2, 0x7ad8e0, { glow: .9 });
    k.b(0, 8.6, .5, .5, 0, .9, 0x4a423e, S_MA);
    k.b(0, 8.6, .34, .34, .9, 1.12, 0xffb45e, { glow: 1.2 });
  }
  // Brass armillary rings & faceted crystal beacon (replaces primitive blob)
  F.cyl(0, 9.1, 0, .18, .3, 5, 0xd9a441, M);
  F.add(diamond, 0xffd27a, 0, 12, 0, 2.2, 2.6, 2.2, { glow: 2 });
  F.add(arch, 0xd9a441, 0, 12, 0, 2.1, 2.1, 2.1, M);
  F.add(arch, 0xd9a441, 0, 12, 0, 2.1, 2.1, 2.1, { ry: H, ...M });
  F.add(arch, 0xb0863f, 0, 12, 0, 1.75, 1.75, 1.75, { rx: H, ...M });
  F.lamp(0, 10, 0, 0xffc070);
  void U; void S;
}

// ------------------------------------------------------------ 6. Purposeful overhead utility spans (clear of streets)
export function haldenOverheadSpan(W_frame, v, u, ax, S) {
  const at = (off, t) => (ax ? [u + t, v + off] : [v + off, u + t]);
  const [x0, z0] = at(-7.6, 0), [x1, z1] = at(7.6, 0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const y = 7.4;
  for (const e of [-7.6, 7.6]) {
    const [px, pz] = at(e, 0);
    W_frame.b(px, pz, .22, .22, 0, y + .6, 0x2c2e34, M);
  }
  W_frame.b(mx, mz, ax ? .28 : 15.4, ax ? 15.4 : .28, y, y + .28, 0x3a3e44, M);
  W_frame.b(mx, mz, ax ? .14 : 15.2, ax ? 15.2 : .14, y + .32, y + .48, 0x8a5230, M);
  W_frame.b(mx, mz, ax ? .34 : 2.2, ax ? 2.2 : .34, y - .06, y + .04, S.glow, { glow: 1.3 });
}
