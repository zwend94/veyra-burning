// Corrowmere's ground: tiles sampled from the collision floor, finer where the
// land bends, with skirts so neighbouring tiles of different detail never show
// a gap. A coarse copy stands in while the isle's detail is not mounted.
import { THREE } from './core.js';
import { C, isleHeight, isleRoad, inTown, shoreRatio, onMole, FLATS, SEA } from './corrowmere-data.js';
const U0 = -720, U1 = 750, V0 = -570, V1 = 570, TILE = 30;

function material() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 cwP;varying vec3 cwN;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\ncwP=(modelMatrix*vec4(transformed,1.)).xyz;cwN=objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 cwP;varying vec3 cwN;
float cwH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float cwV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cwH(i),cwH(i+vec2(1,0)),f.x),mix(cwH(i+vec2(0,1)),cwH(i+1.),f.x),f.y);}
float cwF(vec2 p){return cwV(p)*.5+cwV(p*2.03+7.)*.3+cwV(p*4.1+19.)*.2;}`).replace('#include <color_fragment>', `#include <color_fragment>
{vec2 p=cwP.xz;vec3 k=diffuseColor.rgb;float n=cwF(p*.013),d=cwF(p*.06+3.),slope=1.-clamp(normalize(cwN).y,0.,1.);
vec2 w=fwidth(p);float near=1.-smoothstep(.05,.45,max(w.x,w.y)),fine=cwV(p*1.9)*.6+cwV(p*6.3)*.4;
vec3 turf=mix(vec3(.115,.19,.075),vec3(.22,.285,.10),n);turf=mix(turf,vec3(.34,.31,.15),smoothstep(.6,.82,d)*.5);
float moor=smoothstep(18.,46.,cwP.y+14.*(d-.5));turf=mix(turf,mix(vec3(.17,.145,.09),vec3(.235,.125,.19),smoothstep(.45,.68,cwF(p*.031+31.))),moor*.86);
vec3 rock=mix(vec3(.17,.17,.175),vec3(.29,.275,.25),cwF(vec2(cwP.y*.35+n*3.,dot(p,vec2(.04,.03)))));
vec3 c=mix(turf,rock,clamp(smoothstep(.2,.42,slope+.14*(d-.5))+smoothstep(108.,138.,cwP.y)*.75,0.,1.));
float shore=1.-smoothstep(${(SEA + 2.5).toFixed(1)},${(SEA + 9).toFixed(1)},cwP.y+3.*(d-.5));c=mix(c,mix(vec3(.55,.49,.37),vec3(.42,.38,.31),d),shore*(1.-smoothstep(.3,.6,slope)));
c*=mix(.45,1.,smoothstep(${(SEA - .3).toFixed(1)},${(SEA + 1.4).toFixed(1)},cwP.y));
c=mix(c,vec3(.33,.29,.22)*(.85+.3*fine),k.r);c=mix(c,vec3(.17,.31,.10)*(.92+.16*fine),k.g*(1.-k.r));c=mix(c,vec3(.36,.27,.16),k.b*.7);
c*=1.+near*.34*(fine-.5);diffuseColor.rgb=c;}`);
  };
  m.customProgramCacheKey = () => 'corrowmere-ground'; return m;
}
const lawn = (u, v) => { let g = 0; for (const f of FLATS) if (f.id === 'estate' || f.id === 'baths') g = Math.max(g, 1 - Math.max(0, Math.min(1, (Math.hypot(u - f.u, v - f.v) - f.r) / 22))); return g; };
export function buildIsleGround(coarse = false) {
  const pos = [], nor = [], col = [], idx = [], H = (u, v) => isleHeight(C[0] + u, C[1] + v) ?? -34, nu = (U1 - U0) / TILE, nv = (V1 - V0) / TILE, e = 1.2;
  // Detail per tile: 5 m cells by roads and the town, 10 m on broken slopes, 15 m on open ground.
  const plan = new Int8Array(nu * nv);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u0 = U0 + i * TILE, v0 = V0 + j * TILE, mu = u0 + TILE / 2, mv = v0 + TILE / 2; if (shoreRatio(mu, mv) > 1.14) continue;
    if (!coarse && inTown(u0, v0, -.01) && inTown(u0 + TILE, v0 + TILE, -.01)) continue;
    const h = [H(u0, v0), H(u0 + TILE, v0), H(u0, v0 + TILE), H(u0 + TILE, v0 + TILE)], c = H(mu, mv), bend = Math.abs(c - (h[0] + h[1] + h[2] + h[3]) / 4), road = isleRoad(mu, mv);
    plan[i * nv + j] = coarse ? (bend > 5 ? 2 : 1) : inTown(mu, mv, 26) || road < 24 ? 6 : bend > 2.2 ? 4 : bend > .8 ? 3 : 2;
  }
  const at = (i, j) => (i < 0 || j < 0 || i >= nu || j >= nv ? 0 : plan[i * nv + j]);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const n = at(i, j); if (!n) continue; const u0 = U0 + i * TILE, v0 = V0 + j * TILE, s = TILE / n, base = pos.length / 3, h = new Float32Array((n + 3) * (n + 3)), hh = (a, b) => h[(b + 1) * (n + 3) + a + 1];
    for (let b = -1; b <= n + 1; b++) for (let a = -1; a <= n + 1; a++) h[(b + 1) * (n + 3) + a + 1] = H(u0 + a * s, v0 + b * s);
    const put = (a, b, drop = 0) => {
      const u = u0 + a * s, v = v0 + b * s, near = isleRoad(u, v); let y = hh(a, b); if (near < 8) y -= .45; if (inTown(u, v, -.4)) y -= .6; if (onMole(C[0] + u, C[1] + v)) y -= 1.4;
      pos.push(C[0] + u, y - drop, C[1] + v); const gx = (hh(a + 1, b) - hh(a - 1, b)) / (2 * s), gz = (hh(a, b + 1) - hh(a, b - 1)) / (2 * s), l = Math.hypot(gx, 1, gz); nor.push(-gx / l, 1 / l, -gz / l);
      col.push(near < 9 ? 1 - Math.max(0, (near - 5) / 4) : 0, lawn(u, v), 0);
    };
    for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) put(a, b);
    const id = (a, b) => base + b * (n + 1) + a;
    // The main Habes polar terrain already owns the deep ocean substrate.
    // Corrowmere supplies its raised island and shoreline, not a second sea
    // floor. Keep all coastal, land and mole surfaces; omit only complete
    // triangles in the outer deeply submerged band (10 m below sea level).
    // The canonical height/collision resolver is unchanged.
    const tri=(a,b,c)=>{if([a,b,c].every(i=>pos[i*3+1]<=SEA-10))return;idx.push(a,b,c);};
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { if (!coarse && inTown(u0 + a * s, v0 + b * s, -.01) && inTown(u0 + a * s + s, v0 + b * s + s, -.01)) continue; tri(id(a,b),id(a,b+1),id(a+1,b));tri(id(a+1,b),id(a,b+1),id(a+1,b+1)); }
    // A skirt hangs wherever the neighbour is cut differently, and takes the same shading.
    for (const [di, dj, cell] of [[0, -1, k => [k, 0]], [1, 0, k => [n, k]], [0, 1, k => [n - k, n]], [-1, 0, k => [0, n - k]]]) {
      if (at(i + di, j + dj) === n) continue; const low = pos.length / 3;
      for (let k = 0; k <= n; k++) put(...cell(k), coarse ? 7 : 2.4);
      for (let k = 0; k < n; k++) { const p = id(...cell(k)), q = id(...cell(k + 1)); idx.push(p, q, low + k, q, low + k + 1, low + k); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(nor, q => Math.round(q * 127)), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(col, q => Math.round(Math.max(0, Math.min(1, q)) * 255)), 3, true)); g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  const m = new THREE.Mesh(g, material()); m.receiveShadow = true; m.name = coarse ? 'Corrowmere far ground' : 'Corrowmere ground'; return m;
}
