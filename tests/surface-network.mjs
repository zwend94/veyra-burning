// Clearance survey of existing surface districts, no scene construction.
import assert from "node:assert/strict";
import { register } from 'node:module';
const noop = () => {};
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this.style = {}; this.dataset = {}; this.attrs = {}; this.className = ''; this._t = ''; this.disabled = false; this.ls = {}; this.title = '';
    this.classList = { add: c => { if (!this.className.split(' ').includes(c)) this.className += ' ' + c; }, remove: c => { this.className = this.className.split(' ').filter(x => x !== c).join(' '); }, toggle: (c, on) => on ? this.classList.add(c) : this.classList.remove(c), contains: c => this.className.split(' ').includes(c) }; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  insertBefore(c, ref) {
    if (ref == null) return this.appendChild(c);
    if (!this.children.includes(ref)) throw new Error('Reference is not a child');
    if (c === ref) return c;
    c.remove();
    c.parent = this;
    this.children.splice(this.children.indexOf(ref), 0, c);
    return c;
  }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  set textContent(v) { this.children.forEach(c => c.parent = null); this.children = []; this._t = String(v); }
  get textContent() { return this._t + this.children.map(c => c.textContent).join(' '); }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k]; }
  addEventListener(k, f) { (this.ls[k] ||= []).push(f); }
  get isConnected() { let e = this; while (e.parent) e = e.parent; return e === doc.body || e === doc.uiRoot || e === doc.head; }
  get offsetParent() { return this.isConnected ? this.parent : null; }
  get clientWidth() { return 320; } get clientHeight() { return 200; }
  all() { return this.children.flatMap(c => [c, ...c.all()]); }
  querySelectorAll(sel) { const a = this.all(); if (sel === '[data-k]') return a.filter(e => e.dataset.k); return a.filter(e => e.tagName === 'BUTTON' && !e.disabled); }
  contains(e) { return e === this || this.all().includes(e); }
  focus() { doc.activeElement = this; this.onfocus?.(); }
  click() { if (this.disabled) return; let stop = false; for (let e = this; e; e = e.parent) for (const f of e.ls.click || []) f({ target: this, stopPropagation: noop, preventDefault: noop }); this.onclick?.(); }
  closest(s) { for (let e = this; e; e = e.parent) if (e.tagName === 'BUTTON') return e; return null; }
  get firstChild() { return this.children[0]; } animate() {} getContext() { return null; } blur() {}
}
const doc = { activeElement: null, createElement: t => new El(t), head: new El('head'), body: new El('body'), uiRoot: new El('div'), addEventListener: noop, exitPointerLock: noop };
doc.getElementById = id => doc.uiRoot;

const root = new URL('../', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { if (s === 'three') return { url: ${JSON.stringify(new URL('js/vendor/three/build/three.module.min.js', root).href)}, shortCircuit: true }; return next(s, c); }`));
const ctx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop: noop }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const ce = doc.createElement; doc.createElement = t => { const e = ce(t); if (t === 'canvas') e.getContext = ctx; return e; };
globalThis.matchMedia = () => ({ matches: false, addEventListener: noop });
globalThis.document = doc; globalThis.window = globalThis; const keys = []; globalThis.addEventListener = (k, f) => { if (k === 'keydown') keys.push(f); }; globalThis.removeEventListener = (k, f) => { const i = keys.indexOf(f); if (i >= 0) keys.splice(i, 1); };
globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.requestAnimationFrame = noop; globalThis.cancelAnimationFrame = noop; globalThis.devicePixelRatio = 1; globalThis.localStorage = { getItem: () => null, setItem: noop };
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [], userAgent: 'node' }, configurable: true });
const imp = p => import(new URL('js/' + p, root));
const C=await imp('city.js'),{LEGACY_DISTRICTS:DISTRICTS,buildDistrict}=await imp('districts.js');
const {roadPlan,roadHeight,roadEnvelope,roadCells,overlapBox}=await imp('road.js');
const ids=['halden','glass','anchorage','collegium','pier','ward','canopy'];
const decks=new Map(DISTRICTS.filter(d=>ids.includes(d.id)).map(d=>[d.id,{...d,...buildDistrict(d),x:(d.cx+.5)*320,z:(d.cz+.5)*320}]));
const rail=b=>Math.min(b.x1-b.x0,b.z1-b.z0)<=.7&&Math.max(b.x1-b.x0,b.z1-b.z0)>30&&b.y1-b.y0<=1.4;
const hits=(env,boxes)=>boxes.filter(b=>env.some(e=>overlapBox(e,b)));
function approaches(p,width){
  const out=[];
  for(const axis of [0,2])for(const sign of [-1,1])for(const off of [-104,-96,-76,-50,-25,0,25,50,76,96,104]){
    const a=[p.x,p.y,p.z],b=[...a];a[axis]+=sign*105;b[axis]+=sign*160;
    const other=axis===0?2:0;a[other]+=off;b[other]+=off;
    const plan=roadPlan([a,b],{halfWidth:width,maxStep:2});const obstruct=hits(roadEnvelope(plan,{above:4}),p.boxes);
    if(obstruct.some(k=>!rail(k)))continue;
    if(p.pads.some(k=>Math.hypot(k.x-a[0],k.z-a[2])<18)||p.npcs.some(k=>Math.hypot(k.x-a[0],k.z-a[2])<7))continue;
    // A straight approach should meet only the exact perimeter rail, never a prop.
    if(!p.boxes.some(k=>Math.abs(k.y1-p.y)<.01&&k.x0<a[0]&&k.x1>a[0]&&k.z0<a[2]&&k.z1>a[2]))continue;
    for(const side of [-1,1]){
      const c=[...b];c[other]=p[other===0?'x':'z']+side*160;
      out.push({a,b,c,rails:obstruct});
    }
  }
  return out;
}
const pairs=[['halden','collegium'],['collegium','anchorage'],['collegium','canopy'],['anchorage','glass'],['glass','pier'],['pier','ward']];
const pointDistance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
function build(a,b,bend){
  const c=a.c,d=b.c,m=bend?[c[0],0,d[2]]:[d[0],0,c[2]],middle=[c,...(pointDistance(c,m)>0&&pointDistance(m,d)>0?[m]:[]),d];
  const total=middle.slice(1).reduce((n,p,i)=>n+pointDistance(p,middle[i]),0);
  if(!total)return null;let dist=0;
  const ramp=middle.map((p,i)=>{if(i)dist+=pointDistance(p,middle[i-1]);return [p[0],a.a[1]+(b.a[1]-a.a[1])*dist/total,p[2]];});
  return [a.a,a.b,...ramp,b.b,b.a].filter((p,i,all)=>i===0||pointDistance(p,all[i-1])>.01);
}
const cache=new Map(), cityBoxes=key=>{if(!cache.has(key))cache.set(key,C.chunk(...key.split(',').map(Number)).boxes);return cache.get(key)};
function survey(from,to,width){
  const pa=decks.get(from),pb=decks.get(to),starts=approaches(pa,width),ends=approaches(pb,width),options=[];
  for(const a of starts)for(const b of ends)for(const bend of [0,1]){
    const pts=build(a,b,bend);if(!pts)continue;
    try{const plan=roadPlan(pts,{halfWidth:width,maxStep:10});options.push({pts,length:plan.length,a,b});}catch{}
  }
  options.sort((a,b)=>a.length-b.length);
  for(const o of options){
    const plan=roadPlan(o.pts,{halfWidth:width,maxStep:2}),env=roadEnvelope(plan,{above:4}),cells=roadCells(plan,320);
    if([...cells.keys()].some(key=>hits(env,cityBoxes(key)).length))continue;
    const other=[...decks.values()].flatMap(p=>p.boxes.filter(b=>!o.a.rails.includes(b)&&!o.b.rails.includes(b)));
    if(hits(env,other).length)continue;
    return {from,to,width:width*2,points:o.pts,length:+plan.length.toFixed(1),grade:+(plan.maxGrade*100).toFixed(2),cells:cells.size,rails:[...o.a.rails,...o.b.rails]};
  }
  return {from,to,width:width*2,blocked:true,starts:starts.length,ends:ends.length,candidates:options.length};
}
const result=pairs.map(([a,b])=>{const r=survey(a,b,6);return r.blocked?survey(a,b,2):r;});
assert.ok(result.every(r=>!r.blocked));
// Freeze the selected alignment rather than rerouting on every render. Verify
// full-width swept clearance at 1 m spacing on all actual district/tower boxes.
const {LEGACY_SURFACE_ROAD_PROPOSALS:SURFACE_ROAD_PROPOSALS}=await imp('surface-road-plan.js');
const otherDecks=DISTRICTS.filter(d=>!ids.includes(d.id)).map(d=>({...d,...buildDistrict(d)}));
const actual=[...decks.values(),...otherDecks].flatMap(p=>p.boxes.map(b=>({place:p.id,b})));
const cutPieces=({wall,axis,lo,hi})=>{
  const a=axis+'0',b=axis+'1';assert.ok(lo>wall[a]&&hi<wall[b]&&hi-lo===14);
  return [{...wall,[b]:lo},{...wall,[a]:hi}];
};
assert.equal(SURFACE_ROAD_PROPOSALS.length,6);
const connected=new Set(['halden']);let pending=[...SURFACE_ROAD_PROPOSALS];
while(pending.length){const prev=pending.length;pending=pending.filter(r=>{if(connected.has(r.from)||connected.has(r.to)){connected.add(r.from);connected.add(r.to);return false;}return true;});assert.ok(pending.length<prev);}
assert.equal(connected.size,7);
const exact=[];
for(const r of SURFACE_ROAD_PROPOSALS){
  const found=result.find(x=>x.from===r.from&&x.to===r.to);assert.deepEqual(found.points,r.points);
  const plan=roadPlan(r.points,{halfWidth:r.width/2,maxStep:1}),env=roadEnvelope(plan,{above:4}),deckEnv=roadEnvelope(plan,{above:4,below:.5});
  const cells=roadCells(plan,320);
  const virtual=actual.flatMap(({place,b})=>{
    const cut=r.cuts.find(k=>k.place===place&&Object.keys(k.wall).every(v=>k.wall[v]===b[v]));
    return cut?cutPieces(cut):[b];
  });
  for(const cut of r.cuts)assert.equal(actual.filter(({place,b})=>place===cut.place&&Object.keys(cut.wall).every(v=>cut.wall[v]===b[v])).length,1,'exact existing railing identity');
  assert.deepEqual(hits(env,virtual),[],'road swept clearance after copied rail cuts');
  const towerBoxes=[...cells.keys()].flatMap(cityBoxes);
  assert.deepEqual(hits(deckEnv,towerBoxes),[],'no new tower or bridge collision including proposed deck thickness');
  // Road starts on the existing deck; deck volume may meet only the floor join.
  const deckHits=hits(deckEnv,virtual);
  assert.ok(deckHits.every(b=>Math.abs(b.y1-r.points[0][1])<.01||Math.abs(b.y1-r.points.at(-1)[1])<.01),'deck thickness only overlaps existing endpoint floors');
  exact.push({link:r.from+'-'+r.to,length:+plan.length.toFixed(1),grade:+(plan.maxGrade*100).toFixed(2),cells:cells.size,cuts:r.cuts.length});
}
console.log(JSON.stringify({exact,railCuts:SURFACE_ROAD_PROPOSALS.reduce((n,r)=>n+r.cuts.length,0),connected:[...connected]}));

// Approved Pier span is routed to an offset foot approach to protect the live pad.
const pier=decks.get('pier'),pierPlan=roadPlan([[3206,150,-1135.5],[3255,150,-1135.5]],{halfWidth:1,maxStep:1});
assert.deepEqual(hits(roadEnvelope(pierPlan,{above:2.4}),pier.boxes),[]);
assert.ok(Math.min(...pierPlan.rows.map(r=>Math.hypot(r.center[0]-pier.pads[0].x,r.center[2]-pier.pads[0].z)))-1>14);
