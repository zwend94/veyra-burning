// Native exact Halden rail, deck and path, reused approved GLBs, quiet practice.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {imp} from './node-dom.mjs';
const P=await imp('halden-sanctuary-plan.js'),{buildSanctuaryGeometry}=await imp('halden-sanctuary.js'),{buildDistrict,DISTRICTS}=await imp('districts.js'),{chunk}=await imp('city.js'),{THREE}=await imp('core.js'),{createAssetLibrary}=await imp('asset-library.js'),{placeAssets}=await imp('asset-places.js');
const original=buildDistrict(DISTRICTS[0],{surfaceRoads:false}),halden=buildDistrict(DISTRICTS[0],{surfaceRoads:true}),court=buildSanctuaryGeometry();
const shell=court.group.children[0].children;
assert.equal(shell.length,2,'art stays in original lit and emissive batches');
const triangles=shell.reduce((n,m)=>n+m.geometry.index.count/3,0);
const buffers=shell.reduce((n,m)=>n+m.geometry.index.array.byteLength+Object.values(m.geometry.attributes).reduce((b,a)=>b+a.array.byteLength,0),0);
assert.ok(triangles<=22000&&buffers<=1024*1024,'court shell stays within 22k triangles and 1 MiB');
console.log('Court shell',triangles,'triangles',buffers,'bytes');
const hit=(boxes,x,z,r=.45)=>boxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<1.85&&b.y1>.25);
assert.ok(hit(original.boxes,232,40,.5),'original surveyed north barrier');assert.ok(!hit(halden.boxes,232,40,.5),'new gate is an actual rail opening');assert.ok(hit(halden.boxes,220,40,.5),'neighboring rail preserved');
assert.ok(hit(court.boxes,222.96,25.52,.15),'west wall lamp has a solid return');
// Sweep across the plane of each doorway. Inside the nave two existing
// columns flank the side routes, so walk around them on either side.
for(const s of [-1,1]){
  for(let i=-26;i<=26;i++){
    assert.ok(!hit(court.boxes,232+i/10,19+s*9),'front and rear width');
    assert.ok(!hit(court.boxes,232+s*8,19+i/10),'side door width');
  }
  for(const z of [17,21])for(let d=0;d<=10;d+=.1)assert.ok(!hit(court.boxes,232+s*d,z),'walk past side columns');
}
const world=[...halden.boxes,...court.boxes];assert.equal(chunk(0,0).boxes.length,0,'existing reserved Halden cell');
const points=[[232,88],[232,43.5],[232,31],[207,31],[207,30.9],[232,30.5],[232,8],[236,7.1],[244,7],[246,12],[250,11.1],[246,13],[245,30],[245,34]];
for(let i=1;i<points.length;i++){const [a,z]=points[i-1],[b,d]=points[i];for(let t=0;t<=1;t+=.01){const x=a+(b-a)*t,y=z+(d-z)*t;assert.ok(!hit(world,x,y),`route collision ${i} at ${x.toFixed(2)},${y.toFixed(2)}`);assert.ok(world.some(q=>x>q.x0&&x<q.x1&&y>q.z0&&y<q.z1&&Math.abs(q.y1)<.001)||Math.abs(y-40)<.01,`route lacks ground ${x},${y}`);}}
for(const p of halden.pads)assert.ok(!court.boxes.some(b=>b.x1>p.x-12&&b.x0<p.x+12&&b.z1>p.z-12&&b.z0<p.z+12),'existing pad clearance');
const lib=createAssetLibrary({fetcher:async url=>{const f=await readFile(new URL('../'+url.pathname.slice(1),import.meta.url));return {ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};},root:new URL('https://fixture.invalid/'),budget:{bytes:8*1024*1024,triangles:150000}});
const parent=new THREE.Group(),handles=new Set();let quality=2;
const placed=placeAssets({parent,zone:'city',rows:P.SANCTUARY_MODELS,acquire:lib.get,manifest:lib.listing,quality:()=>quality,provide:(_z,fn)=>{handles.add(fn);return()=>handles.delete(fn);}});
const eye={x:232,y:1,z:21};
const measure=()=>{let draws=0,tri=0;placed.group.traverse(m=>{if(m.isMesh){draws++;tri+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}});return {draws,tri,bytes:lib.usage().bytes};};
const tiers=[];
// The original court's local cap is mandatory at every real detail tier,
// including both simultaneous nearby High models (not one isolated GLB).
for(const q of [2,1,0,2,3]){
 quality=q;placed.update(.1,eye);assert.equal(await placed.ready,P.SANCTUARY_MODELS.length);
 const m=measure();assert.ok(m.draws<=30&&m.tri<18000&&m.bytes<400000,'unchanged court cap q'+q+' '+JSON.stringify(m));
 for(const id of ['listener-gate','listener-hall']){const native=placed.group.children.find(o=>o.userData.placementId===id);assert.equal(native?.userData.assetVariantId,id+(q===0?'':q===1?'-medium':'-high'));}
 tiers.push(m);
}
assert.equal(tiers[0].draws,tiers[2].draws);assert.ok(tiers[0].tri>tiers[1].tri&&tiers[1].tri>tiers[2].tri);assert.deepEqual(tiers[0],tiers[3]);assert.deepEqual(tiers[0],tiers[4],'Ultra retains the verified native Court cap');
// Close ordinary chamber approach with all neighboring assets resident.
const nearCell={x:212.3,y:1,z:11},nearTiers=[];
for(const q of [0,1,2,3,0]){
 quality=q;placed.update(.1,nearCell);await placed.ready;
 const cell=placed.group.children.find(o=>o.userData.placementId==='listener-cell');
 assert.equal(cell?.userData.assetVariantId,'listener-cell'+(q===0?'':q===1?'-medium':'-high'));
 const m=measure();assert.ok(m.draws<=30&&m.tri<18000&&m.bytes<400000,'unchanged court near-cell cap '+JSON.stringify(m));nearTiers.push(m);
 const collision=[];for(const f of handles)f(212.3,11,10,collision);
 for(let z=14;z>=9;z-=.1)assert.ok(!hit([...world,...collision],212.3,z,.45),'open chamber approach '+z);
}
assert.deepEqual(nearTiers[2],nearTiers[3],'Ultra near-cell cap remains identical to High');
console.log('Court near-cell actual tier totals',JSON.stringify({low:nearTiers[0],medium:nearTiers[1],high:nearTiers[2],ultra:nearTiers[3]}));
const {draws,tri,bytes}=tiers[3];placed.update(.1,{x:2000,y:300,z:2000});assert.equal(placed.mounted,0);assert.equal(lib.usage().bytes,0);placed.dispose();assert.equal(handles.size,0);
console.log('Court real native tier totals',JSON.stringify({low:tiers[2],medium:tiers[1],high:tiers[0],ultra:tiers[4]}));
const r=P.newQuietRound();assert.equal(P.quietTick(r,1,{distance:0,speed:0}),null);assert.ok(P.beginListening(r));assert.equal(P.quietTick(r,1,{distance:0,speed:1}),'interrupted');assert.equal(r.index,0);for(const s of P.QUIET_STATIONS){assert.ok(P.beginListening(r));assert.equal(P.quietTick(r,1,{distance:1,speed:0,paused:true}),null);assert.equal(r.held,0);let result=null;for(let i=0;i<40&&!result;i++)result=P.quietTick(r,.1,{distance:1,speed:0});assert.ok(result==='next'||result==='complete');}assert.ok(r.done);assert.equal(P.beginListening(r),false);assert.equal(P.newQuietRound().index,0);
// Court witness work is optional and remains independent of local story and
// the Hush. The original three-chime procedure is tested above unchanged.
const C=await imp('halden-sanctuary-story.js');
assert.deepEqual(C.cleanCourtStudy(null),{heard:false,accepted:false,consent:null,record:false,finding:null,introduced:false,anchorage:false,zenith:false,hearing:null});
assert.deepEqual(C.cleanCourtStudy({heard:'true',accepted:true,consent:'anonymous',record:true,finding:'correct',introduced:true}),C.cleanCourtStudy(null),'malformed save cannot forge progress');
assert.equal(C.courtStudyAct({},'accept'),null);
const advance=(s,a,v)=>{const next=C.courtStudyAct(s,a,v);assert.ok(next,a);return next;};
for(const consent of ['anonymous','public-only'])for(const finding of ['hold','correct','compare']){
 let s=advance({},'heard');assert.equal(C.courtStudyAct(s,'heard'),null,'repeat practice does not create another event');
 s=advance(s,'accept');assert.equal(C.courtStudyAct(s,'witness','named'),null,'private names cannot be submitted');
 s=advance(s,'witness',consent);assert.equal(C.courtStudyAct(s,'conclude',finding),null,'must inspect actual public register');
 s=advance(s,'record');assert.equal(C.courtStudyAct(s,'record'),null);assert.equal(C.courtStudyAct(s,'witness',consent),null);
 s=advance(s,'conclude',finding);assert.equal(C.courtStudyAct(s,'conclude',finding),null);assert.deepEqual(C.cleanCourtStudy(JSON.parse(JSON.stringify(s))),s);
 s=advance(s,'introduce');assert.equal(C.courtStudyAct(s,'introduce'),null);assert.equal(s.consent,consent);assert.equal(s.finding,finding);
 assert.equal(C.courtStudyAct(s,'zenith'),null,'receiving cannot precede departure');
 s=advance(s,'anchorage');assert.equal(C.courtStudyAct(s,'anchorage'),null);
 s=advance(s,'zenith');assert.equal(C.courtStudyAct(s,'hearing','compulsory'),null);
 for(const hearing of ['local','joint']){const n=advance(s,'hearing',hearing);assert.equal(C.courtStudyAct(n,'hearing',hearing),null);assert.deepEqual(C.cleanCourtStudy(JSON.parse(JSON.stringify(n))),n);}
}
assert.equal(C.courtStudyAct({heard:true,accepted:true,record:true},'conclude','hold'),null,'no unconsented witness');
const {upgrade,createSaves}=await imp('saves.js'),ships={kestrel:1},old=upgrade({v:2,story:3,flags:{flown:1}},ships);
assert.ok(!Object.hasOwn(old.flags,'courtStudy'),'old saves do not enroll in the Court');
const saved=cleanTest=>C.cleanCourtStudy(cleanTest),complete=saved({heard:true,accepted:true,record:true,consent:'public-only',finding:'hold',introduced:true,anchorage:true,zenith:true,hearing:'local'}),storage=new Map(),disk=createSaves({ls:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},ships,title:n=>'Slot '+n,now:()=>1000});
assert.ok(disk.write(1,{v:2,story:3,credits:77,flags:{flown:1,courtStudy:complete}}));
const continued=disk.read(1);assert.deepEqual(continued.flags.courtStudy,complete);assert.equal(continued.story,3);assert.equal(continued.credits,77);assert.equal(continued.flags.hush,undefined);

const [cx,cy,cz]=C.CASE_RECORD;
assert.ok(P.sanctuaryInside({x:cx,y:cy,z:cz})&&!hit(world,cx,cz),'public register physically accessible');
for(let t=0;t<=1;t+=.01)assert.ok(!hit(world,250+(cx-250)*t,11.1+(cz-11.1)*t),'clear public register approach');
const anchorage=buildDistrict(DISTRICTS.find(d=>d.id==='anchorage'),{surfaceRoads:true}),a=anchorage.spots.concourse;
const atHeight=(boxes,x,y,z,r=.55)=>boxes.some(b=>b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r&&b.y0<y+1.85&&b.y1>y+.25);
assert.ok(!atHeight(anchorage.boxes,a.x,a.y,a.z),'existing departure desk has player clearance');
const Z=await imp('zenith.js'),z=Z.zenithPoint('marketDirectory').add(new THREE.Vector3(...C.ROUTE_ZENITH_OFFSET)).sub(new THREE.Vector3(...Z.ZENITH_POS));
assert.ok(!atHeight(Z.buildZenith().boxes,z.x,z.y,z.z),'existing Zenith directory approach has player clearance');
console.log('Fractured Routes: receipts ordered, both public hearings one-time, existing native transit anchors clear');
console.log('Court story: old/malformed saves, six consent-verdict combinations, refusal and repeat protection, actual register route pass');
// Sivi's existing read-only review must acknowledge the actual ending, without
// revealing a refused or anonymous witness or changing the saved relationship.
{
 const {G}=await imp('core.js'),{ui}=await imp('ui.js');
 const originalChoose=ui.choose;let dialog;ui.choose=q=>{dialog=q;};
 const findingLines={hold:/both readings remain/,correct:/public correction names no witness/,compare:/independent passenger office/};
 const hearingLines={local:/local hearing/,joint:/limited joint comparison/};
 try {
  for(const consent of ['anonymous','public-only'])for(const finding of ['hold','correct','compare'])for(const hearing of [null,'local','joint']){
   const current={heard:true,accepted:true,consent,record:true,finding,introduced:!!hearing,anchorage:!!hearing,zenith:!!hearing,hearing};
   assert.ok(disk.write(1,{v:2,story:3,credits:77,flags:{courtStudy:current}}));
   const resumed=disk.read(1);G.flags=resumed.flags;G.story=resumed.story;G.credits=resumed.credits;
   const before=JSON.stringify(G.flags);let writes=0;G.api={save:()=>{writes++;}};
   const study=C.createCourtStudy(),opt=study.offerSivi().find(o=>o.t==='Review your witness boundary');assert.ok(opt);
   opt.f();
   assert.equal(dialog.name,'Sivi');assert.deepEqual(dialog.opts.map(o=>o.t),['Thank you']);
   assert.match(dialog.text,consent==='anonymous'?/without my name/:/would not provide testimony/);
   assert.match(dialog.text,findingLines[finding]);
   if(hearing)assert.match(dialog.text,hearingLines[hearing]);
   else assert.doesNotMatch(dialog.text,/local hearing|limited joint comparison/);
   assert.equal(JSON.stringify(G.flags),before);assert.equal(G.credits,77);assert.equal(G.story,3);assert.equal(writes,0);
   // Recreate the valid existing receipt checkpoint for the hearing choice,
   // then verify Neret recalls the same prior decisions before/after filing.
   const hearingState={...current,introduced:true,anchorage:true,zenith:true};
   assert.ok(disk.write(1,{v:2,story:3,credits:77,flags:{courtStudy:hearingState}}));
   G.flags=disk.read(1).flags;
   const stateBefore=JSON.stringify(G.flags),beforeWrites=writes;
   const keeper=study.offerNeret().find(o=>o.t===(hearing?'Review the Fractured Routes filing':'Discuss the fractured public routes'));
   assert.ok(keeper);keeper.f();assert.equal(dialog.name,'Keeper Neret');
   assert.match(dialog.text,consent==='anonymous'?/anonymous observation/:/chose not to give testimony/);
   assert.match(dialog.text,{hold:/retained the contradiction/,correct:/published a nameless correction/,compare:/independent clock comparison/}[finding]);
   if(hearing) {
    assert.match(dialog.text,hearing==='local'?/local public hearing asks Halden/:/limited joint comparison asks independent offices/);
    assert.deepEqual(dialog.opts.map(o=>o.t),['Leave']);
   } else {
    assert.match(dialog.text,/Halden register, Anchorage’s delay receipt and Zenith’s later acknowledgement/);
    assert.deepEqual(dialog.opts.map(o=>o.t),['File a local public hearing','File a limited joint comparison','Decide later']);
   }
   assert.equal(JSON.stringify(G.flags),stateBefore);assert.equal(writes,beforeWrites);
   study.suspend();
  }
  G.flags={};assert.equal(C.createCourtStudy().offerSivi().length,0,'no unearned review');
 } finally {ui.choose=originalChoose;}
 console.log('Court Sivi and Neret dialogue: 18 saved consent/finding/hearing paths each acknowledge outcomes; pre-hearing choices remain available without writes, no unearned review');
}
console.log(`Listening Court: native connected route, preserved landing pads; ${draws} GLB draws / ${tri} tris / ${bytes} bytes; all leases evicted; repeatable and interruptible quiet intervals pass`);process.exit(0);
