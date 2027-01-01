import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import { upgrade } from '../js/saves.js';
const M=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync(new URL('../js/mini-golf.js',import.meta.url),'utf8')));
const roll=(s)=>{for(let i=0;i<2000&&s.phase==='moving';i++)M.advance(s,1/60);assert.notEqual(s.phase,'moving');};
assert.equal(M.HOLES.length,9);assert.equal(new Set(M.HOLES.map(h=>h.name)).size,9);
let s=M.newRound();assert.equal(M.putt(s,NaN,1),false);assert(M.putt(s,0,.55));assert.equal(M.putt(s,0,.5),false);roll(s);assert.equal(s.phase,'holed');assert.equal(s.strokes,1);assert(M.nextHole(s));assert.equal(s.hole,1);
for(const h of M.HOLES){for(const p of [h.tee,h.cup]){assert(p[0]>0&&p[0]<M.WIDTH&&p[1]>0&&p[1]<M.HEIGHT);assert(![...h.walls,...h.water].some(([x,y,w,d])=>p[0]>x&&p[0]<x+w&&p[1]>y&&p[1]<y+d));}}
// These are legitimate shot sequences, not forced completion. Each hole reaches its cup below par.
const shots=[[[67.5,.92],[30,1]],[[37.5,1]],[[0,.6]],[[30,.84],[75,.92]],[[150,1],[0,.12]],[[22.5,1],[67.5,.92]],[[15,.52],[67.5,.68],[7.5,.2]],[[330,.76]]];
for(const seq of shots){for(const [angle,power] of seq){assert(M.putt(s,angle*Math.PI/180,power));roll(s);}assert.equal(s.phase,'holed');assert(!s.message.includes('Stroke limit'));assert(s.strokes<=M.HOLES[s.hole].par);assert(M.nextHole(s));}
assert.equal(s.phase,'complete');const g={flags:{},credits:10};assert.equal(M.finishRound(g,s).reward,120);assert.equal(g.credits,130);assert.equal(M.finishRound(g,s),null);const replay={...s,recorded:false};assert.equal(M.finishRound(g,replay).reward,0);assert.equal(g.credits,130);
const saved=upgrade(JSON.parse(JSON.stringify({v:2,story:4,credits:g.credits,flags:g.flags})),{});assert.equal(saved.v,2);assert.deepEqual(saved.flags.braxtonGolf,g.flags.braxtonGolf);assert.equal(saved.credits,130);assert(!('braxtonGolf' in upgrade({v:2,story:4,flags:{won:1}},{}).flags));assert.deepEqual(upgrade({v:2,story:4,flags:{braxtonGolf:{best:-1,rewarded:'yes'},won:1}},{}).flags,{braxtonGolf:{best:null,rewarded:false},won:1});
assert.deepEqual(M.cleanGolfRecord({best:'x',rewarded:1}),{best:null,rewarded:false});
s=M.newRound();M.putt(s,Math.PI,.75);roll(s);assert(s.x>=M.BALL&&s.x<=M.WIDTH-M.BALL);assert(M.recover(s));assert.equal(s.strokes,2);
console.log('ok nine distinct holes, physics, capped recovery, scoring and one-time reward');

// Native sheet callback regression using the shared lightweight DOM, not a
// second putting implementation. The actual sheet routes Enter/gamepad to
// the focused button's click; emulate the DOM click's zero-detail event.
{
 const {doc,imp}=await import('./node-dom.mjs');
 const events=new Map();
 globalThis.addEventListener=(k,f)=>{if(!events.has(k))events.set(k,new Set());events.get(k).add(f);};
 globalThis.removeEventListener=(k,f)=>events.get(k)?.delete(f);
 doc.addEventListener=globalThis.addEventListener;doc.removeEventListener=globalThis.removeEventListener;
 const emit=(k,e={})=>{for(const f of [...(events.get(k)||[])])f({preventDefault(){},stopPropagation(){},stopImmediatePropagation(){},...e});};
 const {G}=await imp('core.js'),{P}=await imp('player.js'),{ui}=await imp('ui.js'),{openGolf}=await imp('mini-golf-ui.js');
 ui.fade=async()=>true;G.zone='city';G.mode='foot';G.frozen=false;G.heat=0;G.prologueActive=false;G.crossing=false;P.alive=true;G.flags={};G.credits=500;let saves=0;
 G.api={busy:()=>false,dockedAt:()=> 'footings',npcPos:()=>P.pos.clone(),save:()=>{saves++;}};
 openGolf();await new Promise(r=>setTimeout(r,20));
 const pick=k=>doc.uiRoot.querySelectorAll('[data-k]').find(q=>q.dataset.k===k);
 const putter=pick('putt');assert.ok(putter&&!putter.disabled&&G.frozen,'actual course opened');
 const score=()=>Number(doc.uiRoot.all().find(e=>e.className==='golf-score').textContent.match(/1: (\d+)/)[1]);
 const pointer=(kind,id=1)=>{for(const f of putter.ls[kind]||[])f({button:0,pointerId:id,pointerType:'touch',preventDefault(){}});};
 putter.click=()=>{if(!putter.disabled)putter.onclick({detail:0,pointerType:''});};
 const preset=()=>{putter.focus();emit('keydown',{code:'Enter'});};
 const initial=score();pointer('pointerdown');emit('blur');pointer('lostpointercapture');
 putter.onclick({detail:1,pointerType:'touch'});assert.equal(score(),initial,'orphaned pointer click cannot putt after interruption');
 preset();assert.equal(score(),initial+1,'ordinary Enter preset recovers after interrupted pointer capture');
 pick('recover').click();assert.equal(score(),initial+2);
 pointer('pointerdown',2);pointer('pointerup',2);putter.onclick({detail:1,pointerType:'touch'});
 assert.equal(score(),initial+3,'ordinary touch release plus its generated click scores only once');
 pick('recover').click();pointer('pointerdown',3);pointer('lostpointercapture',3);
 putter.onclick({detail:1,pointerType:'touch'});assert.equal(score(),initial+4,'lost capture alone cannot create a stroke');
 putter.click();assert.equal(score(),initial+5,'zero-detail gamepad/assistive activation recovers after capture loss');
 pick('close').click();assert.ok(!G.frozen);assert.equal(G.credits,500);assert.equal(G.flags.braxtonGolf,undefined);assert.equal(saves,0);
 console.log('ok actual native mini-golf sheet: interrupted capture, preset Enter/gamepad, ordinary touch duplicate protection and unchanged incomplete state');
}


// Native public food/golf corner: exercise the same real Footings builder,
// world-space lease update, suspension, body solver and original services.
{
 const {doc,imp}=await import('./node-dom.mjs'),{G,V3,THREE}=await imp('core.js'),{P}=await imp('player.js'),{roots,solid,moveBody,setFloor}=await imp('world.js'),{buildFootings,FOOTINGS_SEATING,updateFootings,suspendFootGolf}=await imp('footings.js'),{createAssetLibrary}=await imp('asset-library.js'),{placedBoxes}=await imp('asset-places.js'),{createFoot}=await imp('footlife.js');
 const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=fs.readFileSync(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
 G.flags={};G.zone='city';G.mode='foot';G.heat=0;G.frozen=false;G.prologueActive=false;G.crossing=false;P.alive=true;G.credits=500;
 let healed=0;G.api={interact:()=>({remove(){}}),save(){},busy:()=>false,dockedAt:()=> 'footings',npcPos:id=>G.npcs[id]?.pos,heal:n=>{healed+=n;}};
 const pl=buildFootings({seatingAcquire:lib.get,seatingManifest:lib.listing});G.places.push(pl);
 const X=pl.x,Y=pl.y,Z=pl.z,group=roots.city.children.find(o=>o.name==='Footings public dining seating');assert.ok(group);
 const originalBoxes=FOOTINGS_SEATING.flatMap(q=>placedBoxes(q.boxes,[X+q.at[0],Y,Z+q.at[1]],q.turn));
 for(const q of FOOTINGS_SEATING){
  const [box]=placedBoxes([[-2,0,-1.61,2,2.5,.61]],[X+q.at[0],Y,Z+q.at[1]],q.turn);
  assert.ok(!pl.boxes.some(o=>o.x0<box.x1&&o.x1>box.x0&&o.z0<box.z1&&o.z1>box.z0&&o.y0<box.y1&&o.y1>box.y0+.05),'original full native envelope clear');
 }
 // Existing crowd routes are not regenerated or routed through new furniture.
 for(let i=0;i<pl.nodes.length;i++)for(const j of pl.links[i])if(j>i){
  const a=pl.nodes[i],b=pl.nodes[j];for(let k=0;k<=1;k+=.04){const x=a[0]+(b[0]-a[0])*k,z=a[2]+(b[2]-a[2])*k;assert.ok(!originalBoxes.some(o=>x>o.x0-.4&&x<o.x1+.4&&z>o.z0-.4&&z<o.z1+.4),'original graph edge remains clear');}
 }
 // The old dynamic course-preview lease belongs to the district group
 // but is not static geometry. Measure it separately, not according to
 // whether its asynchronous fetch happens to arrive before this assertion.
 const preview=pl.group.children.find(o=>o.name==='placed models');assert.ok(preview);
 const meshCounts=objects=>{let draws=0,triangles=0;for(const root of objects)root.traverseVisible(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {draws,triangles};};
 const staticCounts=()=>meshCounts(pl.group.children.filter(o=>o!==preview));
 const before=staticCounts(),removeFloor=setFloor('city',()=>Y);
 // World finishing authored 26 detailed crate skins: 16 boxes each replace one.
 // Retain the old exact static draw/triangle baseline plus only that measured delta.
 const {drawCrate}=await imp('cargo-dress.js'); let crateBoxes=0;
 drawCrate(()=>{crateBoxes++;},0,0,1.4,1.4,0,1.4,0x4a3626);
 assert.equal(crateBoxes,16,'authored crate primitive count');
 const crateDetailTriangles=26*(crateBoxes-1)*12;
 assert.equal(crateDetailTriangles,4680,'only the authored crate skins change the static cost');
 assert.deepEqual(before,{draws:11,triangles:110470+crateDetailTriangles});
 // Fingerprint the whole collision and navigation contract, not the new visible skin.
 const layout={boxes:pl.boxes,nodes:pl.nodes,links:pl.links,pads:pl.pads,spots:pl.spots,npcs:pl.npcs};
 assert.equal(pl.boxes.length,463);assert.equal(pl.nodes.length,379);assert.equal(pl.links.length,379);
 assert.equal(createHash('sha256').update(JSON.stringify(layout)).digest('hex'),'51eb3df54cd544c56a6bf37484f4ac94171d80c95d43ee9c471c3364194bc363','original Footings layout, collision envelopes, navigation and service locations unchanged');
 // Low draws the original furniture; its exact cost is pinned first.
 const quality=G.quality;G.quality=0;
 const cam=V3(X+29,Y+1.7,Z+29);updateFootings(cam,0);
 for(let i=0;i<200&&(group.children.length<2||preview.children.length<1);i++)await new Promise(r=>setTimeout(r,15));
 const models=[...group.children];assert.equal(models.length,2);
 assert.equal(preview.children.length,1);assert.equal(preview.children[0].userData.placementId,'holo-table');
 assert.deepEqual(meshCounts([preview]),{draws:3,triangles:766},'original dynamic preview asset still mounts exactly');
 const geos=new Set();let triangles=0,draws=0;
 for(const q of FOOTINGS_SEATING){
  const [x,z]=q.at,m=models.find(o=>o.position.x===X+x&&o.position.z===Z+z);
  assert.equal(m.userData.placementId,q.id);assert.equal(m.position.y,Y);assert.ok(m.visible);
  assert.ok(solid(X+x,Y+.45,Z+z,.2,.35).length,'actual table component collision');
  m.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;geos.add(o.geometry);}});
 }
 assert.equal(draws,6);assert.equal(triangles,1308);assert.equal(geos.size,3);assert.equal(lib.usage().bytes,13896);assert.equal(lib.usage().triangles,654);assert.deepEqual(staticCounts(),before,'original built district mesh costs unchanged');assert.deepEqual(meshCounts([pl.group,group]),{draws:20,triangles:112544+crateDetailTriangles},'actual combined authored static, original preview and seating native cost');
 // High swaps in the detail file up close: same draws, one shared copy, and
 // the original is released.
 const {assetManifest}=await import('../js/asset-library.js'),fine=(await assetManifest(['zenith-dining-booth-high'])).find(q=>q.id==='zenith-dining-booth-high');
 const drawn=()=>group.children.filter(o=>o.visible&&o.userData.assetVariantId===fine.id);
 let released=0;for(const g of geos)g.addEventListener('dispose',()=>released++);
 G.quality=2;for(let i=0;i<200&&(drawn().length<2||group.children.length>2);i++){updateFootings(cam,0);await new Promise(r=>setTimeout(r,15));}
 assert.equal(drawn().length,2);assert.equal(group.children.length,2);assert.equal(released,3,'original geometry released');geos.clear();
 for(const o of drawn())o.traverse(q=>{if(q.isMesh)geos.add(q.geometry);});
 assert.equal(geos.size,3);assert.deepEqual(meshCounts(drawn()),{draws:6,triangles:2*fine.triangles});assert.equal(lib.usage().bytes,fine.bytes);
 for(const q of FOOTINGS_SEATING)assert.ok(solid(X+q.at[0],Y+.45,Z+q.at[1],.2,.35).length,'collision unchanged by detail');
 G.quality=quality;
 const body={p:V3(X,Y,Z+23),v:V3(),w:.32,h:1.75,ground:true};
 function walk(x,z){for(let i=0;i<1800;i++){const dx=X+x-body.p.x,dz=Z+z-body.p.z,d=Math.hypot(dx,dz);if(d<.25)return;body.v.set(dx/d*4,-.25,dz/d*4);moveBody(body,Math.min(1/30,d/4));}assert.fail('Footings public access blocked '+x+','+z);}
 const foot=createFoot({converse(){}});
 walk(12,23);walk(18,23.8);P.pos.copy(body.p);assert.ok(P.pos.distanceTo(G.npcs.mabry.pos)<.4);
 // The real service descriptor retains its existing price and heal callback;
 // the shared payment implementation is outside this native scenery slice.
 const [bowl]=foot.services('mabry',(t,price,note,f)=>({t,price,note,f}));
 assert.equal(bowl.t,'A hot bowl');assert.equal(bowl.price,12);bowl.f();assert.equal(healed,45);
 for(const q of [[22,23.8],[22,29],[20,34]])walk(...q);
 P.pos.copy(body.p);assert.ok(P.pos.distanceTo(G.npcs.braxton.pos)<.4);
 const start=foot.services('braxton').find(q=>q.t==='Play nine holes');assert.ok(start&&!start.off);
 await start.f();await new Promise(r=>setTimeout(r,20));assert.ok(G.frozen);
 const close=doc.uiRoot.querySelectorAll('[data-k]').find(q=>q.dataset.k==='close');assert.ok(close);close.click();assert.ok(!G.frozen);
 for(const q of [[23,32],[29,32],[29,27],[23,29],[22,23.8],[18,23.8]])walk(...q);
 let disposed=0;for(const g of geos)g.addEventListener('dispose',()=>disposed++);
 updateFootings(V3(X+300,Y+100,Z+300),0);
 assert.equal(group.children.length,0);assert.equal(preview.children.length,0);assert.equal(lib.usage().bytes,0);assert.equal(disposed,3);
 for(const q of FOOTINGS_SEATING)assert.equal(solid(X+q.at[0],Y+.45,Z+q.at[1],.2,.35).length,0,'near-only furniture collider leaves');
 // Return, then exercise the actual city-departure suspend hook.
 updateFootings(cam,0);for(let i=0;i<200&&group.children.length<2;i++)await new Promise(r=>setTimeout(r,15));
 assert.equal(group.children.length,2);suspendFootGolf();assert.equal(group.children.length,0);assert.equal(lib.usage().bytes,0);removeFloor();
 console.log('Footings actual 2 reclaimed dining booths, 6 draws/1308 tris/13896 shared bytes; graph, Mabry service, Braxton live round and ordinary routes/eviction PASS',before);
}
