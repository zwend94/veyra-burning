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
const {readFile}=await import('node:fs/promises');
const vendorBinaryRequests=[];
globalThis.fetch=async url=>{const u=new URL(url);assert.equal(u.protocol,'file:');if(/market-vendor-(medium|high)[.]glb$/.test(u.pathname))vendorBinaryRequests.push(u.pathname.split('/').at(-1));const b=await readFile(u);return {ok:true,text:async()=>b.toString(),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};};
const imp = p => import(new URL('js/' + p, root));
const {G,V3,THREE}=await imp('core.js'),W=await imp('world.js');
const P=await imp('metro-plan.js'),M=await imp('metro.js');
const {DISTRICTS,buildDistrict}=await imp('districts.js');
const {surfaceCuts}=await imp('surface-rails.js');
const N=await imp('surface-network.js'),{driveGround,makeGround,validGroundParking,groundFor}=await imp('ground.js');
const {BAYS}=await imp('apron-transit.js'),{savedPlace}=await imp('universe.js');
const {ui}=await imp('ui.js'),{liftDistrict}=await imp('liftmarks.js');
const report={};
const {LANDMARKS,landmarkModel,fitTransform}=await imp('metro-landmarks.js');
const {readFileSync}=await import('node:fs');
const {inspectLibraryGLB,decodeLibraryGLB}=await imp('asset-library.js');
const assets=JSON.parse(readFileSync(new URL('assets/manifest.json',root))).assets;
for(const [slot,spec] of Object.entries(LANDMARKS)){
  const entry=assets.find(a=>a.id===landmarkModel(slot));assert.ok(entry,slot+' has registered source');
  const bytes=readFileSync(new URL(entry.path,root));inspectLibraryGLB(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  const anchors=P.parts.filter(p=>p.slot===slot&&p.at);assert.ok(anchors.length,slot+' has placements');
  for(const p of anchors){const t=fitTransform(slot,p,entry.boundsM);assert.ok(t.scale.every(n=>n>0&&Number.isFinite(n)));assert.ok(t.offset.every(Number.isFinite));}
}
for(const [slot,w,h,d] of [['dom-assembly-entrance',8,8,6],['tacet-gate',8,9,4]]){
 const a=assets.find(a=>a.id===landmarkModel(slot)); const bytes=readFileSync(new URL(a.path,root));const model=decodeLibraryGLB(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 model.scene.traverse(o=>{if(o.isMesh)o.material.side=THREE.DoubleSide;});
 for(const p of P.parts.filter(p=>p.slot===slot&&p.at)){
   const t=fitTransform(slot,p,a.boundsM), group=new THREE.Group(), q=new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),p.ry||0);
   model.scene.scale.set(...t.scale);model.scene.position.set(...t.offset);
   group.add(model.scene);group.position.set(...p.at);group.quaternion.copy(q);group.updateMatrixWorld(true);
   for(const x of [-w/2+.04,0,w/2-.04])for(const y of [.1,1.7,h-.04]){
     const origin=V3(x,y,d+2).applyQuaternion(q).add(V3(...p.at));
     assert.equal(new THREE.Raycaster(origin,V3(0,0,-1).applyQuaternion(q)).intersectObject(group,true).length,0,slot+' world aperture');
   }
 }
 model.dispose();
}
report.landmarks={registered:Object.keys(LANDMARKS).length,compatible:Object.values(LANDMARKS).filter(s=>!s.keepProcedural).length};


// ---------------- the plan: clear streets, clear pads, level seams, usable ends
const inStreet=(b,s)=>b.y0<P.DECK+3.4&&b.y1>P.DECK+.55&&b.x0<s.x1&&b.x1>s.x0&&b.z0<s.z1&&b.z1>s.z0;
// the quarter's own perimeter rail is thin and lies on the block edge; streets stop at it
const edgeRail=b=>b.y1-b.y0<1.15&&b.y0===P.DECK&&(b.x1-b.x0<.4||b.z1-b.z0<.4)&&(b.x0<P.BLOCK.x0+1||b.x1>P.BLOCK.x1-1||b.z0<P.BLOCK.z0+1||b.z1>P.BLOCK.z1-1);
for(const s of P.STREETS)assert.deepEqual(P.BOXES.filter(b=>!edgeRail(b)&&inStreet(b,s)),[],'street is clear: '+s.name);
for(const p of Object.values(P.PADS).flat().concat(P.COURT_PADS))
  assert.ok(!P.BOXES.some(b=>b.y1>P.DECK+.3&&b.y0<P.DECK+30&&b.x0<p.x+15&&b.x1>p.x-15&&b.z0<p.z+15&&b.z1>p.z-15),'pad is clear '+p.x+','+p.z);
for(const l of P.LIFTS)for(const p of [l.foot,l.head]){assert.ok(P.surfaceAt(...p),'lift end on a surface: '+l.id);assert.ok(P.standable(p[0],p[2],p[1]),'lift end is clear: '+l.id);}
for(const m of P.MARKERS){assert.ok(P.surfaceAt(...m.p),'marker on a surface: '+m.id);assert.ok(P.standable(m.p[0],m.p[2],m.p[1]),'marker is clear: '+m.id);}
for(const list of Object.values(P.METRO_NPCS))for(const n of list)assert.ok(P.standable(n.x,n.z,P.DECK+(n.y||0),.4),'person is not inside a wall: '+n.id);
assert.equal(P.METRO_PLACES.length,3);
// the Court is left where it was: nothing of the quarter is built on its deck
const onCourt=p=>p.x+p.w/2>-1879&&p.x-p.w/2<-1641&&p.z+p.dz/2>-1559&&p.z-p.dz/2<-1321&&p.y<P.UPPER&&p.y+p.h>P.DECK+.3;
assert.deepEqual(P.parts.filter(p=>p.solid&&onCourt(p)),[],'no quarter solid on the Court deck');
// no other district's deck lies under the block
for(const d of DISTRICTS){if(d.id==='court')continue;const x=(d.cx+.5)*320,z=(d.cz+.5)*320;
  assert.ok(x+120<=P.BLOCK.x0||x-120>=P.BLOCK.x1||z+120<=P.BLOCK.z0||z-120>=P.BLOCK.z1,'no overlap with '+d.id);}

// ---------------- the running modules, with the Court beside them
G.zone='city';G.mode='foot';G.quality=2;G.vehicles=[];G.npcs={};G.handles=[];G.flags={};G.time=0;
G.player={alive:true,pos:V3(),vel:V3(),body:{p:V3(),v:V3(),w:.35,h:1.8,ground:true},hp:40,maxHp:100,energy:50};
let shop=null;
G.api={placeAtPoint:(x,y,z)=>{G.player.body.p.set(x,y,z);G.player.pos.set(x,y+1.1,z);},shop:id=>{shop=id;},save(){}};
const court={...DISTRICTS.find(d=>d.id==='court'),...buildDistrict(DISTRICTS.find(d=>d.id==='court'),{surfaceRoads:true}),x:-1760,z:-1440,zone:'city'};
const halden={...DISTRICTS.find(d=>d.id==='halden'),...buildDistrict(DISTRICTS.find(d=>d.id==='halden'),{surfaceRoads:true}),x:160,z:160,zone:'city'};
W.addProvider('city',(x,z,r,out)=>{for(const p of [court,halden])if(Math.abs(p.x-x)<r+170&&Math.abs(p.z-z)<r+170)for(const b of p.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
const places=M.buildMetroPlaces();M.setMetroCourt(court.boxes);N.ensureSurfaceRoads();
G.places=[court,halden,...places];
assert.equal(surfaceCuts('court').length,8);
for(const p of places){
  assert.ok(p.nodes.length>100&&p.links.some(l=>l.length)&&p.people.length>0,'people can walk in '+p.id);
  assert.equal(savedPlace(G.places,p.id,'city'),p,'a save made here reloads here');
  assert.ok(Math.abs(W.groundAt(p.spots.spawn.x,P.DECK+.5,p.spots.spawn.z)-P.DECK)<.05,'spawn has floor: '+p.id);
  assert.ok(!liftDistrict(p),'no underground lift waypoints up here');
}

// ---------------- streaming: one district group a frame, all released when far
const centre=V3(-1600,182,-1280);
for(let i=0;i<8;i++){G.time+=1;M.updateMetro(centre,1,2);}
const near=M.metroStats();assert.equal(near.near,5);report.near=near;
M.updateMetro(V3(20000,30,20000),1,2);assert.equal(M.metroStats().near,0,'detail is disposed when far');
report.far=M.metroStats();assert.ok(report.far.triangles<near.triangles);
for(let i=0;i<8;i++)M.updateMetro(centre,1,0);assert.equal(M.metroStats().near,5,'low quality builds the same collision and detail when close');

// Run production lazy acquisition through the repository loader, not a mock GLB.
globalThis.location={href:root.href};
// Recovered vendor detail: actual native Tacet anchor, blocked metadata and
// retry, real submitted counts and exact unaffected base matrices.
{
 const {assetResources,acquireRegional}=await imp('asset-library.js'),{VEYRA_VARIANTS}=await imp('regional-asset-variants.js'),anchors=P.parts.filter(p=>p.slot==='market-vendor'&&p.at),p=anchors.find(p=>p.d==='tacet');
 assert.equal(anchors.length,5);assert.equal(anchors.at(-1),p);
 const eye=V3(...p.at).add(V3(0,2,0)),away=eye.clone().add(V3(0,25,0)),far=V3(20000,30,20000);
 const find=name=>W.roots.city.getObjectByName(name),base=()=>find('market-vendor-base'),detail=()=>find('market-vendor-detail');
 const geometry=(g)=>g?.children.reduce((n,o)=>n+o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)??0;
 const matrices=g=>g.children.map(o=>Array.from({length:o.count},(_,i)=>{const m=new THREE.Matrix4();o.getMatrixAt(i,m);return m.toArray()}));
 const bytes=g=>g.index.array.byteLength+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0);
 const watch=g=>g.children.map(o=>{const record={disposed:0};o.geometry.addEventListener('dispose',()=>record.disposed++);return record;});
 async function verifyBatch(group,id){
   const lease=await acquireRegional(VEYRA_VARIANTS)(id);
   try{
     lease.scene.updateMatrixWorld(true);const source=new Map();
     lease.scene.traverse(o=>{if(o.isMesh){const list=source.get(o.material.name)||[];list.push(o);source.set(o.material.name,list);}});
     assert.equal(source.size,2);assert.equal(group.children.length,2);
     let backing=0;
     for(const o of group.children){
       assert.ok(o.userData.metroVendorBatch);const originals=source.get(o.material.name);assert.ok(originals?.length);
       const mat=originals[0].material;
       for(const key of ['flatShading','roughness','metalness','opacity','transparent','side','vertexColors'])assert.equal(o.material[key],mat[key],id+' same material '+key);
       assert.deepEqual(o.material.color?.toArray(),mat.color?.toArray());
       let v=0,index=0;const g=o.geometry;
       for(const original of originals){
         const a=original.geometry,src=a.attributes.position,c=g.attributes.position;
         assert.deepEqual(Object.keys(g.attributes).sort(),Object.keys(a.attributes).sort());
         for(let j=0;j<src.count;j++){
           const expected=V3(src.getX(j),src.getY(j),src.getZ(j)).applyMatrix4(original.matrixWorld);
           assert.deepEqual([c.getX(v+j),c.getY(v+j),c.getZ(v+j)],expected.toArray().map(Math.fround),id+' exact transformed position');
         }
         for(const [name,attr] of Object.entries(a.attributes))if(name!=='position'){
           assert.deepEqual(g.attributes[name].array.slice(v*attr.itemSize,(v+attr.count)*attr.itemSize),attr.array,id+' exact '+name);
         }
         for(let j=0;j<a.index.count;j++)assert.equal(g.index.getX(index+j),v+a.index.getX(j),id+' exact indexed triangle');
         v+=src.count;index+=a.index.count;
       }
       assert.equal(v,g.attributes.position.count);assert.equal(index,g.index.count);
       assert.equal(bytes(g),originals.reduce((n,x)=>n+bytes(x.geometry),0),'no enlarged merged backing');
       backing+=bytes(g);
     }
     return backing;
   }finally{lease.release();}
 }
 const collision=()=>JSON.stringify(anchors.map(a=>W.solid(a.at[0],a.at[1]+.7,a.at[2],1,1).map(b=>[b.x0,b.x1,b.y0,b.y1,b.z0,b.z1])));
 const settle=async(eye,q)=>{let was='';for(let i=0,same=0;i<200&&same<10;i++){M.updateMetro(eye,.6,q);await new Promise(r=>setTimeout(r,15));const m=M.metroStats(),key=JSON.stringify([m.assetSlots,m.details,m.assetTriangles,assetResources().loading,assetResources().queued,assetResources().leases]);same=key===was?same+1:0;was=key;}return M.metroStats();};
 const actualFetch=globalThis.fetch,requests=[];let offline=true;
 globalThis.fetch=async (url,options)=>{
   const u=new URL(url);if(u.pathname.endsWith('/manifest-characters.json')){requests.push('metadata');assert.ok(u.searchParams.has('sha256'));if(offline)throw Error('fixture offline');}
   return actualFetch(url,options);
 };
 try{
   const before=await settle(eye,2);assert.ok(base(),'canonical five vendor anchors mounted at the actual native Tacet eye');
   assert.equal(geometry(base()),21000);assert.equal(detail(),undefined);assert.equal(requests.filter(r=>r==='metadata').length,1,'failed shard is not retried each frame');assert.deepEqual(vendorBinaryRequests,[],'no detail binary fetched before shard validation');
   const original=matrices(base()),solids=collision(),baseOwned=watch(base()),baseBytes=await verifyBatch(base(),'market-vendor');assert.equal(original.length,2);assert.ok(original.every(m=>m.length===5));assert.ok(before.assetTriangles-before.kitTriangles<=90000);
   offline=false;
   await settle(away,2);
   assert.equal(detail(),undefined);
   const high=await settle(eye,2);
   assert.ok(high.details.includes('market-vendor-high'),'exact recovered High keeper admitted at surveyed Tacet anchor '+JSON.stringify(high));
   assert.equal(requests.filter(r=>r==='metadata').length,2);assert.ok(vendorBinaryRequests.includes('market-vendor-high.glb'));
   assert.equal(detail().children.length,2);const highOwned=watch(detail()),highBytes=await verifyBatch(detail(),'market-vendor-high');
   assert.equal(geometry(base()),16800);assert.equal(geometry(detail()),5348);
   assert.deepEqual(matrices(base()),original.map(m=>m.slice(0,4)));
   assert.deepEqual(matrices(detail()),original.map(m=>[m[4]]));
   assert.equal(collision(),solids);assert.ok(high.assetTriangles-high.kitTriangles<=90000);
   assert.equal(high.assetTriangles,before.assetTriangles+1148,'exact incremental submitted cost at the same settled native eye');
   const highLeases=assetResources().leases;
   const restored=await settle(away,2);
   assert.equal(detail(),undefined);assert.equal(geometry(base()),21000);assert.deepEqual(highOwned.map(r=>r.disposed),[1,1]);assert.deepEqual(baseOwned.map(r=>r.disposed),[0,0]);
   assert.deepEqual(matrices(base()),original);assert.equal(collision(),solids);
   const again=await settle(eye,2);assert.ok(again.details.includes('market-vendor-high'));assert.equal(assetResources().leases,highLeases);
   assert.deepEqual(matrices(base()),original.map(m=>m.slice(0,4)));assert.deepEqual(matrices(detail()),original.map(m=>[m[4]]));
   // Approach another already-instanced keeper. This exercises moving a non-last
   // index rather than simply decrementing the number of submitted instances.
   const next=V3(...anchors[1].at).add(V3(0,2,0)),other=await settle(next,2);
   assert.ok(other.details.includes('market-vendor-medium'),'actual existing Legation anchor admits Medium fallback in High within remaining room');
   assert.equal(geometry(base()),16800);assert.equal(geometry(detail()),4404);const mediumOwned=watch(detail()),mediumBytes=await verifyBatch(detail(),'market-vendor-medium');
   assert.deepEqual(matrices(base()),original.map(m=>[m[0],m[4],m[2],m[3]]),'non-last anchor compacts by moving only the last matrix');
   assert.deepEqual(matrices(detail()),original.map(m=>[m[1]]));assert.equal(collision(),solids);
   assert.ok(other.assetTriangles-other.kitTriangles<=90000&&other.kitTriangles<=18000);
   assert.ok(vendorBinaryRequests.includes('market-vendor-medium.glb'));
   const returnHigh=await settle(eye,2);
   assert.ok(returnHigh.details.includes('market-vendor-high'));assert.deepEqual(mediumOwned.map(r=>r.disposed),[1,1]);assert.deepEqual(matrices(base()),original.map(m=>m.slice(0,4)),'non-last compaction reverses before the next anchor');
   assert.deepEqual(matrices(detail()),original.map(m=>[m[4]]));
   // The existing 45k Medium-wide admission may refuse this entire base slot;
   // it must neither fake a detail nor breach the cap. Shard remains metadata only.
   const medium=await settle(eye,1);assert.ok(medium.assetTriangles-medium.kitTriangles<=45000);
   if(detail()){assert.ok(medium.details.includes('market-vendor-medium'));assert.equal(geometry(base()),16800);assert.equal(geometry(detail()),4404);}
   else if(base())assert.equal(geometry(base()),21000);
   const low=await settle(eye,0);assert.ok(!base()&&!detail());assert.deepEqual(baseOwned.map(r=>r.disposed),[1,1]);assert.deepEqual(low.assetSlots,[]);assert.deepEqual(low.details,[]);
   await settle(far,2);assert.ok(!base()&&!detail());M.releaseMetro();
   assert.equal(assetResources().leases,0);assert.equal(assetResources().resident,0);
   report.vendorDetail={baseline:before.assetTriangles,high:high.assetTriangles,incremental:1148,medium:medium.details,highFallback:other.details,restored:restored.assetTriangles,leases:highLeases,requests,vendorBinaryRequests,privateBacking:{base:baseBytes,medium:mediumBytes,high:highBytes}};
 }finally{globalThis.fetch=actualFetch;}
}
for(const id of ['dom-assembly-entrance','tacet-gate','dom-standard']){
 const p=P.parts.find(p=>p.slot===id&&p.at), eye=V3(...p.at).add(V3(0,2,0));
 const end=Date.now()+4000;
 do{M.updateMetro(eye,.6,2);await new Promise(r=>setTimeout(r,25));}while(!M.metroStats().assetSlots.includes(id)&&Date.now()<end);
 assert.ok(M.metroStats().assetSlots.includes(id),id+' real fitted model not mounted');
 const used=M.metroStats();assert.ok(used.assetTriangles-used.kitTriangles<=90000&&used.kitTriangles<=18000);
 M.updateMetro(V3(20000,30,20000),1,2);
 assert.deepEqual(M.metroStats().assetSlots,[],'far eviction restores fallback');
}
// the four metropolis kit models mount at medium quality, inside their own allowance, without pushing the others over theirs
for(const id of ['metro-transit-platform','metro-sidewalk-service','metro-civic-colonnade','metro-corner-storefront']){
 const p=P.parts.find(p=>p.slot===id&&p.at), eye=V3(...p.at).add(V3(0,2,0));
 const end=Date.now()+8000;
 do{M.updateMetro(eye,.6,1);await new Promise(r=>setTimeout(r,25));}while(!M.metroStats().assetSlots.includes(id)&&Date.now()<end);
 const used=M.metroStats();
 assert.ok(used.assetSlots.includes(id),id+' not mounted at medium quality');
 assert.ok(used.assetTriangles-used.kitTriangles<=45000&&used.kitTriangles<=18000,'over an allowance at '+id);
 M.updateMetro(V3(20000,30,20000),1,2);
}
// Near-field detail counts towards the same allowances, never costs a model its place, and leaves cleanly.
{
 const [rows,{assetResources}]=await Promise.all([imp('asset-library.js').then(m=>m.assetManifest()),imp('asset-library.js')]),cost=id=>rows.find(a=>a.id===id).triangles;
 const models=ids=>ids.reduce((n,id)=>n+cost(landmarkModel(id))*P.parts.filter(p=>p.slot===id&&p.at).length,0);
 const shrunk=()=>{let n=0;W.roots.city.getObjectByName('dominion-quarter').traverse(o=>{if(o.isInstancedMesh)for(let i=0;i<o.count;i++)if(o.instanceMatrix.array[i*16+5]===0)n++;});return n;};
 // A stable set of drawn slots alone is not settled: an asynchronous detail
 // acquisition can have a live lease before its group is attached. Wait for
 // real resource quiescence within the original bounded loop, as in the
 // vendor-detail witness above. Every lease/triangle/eviction assertion stays.
 const settle=async(eye,q)=>{let was='',same=0;for(let i=0;i<200&&same<8;i++){M.updateMetro(eye,.6,q);await new Promise(r=>setTimeout(r,15));const m=M.metroStats(),r=assetResources(),key=JSON.stringify([m.assetSlots,m.details,m.assetTriangles,r.loading,r.queued,r.leases]);same=key===was&&r.loading===0&&r.queued===0?same+1:0;was=key;}assert.ok(same>=8,'metro detail loading and lease state settled within bound');return M.metroStats();};
 report.detail=[];
 for(const quality of [1,2])for(const p of P.parts.filter(p=>['metro-corner-storefront','transit-stop','cargo-crate'].includes(p.slot)&&p.at&&!(p.slot==='cargo-crate'&&P.parts.find(q=>q.slot===p.slot&&q.at)!==p))){
  const slot=p.slot,eye=V3(...p.at).add(V3(0,2,0)),away=eye.clone().add(V3(0,70,0)),cap=quality===1?45000:90000;
  const plain=await settle(away,quality),resident=assetResources().leases;assert.deepEqual(plain.details,[]);
  for(let pass=0;pass<2;pass++){
   const close=await settle(eye,quality);
   // The best tier the room allows, and the original only where not even Medium fits.
   const left=cap-(close.assetTriangles-close.kitTriangles),shown=close.details.find(id=>id.startsWith(slot+'-'));
   if(quality===2&&shown!==slot+'-high')assert.ok(left+(shown?cost(shown):0)<cost(slot+'-high'),'High left out with room to spare at '+slot);
   if(!shown)assert.ok(left<cost(slot+'-medium'),'detail left out with room to spare at '+slot);
   assert.ok(plain.assetSlots.every(id=>close.assetSlots.includes(id)),'detail displaces no model');
   assert.equal(close.assetTriangles,models(close.assetSlots)+close.details.reduce((n,id)=>n+cost(id),0),'every detail triangle is counted');
   assert.ok(close.kitTriangles<=18000&&close.assetTriangles-close.kitTriangles<=cap,'over an allowance at '+slot+' '+JSON.stringify(close));
   assert.ok(shrunk()>=3*close.details.length&&assetResources().leases===resident+close.assetSlots.length-plain.assetSlots.length+close.details.length,'one lease a detail copy');
   if(!pass)report.detail.push([quality,slot,close.details,close.kitTriangles,close.assetTriangles-close.kitTriangles]);
   const back=await settle(away,quality);
   assert.deepEqual([back.details,back.assetTriangles,shrunk(),assetResources().leases],[[],models(back.assetSlots),0,resident+back.assetSlots.length-plain.assetSlots.length],'detail leaves cleanly');
  }
  M.updateMetro(V3(20000,30,20000),1,2);
 }
 assert.ok(report.detail.some(r=>r[0]===2&&r[2].includes('transit-stop-high'))&&report.detail.some(r=>r[2].includes('metro-corner-storefront-medium')),'detail appears where there is room');
}
// Each reused surface model must mount through the real metropolitan stream,
// retain its canonical instanced geometry, keep its region finish and dispose
// only the variant materials on eviction. Do not replace the authored plan.
const {acquireRegional,assetVariant}=await imp('asset-library.js');
const {VEYRA_VARIANTS}=await imp('regional-asset-variants.js');
const styleAcquire=acquireRegional(VEYRA_VARIANTS);
const stylized=['metro-sidewalk-service','metro-civic-colonnade','metro-corner-storefront','table-set','tower-podium','storefront-provisions','legation-residence','dom-colonnade-column','dom-statue','dom-assembly-wall-bay','dom-admin'];
let styledAnchors=0;
for(const slot of stylized){
  const id=landmarkModel(slot);
  const anchors=P.parts.filter(p=>p.slot===slot&&p.at),eye=V3(...anchors[0].at).add(V3(0,2,0));
  const expected=await styleAcquire(id),definition=assetVariant(VEYRA_VARIANTS[id]);
  const end=Date.now()+8000;
  do{M.updateMetro(eye,.6,2);await new Promise(r=>setTimeout(r,25));}while(!M.metroStats().assetSlots.includes(slot)&&Date.now()<end);
  assert.ok(M.metroStats().assetSlots.includes(slot),slot+' regional asset not mounted '+JSON.stringify(M.metroStats()));
  const meshes=[];W.roots.city.getObjectByName('dominion-quarter').traverse(o=>{if(o.isInstancedMesh)meshes.push(o);});
  const materials=new Set();let referenceCount=0;
  expected.scene.traverse(o=>{
    if(!o.isMesh)return;
    const real=meshes.find(m=>m.geometry===o.geometry&&m.count===anchors.length&&m.material.name===o.material.name&&m.material.color.equals(o.material.color)&&m.material.roughness===o.material.roughness&&m.material.metalness===o.material.metalness);
    assert.ok(real,id+' canonical instanced mesh/finish missing '+o.material.name);referenceCount++;
    if(Object.hasOwn(definition.materials,o.material.name)){assert.notEqual(real.material,o.material,'isolated material leases '+id);materials.add(real.material);}
  });
  assert.ok(referenceCount&&materials.size);
  let released=0;for(const material of materials)material.addEventListener('dispose',()=>released++);
  const used=M.metroStats();assert.ok(used.assetTriangles-used.kitTriangles<=90000&&used.kitTriangles<=18000);
  M.updateMetro(V3(20000,30,20000),1,2);
  assert.deepEqual(M.metroStats().assetSlots,[],'regional asset evicts far away');
  assert.equal(released,materials.size,id+' isolated instanced materials released');
  expected.release();styledAnchors+=anchors.length;
}
report.regionalFinishes={models:new Set(stylized.map(landmarkModel)).size,nativeAnchors:styledAnchors};
delete globalThis.location;
report.landmarks.fittedMounted=3;
for(let i=0;i<8;i++)M.updateMetro(centre,1,0);
// ---------------- walking
const walkTo=(body,x,z,speed=6)=>{let n=0;for(;n<4000;n++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.4)return true;
  body.v.set(dx/d*speed,body.ground?-.2:body.v.y-18*.05,dz/d*speed);W.moveBody(body,.05);}return false;};
const walker=(x,y,z)=>({p:V3(x,y,z),v:V3(),w:.35,h:1.8,ground:true});
// out through each of the Court's eight new openings
for(const c of surfaceCuts('court')){const mid=(c.lo+c.hi)/2,east=c.axis==='z',body=walker(east?-1652:mid,P.DECK,east?mid:-1332);
  assert.ok(walkTo(body,east?-1628:mid,east?mid:-1308),'walked through the Court rail at '+mid);
  assert.ok(Math.abs(body.p.y-P.DECK)<.1,'stayed on the deck');}
const start={x:-1636,y:P.DECK,z:-1440};let walked=0,rides=0;
// the two inner rooms have no route until the doors open
for(const m of P.MARKERS)if(/meditation|training/.test(m.id)){
  const to={x:m.p[0],y:m.p[1],z:m.p[2]};assert.equal(P.metroRoute(start,to),null,'sealed: '+m.id);
  assert.match(M.metroDirections(V3(start.x,start.y+1.1,start.z),{id:m.id,...to}).steps[0],/sealed/);}
G.flags.hush=true;
for(const m of P.MARKERS){
  const r=P.metroRoute(start,{x:m.p[0],y:m.p[1],z:m.p[2]});assert.ok(r,'there is a route to '+m.id);
  let at=walker(start.x,start.y,start.z);
  for(const leg of r.legs){
    const y=P.SURFACES.find(s=>s.id===leg.surface).y,first=leg.pts[0];
    if(Math.abs(at.p.y-y)>1||Math.hypot(at.p.x-first[0],at.p.z-first[1])>4){at=walker(first[0],y,first[1]);rides++;}
    for(const [x,z] of leg.pts){assert.ok(walkTo(at,x,z),`walking to ${m.id} stopped at ${at.p.x.toFixed(1)},${at.p.y.toFixed(1)},${at.p.z.toFixed(1)} on ${leg.surface}`);walked++;}
    assert.ok(Math.abs(at.p.y-y)<.6,'on the right level going to '+m.id+' '+at.p.y);
  }
  assert.ok(Math.hypot(at.p.x-m.p[0],at.p.z-m.p[2])<4,'arrived at '+m.id);
}
G.flags.hush=false;
report.walk={markers:P.MARKERS.length,waypoints:walked,liftLegs:rides};
assert.ok(M.metroDirections(V3(-1636,181.1,-1440),{x:P.MARKERS[0].p[0],y:P.MARKERS[0].p[1],z:P.MARKERS[0].p[2]})?.legs.length);
assert.ok(M.metroMap(()=>'street').length===P.MARKERS.length&&M.metroRoadMap(()=>'street').length>P.STREETS.length);

// ---------------- lifts, through their own prompts
ui.fade=()=>Promise.resolve();
M.updateMetro(centre,1,2);
const lifts=G.handles.filter(h=>h.kind==='lift');assert.equal(lifts.length,P.LIFTS.length*2);
for(const h of lifts){G.mode='foot';h.f();await Promise.resolve();await Promise.resolve();
  const p=G.player.body.p;assert.ok(p.distanceTo(h.peer)<.01,'lift arrives: '+h.label);
  assert.ok(Math.abs(W.groundAt(p.x,p.y+.3,p.z)-p.y)<.1,'and there is a floor: '+h.label+' '+W.groundAt(p.x,p.y+.3,p.z));}

// Interrupted asynchronous lift must not move a player after leaving the scene.
{let finish;ui.fade=on=>on?new Promise(r=>finish=r):Promise.resolve();G.mode='foot';G.zone='city';const h=lifts[0];h.f();const before=G.player.body.p.clone();G.zone='space';finish();await Promise.resolve();await Promise.resolve();assert.ok(G.player.body.p.distanceTo(before)<.01);G.zone='city';ui.fade=()=>Promise.resolve();}

// A superseded fade resolves false in #95; the lift must not move or clear the newer fade.
{let complete, cleared=0;ui.fade=on=>on?new Promise(r=>complete=r):(cleared++,Promise.resolve(true));const before=G.player.body.p.clone();lifts[0].f();complete(false);await Promise.resolve();await Promise.resolve();assert.ok(G.player.body.p.distanceTo(before)<.01);assert.equal(cleared,0);ui.fade=()=>Promise.resolve(true);}

// ---------------- sealed doors, before and after the Hush
for(const s of P.SEALS){
  const wide=s.x1-s.x0>s.z1-s.z0,x=(s.x0+s.x1)/2,z=(s.z0+s.z1)/2,
    from=wide?[x,z-4]:[x+4,z],to=wide?[x,z+4]:[x-4,z];
  for(const hush of [false,true]){G.flags.hush=hush;const body=walker(from[0],P.DECK,from[1]);
    for(let i=0;i<60;i++){const dx=to[0]-body.p.x,dz=to[1]-body.p.z,d=Math.hypot(dx,dz)||1;body.v.set(dx/d*4,-.2,dz/d*4);W.moveBody(body,.05);}
    assert.equal(Math.hypot(body.p.x-to[0],body.p.z-to[1])<1,hush,`${s.id} door ${hush?'opens':'holds'}`);}
}
G.flags.hush=false;

// ---------------- the Concord Line
const seen=new Set();for(let t=0;t<P.TRAM_PERIOD;t+=.5){const s=P.tramState(t);if(s.at)seen.add(s.at.id);
  const q=P.tramPoint(s.s);assert.ok(Number.isFinite(q.x)&&Number.isFinite(q.z));}
assert.equal(seen.size,4);
const boards=G.handles.filter(h=>/Concord Line|^$/.test(h.label));assert.ok(boards.length>=4);
let time=0;while(P.tramState(time).at?.id!==P.TRAM_STOPS[0].id)time+=.25;
const platform=st=>{const r=st.station.platform;return [(r.x0+r.x1)/2,(r.z0+r.z1)/2];};
G.time=time;{const [x,z]=platform(P.TRAM_STOPS[0]);G.api.placeAtPoint(x,P.TRANSIT,z);
  assert.ok(Math.abs(W.groundAt(x,P.TRANSIT+.3,z)-P.TRANSIT)<.05,'platform floor');
  const h=G.handles.find(h=>h.pos.distanceTo(G.player.body.p)<1&&/^Board/.test(h.label));assert.ok(h,'boarding prompt');
  let menu=null;ui.choose=o=>menu=o;h.f();assert.match(menu.name,/Concord Line/);assert.ok(menu.opts.some(o=>o.t.includes(P.TRAM_STOPS[1].name)));
  menu.opts.find(o=>o.t.includes(P.TRAM_STOPS[1].name)).f();}
assert.ok(M.riding());
let frames=0;for(;frames<4000;frames++){G.time+=.05;M.metroRide();const s=P.tramState(G.time);if(s.at?.id===P.TRAM_STOPS[1].id)break;}
assert.ok(!M.riding(),'arrives automatically at the selected stop');
{const p=G.player.body.p,[x,z]=platform(P.TRAM_STOPS[1]);assert.ok(Math.hypot(p.x-x,p.z-z)<.1&&Math.abs(W.groundAt(p.x,p.y+.3,p.z)-p.y)<.05,'set down on the selected platform');}
// leaving by any other means ends the ride
G.time=time;{const [x,z]=platform(P.TRAM_STOPS[0]);G.api.placeAtPoint(x,P.TRANSIT,z);
  let menu=null;ui.choose=o=>menu=o;G.handles.find(h=>/^Board/.test(h.label)&&h.pos.distanceTo(G.player.body.p)<1).f();
  menu.opts.find(o=>o.t.includes(P.TRAM_STOPS[2].name)).f();}
G.api.placeAtPoint(-1440,P.DECK,-1440);M.metroRide();assert.ok(!M.riding());
report.tram={period:+P.TRAM_PERIOD.toFixed(1),rideFrames:frames};

// ---------------- ground traffic: stays on the streets, gives way, and is solid
const onStreet=c=>P.STREETS.some(s=>c.x>s.x0+1&&c.x<s.x1-1&&c.z>s.z0+1&&c.z<s.z1-1);
G.player.body.p.set(-1440,P.DECK,-1440);
let moved=0,prev=null;for(let i=0;i<2400;i++){G.time+=.05;M.updateMetro(centre,.05,2);const now=M.trafficState();
  assert.equal(now.length,9);for(const c of now)assert.ok(onStreet(c),'car on a street '+c.x+','+c.z);
  if(prev)moved+=now.reduce((n,c,j)=>n+Math.hypot(c.x-prev[j].x,c.z-prev[j].z),0);prev=now;
  for(let a=0;a<9;a++)for(let b=a+1;b<9;b++)assert.ok(Math.hypot(now[a].x-now[b].x,now[a].z-now[b].z)>1.2,'cars do not pile into one another at '+now[a].x+','+now[a].z);}
assert.ok(moved>3000,'traffic keeps moving: '+moved);
{const c=M.trafficState()[0];const sx=c.x+c.dx*6,sz=c.z+c.dz*6;G.player.body.p.set(sx,P.DECK,sz);
  for(let i=0;i<60;i++)M.updateMetro(centre,.05,2);const after=M.trafficState()[0];
  assert.ok(after.v===0&&Math.hypot(after.x-sx,after.z-sz)>2.5,'a car stops short of someone in its lane');
  const body=walker(after.x+after.dz*3.5,P.DECK,after.z-after.dx*3.5);walkTo(body,after.x-after.dz*3.5,after.z+after.dx*3.5,4);
  assert.ok(Math.hypot(body.p.x-after.x,body.p.z-after.z)>.9,'and cannot be walked through');}
// Moving instanced road/air actors must have conservative current bounds:
const metroRoot=W.roots.city.getObjectByName('dominion-quarter'),airGeometry=(await imp('ships.js')).trafficGeos().slice(0,2).flatMap(g=>[g.lit,g.glow]);
const roadGroups=()=>metroRoot.children.filter(g=>g.children.some(o=>o.isInstancedMesh&&o.userData.base));
const trafficParts=()=>[...roadGroups().filter(g=>g.visible).flatMap(g=>g.children),...metroRoot.children.filter(o=>o.isInstancedMesh&&airGeometry.includes(o.geometry)&&o.visible)];
const verifyTrafficBounds=()=>{
  const parts=trafficParts();assert.ok(parts.length>=5,'active road and all air submissions are present');
  for(const inst of parts){
    assert.ok(inst.frustumCulled&&inst.boundingSphere,'moving parts use explicit conservative frustum bounds');
    inst.geometry.computeBoundingSphere();const m=new THREE.Matrix4();
    for(let i=0;i<inst.count;i++){
      inst.getMatrixAt(i,m);const part=inst.geometry.boundingSphere.clone().applyMatrix4(m);
      assert.ok(inst.boundingSphere.center.distanceTo(part.center)+part.radius<=inst.boundingSphere.radius+.01,'every submitted actor part lies within the current bound');
    }
  }
};
verifyTrafficBounds();
M.updateMetro(centre,.05,0);assert.equal(M.trafficState().length,3,'fewer cars on low quality');
verifyTrafficBounds();
M.updateMetro(V3(20000,30,20000),.05,0);assert.equal(M.trafficState().length,0,'out-of-range logical road actors retire');
assert.ok(roadGroups().every(g=>!g.visible),'out-of-range road batches cannot submit stale poses');
M.updateMetro(centre,.05,2);assert.equal(M.trafficState().length,9,'all original high-tier road actors return');verifyTrafficBounds();
M.releaseMetro();G.player.body.p.set(-1440,P.DECK,-1440);assert.equal(M.trafficState().length,0);
report.traffic={metres:Math.round(moved)};

// ---------------- driving: every street end to end, the skyway, the ramp, both ways
const runabout=(x,y,z,yaw)=>{const v=makeGround('apron-runabout','city',V3(x,y+.74,z),yaw);v.parked=false;return v;};
const drive=(points,name)=>{
  const [a,b]=points,v=runabout(a[0],a[1],a[2],Math.atan2(-(b[0]-a[0]),-(b[2]-a[2])));
  let leg=1,frames=0;
  for(;frames<20000&&leg<points.length;frames++){
    const t=points[leg],dx=t[0]-v.pos.x,dz=t[2]-v.pos.z,d=Math.hypot(dx,dz);
    if(d<3.5){leg++;continue;}
    const f=V3(0,0,-1).applyQuaternion(v.q),cross=f.x*dz/d-f.z*dx/d,dot=(f.x*dx+f.z*dz)/d,steer=Math.max(-1,Math.min(1,Math.atan2(cross,dot)*1.5));
    driveGround(v,.05,{steer,throttle:d<12||Math.abs(steer)>.3?.3:.8});
  }
  const end=v.pos.clone();v.group.removeFromParent();v.dispose?.();G.vehicles=G.vehicles.filter(o=>o!==v);
  assert.equal(leg,points.length,`drove ${name}; stopped at ${end.toArray().map(n=>n.toFixed(1))} on leg ${leg}`);
  return frames;
};
let driven=0;
for(const s of P.STREETS){const along=s.x1-s.x0>s.z1-s.z0,cx=(s.x0+s.x1)/2,cz=(s.z0+s.z1)/2,
  a=along?[s.x0+5,P.DECK,cz]:[cx,P.DECK,s.z0+5],b=along?[s.x1-5,P.DECK,cz]:[cx,P.DECK,s.z1-5];
  driven+=drive([a,b],s.name);driven+=drive([b,a],s.name+' back');}
// from inside the Court out into the quarter on its own streets
for(const z of [-1416,-1464])driven+=drive([[-1668,P.DECK,z],[-1520,P.DECK,z]],'Court to quarter at '+z);
for(const r of P.METRO_ROADS){const pts=r.points.map(p=>[...p]);driven+=drive(pts,r.from);driven+=drive([...pts].reverse(),r.from+' back');}
// the Concord Road passes between the city's towers: nothing seeded stands on it, along its whole width
const C=await imp('city.js'),road=P.METRO_ROADS.find(r=>r.to==='halden');let towers=0,length=0;const cells=new Map();
for(let i=1;i<road.points.length;i++){const a=road.points[i-1],b=road.points[i],len=Math.hypot(b[0]-a[0],b[2]-a[2]);length+=len;
  for(let d=0;d<=len;d+=2){const t=d/len,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;
    for(const o of [-6,-3,0,3,6]){const px=x-(b[2]-a[2])/len*o,pz=z+(b[0]-a[0])/len*o,k=Math.floor(px/320)+','+Math.floor(pz/320);
      if(!cells.has(k))cells.set(k,C.chunk(...k.split(',').map(Number)).boxes);
      for(const q of cells.get(k))if(px>q.x0&&px<q.x1&&pz>q.z0&&pz<q.z1&&q.y1>y-.8&&q.y0<y+5)towers++;}}}
assert.equal(towers,0,'no tower stands in the Concord Road');
assert.equal(N.surfaceRoute('halden','concord').length,1);assert.equal(N.surfaceRoute('collegium','concord').length,1,'direct local compact connection replaces two-link Halden detour');assert.equal(N.surfaceRoute('collegium','concord')[0].to,'concord');
G.mode='drive';const way=N.surfaceDirections({x:136,y:0,z:160,place:halden},{id:'legation',x:-1400,y:P.DECK,z:-1000});
assert.ok(way?.steps.some(t=>/Dominion Quarter/.test(t)),'directions from a clear Halden street take the Concord Road');
const monumentStart=N.surfaceDirections({x:160,y:0,z:160,place:halden},{id:'legation',x:-1400,y:P.DECK,z:-1000});
assert.ok(monumentStart?.steps.some(t=>/No clear route/.test(t))&&monumentStart.legs.length===0,'a route cannot start inside the central monument and silently jump to the road');G.mode='foot';

// Foot routing may leave a landing pad; vehicle routing keeps the pad circle
// excluded. Direction composition also delegates vertical targets to the
// quarter's existing lift and surface-route authority.
const {districtGroundPath}=await imp('surface-path.js');
const haldenPath=districtGroundPath(halden,[284,0,160],[87,0,55],{radius:.65,allowPads:true});
assert.ok(haldenPath,'a pedestrian leaves the Halden east pad and joins the Concord Road');
assert.equal(districtGroundPath(halden,[284,0,160],[87,0,55],{radius:2.75,allowPads:false}),null,'a vehicle does not treat the landing pad as a pedestrian route');
const spawnWay=N.surfaceDirections({x:284,y:0,z:160,place:halden},{id:'legation',x:-1400,y:P.DECK,z:-1000});
const spawnStart=spawnWay?.legs?.[0]?.pts?.[0];
assert.ok(spawnStart?.[0]===284,'Halden spawn guidance starts at the player supported position');
assert.ok(districtGroundPath(halden,[280,0,160],[87,0,55],{radius:.65,allowPads:true}),'full footprint is supported across the actual adjoining deck/pad seam');
assert.equal(districtGroundPath(halden,[311.8,0,160],[87,0,55],{radius:.65,allowPads:true}),null,'outer pad edge does not silently lose its full footprint inset');
assert.equal(districtGroundPath(halden,[279.8,0,200],[87,0,55],{radius:.65,allowPads:true}),null,'unprotected deck perimeter keeps its support inset');
const haldenOrigin={x:284,y:0,z:160,place:halden},legationTarget={id:'legation',x:-1400,y:P.DECK,z:-1000};
const routeLocal=(a=haldenOrigin,b=legationTarget)=>N.surfaceDirections(a,b).legs.find(l=>l.place==='halden')?.pts;
const originalLocal=routeLocal();assert.ok(originalLocal?.length>2);
const first=originalLocal[0],next=originalLocal[1];
const parked=makeGround('apron-runabout','city',V3((first[0]+next[0])/2,.74,(first[1]+next[1])/2),0);
assert.ok(W.solid(parked.pos.x,1.5,parked.pos.z,3,1.5).includes(parked.box),'the real parked ground vehicle is registered in world.solid');
const copied=N.haldenPathObstacles(halden);assert.ok(copied.some(b=>b!==parked.box&&b.x0===parked.box.x0&&b.z0===parked.box.z0),'navigation snapshots copy provider boxes');
const detour=routeLocal();assert.ok(detour?.length>2,'parked runabout causes a valid detour');assert.notDeepEqual(detour,originalLocal,'cached route is invalidated by parking');
const routeAvoids=(pts,b)=>pts.slice(1).every((q,i)=>{
  const p=pts[i],n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.1));
  for(let j=0;j<=n;j++){const x=p[0]+(q[0]-p[0])*j/n,z=p[1]+(q[1]-p[1])*j/n;if(x+.65>b.x0&&x-.65<b.x1&&z+.65>b.z0&&z-.65<b.z1)return false;}return true;
});
assert.ok(routeAvoids(detour,parked.box),'every detour segment clears the live parked hull with the pedestrian inset');
parked.parked=false;assert.deepEqual(routeLocal(),originalLocal,'launch/removal restores the formerly cached path');
parked.parked=true;assert.ok(routeAvoids(routeLocal(),parked.box),'reparking causes a fresh detour after cache reuse');
parked.group.removeFromParent();parked.dispose?.();G.vehicles=G.vehicles.filter(v=>v!==parked);
let barrier={x0:279,x1:281,y0:0,y1:3.4,z0:143,z1:177};
const dropBarrier=W.addProvider('city',(x,z,r,out)=>{if(barrier)out.push(barrier);});
assert.ok(N.surfaceDirections(haldenOrigin,legationTarget).steps.some(t=>/No clear route/.test(t)),'a full live provider barrier blocks the Halden pad exit');
assert.deepEqual(N.surfaceDirections(haldenOrigin,legationTarget).legs,[],'no phantom road line while Halden exit is blocked');
barrier=null;assert.deepEqual(routeLocal(),originalLocal,'provider removal invalidates a cached blocked route');
barrier={x0:279,x1:281,y0:0,y1:3.4,z0:143,z1:177};
const reentry=N.surfaceDirections({x:-1400,y:P.DECK,z:-1000,place:places.find(p=>p.id==='legation')},{id:'halden',x:284,y:0,z:160});
assert.ok(reentry?.steps.some(t=>/No clear route/.test(t)),'Halden reentry is blocked by the same live provider');
dropBarrier();const clearReentry=N.surfaceDirections({x:-1400,y:P.DECK,z:-1000,place:places.find(p=>p.id==='legation')},{id:'halden',x:284,y:0,z:160});
assert.deepEqual(clearReentry.legs.at(-1).pts.at(-1),[284,160],'reentry works after provider cleanup');
report.haldenPath={original:originalLocal.length,detour:detour.length,fullFootprint:true,parkedRevalidation:true,providerReentry:true};

for(const [id,step] of [['metro:tally',/Legation service lift/],['metro:walk',/Boulevard lift/],['metro:observation',/Ministry lift/]]) {
  const marker=P.MARKERS.find(m=>m.id===id);
  const target={id,x:marker.p[0],y:marker.p[1],z:marker.p[2]};
  const foot=N.surfaceDirections({x:284,y:0,z:160,place:halden},target);
  assert.ok(foot?.steps.some(t=>step.test(t)),id+' uses the existing vertical route');
  assert.ok(foot?.legs.some(l=>l.surface||l.place==='concord'),id+' has connected quarter legs');
  assert.deepEqual(M.metroDirections({x:284,y:1.1,z:160,place:halden},target),foot,id+' actual map dispatch delegates to the same full connector');
}
const upper=P.MARKERS.find(m=>m.id==='metro:walk');
G.mode='foot';
const inQuarter=N.surfaceDirections({x:-1540,y:P.DECK,z:-1300,place:{id:'legation'}},{id:upper.id,x:upper.p[0],y:upper.p[1],z:upper.p[2]});
assert.ok(inQuarter?.steps.some(t=>/Boulevard lift/.test(t)),'a quarter-origin upper destination uses the direct lift authority');
assert.ok(inQuarter?.legs.some(l=>l.surface==='upper'),'a quarter-origin upper destination has a connected upper surface leg');
report.road={metres:Math.round(length)};
report.drive={streets:P.STREETS.length,roads:P.METRO_ROADS.length,frames:driven};
const def=groundFor('city','apron-runabout');
for(const bay of BAYS)if(bay.counter[1]===P.DECK){assert.ok(validGroundParking(def,'city',bay.home),'the Legation bay takes the runabout');assert.ok(P.standable(bay.counter[0]-1.2,bay.counter[2],bay.counter[1]),'and there is room to use its recall post');}
assert.ok(validGroundParking(def,'city',{pos:[-1600,P.DECK+.74,-1200],yaw:0}),'parking in the quarter survives a save');

// ---------------- air traffic climbs over, and nowhere else
for(const y of [-300,-170,-75,105])assert.equal(P.liftLane(-1600,y,-1280),y);
for(const y of [170,192])assert.ok(P.liftLane(-1600,y,-1280)>=P.LANE_CLEAR);
assert.equal(P.liftLane(0,170,0),170);
let worst=0,last=null;for(let x=-2400;x<=-800;x+=2){const y=P.liftLane(x,170,-1280);if(last!=null)worst=Math.max(worst,Math.abs(y-last));last=y;}
assert.ok(worst<4,'the climb is gradual, not a jump: '+worst);

// ---------------- release
M.releaseMetro();assert.equal(M.metroStats().near,0);assert.ok(!M.riding());
console.log(JSON.stringify(report));
