// Focused actual native food vending contract; existing shared Pim's Noodles stock and commerce.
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
const {initHaldenFoodDispensers}=await import('../js/halden-public-services.js');
let failures=0;function check(name,ok){console.log((ok?'ok ':'FAIL ')+name);if(!ok)failures++;}
Object.assign(G,{zone:'city',mode:'foot',places:[],handles:[],npcs:{},vehicles:[],flags:{},credits:2000,cargo:{},mods:[],ship:'kestrel',story:99,rep:0,fleet:{},last:'halden',lastZone:'city',heat:0,quality:1});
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
const C=await import('../js/commerce.js'),allowed=['noodle_bowl','black_fizz'];
const count=G.handles.length,merchants=M.merchants().length,all=pl.nativeVending,sites=all.filter(s=>s.variant===0),handles=initHaldenFoodDispensers();
check('four actual food/drink props, existing exact eight variants',all.length===8&&sites.length===4&&sites.map(s=>s.id).join(',')==='halden-vending-2,halden-vending-3,halden-vending-4,halden-vending-5');
check('only type0 handles and no duplicate merchant',handles.length===sites.length&&G.handles.length===count+sites.length&&handles.every((h,i)=>h.foodDispenser===sites[i].id)&&initHaldenFoodDispensers().every((h,i)=>h===handles[i])&&M.merchants().length===merchants);
function locate(q){P.placePlayer(q.x,q.y,q.z,0);cam.position.copy(P.P.pos);}
const asV=q=>V3(q.x,q.y,q.z);
function walk(to){
  const body=P.P.body,dist=Math.hypot(to.x-body.p.x,to.z-body.p.z),delta=V3(to.x-body.p.x,0,to.z-body.p.z).normalize().multiplyScalar(3);
  for(let n=0;n<Math.ceil(dist/.15);n++){body.v.copy(delta);W.moveBody(body,.05);P.P.pos.copy(body.p).add(V3(0,1.1,0));cam.position.copy(P.P.pos);}
  return Math.hypot(to.x-body.p.x,to.z-body.p.z)<.5&&Math.abs(to.y-body.p.y)<.55;
}
const rows=()=>Object.fromEntries(allowed.map(id=>[id,C.listing('pim').find(q=>q.key===id)]));
const state=()=>({cr:G.credits,items:allowed.map(R.itemCount),stock:allowed.map(id=>rows()[id].left),shop:JSON.stringify(G.flags.shop||{}),saves});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const option=id=>dialogue?.opts?.find(o=>o.t.startsWith('Buy '+rows()[id].name));
for(const [i,site] of sites.entries()){
  const h=handles[i],front=asV(site.front),outer=asV(site.outer);
  check('authored dispenser remains solid '+site.id,W.solid(site.centre.x,site.centre.y+1,site.centre.z,.2,.3).length>0);
  check('walkable transformed approach '+site.id,[front,outer].every(q=>!W.solid(q.x,q.y+.9,q.z,.34,.85).length&&Math.abs(W.groundAt(q.x,q.y+.1,q.z)-q.y)<.55)&&W.lineClear(outer.clone().add(V3(0,1,0)),front.clone().add(V3(0,1,0))));
  locate(outer);dialogue=null;check('remote refusal and real native approach '+site.id,h.f()===false&&!dialogue&&walk(front));
  G.heat=1;check('wanted refusal '+site.id,h.f()===false&&!dialogue);G.heat=0;
  G.mode='fly';check('flight refusal '+site.id,h.f()===false&&!dialogue);G.mode='foot';
  G.prologueActive=true;check('history refusal '+site.id,h.f()===false&&!dialogue);G.prologueActive=false;
  check('ordinary physical handle selected '+site.id,P.interaction()?.t==='Use food dispenser');
  P.interaction()?.f();const id=allowed[i%2],quote=rows()[id];check('only real shared supplier noodle/drink stock '+site.id,dialogue.sub.includes('Pim')&&dialogue.opts.length===3&&allowed.every(k=>option(k)?.t==='Buy '+rows()[k].name+' ('+rows()[k].price+' cr)'));
  const stale=option(id)?.f,before=state();locate(outer);check('remote stale proposal refuses '+site.id,stale?.()===false&&same(before,state()));
  locate(front);h.f();const prior=option(id).f;h.f();check('reopened menu invalidates old quote '+site.id,prior()===false&&same(before,state()));
  const buy=option(id).f;check('actual shared stock paid once '+site.id,buy()===true&&G.credits===before.cr-quote.price&&R.itemCount(id)===before.items[i%2]+1&&rows()[id].left===before.stock[i%2]-1&&saves===before.saves+1);
  const after=state();check('same purchase callback cannot repeat '+site.id,buy()===false&&same(after,state()));
}
const saved=disk.read(1),prior=state();check('Format2 exact payment and supplier receipt saved',saved.credits===G.credits&&JSON.stringify(saved.flags.shop)===JSON.stringify(G.flags.shop));
const unpacked=S.unstow(saved,R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=unpacked.flags;G.credits=unpacked.credits;RPGUI.rpgFromSave(unpacked.rpgx);C.clean(G.flags);check('Format2 actual food/drink restored through canonical unstow',prior.items.every((v,i)=>R.itemCount(allowed[i])===v)&&prior.stock.every((v,i)=>rows()[allowed[i]].left===v)&&G.credits===prior.cr);
locate(sites[0].front);const h=handles[0];
G.credits=0;h.f();let before=state();check('insufficient credits disabled no mutation',option('noodle_bowl').off===true&&option('noodle_bowl').f()===false&&same(before,state()));G.credits=2000;
h.f();let stale=option('noodle_bowl').f;const direct=C.buy('pim','noodle_bowl',1);check('original vendor purchase consumes identical shelf',direct.ok&&rows().noodle_bowl.left===before.stock[0]-1);before=state();check('shared stock changed invalidates retained quote',stale()===false&&same(before,state()));
h.f();let abandoned=option('black_fizz').f;dialogue.opts.find(o=>o.t==='Not now').f();before=state();check('cancel invalidates retained food quote',abandoned()===false&&same(before,state()));
R.addItem('noodle_bowl',R.itemFits('noodle_bowl'));h.f();before=state();check('full bag disabled no mutation',R.itemFits('noodle_bowl')===0&&option('noodle_bowl').off===true&&option('noodle_bowl').f()===false&&same(before,state()));
R.takeItem('noodle_bowl',R.itemCount('noodle_bowl'));while(rows().noodle_bowl.ok) {if(!C.buy('pim','noodle_bowl',1).ok)break;}
h.f();before=state();check('canonical sold-out shared stock cannot mint food',rows().noodle_bowl.left===0&&option('noodle_bowl').off===true&&option('noodle_bowl').f()===false&&same(before,state()));
h.f();stale=option('black_fizz').f;h.remove();before=state();check('removed terminal refuses retained authority',stale()===false&&same(before,state())&&G.handles.length===count+sites.length-1&&initHaldenFoodDispensers().length===sites.length);
check('other vending types remain distinct',all.filter(s=>s.variant!==0).every(s=>!G.handles.some(h=>h.foodDispenser===s.id))&&M.merchants().length===merchants);
console.log('REAL FOOD RECEIPT '+JSON.stringify(prior));
process.exitCode=failures?1:0;
