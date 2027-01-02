// Node check of the interiors (no browser): rooms, collision, walk graphs, things to use, doors on a stand-in street, the indoor light
// hooks and the garrison's squads and roster. node tests/interiors.mjs   prints ok lines, FAIL lines, and exits 1 on any failure
import { register } from 'node:module';
import { createHash } from 'node:crypto';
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
const {G,V3,THREE}=await import('../js/core.js'), W=await import('../js/world.js'), {DISTRICTS,buildDistrict}=await import('../js/districts.js');
const R=await import('../js/rpg.js'), C=await import('../js/commerce.js'), M=await import('../js/merchants.js'), H=await import('../js/shop-accessibility.js');
// Exercise the actual storefront module wiring before invoking any service
// module directly; the lightweight callback bridge must initialize through
// this production import path without depending on isolated test imports.
await import('../js/storefronts.js');
const {haldenServiceApi}=await import('../js/halden-service-api.js');
for(const world of ['veyra','kharuun','elyndra','chandra','habes'])await import('../js/'+world+'.js');
let failures=0;const check=(name,condition)=>{console.log((condition?'ok ':'FAIL ')+name);if(!condition)failures++;};
check('production storefront import initializes all six service callbacks',['offerApparelAlteration','offerCellCharge','offerNightBunkRest','offerCourier','openKeysCutService','openSteamWashService'].every(key=>typeof haldenServiceApi[key]==='function'));
G.places=[];G.handles=[];G.zone='city';G.mode='foot';G.player={pos:V3(),alive:true};G.credits=20000;G.flags={};G.cargo={};G.mods=[];G.story=0;G.ship='kestrel';G.fleet={};R.rpgLoad(undefined);
for(const d of DISTRICTS.filter(d=>['halden','glass','canopy','sump','pier','anchorage','collegium','keelside'].includes(d.id))){
  const b=buildDistrict(d,{surfaceRoads:true});G.places.push({...d,...b,zone:'city'});
  W.addProvider('city',(_x,_z,_r,out)=>out.push(...b.boxes));
}
// Mount actual planetary geo and physics for the six existing mirrored
// Elyndra market counters; no stand-in floors or synthetic transaction state.
const {surfaceFor}=await import('../js/universe.js'), {buildElyndraScene}=await import('../js/elyndra-scene.js');
const e=surfaceFor('elyndra'),scene=buildElyndraScene();G.places.push(...e.regions());
const removeFloor=W.setFloor('elyndra',e.terrain),removeBoxes=W.addProvider('elyndra',(_x,_z,_r,out)=>out.push(...scene.boxes));
const open=[];let dialogue;H.initHallShops(id=>open.push(id),opts=>dialogue=opts);H.initHallShops(()=>{});
const shops=H.hallShopCoverage(),definitions=[...H.HALL_SHOPS,...H.PIER_SHOPS,...H.marketShopDefinitions(G.places)];check('all 101 native commerce merchants and handles registered exactly once', shops.length===101&&G.handles.length===101&&definitions.length===101);
const nativeDefinitions=M.merchants().filter(m=>definitions.some(d=>d.id===m.id));check('all new physical stores have distinct offered assortments and named keepers',new Set(nativeDefinitions.map(m=>m.stock.map(e=>e[0]).sort().join('|'))).size===101&&new Set(nativeDefinitions.map(m=>m.keeper)).size===101);
const haldenCounterFingerprint=definitions.filter(d=>d.place==='halden').map(d=>({id:d.id,keeper:d.keeper,spec:d.spec,mul:d.mul,stock:d.stock,buys:d.buys,services:d.services}));
const haldenCounterHash=createHash('sha256').update(JSON.stringify(haldenCounterFingerprint)).digest('hex');
check('exact 25 Halden counter identities, multipliers and inventories preserve the approved baseline except the two care-stock corrections','7855e90bd7bde190e32ec21635d7b5f690ba83fea4a58320dc3cb1fa9f7e127b'===haldenCounterHash);
// Exercise the actual render-time hook on native city store rigs, preserving
// the same color geometry/materials and every posed original shadow triangle.
const {prepareHaldenShadows}=await import('../js/crowd.js');
const shadowProxies=rig=>rig.children.filter(o=>o.name==='namedRigShadow');
const posed=(rig,sources)=>{
  rig.updateWorldMatrix(true,true);
  const inv=new THREE.Matrix4().copy(rig.matrixWorld).invert(),out=[];
  for(const m of sources){
    let show=true;for(let a=m;a!==rig;a=a.parent)if(!a.visible){show=false;break;}
    if(!show)continue;
    const transform=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld),v=V3(),a=m.geometry.attributes.position;
    for(let i=0;i<a.count;i++)out.push(...v.fromBufferAttribute(a,i).applyMatrix4(transform).toArray());
  }
  return Float32Array.from(out);
};
for(const id of ['s_market_glass_14_0','s_pier_hearth']){
  const row=shops.find(q=>q.id===id);
  G.zone='city';G.mode='foot';G.player.pos.copy(row.front);G.time=0;
  H.updateHallShops(G.player.pos,.016);
  const rig=W.roots.city.children.find(o=>o.position.equals(row.keeper)&&o.userData.j);
  const sources=[],colors=[];rig?.traverse(m=>{if(m.isMesh){colors.push([m,m.geometry,m.material]);if(m.castShadow)sources.push(m);}});
  check(id+' real native keeper and rigid cast sources',!!rig&&sources.length===14&&colors.length===15);
  if(!rig)continue;
  let proxy=null;
  for(let i=0;i<4;i++){
    G.time+=.125;H.updateHallShops(G.player.pos,.125);
    const expected=posed(rig,sources);prepareHaldenShadows();
    const found=shadowProxies(rig);
    check(id+' one shadow-only proxy, original submissions suppressed and color same '+i,found.length===1&&found[0].castShadow&&!found[0].material.colorWrite&&!found[0].material.depthWrite&&(!proxy||found[0]===proxy)&&sources.every(m=>!m.castShadow)&&colors.every(([m,g,mat])=>m.geometry===g&&m.material===mat));
    proxy=found[0];if(!proxy)continue;
    const geo=proxy.geometry,ind=geo.index.array,pos=geo.attributes.position.array;
    const expanded=new Float32Array(geo.drawRange.count*3);
    for(let k=0;k<geo.drawRange.count;k++)expanded.set(pos.subarray(ind[k]*3,ind[k]*3+3),k*3);
    check(id+' posed shadow has every original triangle in exact order '+i,expanded.length===expected.length&&expanded.every((x,k)=>Object.is(x,expected[k])));
  }
  let disposed=0;proxy?.geometry.addEventListener('dispose',()=>disposed++);
  G.mode='fly';H.updateHallShops(G.player.pos,.016);prepareHaldenShadows();
  check(id+' departure restores original casts, removes rig and retires private proxy once',disposed===1&&!rig.parent&&!proxy?.parent&&sources.every(m=>m.castShadow));
  G.mode='foot';H.updateHallShops(G.player.pos,.016);prepareHaldenShadows();
  const returned=W.roots.city.children.find(o=>o.position.equals(row.keeper)&&o.userData.j);
  const returnedColor=[];returned?.traverse(m=>{if(m.isMesh&&m.name!=='namedRigShadow')returnedColor.push(m);});
  const privateCoat=rig.userData.cloth?rig.userData.j.hips.children[0]?.geometry:null;
  check(id+' return leases new rig/proxy with identical shared color resources',!!returned&&returned!==rig&&shadowProxies(returned).length===1&&returnedColor.length===colors.length&&colors.every(([,g,mat],k)=>returnedColor[k].material===mat&&(g===privateCoat||returnedColor[k].geometry===g)));
  G.mode='fly';H.updateHallShops(G.player.pos,.016);G.mode='foot';
  check(id+' original retired proxy never disposed twice',disposed===1);
}
for(const row of shops){
  G.zone=row.zone;
  const m=M.merchant(row.id),def=definitions.find(d=>d.id===row.id);
  check(row.id+' native entrance and counter path collision-free', W.lineClear(row.door.clone().add(V3(0,1,0)),row.front.clone().add(V3(0,1,0)))&&[row.door,row.front,row.keeper].every(p=>!W.solid(p.x,p.y+.9,p.z,.3,.85).length&&Math.abs(W.groundAt(p.x,p.y+.1,p.z)-p.y)<.55));
  G.player.pos.copy(row.door);dialogue=null;row.handle.f();check(row.id+' cannot activate from doorway',!dialogue);
  const body={p:row.door.clone(),v:V3(),w:.3,h:1.75,ground:true}, step=row.front.clone().sub(row.door).normalize().multiplyScalar(3);
  for(let i=0;i<Math.ceil(row.door.distanceTo(row.front)/.15);i++){body.v.copy(step);W.moveBody(body,.05);}
  check(row.id+' native kinematic ordinary walk reaches counter',body.p.distanceTo(row.front)<.8);
  G.player.pos.copy(body.p);H.updateHallShops(G.player.pos,.016);check(row.id+' keeper mounted on approach within six-rig budget',H.hallShopCoverage().find(r=>r.id===row.id).loaded&&H.hallShopCoverage().filter(r=>r.loaded).length<=6);
  row.handle.f();check(row.id+' distinct keeper dialogue',dialogue?.name===def.keeper&&dialogue?.text===def.greeting);dialogue?.opts?.[0]?.f?.();check(row.id+' existing shop route',open.at(-1)===row.id);
  const sku={s_silk_spice:'sunfruit',s_prism_salvage:'scrap',s_aureline_teas:'bitterleaf',s_the_drip:'smoked_eel',s_pier_hearth:'steam_bun',s_pier_fried:'smoked_eel',s_pier_pantry:'noodle_bowl',s_pier_picnic:'sunfruit',s_pier_ice:'glass_candy'}[row.id]??({food:'steam_bun',salvage:'scrap',boutique:'weave_fibre',medical:'medkit',general:'bitterleaf'}[def.spec]);
  const entry=C.listing(row.id).find(e=>e.key===sku&&e.max>0);
  const balance=G.credits;const bought=entry&&C.buy(row.id,entry.key,1);check(row.id+' actual purchase and credit debit',bought?.ok&&G.credits===balance-bought.total);
  const offer=C.offers(row.id).find(o=>o.id===entry?.id&&o.ok);const sold=offer&&C.sell(row.id,offer.ref,1);check(row.id+' actual sale and credit receipt',sold?.ok&&G.credits===balance-bought.total+sold.total);
  const stored=JSON.parse(JSON.stringify(G.flags));C.clean(stored);check(row.id+' stable persistent stock and transaction record',JSON.stringify(stored.merch[row.id])===JSON.stringify(G.flags.merch[row.id]));
  for(let i=0;i<Math.ceil(row.door.distanceTo(row.front)/.15);i++){body.v.copy(step).multiplyScalar(-1);W.moveBody(body,.05);}check(row.id+' native exit',body.p.distanceTo(row.door)<.8);
  const before=open.length;G.player.pos.copy(row.front);G.mode='fly';row.handle.f();dialogue?.opts?.[0]?.f?.();H.updateHallShops(G.player.pos,.016);check(row.id+' non-walking interaction denied and keeper unloaded',open.length===before&&!H.hallShopCoverage().find(r=>r.id===row.id).loaded);G.mode='foot';
  if(row.zone==='elyndra'){
    G.player.pos.copy(row.front);H.updateHallShops(G.player.pos,.016);check(row.id+' planetary keeper active on surface',H.hallShopCoverage().find(r=>r.id===row.id).loaded);
    G.zone='space';H.updateHallShops(G.player.pos,.016);check(row.id+' planetary transition unloads surface keeper',!H.hallShopCoverage().find(r=>r.id===row.id).loaded);
    G.zone=row.zone;
  }
}
// Verify both genuine lateral counters in the actual Chandra market after
// the complete unchanged 101-counter baseline. The center/Rill registry
// remains untouched; the shared native player chooser handles each side.
const prior=JSON.stringify(nativeDefinitions.map(m=>M.merchant(m.id))),central=JSON.stringify(M.merchant('chandra-ceramics'));
const chandra=surfaceFor('chandra'),{buildChandraScene}=await import('../js/chandra-scene.js'),chScene=buildChandraScene(),rootCh=W.zoneRoot('chandra');
rootCh.add(chScene.group);const rootBefore=rootCh.children.length;
const chFloor=W.setFloor('chandra',chandra.terrain),chBoxes=W.addProvider('chandra',(x,z,r,out)=>{for(const b of chScene.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
G.places.push(...chandra.regions());H.initHallShops(id=>open.push(id),opts=>dialogue=opts);H.initHallShops(()=>{});
const chosen=H.hallShopCoverage().filter(q=>H.CHANDRA_SHOPS.some(d=>d.id===q.id));
check('exactly two Chandra lateral counters, all prior 101 untouched',chosen.length===2&&H.hallShopCoverage().length===103&&G.handles.length===103&&JSON.stringify(nativeDefinitions.map(m=>M.merchant(m.id)))===prior);
check('two distinct local inventory assortments and keeper identities, no third central merchant',new Set(chosen.map(q=>M.merchant(q.id).stock.map(e=>e[0]).sort().join('|'))).size===2&&new Set(chosen.map(q=>M.merchant(q.id).keeper)).size===2&&JSON.stringify(M.merchant('chandra-ceramics'))===central);
const P=await import('../js/player.js'),S=await import('../js/saves.js'),RPGUI=await import('../js/rpgui.js'),U=await import('../js/universe.js');
G.player=P.P;G.mode='foot';G.zone='chandra';G.last='chandra-votive';G.lastZone='chandra';
const slot=new Map(),disk=S.createSaves({ls:{getItem:k=>slot.get(k)||null,setItem:(k,v)=>slot.set(k,v)},ships:{kestrel:1}});
const walkTo=(body,x,z)=>{for(let i=0;i<1200;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.15)return true;body.v.set(dx/d*3,body.ground?-.6:body.v.y-.9,dz/d*3);W.moveBody(body,.05);P.P.pos.copy(body.p).add(V3(0,1.1,0));}return false;};
for(const row of chosen){
  G.zone='chandra';G.mode='foot';const m=M.merchant(row.id),def=H.CHANDRA_SHOPS.find(q=>q.id===row.id),side=Math.sign(row.front.x-52);
  const body=P.P.body;body.p.set(52,chandra.terrain(52,56),56);body.v.set(0,0,0);body.ground=true;P.P.pos.copy(body.p).add(V3(0,1.1,0));P.P.camYaw=0;
  const beforeOpen=open.length;dialogue=null;row.handle.f();check(row.id+' no remote transaction from public entrance',!dialogue&&open.length===beforeOpen);
  const path=[[52,41],[52+side*8,41],[52+side*8,27.2],[row.front.x,row.front.z]];
  check(row.id+' ordinary native walk from actual public entrance around original central desk',path.every(([x,z])=>walkTo(body,x,z))&&Math.abs(body.p.y-row.front.y)<.15);
  check(row.id+' actual collider-free keeper/front and local floor',[row.front,row.keeper,row.door].every(p=>!W.solid(p.x,p.y+.9,p.z,.36,.85).length&&Math.abs(W.groundAt(p.x,p.y+.2,p.z)-p.y)<.15));
  H.updateHallShops(P.P.pos,.016);
  check(row.id+' native keeper present under existing six-rig cap',H.hallShopCoverage().find(q=>q.id===row.id).loaded&&H.hallShopCoverage().filter(q=>q.loaded).length<=6);
  const use=P.interaction();check(row.id+' actual player action selects named local keeper',use?.t==='Talk to '+m.keeper);use?.f();check(row.id+' actual contextual shop dialogue and linked exact merchant',dialogue?.name===def.keeper&&dialogue?.text===def.greeting);
  dialogue?.opts?.[0]?.f();check(row.id+' exact merchant opens',open.at(-1)===row.id);
  const sku=def.stock[0][0],balance=G.credits,buy=C.buy(row.id,sku,1),offer=C.offers(row.id).find(q=>q.id===sku&&q.ok),sale=offer&&C.sell(row.id,offer.ref,1);
  check(row.id+' actual existing buy/sale and exact credit receipt',buy.ok&&sale?.ok&&G.credits===balance-buy.total+sale.total);
  check(row.id+' real format-2 save records separate shop and unchanged recovery place',disk.write(1,S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()})));
  const saved=disk.read(1);C.clean(saved.flags);check(row.id+' saved receipt survives normal cleanup and scoped capital recovery',JSON.stringify(saved.flags.merch[row.id])===JSON.stringify(G.flags.merch[row.id])&&saved.credits===G.credits&&U.savedPlace(G.places,saved.last,saved.lastZone)?.id==='chandra-votive');
  check(row.id+' ordinary same native corridor returns to public entrance',[...path.slice(0,-1).reverse(),[52,56]].every(([x,z])=>walkTo(body,x,z)));
  const n=open.length;dialogue?.opts?.[0]?.f();check(row.id+' stale choice cannot buy from public entry',open.length===n);
  G.zone='space';H.updateHallShops(P.P.pos,.016);check(row.id+' planetary departure unloads both native keepers and leaves original scene intact',!H.hallShopCoverage().some(q=>q.zone==='chandra'&&q.loaded)&&rootCh.children.length===rootBefore);
}
check('exact prior central merchant and market registration intact; both separate new receipts',JSON.stringify(M.merchant('chandra-ceramics'))===central&&!G.flags.merch['chandra-ceramics']&&chosen.every(q=>G.flags.merch[q.id]));

// Audit and exercise all nine service-labelled Halden market counters:
// existing Browse wares + real advertised service inside the same handle.
const {missions}=await import('../js/missions.js'),{env}=await import('../js/city.js'),{haldenServiceStatus}=await import('../js/halden-services.js');
const serviceCounters=[
  ['s_market_halden_2_1','dispatch','Courier dispatch'],
  ['s_market_halden_2_2','dispatch','Courier dispatch'],
  ['s_market_halden_2_4','lodging','Book Night Bunks rest (45 cr)'],
  ['s_market_halden_10_4','lodging','Book Night Bunks rest (45 cr)'],
  ['s_market_halden_9_2','wash','Steam-wash service'],
  ['s_market_halden_23_0','wash','Steam-wash service'],
  ['s_market_halden_10_3','keys','Key-cutting service'],
  ['s_market_halden_16_1','keys','Key-cutting service'],
  ['s_market_halden_23_4','keys','Key-cutting service'],
];
check('both Steam Wash market counters use medical/care stock rather than food',['s_market_halden_9_2','s_market_halden_23_0'].every(id=>M.merchant(id)?.spec==='medical'));
let savesCount=0;const haldenCentre=G.places.find(p=>p.id==='halden');
G.api={playerPos:()=>P.P.pos.clone(),onFoot:()=>true,dockedAt:()=>null,place:id=>id==='halden'?haldenCentre:G.places.find(p=>p.id===id)||haldenCentre,capital:()=>null,radio:noop,heal:n=>{P.P.hp=Math.min(P.P.maxHp,P.P.hp+n);},save(){savesCount++;}};
G.story=99;G.zone='city';G.mode='foot';G.last='halden';G.lastZone='city';G.heat=0;G.credits=5000;G.flags={};
const {ui}=await import('../js/ui.js');ui.choose=o=>{dialogue=o;};ui.isOpen=()=>false;missions.start(0);
for(const [id,kind,optLabel] of serviceCounters){
  const row=shops.find(q=>q.id===id);
  check(id+' service counter registered in Halden',!!row&&row.zone==='city');
  P.P.body.p.set(row.front.x,row.front.y,row.front.z);P.P.pos.copy(row.front);
  dialogue=null;row.handle.f();
  const svcOpt=dialogue?.opts?.find(o=>o.t===optLabel);
  check(id+' exposes Browse wares and advertised service '+optLabel,dialogue?.opts?.[0]?.t==='Browse wares'&&!!svcOpt);
  if(kind==='dispatch'){
    svcOpt.f();check(id+' opens courier dispatch quote',!!dialogue?.opts?.some(o=>o.t==='Take the job'));
    const quote=+dialogue.text.match(/It pays (\d+)\./)?.[1];
    dialogue.opts.find(o=>o.t==='Take the job').f();
    check(id+' courier quote accepted without duplicate job',missions.jobState()?.kind==='courier'&&missions.jobState()?.reward===quote);
    missions.abandonJob();
  }else if(kind==='lodging'){
    P.P.hp=20;P.P.focus=5;P.P.charges=0;env.t=.4;const cr0=G.credits;
    svcOpt.f();check(id+' opens Night Bunks rest confirmation',dialogue?.opts?.[0]?.t?.startsWith('Rest until morning'));
    check(id+' paid rest debits 45 cr and restores resources',await dialogue.opts[0].f()===true&&G.credits===cr0-45&&P.P.hp===P.P.maxHp&&P.P.focus===P.P.focusMax&&env.t===.8);
  }else if(kind==='wash'){
    P.P.hp=60;P.P.energy=.5;P.P.hot=true;G.flags.haldenServices=undefined;const cr0=G.credits;
    svcOpt.f();check(id+' opens Steam Wash service options',dialogue?.opts?.length===3&&dialogue.opts[0].t.startsWith('Steam wash & press'));
    check(id+' steam wash heals, clears fouling and sets timed tier',await dialogue.opts[0].f()===true&&G.credits===cr0-30&&P.P.hp===85&&P.P.energy===0&&haldenServiceStatus().washTier===1);
  }else if(kind==='keys'){
    G.flags.haldenServices=undefined;const cr0=G.credits,loot0=R.stat('lootMul',1);
    svcOpt.f();check(id+' opens Keys Cut service options',dialogue?.opts?.length===4&&dialogue.opts[0].t.startsWith('Cut spare Halden passkey'));
    check(id+' keys cut passkey debits and boosts salvage yield',dialogue.opts[0].f()===true&&G.credits===cr0-65&&Math.abs(R.stat('lootMul',1)-(loot0+.1))<1e-6&&haldenServiceStatus().spareKey);
  }
  G.heat=1;dialogue=null;svcOpt.f();check(id+' wanted player refused service',!dialogue);G.heat=0;
}
check('all nine service-labelled Halden market counters tested without adding duplicate handles',G.handles.length===103&&savesCount>=7);

// Both additional real charging counters preserve their original retail records.
for(const id of ['s_market_halden_2_0','s_market_halden_10_2']){
  const row=shops.find(q=>q.id===id),m=M.merchant(id);
  P.P.body.p.copy(row.front);P.P.pos.copy(row.front);G.mode='foot';G.zone='city';
  G.cargo.lumen=1;G.cargo.coolant=1;
  const cr=G.credits,prior=R.itemCount('shield_cell'),cost=R.craftCost('cells',m.mul);
  dialogue=null;row.handle.f();const opt=dialogue.opts.find(o=>o.t==='Cell charging service');
  check(id+' advertises actual cell charging alongside wares',dialogue.opts[0].t==='Browse wares'&&!!opt);
  opt.f();const charge=dialogue.opts[0];G.heat=1;
  check(id+' stale quote refuses while wanted',charge.f()===false&&G.credits===cr);
  G.heat=0;check(id+' actual recipe payment and output',charge.f()===true&&G.credits===cr-cost&&!G.cargo.lumen&&!G.cargo.coolant&&R.itemCount('shield_cell')===prior+1);
  check(id+' duplicate quote refusal',charge.f()===false&&G.credits===cr-cost);
  const save=S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()});
  check(id+' Format-2 records paid cell',disk.write(1,save));
  RPGUI.rpgFromSave(disk.read(1).rpgx);check(id+' cell persists after read',R.itemCount('shield_cell')===prior+1);
}
check('eleven service-labelled counters keep original handle count',G.handles.length===103);

for(const id of ['s_market_halden_9_4','s_market_halden_16_3','s_market_halden_23_1','s_market_halden_23_2']){
  const row=shops.find(q=>q.id===id);P.P.body.p.copy(row.front);P.P.pos.copy(row.front);G.mode='foot';G.zone='city';
  const slot=id==='s_market_halden_23_2'?'boots':'coat',garment=R.give(slot==='boots'?'work_boots':'work_coat'),uid=garment.uid;R.equip(uid,slot);G.cargo.scrap=30;
  const cr=G.credits,qty=G.cargo.scrap,quote=R.equipmentQuote(uid,'upgrade');
  dialogue=null;row.handle.f();const opt=dialogue.opts.find(o=>o.t==='Coat and boots alterations');
  check(id+' alteration alongside original wares',dialogue.opts[0].t==='Browse wares'&&!!opt);
  opt.f();const alter=dialogue.opts[slot==='boots'?1:0];R.unequip(slot);
  check(id+' refuses stale quote after removing garment',alter.f()===false&&G.credits===cr);
  R.equip(uid,slot);G.heat=1;check(id+' refuses wanted player',alter.f()===false&&G.credits===cr);G.heat=0;
  G.cargo.scrap=0;check(id+' rejects missing scrap without payment',alter.f()===false&&G.credits===cr);G.cargo.scrap=qty;
  check(id+' same owned UID altered for exact quote',quote.ok&&alter.f()===true&&G.credits===cr-quote.cost&&G.cargo.scrap===qty-quote.scrap&&R.equippedItem(slot).uid===uid&&R.itemQuality(garment)===quote.quality);
  check(id+' duplicate alteration refused',alter.f()===false);
  const save=S.stow({v:2,story:G.story,last:G.last,lastZone:G.lastZone,credits:G.credits,flags:G.flags,cargo:G.cargo,ship:'kestrel',owned:['kestrel'],rpgx:RPGUI.rpgToSave()});
  check(id+' Format-2 retains exact fitted garment',disk.write(1,save));
  const restored=S.unstow(disk.read(1),R.CAP,e=>R.def(e?.id)?.kind!=='quest');RPGUI.rpgFromSave(restored.rpgx);
  check(id+' persists same garment quality and UID',R.equippedItem(slot)?.uid===uid&&R.itemQuality(R.equippedItem(slot))===quote.quality);
}
check('fifteen service-labelled counters preserve handle count',G.handles.length===103);

chBoxes();chFloor();chScene.dispose();
removeBoxes();removeFloor();scene.dispose();
const counts={};for(const m of M.merchants())counts[m.world]=(counts[m.world]||0)+1;console.log('REGISTERED MERCHANTS BY WORLD '+JSON.stringify(counts));console.log('Note: definition counts do not prove accessible physical storefronts.');
if(process.argv.includes('--coverage-json'))console.log('PUBLIC_COUNTER_COVERAGE '+JSON.stringify(definitions.map(d=>({id:d.id,name:d.name,keeper:d.keeper,place:d.place,spec:d.spec,anchor:d.anchor}))));
process.exitCode=failures?1:0;
