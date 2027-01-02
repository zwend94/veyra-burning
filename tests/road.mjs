// Unmounted road strip and exact clearance checks against shipped world boxes.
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
const {G,V3}=await imp('core.js'), C=await imp('city.js');
const {DISTRICTS,buildDistrict}=await imp('districts.js');
const {buildFootings}=await imp('footings.js'),{buildDeeps}=await imp('deeps.js'),{buildSilt}=await imp('silt.js'),{buildDeepLevels}=await imp('deeplevels.js');
const {roadPlan,roadHeight,roadMeshBuffers,roadEnvelope,roadCells,portalPieces,overlapBox}=await imp('road.js');
G.zone='city'; G.handles=[];
const feet=buildFootings(),deeps=buildDeeps(),silt=buildSilt(),depths=buildDeepLevels();
const {footingsRoadProposal,FOOTINGS_ROAD_PORTALS,FOOTINGS_ROAD_TURNAROUND,FOOTINGS_DRAIN_SPAN}=await imp('footings-road-plan.js');
const {road:plan,walk,supports}=footingsRoadProposal();
const cellIds=roadCells(plan,320);
const terrain=[feet,deeps,silt,...depths,...DISTRICTS.filter(d=>cellIds.has(d.cx+','+d.cz)).map(d=>({ id:d.id,...buildDistrict(d) }))];
for(const key of cellIds.keys()) terrain.push({id:'tower:'+key,boxes:C.chunk(...key.split(',').map(Number)).boxes});
const tagged=terrain.flatMap(p=>p.boxes.map((b,i)=>({id:p.id,i,b})));
const hits=(envelopes,boxes=tagged)=>boxes.filter(({b})=>envelopes.some(e=>overlapBox(e,b)));
const envelope=roadEnvelope(plan,{above:4}),roadHits=hits(envelope),walkEnvelope=roadEnvelope(walk,{above:2.4}),walkHits=hits(walkEnvelope);
assert.deepEqual([...cellIds.keys()],['-4,4','-3,4','-3,3','-2,3']);
assert.ok(Math.abs(plan.length-685.607778881)<.001 && plan.maxGrade<.122);
// Both openings are now built (js/drain-road.js): nothing in the world stands in the way any more,
// and what is left of each wall is exactly the surveyed jambs and lintel.
assert.deepEqual(roadHits.map(x=>x.id),[]);
assert.deepEqual(walkHits.map(x=>x.id),[]);
assert.deepEqual(hits([FOOTINGS_ROAD_TURNAROUND]),[]);
const same=(b,k)=>['x0','x1','y0','y1','z0','z1'].every(q=>Math.abs(b[q]-k[q])<1e-6);
const portals=FOOTINGS_ROAD_PORTALS.map(({place,wall,opening})=>{
  for(const piece of portalPieces(wall,opening))assert.equal(tagged.filter(({id,b})=>id===place&&same(b,piece)).length,1,'the built wall is the surveyed jamb or lintel in '+place);
  assert.ok(!tagged.some(({id,b})=>id===place&&same(b,wall)),'the uncut wall is gone from '+place);
  return {source:{b:wall},opening};
});
const cut=tagged;
assert.deepEqual(hits(envelope,cut),[]);
assert.deepEqual(hits(walkEnvelope,cut),[]);
for(const {source,opening} of portals) {
  const pieces=portalPieces(source.b,opening);
  assert.equal(pieces[2].y0,opening.top); assert.equal(pieces[2].y1,source.b.y1);
  assert.equal(pieces[0].z1,opening.lo); assert.equal(pieces[1].z0,opening.hi);
}
const guard=hits(roadEnvelope(plan,{above:4,below:.5}),cut);
assert.deepEqual(guard.map(x=>x.id),['footings'],'only the existing start slab meets deck thickness; reuse it instead of overlapping it');
assert.equal(guard[0].b.y1,-899);
assert.deepEqual(hits(supports,cut),[]);
const {x,noPierZ}=FOOTINGS_DRAIN_SPAN;
assert.ok(supports.every(b=>b.x0>x+7||b.x1<x-7||b.z0>=noPierZ[1]||b.z1<=noPierZ[0]));
const drain=tagged.filter(({id,b})=>id==='sumpward'&&b.x0<x&&b.x1>x&&b.z0<=1281&&b.z1>=1281&&b.y1===-848);
assert.equal(drain.length,1);
const margin=drain[0].b.y0-Math.max(...[drain[0].b.z0,drain[0].b.z1].map(z=>roadHeight(plan,x,z)));
assert.ok(margin>8.3,'at least 8.3 m from road centre surface to drain underside');
const fullDrain=roadEnvelope(plan,{above:0}).filter(e=>e.x0<drain[0].b.x1&&e.x1>drain[0].b.x0&&e.z0<drain[0].b.z1&&e.z1>drain[0].b.z0);
const minDrain=drain[0].b.y0-Math.max(...fullDrain.map(e=>e.y1));
assert.ok(minDrain>7.9,'full swept broad-phase clearance remains nearly eight metres');
const approachRoute=roadPlan([[-486,-848,1204],[-486,-848,1167]],{halfWidth:.6,maxStep:.5});
const approachHits=hits(roadEnvelope(approachRoute,{above:2.4}),cut);
assert.deepEqual(approachHits,[]);
const culvert=depths.find(p=>p.id==='cross');
const entry=[-486,-848,1204];
const nodeLink=(point,place)=>place.nodes.map(n=>({n,d:Math.hypot(n[0]-point[0],n[2]-point[2])})).sort((a,b)=>a.d-b.d).find(({n,d})=>d>.1&&!hits(roadEnvelope(roadPlan([point,n],{halfWidth:.6,maxStep:.5}),{above:2.4}),cut).length);
const footLink=nodeLink(plan.rows[0].center,feet),crossLink=nodeLink(entry,culvert);
assert.ok(footLink&&crossLink);
const floorAt=(x,z,y)=>cut.some(({b})=>b.x0<=x&&b.x1>=x&&b.z0<=z&&b.z1>=z&&Math.abs(b.y1-y)<.01);
for(const row of approachRoute.rows) assert.ok(floorAt(row.center[0],row.center[2],row.center[1]),'existing culvert/deeps floor supports the pedestrian path');
const {makeRoadSupport}=await imp('road.js'), support=makeRoadSupport(plan);
for (const r of plan.rows) {
  const [x,y,z]=r.center;
  assert.ok(Math.abs(roadHeight(plan,x,z)-y)<1e-6);
  assert.ok(Math.abs(support(x,z)-y)<1e-6);
  assert.equal(support(x,z,y-.01),-Infinity);
}
assert.equal(support(-1055,1450),-Infinity);
const buf=roadMeshBuffers(plan);assert.equal(buf.positions.length,plan.rows.length*6);assert.equal(buf.indices.length,plan.strips.length*6);
for(let i=0;i<buf.indices.length;i+=3){
  const [a,b,c]=Array.from(buf.indices.slice(i,i+3),j=>Array.from(buf.positions.slice(j*3,j*3+3)));
  const ab=b.map((v,k)=>v-a[k]),ac=c.map((v,k)=>v-a[k]);assert.ok(ab[2]*ac[0]-ab[0]*ac[2]>0,'every visual triangle faces up');
}
const {roadBatches}=await imp('road.js'), batches=roadBatches(plan);
assert.equal(batches.reduce((n,b)=>n+b.indices.length,0),buf.indices.length,'no duplicate or missing road triangles');
assert.equal(batches[0].first,0);
assert.equal(batches.at(-1).end,plan.strips.length);
for(let i=1;i<batches.length;i++) {
  assert.equal(batches[i-1].end,batches[i].first);
  assert.deepEqual(batches[i-1].positions.slice(-6),batches[i].positions.slice(0,6),'batch seams share exact vertices');
}
assert.throws(()=>roadPlan([[0,0,0],[1,3,0]],{halfWidth:1}));
assert.throws(()=>roadPlan([[0,0,0],[4,0,0],[0,0,0]],{halfWidth:1}));
assert.throws(()=>portalPieces(portals[0].source.b,{axis:'z',lo:1300,hi:1400,top:-894}));
console.log(JSON.stringify({length:+plan.length.toFixed(2),grade:+(plan.maxGrade*100).toFixed(2),cells:cellIds.size,wallOpenings:portals.length,remainingRoadHits:0,remainingWalkHits:0,turnaroundHits:0,supports:supports.length,pierHits:0,drainCentreClearance:+margin.toFixed(2),drainSweptClearance:+minDrain.toFixed(2),footNode:footLink.n,crossNode:crossLink.n,batches:batches.length,vertices:buf.positions.length/3,triangles:buf.indices.length/3}));
