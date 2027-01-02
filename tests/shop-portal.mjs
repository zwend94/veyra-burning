// Node check of the interiors (no browser): rooms, collision, walk graphs, things to use, doors on a stand-in street, the indoor light
// hooks and the garrison's squads and roster. node tests/interiors.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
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
const RPGUI=await import('../js/rpgui.js');
const {G,V3,THREE}=await import('../js/core.js'),W=await import('../js/world.js'),{DISTRICTS,buildDistrict}=await import('../js/districts.js');
const I=await import('../js/interiors.js'),P=await import('../js/player.js'),R=await import('../js/rpg.js'),C=await import('../js/commerce.js'),M=await import('../js/merchants.js'),S=await import('../js/saves.js'),U=await import('../js/universe.js'),{ui}=await import('../js/ui.js'),{initPortalPrototype,PORTAL_SHOP,portalShopId,SERVICE_SHUTTERS,NIGHT_BUNK_PRICE}=await import('../js/shop-portal.js'),{METROPOLITAN_PORTALS}=await import('../js/metropolitan-plan.js'),MF=await import('../js/metropolitan-fabric.js');
const {serviceInteriorView}=await import('../js/halden-service-interiors.js');
const {SPARE_KEY_PRICE,TUMBLER_KIT_PRICE,CHIT_NET_PAY,CHIT_BENCH_FEE,CHIT_GROSS_PAY,STEAM_WASH_PRICE,DEEP_DECON_PRICE,cleanHaldenServices,haldenServiceStatus}=await import('../js/halden-services.js');
const {env}=await import('../js/city.js');
let fail=0;const check=(name,ok)=>{console.log((ok?'ok ':'FAIL ')+name);if(!ok)fail++;};
Object.assign(G,{zone:'city',mode:'foot',places:[],handles:[],npcs:{},vehicles:[],flags:{},credits:2000,cargo:{},mods:[],ship:'kestrel',story:1,fleet:{},last:'halden',lastZone:'city',heat:0,quality:1});
R.rpgLoad(undefined);
const d=DISTRICTS.find(d=>d.id==='halden'),built=buildDistrict(d,{surfaceRoads:true}),pl={...d,...built,zone:'city',x:(d.cx+.5)*320,z:(d.cz+.5)*320};G.places.push(pl);
W.roots.city.add(pl.group);W.addProvider('city',(_x,_z,_r,out)=>out.push(...pl.boxes));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera();scene.add(W.roots.city);G.sceneRoot=scene;G.sceneAdd=o=>scene.add(o);G.cam=cam;P.initPlayer(cam,scene);
I.buildInteriors({halden:[pl.x,pl.z]});
const sites=pl.nativePortals;check('48 existing decorated shutters inventoried with metadata only',sites.length===48);
const site=sites.find(s=>s.lot===0&&s.face===0);check('the exact existing public Grease & Gasket sign is present',site?.label==='GREASE & GASKET');
const asV=q=>V3(q.x,q.y,q.z),outside=asV(site.outer),front=asV(site.front);
check('native exterior collision and floor from outer approach to shutter',W.lineClear(outside.clone().add(V3(0,1,0)),front.clone().add(V3(0,1,0)))&&[outside,front].every(q=>!W.solid(q.x,q.y+.9,q.z,.36,.85).length&&Math.abs(W.groundAt(q.x,q.y+.1,q.z)-q.y)<.55));
let opened=null,dialogue=null;const h=initPortalPrototype(id=>opened=id,d=>dialogue=d);const entranceCount=G.handles.length;check('all 48 Halden shutters registered (33 retail, 7 lodging, 5 dispatch, 2 keys cut, 1 steam wash) plus one metropolitan dispatch portal and no permanent interior',h&&entranceCount===49&&!I.commerceInteriorView()&&!serviceInteriorView()&&M.merchant(PORTAL_SHOP)?.spot?.length===3);
const persistentRoots=W.roots.city.children.length, persistentRooms=I.roomList().length;
function locate(p){P.placePlayer(p.x,p.y,p.z,0);cam.position.copy(P.P.pos);}
function walk(to){
  const body=P.P.body,dist=Math.hypot(to.x-body.p.x,to.z-body.p.z),delta=V3(to.x-body.p.x,0,to.z-body.p.z).normalize().multiplyScalar(3);
  for(let n=0;n<Math.ceil(dist/.15);n++){body.v.copy(delta);W.moveBody(body,.05);P.P.pos.copy(body.p).add(V3(0,1.1,0));cam.position.copy(P.P.pos);}
  return Math.hypot(to.x-body.p.x,to.z-body.p.z)<.5&&Math.abs(to.y-body.p.y)<.55;
}
locate(outside);check('remote exterior handle cannot open the room',await h.f()===false&&!I.commerceInteriorView());
check('ordinary native movement reaches the solid exterior door',walk(front));
const entrance=P.interaction();check('ordinary player interaction selects actual exterior storefront',entrance?.t==='Enter Grease & Gasket');
check('existing native fade enters the actual furnished room',await entrance?.f()===true);
cam.position.copy(P.P.pos);I.updateInteriors(0);
const rm=I.commerceInteriorView();check('one transient room, two interior handles and local figure active',rm&&I.indoors()===rm&&rm.group.parent===W.roots.city&&rm.group.visible&&rm.rigs?.length===1&&G.handles.length===entranceCount+2&&I.roomList().length===persistentRooms+1);
check('shop interior cannot replace legacy Halden recovery place',G.places.length===1&&G.last==='halden'&&G.lastZone==='city');
const counter=rm.transientHandles.find(q=>q.label==='Talk to Nell Arven'),exit=rm.transientHandles.find(q=>/Out to/.test(q.label));
check('same lateral streamed parcel above original doorway',Math.floor(rm.x/320)===Math.floor(front.x/320)&&Math.floor(rm.z/320)===Math.floor(front.z/320));
check('real interior floor and kinematic route to merchant',W.groundAt(P.P.body.p.x,P.P.body.p.y+.1,P.P.body.p.z)===I.ALT&&walk(counter.pos));
const talk=P.interaction();check('ordinary physical interior interaction finds the named keeper',talk?.t==='Talk to Nell Arven');talk?.f();check('keeper greeting and shared commerce callback present',dialogue?.name==='Nell Arven');dialogue?.opts?.[0]?.f();check('opens only actual registered merchant',opened===PORTAL_SHOP);
const before=G.credits;const buy=C.buy(PORTAL_SHOP,'scrap',1);check('actual exact material purchase using shared economy',buy.ok&&G.cargo.scrap===1&&G.credits===before-buy.total);
const sold=C.sell(PORTAL_SHOP,{cargo:'scrap'},1);check('actual exact material sale',sold.ok&&!G.cargo.scrap&&G.credits===before-buy.total+sold.total);
const map=new Map(),disk=S.createSaves({ls:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},ships:{kestrel:1}});
check('format-2 save while inside contains only safe district recovery',disk.write(1,S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()})));
const read=disk.read(1);RPGUI.rpgFromSave(read.rpgx);C.clean(read.flags);
check('actual save/read retains merchant stock, sale and previous district',read.last==='halden'&&U.savedPlace(G.places,read.last,read.lastZone)===pl&&JSON.stringify(read.flags.merch[PORTAL_SHOP])===JSON.stringify(G.flags.merch[PORTAL_SHOP])&&read.credits===G.credits);
const geos=new Set();rm.group.traverse(m=>{if(m.isMesh&&!rm.rigs.some(r=>r.g===m||r.g.getObjectById(m.id)))geos.add(m.geometry);});let disposed=0;for(const g of geos)g.addEventListener('dispose',()=>disposed++);let textureDisposed=0;for(const q of rm.signs)q.material.map?.addEventListener('dispose',()=>textureDisposed++);
check('real kinematic route to native exit',walk(exit.pos));const out=P.interaction();check('ordinary player action selects physical native exit',/Out to/.test(out?.t));check('native fade returns to exact authored exterior',await out?.f()===true&&Math.hypot(P.P.pos.x-front.x,P.P.pos.z-front.z)<.05);
check('departure disposes all owned geometry and sign texture, removes room/handles',I.commerceInteriorView()===null&&I.indoors()===null&&I.roomList().length===persistentRooms&&W.roots.city.children.length===persistentRoots&&G.handles.length===entranceCount&&disposed===geos.size&&textureDisposed===rm.signs.length);
const outsidePos=P.P.pos.clone();P.P.pos.copy(rm.spots.spawn);check('no stale interior handle or collision provider remains even at former room altitude',!G.handles.includes(counter)&&!G.handles.includes(exit)&&!W.solid(rm.x,rm.y+1,rm.z-6.5,2,.8).length&&W.groundAt(rm.x,rm.y+.1,rm.z)<rm.y-100);P.P.pos.copy(outsidePos);
opened=null;dialogue?.opts?.[0]?.f();check('stale dialogue cannot open merchant after exit',opened===null);
check('reopen recreates bounded native room',await h.f()===true&&I.commerceInteriorView()!==rm&&G.handles.length===entranceCount+2);
locate(front);I.updateInteriors(.016);check('forced recovery/departure releases transient room, props, handles',!I.commerceInteriorView()&&G.handles.length===entranceCount&&W.roots.city.children.length===persistentRoots);
const pending=h.f();ui.fade(false,0);check('cancelled transition cannot retain room or handles',await pending===false&&!I.commerceInteriorView()&&G.handles.length===entranceCount&&W.roots.city.children.length===persistentRoots);

let visited=0,missing=0;
for(const site of sites){
  const id=portalShopId(site),m=M.merchant(id),front=asV(site.front),outer=asV(site.outer);
  if(SERVICE_SHUTTERS.includes(site.label)){missing++;check('unimplemented service remains correctly unadvertised '+site.label+' '+id,!m&&!G.handles.some(q=>q.pos?.distanceTo(front)<.01));continue;}
  if(id===PORTAL_SHOP||site.label==='NIGHT BUNKS'||site.label==='PELL FREIGHT'||site.label==='KEYS CUT'||site.label==='STEAM WASH')continue;
  const h=G.handles.find(q=>q.pos?.distanceTo(front)<.01);
  locate(outer);check('actual exterior collision route to '+m?.name,!!h&&walk(front));
  const use=P.interaction();check('ordinary player chooses named entrance '+id,use?.t===h?.label);
  const ok=await use?.f();check('native fade opens exactly one room '+id,ok===true&&I.commerceInteriorView()?.def.vendor===id&&G.handles.length===entranceCount+2);
  if(!ok)continue;
  const rm=I.commerceInteriorView();cam.position.copy(P.P.pos);I.updateInteriors(0);
  const counter=rm.transientHandles.find(q=>q.label==='Talk to '+m.keeper),exit=rm.transientHandles.find(q=>/Out to/.test(q.label));
  check('actual room floor and counter movement '+id,walk(counter.pos));opened=null;const talk=P.interaction();talk?.f();dialogue?.opts?.[0]?.f();
  check('actual keeper opens only correct merchant '+id,opened===id);
  const sku=m.stock[0][0],before=G.credits,buy=C.buy(id,sku,1);check('shared purchase '+id,buy.ok&&G.credits===before-buy.total);
  const offer=C.offers(id).find(o=>o.id===sku&&o.ok);const sold=offer&&C.sell(id,offer.ref,1);
  check('shared sale '+id,sold?.ok&&G.credits===before-buy.total+sold.total);
  if (site.label==='CELLS CHARGED') {
    const cr=G.credits, priorL=G.cargo.lumen||0, priorC=G.cargo.coolant||0, prior=R.itemCount('shield_cell');
    G.cargo.lumen=1;G.cargo.coolant=1;
    talk?.f();const service=dialogue.opts.find(o=>o.t==='Cell charging service');
    check('real cell charging service alongside wares '+id,!!service&&service.f()===true);
    const charge=dialogue.opts[0],cost=R.craftCost('cells',m.mul);
    check('existing exact shield-cell recipe '+id,!charge.off&&charge.f()===true&&G.credits===cr-cost&&!G.cargo.lumen&&!G.cargo.coolant&&R.itemCount('shield_cell')===prior+1);
    check('stale quote cannot repeat '+id,charge.f()===false&&G.credits===cr-cost&&R.itemCount('shield_cell')===prior+1);
    talk?.f();dialogue.opts.find(o=>o.t==='Cell charging service').f();
    check('missing materials refuses without mutation '+id,dialogue.opts[0].off&&dialogue.opts[0].f()===false&&G.credits===cr-cost);
    check('ordinary Format-2 crafted item and credits persist '+id,disk.write(1,S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()})));
    const saved=disk.read(1);RPGUI.rpgFromSave(saved.rpgx);
    check('native replay preserves paid cell count and cargo '+id,saved.credits===cr-cost&&R.itemCount('shield_cell')===prior+1&&!saved.cargo.lumen&&!saved.cargo.coolant);
    if(priorL)G.cargo.lumen=priorL; if(priorC)G.cargo.coolant=priorC;
  }
  if (site.label==='STITCH & PATCH') {
    const priorCargo={...G.cargo},priorCredits=G.credits,priorWardrobe=JSON.parse(JSON.stringify(RPGUI.rpgToSave()));
    const garment=R.give('work_coat'),uid=garment.uid;R.equip(uid,'coat');G.cargo.scrap=20;
    const cr=G.credits,qty=G.cargo.scrap,quality=R.itemQuality(garment),quote=R.equipmentQuote(uid,'upgrade');
    talk?.f();const service=dialogue.opts.find(o=>o.t==='Coat and boots alterations');
    check('real alteration alongside wares '+id,!!service&&service.f()===true);
    const alter=dialogue.opts[0];
    check('exact existing owned garment quote '+id,quote.ok&&!alter.off&&alter.f()===true&&G.credits===cr-quote.cost&&G.cargo.scrap===qty-quote.scrap&&R.equippedItem('coat').uid===uid&&R.itemQuality(R.equippedItem('coat'))===quote.quality&&R.itemQuality(garment)!==quality);
    check('stale quote cannot make another alteration '+id,alter.f()===false&&G.credits===cr-quote.cost);
    check('Format-2 alteration saved '+id,disk.write(1,S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()})));
    const saved=disk.read(1);RPGUI.rpgFromSave(saved.rpgx);check('saved same UID and improved stats '+id,R.equippedItem('coat').uid===uid&&R.itemQuality(R.equippedItem('coat'))===quote.quality&&saved.credits===cr-quote.cost&&saved.cargo.scrap===qty-quote.scrap);
    // Independent fixture must not fill the hold before the original retail route.
    G.cargo=priorCargo;G.credits=priorCredits;RPGUI.rpgFromSave(priorWardrobe);
  }
  check('actual exit movement and fade releases transient room '+id,walk(exit.pos)&&await P.interaction()?.f()===true&&!I.commerceInteriorView()&&I.roomList().length===persistentRooms&&G.handles.length===entranceCount&&W.roots.city.children.length===persistentRoots);
  visited++;
}
check('all 32 additional eligible retail shutters visited, all 48 placed shutters accounted for',visited===32&&missing===0);
const ids=sites.filter(s=>!SERVICE_SHUTTERS.includes(s.label)&&s.label!=='NIGHT BUNKS'&&s.label!=='PELL FREIGHT'&&s.label!=='KEYS CUT'&&s.label!=='STEAM WASH').map(portalShopId);
check('repeat storefront initialization creates no duplicate handles',initPortalPrototype(()=>{},()=>{})===h&&G.handles.length===entranceCount);
check('every eligible outlet has its own stable unique merchant and keeper',new Set(ids).size===33&&new Set(ids.map(id=>M.merchant(id)?.keeper)).size===33);
check('halden portal keepers do not collide with prologue Mara/Ivo names',ids.every(id=>!/^(Mara|Ivo) /.test(M.merchant(id)?.keeper||'')));
const records=JSON.stringify(Object.fromEntries(ids.map(id=>[id,G.flags.merch?.[id]])));
check('persisted merchant stock records for all visited outlets',ids.every(id=>G.flags.merch?.[id]));
check('all actual transactions write to the ordinary format-2 save',disk.write(1,S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()})));
const finalRead=disk.read(1);RPGUI.rpgFromSave(finalRead.rpgx);C.clean(finalRead.flags);
check('ordinary save/read and cleanup retain all 33 shops receipts independently',JSON.stringify(Object.fromEntries(ids.map(id=>[id,finalRead.flags.merch?.[id]])))===records&&finalRead.credits===G.credits&&finalRead.last==='halden');

// A lodging session is not a merchant or a fake house. Existing game-credit
// payment, health API and snapshot persist the service without new authority.
let paid=0,saveCalls=0,lodgings=0;
const saveSnapshot=()=>S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,t:env.t,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()});
G.api={heal:n=>{P.P.hp=Math.min(P.P.maxHp,P.P.hp+n);},save(){saveCalls++;check('paid rest writes normal format-2 slot',disk.write(1,saveSnapshot()));}};
for(const site of sites.filter(s=>s.label==='NIGHT BUNKS')){
  const id=portalShopId(site),front=asV(site.front),outer=asV(site.outer),entrance=G.handles.find(q=>q.pos?.distanceTo(front)<.01);
  check('lodging has native doorway, not a fake merchant '+id,!!entrance&&!M.merchant(id));
  locate(outer);check('actual walk to lodging shutter '+id,walk(front)&&P.interaction()?.t===entrance.label);
  if(!lodgings){G.heat=1;check('lodging entry refuses wanted player',await entrance.f()===false&&!I.commerceInteriorView());G.heat=0;}
  check('ordinary fade enters furnished lodging '+id,await P.interaction()?.f()===true);
  cam.position.copy(P.P.pos);I.updateInteriors(0);
  const rm=I.commerceInteriorView(),attendant=rm.transientHandles.find(q=>q.label.startsWith('Talk to ')),bed=rm.transientHandles.find(q=>q.label==='Rest in a bunk'),exit=rm.transientHandles.find(q=>/Out to/.test(q.label));
  check('lodging room one active native clerk, three handles and no recovery change '+id,rm.kind==='lodging'&&rm.def.vendor===null&&rm.rigs.length===1&&G.handles.length===entranceCount+3&&I.roomList().length===persistentRooms+1&&G.last==='halden');
  check('at least four native physical bed colliders '+id,[[-4,-2],[4,-2],[-4,1.4],[4,1.4]].every(([x,z])=>W.solid(rm.x+x,rm.y+.3,rm.z+z,.25,.25).length));
  check('ordinary walk to actual attendant '+id,walk(attendant.pos)&&P.interaction()?.t===attendant.label);
  P.interaction()?.f();check('attendant accurately explains paid rest and no house privileges '+id,dialogue?.text.includes(String(NIGHT_BUNK_PRICE))&&dialogue.text.includes('No ownership'));
  check('ordinary walk to physical bunk '+id,walk(bed.pos)&&P.interaction()?.t==='Rest in a bunk');
  P.P.hp=8;P.P.focus=4;P.P.charges=0;env.t=.4;
  if(!lodgings){
    const credits=G.credits;
    G.credits=NIGHT_BUNK_PRICE-1;P.interaction()?.f();check('unaffordable service disabled and refuses stale call',dialogue.opts[0].off&&await dialogue.opts[0].f()===false&&G.credits===NIGHT_BUNK_PRICE-1&&P.P.hp===8);G.credits=credits;
    P.interaction()?.f();const canceled=dialogue.opts[0].f();ui.fade(false,0);check('cancelled rest does not charge or heal',await canceled===false&&G.credits===credits&&P.P.hp===8);
  }
  P.interaction()?.f();const pay=dialogue.opts[0].f,before=G.credits;
  check('confirmed paid rest restores existing recovery resources '+id,await pay()===true&&G.credits===before-NIGHT_BUNK_PRICE&&P.P.hp===P.P.maxHp&&P.P.focus===P.P.focusMax&&P.P.charges===(P.P.chargeMax??3)&&env.t===.8);paid+=NIGHT_BUNK_PRICE;
  check('duplicate callback cannot debit again '+id,await pay()===false&&G.credits===before-NIGHT_BUNK_PRICE);
  const slot=disk.read(1);check('actual disk save credits, time and original district recovery '+id,slot.credits===G.credits&&slot.t===.8&&slot.last==='halden'&&slot.lastZone==='city'&&!slot.flags.homes?.own?.includes(id));
  const geos=new Set();rm.group.traverse(m=>{if(m.isMesh&&!rm.rigs.some(r=>r.g===m||r.g.getObjectById(m.id)))geos.add(m.geometry);});let released=0;for(const g of geos)g.addEventListener('dispose',()=>released++);
  P.interaction()?.f();const unused=dialogue.opts[0].f;
  check('actual walk and native exit returns same shutter '+id,walk(exit.pos)&&await P.interaction()?.f()===true&&Math.hypot(P.P.pos.x-front.x,P.P.pos.z-front.z)<.05);
  check('room and all transient handles/geometry released '+id,!I.commerceInteriorView()&&I.roomList().length===persistentRooms&&G.handles.length===entranceCount&&W.roots.city.children.length===persistentRoots&&released===geos.size);
  check('unused stale callback cannot charge after departure '+id,await unused()===false&&G.credits===before-NIGHT_BUNK_PRICE);
  lodgings++;
}
check('all seven true Night Bunks locations work and paid exactly once per confirmed rest',lodgings===7&&saveCalls===7&&paid===7*NIGHT_BUNK_PRICE);

// Actual native entry/reception/exit for all five freight offices. The
// mission-engine fixture supplies the existing district-arrival signal
// after leaving the physical office; no synthetic inventory or payout.
const {missions}=await import('../js/missions.js'),F=await import('../js/factions.js');
let arrived=null,dispatches=0;G.story=99;G.rep=0;
const centres=new Map(DISTRICTS.map(q=>[q.id,{...q,pos:V3((q.cx+.5)*320,q.y,(q.cz+.5)*320),zone:'city'}]));
G.api=new Proxy({playerPos:()=>P.P.pos.clone(),onFoot:()=>true,dockedAt:()=>arrived,place:id=>centres.get(id),capital:()=>null,radio:noop,save(){disk.write(1,{...saveSnapshot(),job:missions.jobState()});}},{get:(t,k)=>k in t?t[k]:()=>null});
ui.choose=o=>{dialogue=o;};ui.isOpen=()=>false;
missions.start(0);const idAt=marker=>[...centres].find(([id,q])=>q.pos.distanceTo(marker?.pos||V3())<.01)?.[0];
{
  const ad=DISTRICTS.find(d=>d.id==='anchorage'),ab=buildDistrict(ad,{surfaceRoads:true}),apl={...ad,...ab,zone:'city',x:(ad.cx+.5)*320,z:(ad.cz+.5)*320};
  G.places.push(apl);W.roots.city.add(apl.group);W.addProvider('city',(_x,_z,_r,out)=>out.push(...apl.boxes));MF.ensureFabric();
}
for(const site of [...sites.filter(s=>s.label==='PELL FREIGHT'),...METROPOLITAN_PORTALS]){
  const id=portalShopId(site),front=asV(site.front),outer=asV(site.outer),entrance=G.handles.find(q=>q.pos?.distanceTo(front)<.01);
  G.last=site.place||'halden';G.lastZone='city';
  check('dispatcher native doorway, no false merchant '+id,!!entrance&&!M.merchant(id));
  locate(outer);check('actual walk reaches dispatch shutter '+id,walk(front));
  check('ordinary interaction selects dispatch shutter '+id,P.interaction()?.t===entrance.label);
  check('ordinary fade enters furnished dispatch office '+id,await P.interaction()?.f()===true);
  cam.position.copy(P.P.pos);I.updateInteriors(0);
  let rm=I.commerceInteriorView(),desk=rm.transientHandles.find(q=>q.label.startsWith('Talk to ')),exit=rm.transientHandles.find(q=>/Out to/.test(q.label));
  check('exact one office, receptionist and two native handles '+id,rm.kind==='dispatch'&&rm.def.vendor===null&&rm.rigs.length===1&&G.handles.length===entranceCount+2&&G.last===(site.place||'halden'));
  check('physical dispatch desk collider and four crate colliders '+id,[[0,-3.4],[-5,-3],[5,-3],[-5,1.4],[5,1.4]].every(([x,z])=>W.solid(rm.x+x,rm.y+.3,rm.z+z,.25,.25).length));
  check('ordinary walk to named dispatcher '+id,walk(desk.pos)&&P.interaction()?.t===desk.label);
  const before=G.credits,cargo0=JSON.stringify(G.cargo);P.interaction()?.f();
  check('actual dispatcher offers existing district courier quote '+id,dialogue?.opts?.some(o=>o.t==='Take the job')&&/Carry .* from .* to .* It pays \d+\./.test(dialogue.text));
  if(!dispatches){
    const stale=dialogue.opts.find(o=>o.t==='Take the job').f;
    check('leave without accepting via actual native door',walk(exit.pos)&&await P.interaction()?.f()===true&&!I.commerceInteriorView());
    stale();check('stale quote after leaving cannot create job or payment',!missions.jobTitle()&&G.credits===before);
    check('reopen native dispatcher after declining quote',await entrance.f()===true);
    cam.position.copy(P.P.pos);I.updateInteriors(0);
    rm=I.commerceInteriorView();desk=rm.transientHandles.find(q=>q.label.startsWith('Talk to '));exit=rm.transientHandles.find(q=>/Out to/.test(q.label));
    check('ordinary walk to reopened counter',walk(desk.pos));P.interaction()?.f();
  }
  const quote=+dialogue.text.match(/It pays (\d+)\./)?.[1],take=dialogue.opts.find(o=>o.t==='Take the job').f;
  take();const accepted=missions.jobState(),initial=missions.jobObjective()?.text;
  check('actual quoted job accepted once, no advance payment or cargo invention '+id,missions.jobTitle()==='Courier run'&&accepted.kind==='courier'&&accepted.reward===quote&&G.credits===before&&JSON.stringify(G.cargo)===cargo0);
  check('ordinary on-accept format-2 slot contains exact quote and seed '+id,JSON.stringify(disk.read(1).job)===JSON.stringify(accepted));
  take();P.interaction()?.f();check('busy dispatcher cannot replace active contract '+id,JSON.stringify(missions.jobState())===JSON.stringify(accepted)&&dialogue.text.includes('on the clock')&&!dialogue.opts.some(o=>o.t==='Take the job'));
  check('leave office normally with accepted courier assignment '+id,walk(exit.pos)&&await P.interaction()?.f()===true&&!I.commerceInteriorView()&&G.handles.length===entranceCount&&I.roomList().length===persistentRooms);
  const pickup=idAt(missions.markers().find(m=>m.kind==='job'));check('real job names authored pickup district '+id,!!pickup);
  // The real job engine receives the same authored dockedAt event the
  // game normally supplies on district arrival. This is not a flight test.
  arrived=pickup;missions.update(.1);const delivery=idAt(missions.markers().find(m=>m.kind==='job'));
  check('real first district arrival advances to different delivery district '+id,!!delivery&&pickup!==delivery&&missions.jobObjective()?.text.startsWith('Deliver')&&JSON.stringify(G.cargo)===cargo0);
  if(!dispatches){
    G.api.save();const saved=disk.read(1);check('existing courier delivery interruption intentionally rewinds to pickup',saved.job.i===0&&saved.job.reward===quote);
    arrived=null;missions.start(0,saved);
    check('ordinary resume recreates same quoted courier seed/reward and pickup stage',JSON.stringify(missions.jobState())===JSON.stringify(accepted)&&missions.jobObjective()?.text===initial&&idAt(missions.markers().find(m=>m.kind==='job'))===pickup);
    arrived=pickup;missions.update(.1);check('pickup after reload returns to identical delivery district',idAt(missions.markers().find(m=>m.kind==='job'))===delivery);
  }
  const bonus=accepted.free?F.jobBonus(quote):0,tip=G.flags.tip?Math.round(quote*.05):0;
  // Original courier jobs also grant bounded salvage scrap on completion.
  // Check that existing reward contract, not an invented freight payload.
  const hold=JSON.parse(cargo0),loot=R.JOBLOOT.courier.scrap*R.stat('lootMul',1),room=Math.max(0,R.cargoRoom());
  arrived=delivery;missions.update(.1);const paidBalance=G.credits,paidCargo=JSON.stringify(G.cargo);
  const scrap=(G.cargo.scrap||0)-(hold.scrap||0),otherKeys=new Set([...Object.keys(hold),...Object.keys(G.cargo)]);
  otherKeys.delete('scrap');
  check('existing mission engine pays exact quoted reward, governed bonus and native scrap only at completion '+id,!missions.jobTitle()&&paidBalance===before+quote+bonus+tip&&scrap>=Math.min(room,Math.floor(loot))&&scrap<=Math.min(room,Math.ceil(loot))&&[...otherKeys].every(k=>G.cargo[k]===hold[k]));
  missions.update(.1);take();check('no duplicate reward or stale reacceptance after completion '+id,G.credits===paidBalance&&JSON.stringify(G.cargo)===paidCargo&&!missions.jobTitle()&&!disk.read(1).job);
  arrived=null;dispatches++;
}
check('all six authentic dispatch offices operate, no temporary room retained',dispatches===6&&G.handles.length===entranceCount&&!I.commerceInteriorView());

// Genuine Keys Cut locksmith workshops (2 sites) and Steam Wash hall (1 site):
// custom packed transient rooms, real state effects, Format-2 persistence and
// complete disposal. Old saves without haldenServices gain no new fields.
G.api={heal:n=>{P.P.hp=Math.min(P.P.maxHp,P.P.hp+n);},save(){disk.write(1,saveSnapshot());}};
// The earlier metropolitan dispatch fixture mounted another authentic city parcel.
// Use its now-stable scene baseline and restore ordinary Halden recovery.
G.last='halden';G.lastZone='city';
const serviceRoots=W.roots.city.children.length;
R.takeItem('chit',R.itemCount('chit'));
check('old save without haldenServices gains no spurious service fields',!G.flags.haldenServices&&cleanHaldenServices(undefined)===null);
let keySitesVisited=0;const keyBenchX=[];
for(const site of sites.filter(s=>s.label==='KEYS CUT')){
  const id=portalShopId(site),front=asV(site.front),outer=asV(site.outer),entrance=G.handles.find(q=>q.pos?.distanceTo(front)<.01);
  check('keys cut has native doorway, not a fake merchant '+id,!!entrance&&!M.merchant(id));
  locate(outer);check('remote keys cut handle refused '+id,await entrance.f()===false&&!serviceInteriorView());
  check('actual walk to keys cut shutter '+id,walk(front)&&P.interaction()?.t===entrance.label);
  if(!keySitesVisited){
    G.heat=1;check('keys cut refuses wanted player',await entrance.f()===false&&!serviceInteriorView());G.heat=0;
    const cancelled=entrance.f();const waiting=I.commerceInteriorView();
    I.updateInteriors(.016);
    check('service entry remains pending through an ordinary frame and shares commerce authority',waiting?.pending===true&&waiting===serviceInteriorView()&&!waiting.disposed);
    check('second entry cannot mount another commerce room',await entrance.f()===false&&I.commerceInteriorView()===waiting);
    ui.fade(false,0);
    check('cancelled keys cut fade retains no room or handles',await cancelled===false&&!serviceInteriorView()&&I.roomList().length===persistentRooms&&G.handles.length===entranceCount&&W.roots.city.children.length===serviceRoots);
  }
  check('ordinary fade enters locksmith workshop '+id,await P.interaction()?.f()===true);
  cam.position.copy(P.P.pos);I.updateInteriors(0);
  const rm=serviceInteriorView(),counter=rm.transientHandles.find(q=>q.label.startsWith('Talk to ')),bench=rm.transientHandles.find(q=>q.label==='Use key-cutting lathe'),exit=rm.transientHandles.find(q=>/Out to/.test(q.label));
  keyBenchX.push(bench.pos.x-rm.x);
  check('active service room equals the shared commerce room '+id,rm===I.commerceInteriorView()&&I.indoors()===rm);
  check('locksmith room has one clerk, three handles and collidable lathe '+id,rm.kind==='locksmith'&&rm.def.vendor===null&&rm.rigs.length===1&&G.handles.length===entranceCount+3&&I.roomList().length===persistentRooms+1&&G.last==='halden'&&!!W.solid(rm.x+(bench.pos.x>rm.x?5.3:-5.3),rm.y+.4,rm.z+.8,.25,.25).length);
  check('ordinary walk to locksmith lathe '+id,walk(bench.pos)&&P.interaction()?.t==='Use key-cutting lathe');
  P.interaction()?.f();check('lathe dialogue offers real locksmith services '+id,dialogue?.name==='Key-cutting lathe'&&dialogue?.opts?.length===4);
  if(!keySitesVisited){
    const loot0=R.stat('lootMul',1),cr0=G.credits;
    check('cut spare Halden passkey updates credits, stat and save '+id,dialogue.opts[0].f()===true&&G.credits===cr0-SPARE_KEY_PRICE&&Math.abs(R.stat('lootMul',1)-(loot0+.1))<1e-6&&haldenServiceStatus().spareKey);
    P.interaction()?.f();check('spare passkey cannot be double-charged '+id,dialogue.opts[0].off===true&&dialogue.opts[0].f()===false&&G.credits===cr0-SPARE_KEY_PRICE);
    check('fit master tumbler kit stacks real latch bonus '+id,dialogue.opts[1].f()===true&&G.credits===cr0-SPARE_KEY_PRICE-TUMBLER_KIT_PRICE&&Math.abs(R.stat('lootMul',1)-(loot0+.25))<1e-6&&haldenServiceStatus().lockKitLeft>500);
    P.interaction()?.f();check('fresh tumbler kit refuses duplicate fee '+id,dialogue.opts[1].off===true&&dialogue.opts[1].f()===false);
    check('unseal chit unavailable when none held '+id,dialogue.opts[2].off===true&&dialogue.opts[2].f()===false);
    R.addItem('chit',1);P.interaction()?.f();
    const crBeforeChit=G.credits;
    G.credits=CHIT_BENCH_FEE-1;check('unseal chit rejects an unaffordable bench fee '+id,dialogue.opts[2].f()===false&&R.itemCount('chit')===1&&G.credits===CHIT_BENCH_FEE-1);G.credits=crBeforeChit;
    check('unseal chit charges fee, consumes chit and pays net value '+id,dialogue.opts[2].off===false&&dialogue.opts[2].f()===true&&R.itemCount('chit')===0&&G.credits===crBeforeChit-CHIT_BENCH_FEE+CHIT_GROSS_PAY&&G.credits===crBeforeChit+CHIT_NET_PAY);
    G.api.save();const saved=disk.read(1);
    check('format-2 save preserves haldenServices without changing district recovery '+id,saved.last==='halden'&&saved.lastZone==='city'&&saved.flags.haldenServices?.spareKey===1&&saved.flags.haldenServices?.lockKitUntil>0);
  }else{
    check('second keys cut shop shares persistent keyring state cleanly '+id,walk(counter.pos)&&P.interaction()?.t===counter.label&&(P.interaction()?.f(),dialogue?.opts?.[0]?.off===true));
  }
  const geos=new Set();rm.group.traverse(m=>{if(m.isMesh&&!rm.rigs.some(r=>r.g===m||r.g.getObjectById(m.id)))geos.add(m.geometry);});let released=0;for(const g of geos)g.addEventListener('dispose',()=>released++);
  P.interaction()?.f();const stale=dialogue.opts[1].f;
  check('ordinary exit returns to exact keys cut shutter '+id,walk(exit.pos)&&await P.interaction()?.f()===true&&Math.hypot(P.P.pos.x-front.x,P.P.pos.z-front.z)<.05);
  check('keys cut departure disposes room, geometry and handles '+id,!serviceInteriorView()&&!I.commerceInteriorView()&&!I.indoors()&&I.roomList().length===persistentRooms&&G.handles.length===entranceCount&&W.roots.city.children.length===serviceRoots&&released===geos.size);
  check('stale keys cut callback rejected after departure '+id,stale()===false);
  if(!keySitesVisited){
    check('reenter creates a new shared commerce room at the same shutter',await entrance.f()===true&&serviceInteriorView()!==rm&&serviceInteriorView()===I.commerceInteriorView());
    const reentered=serviceInteriorView();
    check('normal walk from new service room to shared exit',walk(reentered.spots.exit)&&await P.interaction()?.f()===true&&!I.commerceInteriorView()&&!I.indoors()&&W.roots.city.children.length===serviceRoots&&G.handles.length===entranceCount);
  }
  keySitesVisited++;
}
check('both keys cut sites functional with varied lathe placement',keySitesVisited===2&&keyBenchX[0]*keyBenchX[1]<0);

let washSitesVisited=0;
for(const site of sites.filter(s=>s.label==='STEAM WASH')){
  const id=portalShopId(site),front=asV(site.front),outer=asV(site.outer),entrance=G.handles.find(q=>q.pos?.distanceTo(front)<.01);
  check('steam wash has native doorway, not a fake merchant '+id,!!entrance&&!M.merchant(id));
  locate(outer);check('actual walk to steam wash shutter '+id,walk(front)&&P.interaction()?.t===entrance.label);
  G.heat=1;check('steam wash refuses wanted player',await entrance.f()===false&&!serviceInteriorView());G.heat=0;
  check('ordinary fade enters steam wash hall '+id,await P.interaction()?.f()===true);
  cam.position.copy(P.P.pos);I.updateInteriors(0);
  const rm=serviceInteriorView(),counter=rm.transientHandles.find(q=>q.label.startsWith('Talk to ')),press=rm.transientHandles.find(q=>q.label==='Use steam press'),exit=rm.transientHandles.find(q=>/Out to/.test(q.label));
  check('steam wash room has boilers, vats, press colliders and three handles '+id,rm.kind==='wash'&&rm.def.vendor===null&&rm.rigs.length===1&&G.handles.length===entranceCount+3&&I.roomList().length===persistentRooms+1&&!!W.solid(rm.x-5.8,rm.y+.4,rm.z+.8,.25,.25).length&&!!W.solid(rm.x+5.8,rm.y+.4,rm.z+.8,.25,.25).length);
  check('ordinary walk to steam wash counter and press '+id,walk(counter.pos)&&P.interaction()?.t===counter.label&&walk(press.pos)&&P.interaction()?.t==='Use steam press');
  P.P.hp=50;P.P.energy=.6;P.P.hot=true;
  const regen0=R.stat('hpRegen',14),dash0=R.stat('dashCooldown',1.1),dmg0=R.stat('dmgTaken',1),cr0=G.credits;
  P.interaction()?.f();
  check('steam wash tier 1 heals, clears fouling and applies timed press '+id,await dialogue.opts[0].f()===true&&G.credits===cr0-STEAM_WASH_PRICE&&P.P.hp===75&&P.P.energy===0&&P.P.hot===false&&Math.abs(R.stat('hpRegen',14)-(regen0+4))<1e-6&&R.stat('dashCooldown',1.1)<dash0);
  P.interaction()?.f();
  check('deep decon tier 2 upgrades seal and stats '+id,await dialogue.opts[1].f()===true&&G.credits===cr0-STEAM_WASH_PRICE-DEEP_DECON_PRICE&&P.P.hp===P.P.maxHp&&Math.abs(R.stat('hpRegen',14)-(regen0+5))<1e-6&&R.stat('dmgTaken',1)<dmg0&&haldenServiceStatus().washTier===2);
  P.interaction()?.f();check('fresh tier 2 wash blocks redundant charge '+id,dialogue.opts[0].off===true&&dialogue.opts[1].off===true&&await dialogue.opts[1].f()===false);
  const premiumUntil=G.flags.haldenServices.washUntil;
  (G.flags.econ||={}).clock=premiumUntil-120;P.P.hp=40;P.P.energy=.3;
  P.interaction()?.f();const crBeforeBasic=G.credits;
  check('basic wash heals without extending a still-active premium seal '+id,await dialogue.opts[0].f()===true&&G.credits===crBeforeBasic-STEAM_WASH_PRICE&&P.P.hp===65&&G.flags.haldenServices.washTier===2&&G.flags.haldenServices.washUntil===premiumUntil);
  G.api.save();const saved=disk.read(1);
  check('format-2 save preserves steam wash state and recovery '+id,saved.last==='halden'&&saved.flags.haldenServices?.washTier===2&&saved.flags.haldenServices?.washUntil>0);
  const geos=new Set();rm.group.traverse(m=>{if(m.isMesh&&!rm.rigs.some(r=>r.g===m||r.g.getObjectById(m.id)))geos.add(m.geometry);});let released=0;for(const g of geos)g.addEventListener('dispose',()=>released++);
  P.interaction()?.f();const stale=dialogue.opts[0].f;
  check('ordinary exit returns to steam wash shutter '+id,walk(exit.pos)&&await P.interaction()?.f()===true&&Math.hypot(P.P.pos.x-front.x,P.P.pos.z-front.z)<.05);
  check('steam wash departure disposes room, geometry and handles '+id,!serviceInteriorView()&&!I.commerceInteriorView()&&!I.indoors()&&I.roomList().length===persistentRooms&&G.handles.length===entranceCount&&W.roots.city.children.length===serviceRoots&&released===geos.size);
  check('stale steam wash callback rejected after departure '+id,await stale()===false);
  washSitesVisited++;
}
check('steam wash site verified end to end',washSitesVisited===1);

// All ten actual Concord corner-store shells, after the unchanged Halden
// fixture. The real Concord road floor/provider and native position chooser
// remain authoritative. No extra permanent collision or asset lease.
const Rows=await import('../js/concord-rows.js'),Network=await import('../js/surface-network.js');
const rows=Rows.buildConcordRows();
G.places.push(...rows);Network.ensureSurfaceRoads();
const centralIds=rows.map(p=>Rows.rowsShop(p.id).id),centralBefore=JSON.stringify(centralIds.map(id=>M.merchant(id)));
check('each actual Concord row has two explicit native kiosk anchors',rows.length===5&&rows.every(p=>p.nativeKiosks?.length===2));
const staticLayout=I.layout(Object.fromEntries(DISTRICTS.map(d=>[d.id,[(d.cx+.5)*320,(d.cz+.5)*320]])));
check('all ten native kiosks safely separated from all reserved city room slots',rows.every(p=>p.nativeKiosks.every(s=>staticLayout.every(r=>Math.abs(r.x-s.front.x)>40||Math.abs(r.z-s.front.z)>40))));
initPortalPrototype(id=>opened=id,d=>dialogue=d);
const kioskCount=G.handles.length;check('ten Concord entrances, existing Halden and metropolitan portals preserved',kioskCount===entranceCount+10&&G.handles.filter(q=>q.label.startsWith('Enter Kettle Row')).length===2);
const rootsBefore=W.roots.city.children.length,roomsBefore=I.roomList().length,idsByRow={
  'rows-tally':{west:'s_rows_tally_buns',east:'s_rows_tally_pantry'},
  'rows-kettle':{west:'s_rows_kettle_bakery',east:'s_rows_kettle_tea'},
  'rows-rivet':{west:'s_rows_rivet_salvage',east:'s_rows_rivet_supply'},
  'rows-lamp':{west:'s_rows_lamp_workwear',east:'s_rows_lamp_outfitter'},
  'rows-paper':{west:'s_rows_paper_lunch',east:'s_rows_paper_travel'}
};
const kioskIds=Object.values(idsByRow).flatMap(row=>Object.values(row));
check('ten distinct merchant IDs, keeper names and inventory assortments',new Set(kioskIds).size===10&&new Set(kioskIds.map(id=>M.merchant(id)?.keeper)).size===10&&new Set(kioskIds.map(id=>M.merchant(id)?.stock.map(e=>e[0]).sort().join('|'))).size===10);
const oldBakery=M.merchant('s_rows_kettle_bakery'),oldTea=M.merchant('s_rows_kettle_tea');
check('released Kettle profiles preserve exact original stock, keeper, price and service',oldBakery.keeper==='Bren Hollin'&&oldBakery.mul===.98&&oldBakery.purse===350&&JSON.stringify(oldBakery.stock)===JSON.stringify([['steam_bun',8],['sunfruit',5],['glass_candy',5],['dock_stout',4]])&&oldTea.keeper==='Mina Serel'&&oldTea.mul===1.05&&oldTea.purse===350&&JSON.stringify(oldTea.stock)===JSON.stringify([['bitterleaf',8],['night_coffee',7],['culvert_tea',6],['compass_pie',4]])&&[oldBakery,oldTea].every(m=>m.spec==='food'&&m.place==='rows-kettle'&&m.services.join()==='food'));
let kiosks=0;
for(const row of rows)for(const site of row.nativeKiosks){
  const plan=Rows.PLANS.find(p=>p.n.id===row.id),id=idsByRow[row.id][site.side],m=M.merchant(id),front=asV(site.front),outer=asV(site.outer),model=plan.models.find(q=>q.id==='metro-corner-storefront'&&q.at[0]===site.front.x),h=G.handles.find(q=>q.pos?.distanceTo(front)<.01);
  check('actual original solid storefront model and linked local merchant '+id,!!model&&m?.place===row.id&&model.at[2]+Math.cos(model.ry)*4.15===front.z&&model.at[0]===front.x&&W.solid(model.at[0],front.y+1,model.at[2],.36,.85).length>0);
  check('native sloping street floor and unobstructed physical approach '+id,[outer,front].every(q=>Rows.rowsClear(q.x,q.z,.45)&&!W.solid(q.x,q.y+.9,q.z,.36,.85).length&&Math.abs(W.groundAt(q.x,q.y+.2,q.z)-q.y)<.15));
  const recovery=kiosks%2===0?row.id:'halden';G.last=recovery;G.lastZone='city';
  locate(outer);check('remote shop cannot be entered outside actual proximity '+id,await h.f()===false&&!I.commerceInteriorView());
  check('ordinary kinematic approach selects native corner kiosk door '+id,walk(front)&&P.interaction()?.t===h.label);
  check('native fade opens actually furnished local shop '+id,await P.interaction()?.f()===true);
  cam.position.copy(P.P.pos);I.updateInteriors(0);const rm=I.commerceInteriorView();
  check('one bounded room and accurate local home, unchanged save recovery '+id,rm.home===row.id&&rm.def.vendor===id&&rm.rigs.length===1&&I.roomList().length===roomsBefore+1&&G.handles.length===kioskCount+2&&G.last===recovery&&!G.places.includes(rm));
  const counter=rm.transientHandles.find(q=>q.label==='Talk to '+m.keeper),exit=rm.transientHandles.find(q=>q.label==='Out to '+row.name);
  check('native keeper and correctly named local row exit '+id,!!exit&&walk(counter.pos)&&P.interaction()?.t===counter.label);
  P.interaction()?.f();opened=null;dialogue.opts[0].f();
  check('ordinary keeper dialogue opens only exact new local merchant '+id,dialogue.name===m.keeper&&opened===id);
  const before=G.credits,sku=m.stock[0][0],buy=C.buy(id,sku,1),offer=C.offers(id).find(o=>o.id===sku&&o.ok),sale=offer&&C.sell(id,offer.ref,1);
  check('actual shared buy and sale, exact receipts '+id,buy.ok&&sale?.ok&&G.credits===before-buy.total+sale.total);
  check('ordinary format-2 save records exact local trade without overwriting recovery '+id,disk.write(1,saveSnapshot())&&disk.read(1).last===recovery&&U.savedPlace(G.places,disk.read(1).last,disk.read(1).lastZone)?.id===recovery&&JSON.stringify(disk.read(1).flags.merch[id])===JSON.stringify(G.flags.merch[id]));
  const restored=disk.read(1);C.clean(restored.flags);check('ordinary cleanup preserves exact separate local receipt '+id,JSON.stringify(restored.flags.merch[id])===JSON.stringify(G.flags.merch[id]));
  const geos=new Set();rm.group.traverse(m=>{if(m.isMesh&&!rm.rigs.some(r=>r.g===m||r.g.getObjectById(m.id)))geos.add(m.geometry);});let released=0;for(const g of geos)g.addEventListener('dispose',()=>released++);
  check('ordinary exit returns same sloping kiosk street '+id,walk(exit.pos)&&await P.interaction()?.f()===true&&Math.hypot(P.P.pos.x-front.x,P.P.pos.z-front.z)<.05&&Math.abs(P.P.body.p.y-front.y)<.15);
  check('release every private mesh and transient handle, no retained room '+id,!I.commerceInteriorView()&&I.roomList().length===roomsBefore&&G.handles.length===kioskCount&&W.roots.city.children.length===rootsBefore&&released===geos.size);
  opened=null;dialogue.opts[0].f();check('stale shop callback cannot open commerce after leaving '+id,opened===null);
  kiosks++;
}
check('all ten native kiosks have separate receipts; five original central counters unchanged',kiosks===10&&kioskIds.every(id=>G.flags.merch[id])&&JSON.stringify(centralIds.map(id=>M.merchant(id)))===centralBefore&&centralIds.every(id=>!G.flags.merch[id]));
process.exitCode=fail?1:0;
