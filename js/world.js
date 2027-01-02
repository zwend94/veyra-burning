// Collision world: every solid thing is an axis-aligned box, streamed from providers per zone.
import { THREE, G, V3 } from './core.js';

export const roots = Object.create(null);
export const zoneRoot = zone => roots[zone] ??= new THREE.Group();
for (const zone of ['city', 'space', 'kharuun']) zoneRoot(zone);

const providers = new Map(), floors = new Map(), decks = new Map(), globalProviders = [];
export function addProvider(zone, fn) {
  let list = providers.get(zone);
  if (!list) providers.set(zone, list = []);
  const provider = (...args) => fn(...args);
  list.push(provider);
  return () => {
    const index = list.indexOf(provider);
    if (index >= 0) list.splice(index, 1);
  };
}
export const addWorldProvider = fn => globalProviders.push(fn);
export function setFloor(zone, fn) {
  const entry = { height: fn };
  floors.set(zone, entry);
  return () => { if (floors.get(zone) === entry) floors.delete(zone); };
}
// Elevated, bounded decks are independent of a planet's terrain floor.
export function addDeck(zone, deck) {
  if(!deck||typeof deck.support!=='function'||typeof deck.rayHit!=='function'||typeof deck.sphereContact!=='function'||!(Number.isFinite(deck.thickness)&&deck.thickness>0))throw new Error('Invalid deck collider');
  let list=decks.get(zone);if(!list)decks.set(zone,list=[]);
  list.push(deck);
  return ()=>{const i=list.indexOf(deck);if(i>=0)list.splice(i,1);if(decks.get(zone)===list&&!list.length)decks.delete(zone);};
}
const EMPTY=[];
const activeDecks=()=>decks.get(G.zone)||EMPTY;
function deckHeight(x,z,ceiling){
  let h=-Infinity;for(const deck of activeDecks())if(deck.walkable!==false)h=Math.max(h,deck.support(x,z,ceiling));return h;
}
const zoneFloor = () => floors.get(G.zone)?.height;

const pool = [[], [], [], [], [], []]; let pi = 0;
// All boxes overlapping the cube (x,y,z)±r (vertical half-extent ry). Returned array is recycled after a few calls.
export function solid(x, y, z, r, ry = r) {
  const cand = pool[pi = (pi + 1) % pool.length]; cand.length = 0;
  for (const f of globalProviders) f(G.zone, x, z, r, cand);
  for (const f of providers.get(G.zone) || []) f(x, z, r, cand);
  let n = 0;
  for (let i = 0; i < cand.length; i++) {
    const b = cand[i];
    if (b.x1 > x - r && b.x0 < x + r && b.z1 > z - r && b.z0 < z + r && b.y1 > y - ry && b.y0 < y + ry) cand[n++] = b;
  }
  cand.length = n; return cand;
}
export function hitPoint(p, r = 0) {
  const s = solid(p.x, p.y, p.z, r + 0.01);
  return s.length ? s[0] : null;
}
// Ray vs boxes -> distance (Infinity if clear)
export function rayBoxes(o, d, max, boxes, ignore = null) {
  let best = Infinity;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (ignore?.includes(b)) continue;
    let t0 = 0, t1 = Math.min(max, best);
    const ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9);
    let a = (b.x0 - o.x) * ix, c = (b.x1 - o.x) * ix; if (a > c) { const t = a; a = c; c = t; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) continue;
    a = (b.y0 - o.y) * iy; c = (b.y1 - o.y) * iy; if (a > c) { const t = a; a = c; c = t; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) continue;
    a = (b.z0 - o.z) * iz; c = (b.z1 - o.z) * iz; if (a > c) { const t = a; a = c; c = t; } if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) continue;
    if (t0 < best) best = t0;
  }
  return best;
}
const _d = V3();
export function raycast(o, d, max, ignore = null) {
  const h = max / 2 + 1;
  let hit = rayBoxes(o, d, max, solid(o.x + d.x * max / 2, o.y + d.y * max / 2, o.z + d.z * max / 2, h), ignore);
  for(const deck of activeDecks())hit=Math.min(hit,deck.rayHit(o,d,Math.min(hit,max)));
  const floor = zoneFloor();
  return floor ? Math.min(hit, rayFloor(floor, o, d, Math.min(max, hit), hit)) : hit;
}
function rayFloor(f, o, d, max, miss) {
  const under = t => o.y + d.y * t < f(o.x + d.x * t, o.z + d.z * t), step = Math.max(2, max / 100);
  if (under(0)) return miss;   // already below ground: let the boxes decide
  for (let a = 0; a < max;) {
    let b = Math.min(max, a + step);
    if (under(b)) { for (let i = 0; i < 7; i++) { const m = (a + b) / 2; if (under(m)) b = m; else a = m; } return b; }
    a = b;
  }
  return miss;
}
export function lineClear(a, b) {
  _d.subVectors(b, a); const L = _d.length(); if (L < 0.01) return true; _d.divideScalar(L);
  return raycast(a, _d, L) >= L - 0.05;
}
// Highest surface at or below y
export function groundAt(x, y, z, r = 0.3) {
  const s = solid(x, y - 1000, z, r, 1000.6), f = zoneFloor(); let g = f ? f(x, z) : G.zone === 'city' ? -900 : -Infinity;
  g=Math.max(g,deckHeight(x,z,y+.6));
  for (const b of s) if (b.y1 <= y + 0.6 && b.y1 > g && !b.foot && !b.noland) g = b.y1;
  return g;
}

// Kinematic character: b = {p:feet, v, w:half width, h:height, ground:bool}
export function moveBody(b, dt) {
  const steps = Math.max(1, Math.ceil(b.v.length() * dt / 0.3)), h = dt / steps;
  const wasGround = b.ground; b.ground = false; b.wall = false;
  const boxes = solid(b.p.x, b.p.y + b.h / 2, b.p.z, 4 + b.v.length() * dt).slice();
  for (let s = 0; s < steps; s++) {
    const prevY=b.p.y, grounded=b.ground||wasGround;
    for (const ax of ['x', 'z']) {
      const prior=b.p[ax];
      b.p[ax] += b.v[ax] * h;
      // Don't walk laterally into the vertical edge/underside of a raised
      // slab that cannot be stepped onto. Small grades remain walkable.
      for(const deck of activeDecks()){
        const top=deck.support(b.p.x,b.p.z);
        if(Number.isFinite(top)&&top-b.p.y>.55&&top-deck.thickness<b.p.y+b.h){
          const before=deck.support(ax==='x'?prior:b.p.x,ax==='z'?prior:b.p.z);
          if(!Number.isFinite(before)){b.p[ax]=prior;b.v[ax]=0;b.wall=true;break;}
        }
      }
      const lo = ax + '0', hi = ax + '1';
      for (const k of boxes) {
        if (!over(b, k)) continue;
        const up = k.y1 - b.p.y;
        if (up <= 0.55 && (wasGround || b.v.y <= 0) && headroom(b, k.y1, boxes)) { b.p.y = k.y1; b.ground = true; if (b.v.y < 0) b.v.y = 0; continue; }
        b.p[ax] = b.v[ax] > 0 ? k[lo] - b.w - 1e-3 : b.v[ax] < 0 ? k[hi] + b.w + 1e-3 : b.p[ax];
        b.v[ax] = 0; b.wall = true;
      }
    }
    b.p.y += b.v.y * h;
    for (const k of boxes) {
      if (!over(b, k)) continue;
      if (b.v.y <= 0) { b.p.y = k.y1; b.land = Math.max(b.land || 0, -b.v.y); b.v.y = 0; b.ground = true; }
      else { b.p.y = k.y0 - b.h - 1e-3; b.v.y = 0; }
    }
    const floor = zoneFloor();
    if (floor) { const y = floor(b.p.x, b.p.z); if (b.p.y <= y) { b.p.y = y; if (b.v.y <= 0) { b.land = Math.max(b.land || 0, -b.v.y); b.v.y = 0; b.ground = true; } } }
    if(b.v.y<=0){
      const y=deckHeight(b.p.x,b.p.z,prevY+(grounded ? .55 : .001));
      if(Number.isFinite(y)&&(!b.ground||y>=b.p.y)&&headroom(b,y,boxes)&&(b.p.y<=y||(grounded&&b.p.y-y<.55))){
        b.p.y=y;b.land=Math.max(b.land||0,-b.v.y);b.v.y=0;b.ground=true;
      }
    }else for(const deck of activeDecks()){
      const top=deck.support(b.p.x,b.p.z),bottom=top-deck.thickness;
      if(Number.isFinite(bottom)&&prevY+b.h<=bottom+.001&&b.p.y+b.h>=bottom){b.p.y=bottom-b.h-.001;b.v.y=0;}
    }

  }
  if (!b.ground && wasGround && b.v.y <= 0) {   // stick to small steps going down
    const floor = zoneFloor();
    if (floor) { const y = floor(b.p.x, b.p.z); if (b.p.y - y >= 0 && b.p.y - y < 0.55) { b.p.y = y; b.v.y = 0; b.ground = true; } }
    for (const k of boxes) if (b.p.x + b.w > k.x0 && b.p.x - b.w < k.x1 && b.p.z + b.w > k.z0 && b.p.z - b.w < k.z1 && b.p.y - k.y1 >= 0 && b.p.y - k.y1 < 0.55) { b.p.y = k.y1; b.v.y = 0; b.ground = true; }
  }
}
const over = (b, k) => b.p.x + b.w > k.x0 && b.p.x - b.w < k.x1 && b.p.z + b.w > k.z0 && b.p.z - b.w < k.z1 && b.p.y + b.h > k.y0 && b.p.y < k.y1 - 1e-3;
function headroom(b, y, boxes) { for (const k of boxes) if (b.p.x + b.w > k.x0 && b.p.x - b.w < k.x1 && b.p.z + b.w > k.z0 && b.p.z - b.w < k.z1 && y + b.h > k.y0 && y < k.y1 - 1e-3) return false; return true; }

// Sphere (vehicle) vs world. Moves p out, returns {depth, n} of the deepest contact
const _n = V3(), _hit = { depth: 0, n: V3() };
export function pushOut(p, r, {ground=false,groundFloor=-Infinity,maxRise=.55}={}) {
  _hit.depth = 0;
  for (let it = 0; it < 2; it++) for (const b of solid(p.x, p.y, p.z, r)) {
    if (b.foot || ground && b.y1<=groundFloor+maxRise+.01 && b.y0<groundFloor) continue;
    const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cy = Math.max(b.y0, Math.min(p.y, b.y1)), cz = Math.max(b.z0, Math.min(p.z, b.z1));
    _n.set(p.x - cx, p.y - cy, p.z - cz); let d = _n.length(), dep;
    if (d < 1e-4) {      // centre is inside: leave by the nearest face
      const e = [[p.x - b.x0, -1, 0, 0], [b.x1 - p.x, 1, 0, 0], [p.y - b.y0, 0, -1, 0], [b.y1 - p.y, 0, 1, 0], [p.z - b.z0, 0, 0, -1], [b.z1 - p.z, 0, 0, 1]].sort((a, c) => a[0] - c[0])[0];
      _n.set(e[1], e[2], e[3]); dep = e[0] + r;
    } else { _n.divideScalar(d); dep = r - d; }
    if (dep <= 0) continue;
    p.addScaledVector(_n, dep); if (dep > _hit.depth) { _hit.depth = dep; _hit.n.copy(_n); }
  }
  for(const deck of activeDecks()){if(ground&&deck.walkable!==false&&Number.isFinite(deck.support(p.x,p.z,p.y+1.4)))continue;const hit=deck.sphereContact(p,r);if(hit&&!(ground&&deck.walkable!==false&&hit.point?.y<=groundFloor+maxRise+.01)){p.addScaledVector(hit.n,hit.depth);if(hit.depth>_hit.depth){_hit.depth=hit.depth;_hit.n.copy(hit.n);}}}
  const floor = zoneFloor();
  if (floor) { const dep = floor(p.x, p.z) - (p.y - r); if (dep > 0) { p.y += dep; if (dep > _hit.depth) { _hit.depth = dep; _hit.n.set(0, 1, 0); } } }
  return _hit.depth > 0 ? _hit : null;
}
