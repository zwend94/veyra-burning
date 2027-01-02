// Existing surface deck survey and ground transport prototype checks.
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
const {G,V3}=await imp('core.js'),{DISTRICTS,buildDistrict}=await imp('districts.js');
const {roadPlan,roadEnvelope,overlapBox}=await imp('road.js');
const defs=DISTRICTS.filter(d=>['halden','glass','anchorage','collegium','pier','ward','canopy'].includes(d.id));
const decks=defs.map(d=>({...d,...buildDistrict(d),x:(d.cx+.5)*320,z:(d.cz+.5)*320}));
const candidates=[];
for(const p of decks){
  const clear=(x,z,w=5)=>{
    const b={x0:x-w,x1:x+w,y0:p.y+.02,y1:p.y+4,z0:z-w,z1:z+w};
    return !p.boxes.some(k=>overlapBox(b,k))&&!p.pads.some(k=>Math.hypot(k.x-x,k.z-z)<16)&&!p.npcs.some(k=>Math.hypot(k.x-x,k.z-z)<6)&&!Object.values(p.spots).some(k=>Math.hypot(k.x-x,k.z-z)<6)
      &&p.boxes.some(k=>Math.abs(k.y1-p.y)<.01&&k.x0<=x-w&&k.x1>=x+w&&k.z0<=z-w&&k.z1>=z+w);
  };
  let best;
  for(const axis of [0,1]) for(let s=-105;s<=105;s+=5){
    let run=null;for(let t=-105;t<=105;t+=5){const x=p.x+(axis?t:s),z=p.z+(axis?s:t);
      if(clear(x,z)){if(!run)run={from:[x,p.y,z],to:[x,p.y,z]};run.to=[x,p.y,z];const l=Math.hypot(run.from[0]-x,run.from[2]-z);if(!best||l>best.l)best={...run,l};}else run=null;}
  }
  candidates.push({id:p.id,best,pads:p.pads.length});
}
console.log(JSON.stringify(candidates));
// The longest suitable apron lane on the relevant commercial surface is
// physically reused, not excavated; the following checks actual deck boxes.
const {APRON_PLAN,APRON_HOME,APRON_RETURN,APRON_COUNTER,APRON_OWNER,apronSupport}=await imp('apron-road.js');
const anchorage=decks.find(p=>p.id==='anchorage');
assert.deepEqual(candidates.find(p=>p.id==='anchorage').best,{from:[-1130,30,-1200],to:[-1130,30,-1015],l:185});
assert.ok(!roadEnvelope(APRON_PLAN,{above:3.4}).some(e=>anchorage.boxes.some(k=>overlapBox(e,k))));
const {THREE}=await imp('core.js'),{roots,addProvider}=await imp('world.js'),{P,initPlayer,enter,exitRover,hardFoot}=await imp('player.js');
const {driveGround}=await imp('ground.js'),{groundRecord}=await imp('vehicle-state.js');
const A=await imp('apron-transit.js'),{ui}=await imp('ui.js');
G.zone='city';G.mode='foot';G.flags={};G.handles=[];G.vehicles=[];G.places=[anchorage];
G.sceneAdd=o=>roots.city.add(o);ui.toast=noop;initPlayer(new THREE.PerspectiveCamera(),roots.city);
addProvider('city',(x,z,r,out)=>{for(const b of anchorage.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
let saved=0;G.api={placeAt:()=>anchorage,arrive:()=>saved++,save:()=>saved++,interact(o){const h={...o,pos:V3().copy(o.pos),remove(){G.handles=G.handles.filter(x=>x!==h);}};G.handles.push(h);return h;}};
const before=anchorage.group.children.length;A.initApronTransit(anchorage);A.initApronTransit(anchorage);
assert.equal(anchorage.group.children.length,before+1,'single batched road marking model');
// Reproduce the exact formerly broken Legation claim: the Anchorage home
// is also inside 400m after Connected Worlds II, but its counter is far away.
const legation=A.BAYS[1],legationAt=V3(-1376,180,-993.8);
assert.ok(legationAt.distanceTo(V3(...APRON_HOME.pos))<400);
assert.equal(A.selectApronBay(legationAt),legation,'nearest local counter takes precedence over overlapping Anchorage radius');
A.updateApronTransit(legationAt);
assert.deepEqual(G.handles.find(h=>h.label==='Claim apron runabout')?.pos.toArray(),legation.counter,'Legation claim prompt is created at actual local counter');
for(const bay of A.BAYS)assert.equal(A.selectApronBay(V3(...bay.counter)),bay,'every native bay resolves to itself');
const at=V3(...APRON_COUNTER);A.updateApronTransit(at);
const claim=G.handles.find(h=>h.label==='Claim apron runabout');
assert.ok(claim?.footOnly); claim.f();assert.equal(saved,1);
const vehicles=()=>G.vehicles.filter(v=>v.groundOwner?.id===APRON_OWNER.id);
assert.equal(vehicles().length,1);let v=vehicles()[0];assert.deepEqual(v.pos.toArray(),APRON_HOME.pos);
assert.equal(v.D.space,false); assert.ok(A.apronMap('low').places.some(p=>p.id==='apron:vehicle'));
enter(v);assert.equal(G.mode,'drive');
assert.ok(A.apronDirections({x:-1130,y:30,z:-1190},{id:'apron:end',x:-1130,y:30,z:-1025}).steps[0].includes('165'));
assert.equal(A.apronDirections({x:-1130,y:30,z:-1190},{id:'halden'}),null);

for(let i=0;i<300;i++)driveGround(v,.05,{throttle:1});
assert.equal(G.mode,'drive');assert.ok(v.pos.z>-1025&&v.pos.z<-1000,'drives through the apron but stops before the district edge');
assert.ok(Math.abs(v.pos.y-30.74)<.01);
exitRover();assert.equal(G.mode,'foot');assert.ok(groundRecord(G.flags,'veyra',APRON_OWNER.id).park);
const parked=v.pos.toArray();
A.releaseApronTransit();assert.equal(vehicles().length,0);assert.equal(G.handles.length,0);
G.flags=JSON.parse(JSON.stringify(G.flags));A.updateApronTransit(at);v=vehicles()[0];assert.deepEqual(v.pos.toArray(),parked);
const recall=G.handles.find(h=>h.label==='Recall apron runabout');assert.ok(recall);recall.f();
assert.deepEqual(v.pos.toArray(),APRON_HOME.pos);
A.updateApronTransit(V3(0,0,0));assert.equal(vehicles().length,0);assert.equal(G.handles.length,0);
console.log('ok    Anchorage lane marking, claim, drive, edge stop, dismount, persistence, recall, map and cleanup');
