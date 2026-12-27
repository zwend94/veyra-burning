// The shared urban kit: surface material, facade, shopfront, rooftop and planting parts, sign atlas and light pools.
// Visual only. Nothing here adds a collider or a walk node, and nothing draws from a layout random stream.
// What differs from district to district comes in as a `look` (looks.js). Parts below 3 m stay within 0.3 m of a wall.
import { THREE, rng } from './core.js';

// Surface families, set per primitive with { surf }. 0 lets the shader choose by where the face is.
export const SURF = { masonry: 1, paint: 2, metal: 3, glass: 4, cloth: 5, paving: 6, foliage: 7, wood: 8, asphalt: 9 };
export const urbanU = { uNight: { value: 0 }, uWet: { value: 0 } };

// ------------------------------------------------------------ material
const cache = new Map();
export function urbanMaterial(look) {
  if (cache.has(look)) return cache.get(look);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.05 }), s = look.surface;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uWet: urbanU.uWet, uGrime: { value: s.grime }, uBrick: { value: new THREE.Vector2(...s.brick) }, uPave: { value: s.paving }, uPuddle: { value: s.puddles } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float surf; varying vec3 vOP; varying vec3 vON; flat varying float vS;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position; vON=normal; vS=surf;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uWet,uGrime,uPave,uPuddle; uniform vec2 uBrick; varying vec3 vOP; varying vec3 vON; flat varying float vS;
float uRough=.8, uMetal=.05, uH=0.;
float uh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float un(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(uh(i),uh(i+vec2(1,0)),f.x),mix(uh(i+vec2(0,1)),uh(i+1.),f.x),f.y);}
// 1 near a cell edge; fades to nothing once a cell is too small on screen to draw cleanly
float ujoint(vec2 g,float w,out float fade){vec2 f=fract(g),e=min(f,1.-f),d=fwidth(g)+1e-4;fade=1.-smoothstep(.18,.55,max(d.x,d.y));vec2 j=1.-smoothstep(vec2(w),vec2(w)+d*1.2,e);return max(j.x,j.y)*fade;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{int fam=int(vS+.5); vec3 a=abs(vON); bool up=vON.y>.6; bool flatUp=a.y>.6;
vec2 u=flatUp?vOP.xz:(a.x>a.z?vOP.zy:vOP.xy);
float near=1.-smoothstep(.05,.35,max(fwidth(u.x),fwidth(u.y))), fade=0.;
float big=un(u*.23), mid=un(u*.91+17.), fine=mix(.5,un(u*7.),near);
if(fam==0) fam= up ? (vOP.y<.7?6:0) : 0;
vec3 c=diffuseColor.rgb;
if(fam==6){ // paving: staggered stones in 6 m bays, dark joints, patches and drains
  vec2 g=u/uPave; g.x+=floor(g.y)*.5; float j=ujoint(g,.022,fade); float tile=mix(.5,uh(floor(g)),fade);
  vec2 bay=abs(fract(u/9.)-.5); float kerb=smoothstep(.465,.49,max(bay.x,bay.y))*near;
  c*=(.78+.34*tile)*(.82+.36*big)*(1.-.45*j)*(1.+.2*(fine-.5)); c=mix(c,c*vec3(1.35,1.25,1.1),kerb*.6);
  float patch_=step(.83,uh(floor(u/4.5)+7.)); c*=1.-patch_*.22; c*=1.-.35*smoothstep(.62,.86,mid)*uGrime;
  uRough=.82-.1*tile; uH=-j*.9+tile*.25; }
else if(fam==9){ // asphalt: aggregate, soft stains and tar repairs
  float tar=smoothstep(.55,.8,un(u*vec2(.21,.13)+3.)*.8+un(u*1.7)*.2); float stain=smoothstep(.5,.85,un(u*.6+4.));
  c*=1.22*(.84+.32*big)*(1.+.4*(fine-.5))*(1.-.1*tar)*(1.-.12*stain); uRough=.9-.15*tar; uH=fine*.3; }
else if(fam==1){ // masonry: courses, mortar, per-brick tint
  if(!flatUp){vec2 g=u/uBrick; g.x+=mod(floor(g.y),2.)*.5; float j=ujoint(g,.06,fade); float b=mix(.5,uh(floor(g)),fade);
    c*=(.8+.4*b)*(1.-.3*j); uH=(1.-j)*.55*fade; }
  c*=.86+.28*big; uRough=.93; }
else if(fam==2){ vec2 g=u/vec2(2.4,1.6); float j=ujoint(g,.012,fade); float chip=smoothstep(.72,.8,un(u*3.1+9.))*near;
  c*=(.9+.2*mix(.5,uh(floor(g)),fade))*(1.-.4*j); c=mix(c,vec3(.16,.08,.05),chip*.7*uGrime); uRough=.48+.35*chip; uMetal=.3-.2*chip; uH=-j; }
else if(fam==3){ float brush=mix(.5,un(vec2(u.x*1.5,u.y*34.)),near); float rust=smoothstep(.52,.78,big*.6+mid*.4);
  c*=.85+.3*brush; c=mix(c,vec3(.19,.085,.04),rust*.75*uGrime); uRough=.32+.5*rust+.1*brush; uMetal=.75-.6*rust; }
else if(fam==4){ float j=ujoint(u/vec2(1.2,2.),.03,fade); c=mix(c*.7,vec3(.05),j); uRough=.09; uMetal=.35; }
else if(fam==5){ float fold=sin(u.x*9.+un(u*1.7)*4.); float weave=mix(.5,un(u*38.),near); c*=(.9+.1*fold)*(.9+.2*weave)*(.9+.2*mid); uRough=.96; uMetal=0.; uH=fold*.25; }
else if(fam==7){ float leaf=mix(.5,un((u+vOP.y)*9.),near); c*=(.7+.6*leaf)*(.8+.4*mid); uRough=.85; uMetal=0.; }
else if(fam==8){ vec2 g=vec2(u.x/1.7,u.y/.22); float j=ujoint(g,.04,fade); float grain=mix(.5,un(vec2(u.x*2.,u.y*26.)),near); c*=(.8+.4*grain)*(1.-.35*j); uRough=.78; uH=-j*.6; }
else { c*=(.86+.28*big)*(1.+.16*(fine-.5)); uRough=flatUp?.88:.72; uMetal=.08; }
if(!flatUp){ // weather: dirt climbing from the street, streaks running down
  float base=1.-smoothstep(.1,2.6+mid*1.5,vOP.y); float streak=smoothstep(.58,.9,un(vec2(u.x*2.3,u.y*.11)))*step(.5,vOP.y);
  c*=1.-uGrime*(.3*base*step(-.5,vOP.y)+.2*streak*(fam==3?.3:1.)); }
if(up && vOP.y<.7 && (fam==6||fam==9)){ float pud=smoothstep(.6,.7,un(u*.16+31.)*.75+un(u*.8)*.25)*uPuddle*uWet;
  c*=1.-.45*uWet*.5-.3*pud; uRough=mix(uRough*(1.-.45*uWet),.06,pud); uH*=1.-pud; }
diffuseColor.rgb=c; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=uRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=uMetal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ // relief from the surface height, only close enough to resolve it
  float k=(1.-smoothstep(12.,45.,length(vViewPosition)))*.014; if(k>0.){
  vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); float hx=dFdx(uH)*k, hy=dFdy(uH)*k;
  vec3 r1=cross(py,normal), r2=cross(normal,px); float det=dot(px,r1);
  normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)); } }`);
  };
  m.customProgramCacheKey = () => 'urban';
  cache.set(look, m); return m;
}

// ------------------------------------------------------------ lit glass
// Stands in for the flat glow material: large upright panes get mullions and a dim room behind them, quieter by day.
let glass = null;
export function glazing() {
  if (glass) return glass;
  glass = new THREE.MeshBasicMaterial({ vertexColors: true });
  glass.onBeforeCompile = sh => {
    sh.uniforms.uNight = urbanU.uNight;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uNight; varying vec3 vOP;
float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+1.),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 fn=normalize(cross(dFdx(vOP),dFdy(vOP)));
  if(abs(fn.y)<.5){ float u=abs(fn.x)>abs(fn.z)?vOP.z:vOP.x, y=vOP.y; float near=1.-smoothstep(.03,.22,max(fwidth(u),fwidth(y)));
    float room=gn(vec2(u*.75,y*.9)), thing=step(.62,gn(vec2(u*2.3,y*1.4+9.)));
    diffuseColor.rgb*=mix(.74,.45+.75*room-.22*thing,near);
    float mu=abs(fract(u/.82)-.5), tr=abs(fract(y/1.27)-.5); diffuseColor.rgb*=1.-near*.72*max(smoothstep(.44,.47,mu),smoothstep(.465,.485,tr)); }
  diffuseColor.rgb*=mix(.5,1.,uNight); }`);
  };
  glass.customProgramCacheKey = () => 'glazing';
  return glass;
}

// ------------------------------------------------------------ one district's parts
// `g` is a frame whose local +z points out of the wall being dressed: b(x, z, w, d, y0, y1, col, o), at(x, z) and yaw.
export function createKit(look) {
  const R = rng(look.seed), pk = a => a[Math.floor(R() * a.length) % a.length], between = (a, b) => a + R() * (b - a);
  const signs = [], pools = [];
  const M = { surf: SURF.metal }, P = { surf: SURF.paint }, C = { surf: SURF.cloth }, W = { surf: SURF.wood }, S = { surf: SURF.masonry };

  const dim = hex => new THREE.Color(hex).multiplyScalar(between(0.45, 1)).getHex();
  const pool = (g, x, z, rx, rz, col, y = 0.09) => { const [u, v] = g.at(x, z); pools.push({ x: u, y, z: v, rx, rz, yaw: g.yaw, col }); };
  const sign = (g, x, y, z, w, turn = 0) => { const [u, v] = g.at(x, z); signs.push({ cell: Math.floor(R() * look.signs.length), x: u, y, z: v, yaw: g.yaw + turn, w, h: w / 4 }); };

  // a tower face: storey frames, sills and hoods low down, pipes, air units, balconies, conduit
  function facade(g, fw, out, low, trim) {
    const bays = Math.max(2, Math.floor((fw - 2) / 3.6)), pitch = (fw - 2) / bays, x0 = -fw / 2 + 1;
    // piers between bays, shallow enough to stay inside the shopfront line at street level
    for (let i = 0; i <= bays; i++) g.b(x0 + i * pitch, out + 0.11, 0.42, 0.22, 4.9, low - 0.4, trim, S);
    for (let y = 6; y < Math.min(low - 3, 17); y += 3.8) for (let i = 0; i < bays; i++) {
      const x = x0 + pitch * (i + 0.5), w = pitch * 0.62;
      g.b(x, out + 0.18, w + 0.35, 0.34, y + 0.1, y + 0.26, 0xb3a692, S); // sill
      g.b(x, out + 0.14, w + 0.2, 0.26, y + 2.18, y + 2.36, 0x6a5a4e, S); // hood
      const r = R();
      if (r < 0.14) { g.b(x, out + 0.42, 0.95, 0.6, y - 0.5, y + 0.1, pk([0xb8b4a8, 0x8a8a88, 0x9a8a72]), P); g.b(x, out + 0.73, 0.55, 0.04, y - 0.4, y, 0x26262a, M); }
      else if (r < 0.22) g.b(x, out + 0.22, w * 0.9, 0.06, y + 1.75, y + 2.2, pk(look.cloth), C); // blind half down
    }
    // one or two stacked balconies with rails, and washing
    for (let k = 0; k < 2; k++) {
      if (R() < 0.45) continue;
      const i = Math.floor(R() * bays), x = x0 + pitch * (i + 0.5), top = between(12, Math.max(13, low - 8));
      for (let y = top; y > 8; y -= 3.8) {
        const yy = Math.round((y - 6) / 3.8) * 3.8 + 6;
        g.b(x, out + 0.6, pitch * 0.92, 1.2, yy - 0.12, yy + 0.02, 0x4a4440, M);
        g.b(x, out + 1.17, pitch * 0.92, 0.06, yy + 0.95, yy + 1.02, 0x2c2a2c, M);
        for (let t = -1; t <= 1; t++) g.b(x + t * pitch * 0.44, out + 1.17, 0.05, 0.05, yy, yy + 0.95, 0x2c2a2c, M);
        if (R() < 0.55) { g.b(x, out + 1.22, pitch * 0.85, 0.02, yy + 1.62, yy + 1.65, 0x1c1c20); for (let t = -1; t <= 1; t++) if (R() < 0.75) g.b(x + t * pitch * 0.25, out + 1.22, pitch * 0.18, 0.04, yy + between(0.95, 1.2), yy + 1.62, pk(look.cloth), C); }
        else if (R() < 0.6) g.b(x + between(-0.6, 0.6), out + 0.75, 0.5, 0.5, yy + 0.02, yy + between(0.35, 0.8), pk(look.leaf), { surf: SURF.foliage });
      }
    }
    // drainpipe with brackets, and a cable run sagging along the first floor
    const px = (R() < 0.5 ? -1 : 1) * (fw / 2 - 1.5);
    g.b(px, out + 0.2, 0.22, 0.22, 0, low - 0.5, pk(look.metal), M); for (let y = 2.6; y < low - 2; y += 3.8) g.b(px, out + 0.16, 0.42, 0.14, y, y + 0.12, 0x26262a, M);
    for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8; g.b(-fw / 2 + 0.6 + t * (fw - 1.2), out + 0.28, (fw - 1.2) / 8 + 0.02, 0.04, 4.35 - Math.sin(t * Math.PI) * 0.28, 4.39 - Math.sin(t * Math.PI) * 0.28, 0x17171a); }
  }

  // street level around a doorway at dx: shutter, framed display window with stock, sign, awning, meters, posters
  function shopfront(g, dx, fw, out, glow) {
    for (let y = 0.4; y < 3.1; y += 0.72) g.b(dx, out + 0.13, 3.05, 0.06, y, y + 0.05, 0x3c3a40, M); // shutter ribs
    for (const e of [-1, 1]) g.b(dx + e * 1.75, out + 0.14, 0.28, 0.28, 0, 3.5, 0x57443a, S);
    g.b(dx, out + 0.12, 4.2, 0.24, 0, 0.14, 0x6a625c, S);
    sign(g, dx, 4.3, out + 1.5, 3.9);
    g.b(dx, out + 1.45, 4.05, 0.06, 3.82, 4.82, 0x1a181c, M);
    const col = pk(look.cloth), stripe = pk(look.cloth);
    for (let i = 0; i < 6; i++) { const x = dx - 2.1 + 0.42 + i * 0.84; g.b(x, out + 1.42, 0.84, 0.08, 3.28, 3.62, i & 1 ? col : stripe, C); } // valance
    pool(g, dx, out + 1.6, 3, 1.9, dim(look.pool.shop));
    for (const e of [-1, 1]) {
      const x = dx + e * 5; if (Math.abs(x) > fw / 2 - 1.9) continue;
      g.b(x, out + 0.1, 3.5, 0.18, 0.55, 1.25, 0x5a463c, S); // stall riser
      for (const k of [-1, 0, 1]) g.b(x + k * 1.56, out + 0.17, 0.12, 0.14, 1.25, 3.15, 0x2a2628, M);
      for (const y of [1.25, 3.12]) g.b(x, out + 0.18, 3.3, 0.18, y, y + 0.12, 0x2a2628, M);
      g.b(x, out + 0.2, 3.1, 0.22, 2.0, 2.05, 0x6a4a34, W); // shelf
      for (const y of [1.37, 2.05]) for (let t = -1.3; t < 1.3; t += between(0.45, 0.7)) g.b(x + t, out + 0.19, between(0.16, 0.34), 0.14, y, y + between(0.18, 0.55), pk(look.stock), P);
      for (let i = 0; i < 4; i++) g.b(x - 1.3 + i * 0.87, out + 0.55 + i % 2 * 0.02, 0.86, 1.05, 3.42 - (i & 1) * 0.02, 3.52, i & 1 ? col : stripe, C); // awning
      sign(g, x, 3.95, out + 0.14, 2.4);
      g.b(x, out + 1.0, 0.5, 0.12, 3.3, 3.4, look.pool.shop, { glow: 1.7 });
      pool(g, x, out + 1.3, 2.7, 1.6, dim(look.pool.shop));
    }
    // meters, a junction box, posters and a chalk mark beside the door
    for (const e of [-1, 1]) {
      const x = dx + e * 2.55; if (Math.abs(x) > fw / 2 - 0.8) continue;
      if (e > 0) { g.b(x, out + 0.14, 0.6, 0.22, 1.1, 1.9, 0x6a6e72, P); g.b(x, out + 0.26, 0.3, 0.04, 1.5, 1.72, 0x7dff9a, { glow: 0.9 }); g.b(x - 0.1, out + 0.12, 0.07, 0.1, 1.9, 4.3, 0x26262a, M); g.b(x + 0.15, out + 0.12, 0.07, 0.1, 0, 1.1, 0x26262a, M); }
      else for (let k = 0; k < 3; k++) g.b(x + between(-0.2, 0.2), out + 0.07 + k * 0.008, between(0.5, 0.75), 0.02, 0.9 + k * 0.5 + between(-0.1, 0.1), 1.75 + k * 0.5, parseInt(pk(look.posters).slice(1), 16), C);
    }
    void glow;
  }

  // wall-mounted blade sign over the street, on a bracket
  function blade(g, x, out, y) {
    g.b(x, out + 0.8, 0.08, 1.6, y + 0.62, y + 0.7, 0x26262a, M);
    g.b(x, out + 1.15, 0.12, 1.7, y - 0.3, y + 0.55, 0x17161a, M);
    sign(g, x - 0.075, y + 0.12, out + 1.15, 1.6, -Math.PI / 2); sign(g, x + 0.075, y + 0.12, out + 1.15, 1.6, Math.PI / 2);
  }

  // roof edge: parapet, duct runs, vents, solar racks, antenna cluster
  function rooftop(g, w, d, y, trim) {
    for (const e of [-1, 1]) { g.b(0, e * (d / 2 - 0.15), w, 0.3, y, y + 1.1, trim, S); g.b(e * (w / 2 - 0.15), 0, 0.3, d - 0.6, y, y + 1.1, trim, S); }
    const ax = between(-w, w) * 0.2;
    g.b(ax, -d * 0.28, w * 0.55, 0.8, y + 0.5, y + 1.2, 0x8a8c90, M); for (const e of [-1, 1]) g.b(ax + e * w * 0.2, -d * 0.28, 0.2, 0.9, y, y + 0.5, 0x3a3a40, M);
    for (let i = 0; i < 3; i++) { const x = between(-w, w) * 0.38, z = between(d * 0.08, d * 0.38); g.b(x, z, 0.7, 0.7, y, y + 0.7, 0x77797e, M); g.b(x, z, 0.95, 0.95, y + 0.7, y + 0.85, 0x4a4c52, M); }
    for (let i = 0; i < 3; i++) { g.b(-w * 0.32 + i * 1.9, d * 0.34, 1.7, 1.3, y + 0.75, y + 0.85, 0x223048, { surf: SURF.glass }); g.b(-w * 0.32 + i * 1.9, d * 0.34, 0.12, 0.12, y, y + 0.75, 0x4a4c52, M); }
    const mx = (R() < 0.5 ? -1 : 1) * w * 0.34, h = between(4, 9);
    g.b(mx, -d * 0.1, 0.14, 0.14, y, y + h, 0x55575e, M); for (const k of [0.55, 0.75, 0.95]) g.b(mx, -d * 0.1, 1.4 * (1.3 - k), 0.06, y + h * k, y + h * k + 0.06, 0x55575e, M);
    g.b(mx + 0.3, -d * 0.1, 0.5, 0.12, y + h * 0.62, y + h * 0.62 + 0.5, 0xc8c4b8, P);
  }

  // scaffold and tarpaulin over a damaged patch of wall, well above head height
  function repair(g, x, out, y) {
    for (const e of [-1, 0, 1]) g.b(x + e * 1.7, out + 0.75, 0.09, 0.09, y - 1, y + 5.2, 0x7d8590, M);
    for (const k of [0, 2.4, 4.8]) { g.b(x, out + 0.75, 3.6, 0.07, y + k, y + k + 0.07, 0x7d8590, M); g.b(x, out + 0.45, 3.5, 0.75, y + k - 0.1, y + k - 0.02, 0x8a6a42, W); }
    g.b(x - 0.6, out + 0.8, 1.9, 0.03, y + 2.5, y + 4.7, pk(look.cloth), C); g.b(x + 0.9, out + 0.1, 1.3, 0.05, y + 0.2, y + 1.9, 0x1c1816, S);
  }

  return { facade, shopfront, blade, rooftop, repair, pool, sign, signs, pools, R, pk, between };
}

// a crown of small leaf cards in place of a solid facet ball: cheap, and reads as foliage up close
const leafGeo = (() => {
  const r = rng(77), pos = [];
  for (let i = 0; i < 18; i++) {
    const u = r() * 2 - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - u * u), k = 0.55 + 0.45 * Math.cbrt(r()), c = [Math.cos(a) * q * k * 0.5, u * k * 0.5, Math.sin(a) * q * k * 0.5];
    const t = r() * 6.28, s = 0.17 + r() * 0.11, e1 = [Math.cos(t) * s, (r() - 0.5) * s, Math.sin(t) * s], e2 = [-Math.sin(t) * s * 0.5, s * 0.6, Math.cos(t) * s * 0.5];
    const v = (x, y) => [c[0] + e1[0] * x + e2[0] * y, c[1] + e1[1] * x + e2[1] * y, c[2] + e1[2] * x + e2[2] * y];
    const A = v(-1, 0), B = v(0, -0.6), D = v(1, 0), E = v(0, 0.6);
    for (const tri of [[A, B, D], [A, D, E], [A, D, B], [A, E, D]]) for (const p of tri) pos.push(...p); // both faces
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); return g;
})();
export const LEAVES = leafGeo;

// ------------------------------------------------------------ signs: every sign of a district in one mesh and one texture
export function signMesh(look, list) {
  const cols = 2, rows = Math.ceil(look.signs.length / cols), cw = 512, ch = 128, cv = document.createElement('canvas');
  cv.width = cols * cw; cv.height = rows * ch; const x = cv.getContext('2d');
  look.signs.forEach(([text, col], i) => {
    const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch;
    x.fillStyle = '#100d12'; x.fillRect(ox, oy, cw, ch);
    x.strokeStyle = col; x.lineWidth = 5; x.strokeRect(ox + 10, oy + 10, cw - 20, ch - 20);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; let fs = 72; const font = () => `800 ${fs}px "Saira Condensed","Arial Narrow",sans-serif`; x.font = font();
    const w = x.measureText(text).width; if (w > cw - 60) { fs *= (cw - 60) / w; x.font = font(); }
    x.shadowColor = col; x.shadowBlur = 12; x.fillText(text, ox + cw / 2, oy + ch / 2 + 3); x.shadowBlur = 0;
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const pos = [], uv = [];
  for (const s of list) {
    const c = Math.cos(s.yaw), n = Math.sin(s.yaw), u0 = (s.cell % cols) / cols, u1 = u0 + 1 / cols, v1 = 1 - Math.floor(s.cell / cols) / rows, v0 = v1 - 1 / rows;
    const p = (a, b) => [s.x + a * s.w / 2 * c, s.y + b * s.h / 2, s.z - a * s.w / 2 * n];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(...p(a, b)); uv.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t })); m.material.color.setScalar(1.25); return m;
}

// ------------------------------------------------------------ pools: warm light lying on the ground under lamps and windows
export function poolMesh(look, list) {
  const pos = [], uv = [], col = [], c = new THREE.Color();
  for (const s of list) {
    const k = Math.cos(s.yaw), n = Math.sin(s.yaw); c.set(s.col);
    for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) { const X = a * s.rx, Z = b * s.rz; pos.push(s.x + X * k + Z * n, s.y, s.z - X * n + Z * k); uv.push(a, b); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, fog: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -2,
    uniforms: { uNight: urbanU.uNight, uK: { value: look.pool.strength } },
    vertexShader: 'varying vec2 u; varying vec3 c; varying float d; void main(){ u=uv; c=color; vec4 p=modelViewMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float uNight,uK; varying vec2 u; varying vec3 c; varying float d; void main(){ float r=max(0.,1.-dot(u,u)); gl_FragColor=vec4(c*r*r*uK*(.04+.96*uNight)*smoothstep(300.,90.,d),1.); }',
  }));
  m.renderOrder = 1; return m;
}

// Static district batches are mostly adjacent triangle pairs. Share identical
// corners locally, preserving seams, normal breaks, face order and colours.
// No coordinate rounding or district-sized string-key lookup table.
export function indexFacade(g) {
  if (g.index || g.attributes.position.count < 1024) return;
  const attrs = Object.values(g.attributes), pos = g.attributes.position.array;
  const count = pos.length / 3, Index = count > 65535 ? Uint32Array : Uint16Array;
  const indices = new Index(count);
  let used = 0;
  function same(i, j) {
    if (pos[i*3] !== pos[j*3] || pos[i*3+1] !== pos[j*3+1] || pos[i*3+2] !== pos[j*3+2]) return false;
    for (const {array, itemSize} of attrs) {
      for (let a = i*itemSize, b = j*itemSize; a < (i+1)*itemSize; a++, b++)
        if (array[a] !== array[b]) return false;
    }
    return true;
  }
  for (let i = 0; i < count; i++) {
    let j = i - 1;
    while (j >= 0 && i - j <= 5 && !same(i, j)) j--;
    indices[i] = j >= 0 && i - j <= 5 ? indices[j] : used++;
  }
  const stride = attrs.reduce((n,a) => n + a.itemSize * a.array.BYTES_PER_ELEMENT, 0);
  if ((count - used) * stride <= indices.byteLength) return;
  for (const [key, attr] of Object.entries(g.attributes)) {
    const {array, itemSize, normalized} = attr, packed = new array.constructor(used * itemSize);
    for (let i = 0; i < count; i++) {
      const offset = indices[i] * itemSize;
      for (let k = 0; k < itemSize; k++) packed[offset+k] = array[i*itemSize+k];
    }
    g.setAttribute(key, new THREE.BufferAttribute(packed, itemSize, normalized));
  }
  g.setIndex(new THREE.BufferAttribute(indices, 1));
}
