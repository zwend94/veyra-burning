// Focused actual native transit information cabinet contract; no advance purchase.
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
globalThis.matchMedia=()=>({matches:false,addEventListener:noop});
globalThis.document=doc;globalThis.window=globalThis;globalThis.addEventListener=noop;globalThis.removeEventListener=noop;globalThis.requestAnimationFrame=noop;globalThis.cancelAnimationFrame=noop;globalThis.localStorage={getItem:()=>null,setItem:noop};
globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.devicePixelRatio=1;
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[],userAgent:'node'},configurable:true});
const {G,V3,THREE}=await import('../js/core.js'),W=await import('../js/world.js'),{DISTRICTS,buildDistrict}=await import('../js/districts.js');
const P=await import('../js/player.js'),R=await import('../js/rpg.js'),M=await import('../js/merchants.js'),S=await import('../js/saves.js'),F=await import('../js/factions.js'),RPGUI=await import('../js/rpgui.js'),{ui}=await import('../js/ui.js'),{missions}=await import('../js/missions.js');
await import('../js/halden-services.js');
const {initHaldenTransitCabinets}=await import('../js/halden-public-services.js');
let failures=0;function check(name,ok){console.log((ok?'ok ':'FAIL ')+name);if(!ok)failures++;}
Object.assign(G,{zone:'city',mode:'foot',places:[],handles:[],npcs:{},vehicles:[],flags:{},credits:2000,cargo:{lumen:12,coolant:12},mods:[],ship:'kestrel',story:99,rep:0,fleet:{},last:'halden',lastZone:'city',heat:0,quality:1});
R.rpgLoad(undefined);
const d=DISTRICTS.find(q=>q.id==='halden'),b=buildDistrict(d,{surfaceRoads:true}),pl={...d,...b,zone:'city',x:(d.cx+.5)*320,z:(d.cz+.5)*320};G.places.push(pl);
W.roots.city.add(pl.group);W.addProvider('city',(_x,_z,_r,out)=>out.push(...pl.boxes));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera();scene.add(W.roots.city);G.sceneRoot=scene;G.sceneAdd=o=>scene.add(o);G.cam=cam;P.initPlayer(cam,scene);
let dialogue=null,arrived=null,saves=0;
const centres=new Map(DISTRICTS.map(q=>[q.id,{...q,pos:V3((q.cx+.5)*320,q.y,(q.cz+.5)*320),zone:'city'}]));
const slots=new Map(),disk=S.createSaves({ls:{getItem:k=>slots.get(k)||null,setItem:(k,v)=>slots.set(k,v)},ships:{kestrel:1}});
const snapshot=()=>S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave(),job:missions.jobState()});
G.api=new Proxy({playerPos:()=>P.P.pos.clone(),onFoot:()=>true,dockedAt:()=>arrived,place:id=>centres.get(id),capital:()=>null,radio:noop,save(){saves++;disk.write(1,snapshot());}},{get:(t,k)=>k in t?t[k]:()=>null});
ui.choose=o=>{dialogue=o;};ui.isOpen=()=>false;missions.start(0);
const { HALDEN_TRANSIT_STOPS,transitDestinations }=await import('../js/halden-activity-plan.js'),{isFree}=await import('../js/liberation.js');
for(const id of ['anchorage','glass']){
 const d=DISTRICTS.find(x=>x.id===id),b=buildDistrict(d,{surfaceRoads:true});G.places.push({...d,...b,zone:'city'});
}
// Legation is not a legacy district; the live metro builder consumes this
// exact registered place/spawn/elevation. Mirror only that actual read model.
const {METRO_PLACES,SPAWNS,DECK}=await import('../js/metro-plan.js'),legation=METRO_PLACES.find(p=>p.id==='legation'),legationSpawn=SPAWNS[legation.id];
G.places.push({...legation,zone:'city',spots:{spawn:{x:legationSpawn[0],y:DECK,z:legationSpawn[1]}}});
const count=G.handles.length,merchants=M.merchants().length,all=pl.nativeVending,sites=all.filter(s=>s.variant===2),handles=initHaldenTransitCabinets();
check('exact single original transit map cabinet index1',all.length===8&&sites.length===1&&sites[0].id==='halden-vending-1'&&handles.length===1);
const site=sites[0],h=handles[0],front=V3(site.front.x,site.front.y,site.front.z),outer=V3(site.outer.x,site.outer.y,site.outer.z);
check('type2 handle only, idempotent, no merchant or ticket stock',h.transitCabinet===site.id&&initHaldenTransitCabinets()[0]===h&&G.handles.length===count+1&&M.merchants().length===merchants);
check('original cabinet remains solid',W.solid(site.centre.x,site.centre.y+1,site.centre.z,.2,.3).length>0);
check('original collision-clear front and outer',[front,outer].every(q=>!W.solid(q.x,q.y+.9,q.z,.34,.85).length&&Math.abs(W.groundAt(q.x,q.y+.1,q.z)-q.y)<.55)&&W.lineClear(outer.clone().add(V3(0,1,0)),front.clone().add(V3(0,1,0))));
function locate(q){P.placePlayer(q.x,q.y,q.z,0);cam.position.copy(P.P.pos);}
function walk(to){
 const body=P.P.body,dist=Math.hypot(to.x-body.p.x,to.z-body.p.z),delta=V3(to.x-body.p.x,0,to.z-body.p.z).normalize().multiplyScalar(3);
 for(let n=0;n<Math.ceil(dist/.15);n++){body.v.copy(delta);W.moveBody(body,.05);P.P.pos.copy(body.p).add(V3(0,1.1,0));cam.position.copy(P.P.pos);}
 return Math.hypot(to.x-body.p.x,to.z-body.p.z)<.5&&Math.abs(to.y-body.p.y)<.55;
}
const state=()=>({...snapshot(),pos:P.P.pos.toArray(),saves}),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const near=[...HALDEN_TRANSIT_STOPS].sort((a,b)=>Math.hypot(a.at[0]-front.x,a.at[2]-front.z)-Math.hypot(b.at[0]-front.x,b.at[2]-front.z))[0];
check('nearest derives actual pre-existing West Gate stop',near.id==='halden-west-clinic');
locate(outer);dialogue=null;check('remote refusal and ordinary valid approach',h.f()===false&&!dialogue&&walk(front));
G.heat=1;check('wanted refusal',h.f()===false&&!dialogue);G.heat=0;G.mode='fly';check('flight refusal',h.f()===false&&!dialogue);G.mode='foot';G.prologueActive=true;check('history refusal',h.f()===false&&!dialogue);G.prologueActive=false;
G.flags.posts={};check('occupation fixture actual base fare',!isFree('halden'));
const before=state();check('actual visible cabinet handle',P.interaction()?.t==='Use transit information');P.interaction()?.f();
const choice=s=>dialogue.opts.find(o=>o.t==='Track '+s.name),routes=transitDestinations(near.id,false);
check('actual nearest and canonical occupied fares, no remote booking',dialogue.text.includes(near.name)&&routes.every(d=>dialogue.text.includes(d.name+' — '+d.cost+' cr'))&&dialogue.opts.length===4&&HALDEN_TRANSIT_STOPS.every(s=>choice(s))&&dialogue.text.includes('Pay at a physical boarding stop'));
check('route info preserves state/credits and no ticket',same(before,state()));
const stale=choice(near).f;locate(outer);const away=state();check('walk-away retained waypoint refuses',stale()===false&&same(away,state())&&!G.waypoint);
locate(front);h.f();const old=choice(near).f;h.f();check('reopen invalidates stale destination',old()===false&&!G.waypoint);
const valid=choice(near).f,pre=state();check('track existing physical stop exactly using map waypoint',valid()===true&&G.waypoint.zone==='city'&&G.waypoint.label==='Halden Transit: '+near.name&&G.waypoint.precision===3&&G.waypoint.pos.toArray().join()===near.at.join()&&same(pre,state()));
check('same quote cannot reapply after map selection',valid()===false&&same(pre,state()));
G.waypoint=null;h.f();const leave=choice(near).f;dialogue.opts.find(o=>o.t==='Leave').f();check('cancel invalidates route selection',leave()===false&&!G.waypoint);
G.flags.posts.halden=7;check('actual liberated fare authority fixture',isFree('halden'));h.f();const free=transitDestinations(near.id,true);
check('local Free and regional 6cr derived from same transit fare table',free.every(d=>dialogue.text.includes(d.name+' — '+(d.cost===0?'Free':d.cost+' cr'))));
const again=choice(near).f;h.remove();check('removed information cabinet invalidates route',again()===false&&!G.waypoint&&initHaldenTransitCabinets().length===1&&G.handles.length===count+1);
check('other seven vending props have no transit cabinet handle',all.filter(s=>s.variant!==2).every(s=>!G.handles.some(h=>h.transitCabinet===s.id)));
console.log('TRANSIT INFORMATION '+JSON.stringify({site:site.id,nearest:near.id,routes:routes.map(d=>[d.id,d.cost]),free:free.map(d=>[d.id,d.cost])}));
process.exitCode=failures?1:0;
