// Actual mounted network, approved rail changes and deterministic traversal.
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
const {G,V3,THREE}=await imp('core.js'),W=await imp('world.js'),C=await imp('city.js');
const {DISTRICTS,buildDistrict}=await imp('districts.js');
const {SURFACE_ROAD_PROPOSALS}=await imp('surface-road-plan.js'),{surfaceCuts,cutRailCollider,cutRailVisual}=await imp('surface-rails.js');
const N=await imp('surface-network.js'),{roadPlan,roadHeight,roadEnvelope,overlapBox}=await imp('road.js');
const {driveGround,makeGround}=await imp('ground.js');await imp('apron-transit.js');
G.zone='city';G.quality=0;G.vehicles=[];
G.places=DISTRICTS.map(d=>{const base=buildDistrict(d),live=buildDistrict(d,{surfaceRoads:true}),cuts=surfaceCuts(d.id);
  assert.deepEqual(live.boxes,base.boxes.flatMap(b=>cutRailCollider(b,cuts)),'exactly the approved rail collider intervals change');
  assert.deepEqual(live.pads,base.pads);assert.deepEqual(live.spots,base.spots);assert.deepEqual(live.nodes,base.nodes);assert.deepEqual(live.npcs,base.npcs);
  return {...d,...live,x:(d.cx+.5)*320,z:(d.cz+.5)*320,zone:'city'};
});
W.addProvider('city',(x,z,r,out)=>{for(const p of G.places)if(Math.abs(p.x-x)<r+170&&Math.abs(p.z-z)<r+170)for(const b of p.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
const MP=await imp("metro-plan.js");W.addProvider("city",(x,z,r,out)=>MP.boxesNear(x,z,r,out));N.ensureSurfaceRoads();
const U=await imp('urban-neighborhood.js'),player=await imp('player.js'),{P}=player,{inp,pollInput}=await imp('input.js'),{VEH}=await imp('ships.js'),{linkNodes}=await imp('crowd.js');
G.sceneRoot=W.roots.city;G.sceneAdd=o=>W.roots.city.add(o);G.mode='foot';G.sens=1;G.story=99;G.api={};G.handles=[];G.api.placeAt=()=>null;G.api.unstick=()=>{throw Error('fell')};
const cam=new THREE.PerspectiveCamera();player.initPlayer(cam,W.roots.city);
for(const pl of G.places)for(const k of pl.parked||[])player.makeVehicle(k.type,'city',V3(k.x,k.y+VEH[k.type].rest,k.z),k.yaw).home=true;
const glass=G.places.find(p=>p.id==='glass'),npc=glass.npcs.find(n=>n.id==='cassius'),nodes=glass.nodes,L=linkNodes(nodes,glass.boxes);
const A=V3(),B=V3(); for(let i=0;i<L.length;i++){const p=nodes[i],ok=L[i].filter(k=>{const q=nodes[k];return Math.abs(q[1]-p[1])>.5||[-.45,0,.45].every(o=>{const len=Math.hypot(q[0]-p[0],q[2]-p[2])||1,x=-(q[2]-p[2])/len*o,z=(q[0]-p[0])/len*o;return W.lineClear(A.set(p[0]+x,p[1]+.55,p[2]+z),B.set(q[0]+x,q[1]+.55,q[2]+z));});});if(ok.length)L[i]=ok;}
const at=glass.spots.spawn,near=q=>nodes.map((n,i)=>({i,d:Math.hypot(n[0]-q.x,n[2]-q.z)})).filter(o=>L[o.i].length).sort((a,b)=>a.d-b.d)[0].i,a=near(at),b=near(npc),prev=new Map([[b,-1]]),queue=[b];for(let i=0;i<queue.length&&!prev.has(a);i++)for(const j of L[queue[i]])if(!prev.has(j)){prev.set(j,queue[i]);queue.push(j)}
for (const pl of G.places){pl.pos=V3(pl.x,pl.y,pl.z);pl.links=linkNodes(pl.nodes,pl.boxes)}; await (await imp("hangar.js")).initHangar(); await (await imp("storefronts.js")).initStorefronts(()=>{});
const route=[];for(let i=a;i!==-1;i=prev.get(i))route.push(nodes[i]);route.push([npc.x,npc.y,npc.z]);
const {walkTurn,liveWalkRoute}=await import('./ordinary-route-driver.js');
function step(){G.time+=.05;pollInput(.05,false);player.updatePlayer(.05);player.camera(.05);}
function start(x,y,z,yaw){player.placePlayer(x,y,z,yaw);P.body.ground=true;inp.tx=0;inp.ty=0;for(let i=0;i<6;i++)step();}
const ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function run(points,bodyRelative,max,tol,touch=false){
  let i=0,n=0;inp.touch=touch;
  const event=v=>touch?v:Math.max(-200,Math.min(200,Math.round(v)));
  for(;i<points.length&&n<max;){
    const [x,y,z]=points[i];if(Math.hypot(x-P.body.p.x,z-P.body.p.z)<tol){i++;continue;}
    const dx=x-cam.position.x,dz=z-cam.position.z;
    inp.mx=event(bodyRelative?walkTurn(P,G,x,z):-ang(P.camYaw,Math.atan2(-dx,-dz))*.65/.0022);
    inp.my=bodyRelative?0:event(-(Math.atan2(y+1.1-cam.position.y,Math.hypot(dx,dz))-P.camPitch)*.65/.0022);
    inp.ty=-1;step();n++;assert.ok(P.alive&&P.body.ground,'ordinary native movement stays supported');
  }
  inp.ty=0;return {i,n,pos:P.body.p.toArray(),goal:points[i]};
}
// Reproduce the logged failures on the actual native player, chase camera,
// mounted deck/box providers, parked vehicles, hangar terminals and stalls.
// No direct velocity write; input polling follows mouse clamp or touch drag.
start(at.x,at.y,at.z,0);const oldShop=run(route,false,3000,.65);
assert.equal(oldShop.i,0);assert.ok(Math.hypot(oldShop.pos[0]+992.25104,oldShop.pos[2]+1438.98731)<.01,'prior hosted Cassius coordinates reproduced');
start(at.x,at.y,at.z,0);const oldBody=run(route,true,3000,.65);assert.equal(oldBody.i,0,'steering alone cannot pass the terminal blocking the old waypoint');
const upperStart=[-1303.9770382462461,70.46839611879653-1.1,-1327.3997294035453];
function rampReturn(){start(...upperStart,0);return U.urbanExit(P.pos).map(([x,z])=>[x,P.body.p.y,z]);}
const oldUrban=run(rampReturn(),false,5000,.8);
assert.equal(oldUrban.i,4);assert.ok(Math.hypot(oldUrban.pos[0]+1289.721,oldUrban.pos[2]+1363.051)<.01,'prior hosted urban coordinates reproduced');
console.log('matched prior route failures',oldShop,oldBody,oldUrban);
for(const touch of [false,true]){
  start(at.x,at.y,at.z,0);const corrected=liveWalkRoute(nodes,L,P.body.p,npc,V3,W.lineClear);
  assert.ok(corrected?.length&&corrected[0][0]!==-993,'currently clear authored network avoids terminal');
  const shop=run(corrected,true,3000,.65,touch);assert.equal(shop.i,corrected.length);assert.ok(Math.hypot(shop.pos[0]-npc.x,shop.pos[2]-npc.z)<.65);
  const back=rampReturn(),urban=run(back,true,5000,.8,touch);assert.equal(urban.i,back.length);
  assert.ok(Math.hypot(urban.pos[0]-U.URBAN.cx,urban.pos[2]-U.URBAN.cz)<.8);
  assert.ok(Math.abs(urban.pos[1]-U.urbanY(U.URBAN.cz))<.7);
  console.log(touch?'touch-command':'desktop-command','corrected exact routes',shop,urban);
}
// The hosted economy fixture opened Listen from its permissive interaction
// radius, behind Marsh. Prove the exact old cone and the corrected authored
// stance using native coordinates, collision and ordinary movement.
{
 const garden=G.places.find(pl=>pl.id==='canopy'),marsh=garden.npcs.find(n=>n.id==='marsh'),stand=garden.spots.awakeningStand,bowl=garden.spots.awakeningBowl;
 const facing=()=>Math.atan2(P.pos.x-bowl.x,P.pos.z-bowl.z);
 const hitsMarsh=()=>{const dx=marsh.x-P.pos.x,dz=marsh.z-P.pos.z,d=Math.hypot(dx,dz),yaw=facing();
   return d<=14&&Math.abs(marsh.y+1.1-P.pos.y)<=3&&-Math.sin(yaw)*dx-Math.cos(yaw)*dz>=d*Math.cos(Math.PI/6)&&W.lineClear(P.pos.clone().setY(P.pos.y+.4),V3(marsh.x,marsh.y+1.1,marsh.z));};
 start(-1809.0610159612293,240,-1809.3131799419407,0);
 assert.ok(hitsMarsh(),'actual logged old bowl approach aimed Push through Marsh');
 const reached=run([stand.toArray?.()||[stand.x,stand.y,stand.z]],true,120,.28);
 for(let i=0;i<5;i++)step();
 assert.equal(reached.i,1);assert.ok(Math.hypot(P.pos.x-stand.x,P.pos.z-stand.z)<.7,'ordinary approach to authored listening stance');
 assert.ok(!hitsMarsh(),'authored stance places Marsh behind the bowl-facing player');
 assert.ok(Math.hypot(P.pos.x-bowl.x,P.pos.z-bowl.z)>=1,'retains original resonance minimum distance');
 console.log('safe Glasshouse stance',P.pos.toArray(),'Marsh',marsh.x,marsh.y,marsh.z,'bowl',bowl.x,bowl.y,bowl.z);
}

// Ordinary Canopy recovery to Marsh from the registered spawn. The hosted
// economy drive stopped over 120 m from the interaction. Check the actual
// native geometry, not a synthetic arrival or a changed mission objective.
{
 const garden=G.places.find(pl=>pl.id==='canopy'),marsh=garden.npcs.find(n=>n.id==='marsh');
 const spawn=garden.spots.spawn,pad=garden.pads[0],yaw=Math.atan2(pad.x-spawn.x,pad.z-spawn.z);
 for(const touch of [false,true]){
  start(spawn.x,spawn.y,spawn.z,yaw);
  const points=liveWalkRoute(garden.nodes,garden.links,P.body.p,marsh,V3,W.lineClear);
  assert.ok(points?.length,'Canopy has an ordinary live collision-clear route');
  const reached=run(points,true,1500,.8,touch);
  assert.equal(reached.i,points.length,'ordinary arrival reaches Marsh');
  assert.ok(Math.hypot(P.pos.x-marsh.x,P.pos.z-marsh.z)<1.8,'Marsh is in interaction range');
  console.log(touch?'touch-command':'desktop-command','Canopy spawn to Marsh',reached);
 }
}

// The Footings failed hosted after its existing quest's encounter had
// resolved: check the remaining pedestrian route itself at the logged site.
// This isolates geometry/traversal from mission outcome and proves only the
// actual mounted route, not the combat, job completion, or browser check.
{
 const {initCrowd}=await imp('crowd.js');initCrowd(new THREE.Scene());
 const feet=await (await imp('footings.js')).buildFootings(),pump=feet.spots.pump;
 G.api.placeAt=p=>Math.abs(feet.x-p.x)<(feet.reach||156)&&Math.abs(feet.z-p.z)<(feet.reach||156)&&p.y>feet.y-4&&p.y<feet.y+7?feet:null;
 for(const touch of [false,true]){
  start(-1202.470203210762,feet.y,1519.838955797539,0);
  const points=liveWalkRoute(feet.nodes,feet.links,P.body.p,pump,V3,W.lineClear);
  assert.ok(points?.length,'live mounted Footings path to the actual pump head');
  const reached=run(points,true,1800,.8,touch);
  assert.equal(reached.i,points.length);assert.ok(Math.hypot(P.pos.x-pump.x,P.pos.z-pump.z)<1.8);
  console.log(touch?'touch-command':'desktop-command','Footings pedestrian pump route',reached);
 }
}
