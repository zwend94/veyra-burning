// Emberstrand Harbour, without a browser: real floor and collision walking,
// the registered interactions, daily limits, saves, budgets and teardown.
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const noop=()=>{};
const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=noop;
const {G,V3}=await import('../js/core.js');
const {groundHeight,REGIONS,cleanElyndra}=await import('../js/elyndra-data.js');
const D=await import('../js/elyndra-harbour-data.js');
const {cleanHarbour,harbourAct,ventReadings,reefCondition,REEF_WORK}=await import('../js/elyndra-harbour-state.js');
const {buildElyndraScene}=await import('../js/elyndra-scene.js');
const {groundAt,solid,addProvider,setFloor,moveBody}=await import('../js/world.js');
const {surfaceFor,prepareZone,registerOrbit,orbitFor}=await import('../js/universe.js');
const {merchant}=await import('../js/merchants.js');
await import('../js/veyra.js');await import('../js/kharuun.js');await import('../js/elyndra.js');
if(!orbitFor('space'))registerOrbit({zone:'space'});

// ---- pure record
assert.deepEqual(cleanHarbour(null),cleanHarbour({}));
const junk=cleanHarbour({cargo:'__proto__',shipped:-1,vents:{day:'x',mask:99,done:true},reef:[],trips:1e12,lantern:1.5});
assert.deepEqual(junk,cleanHarbour({}));
assert.deepEqual(cleanElyndra({harbour:{cargo:'clay',junk:1}}).harbour,{...cleanHarbour({}),cargo:'clay'});
assert.equal(cleanElyndra({}).harbour,undefined,'older saves gain no table');
{
 let s=harbourAct({},'accept','clay',100);assert.equal(s.cargo,'clay');
 assert.equal(harbourAct(s,'accept','paper',100),null,'one consignment at a time');
 assert.equal(harbourAct(s,'deliver','paper',100),null,'wrong desk');
 s=harbourAct(s,'deliver','clay',100);assert.equal(s.trips,1);
 assert.equal(harbourAct(s,'accept','clay',100),null,'one paid consignment a day');
 assert.equal(harbourAct(s,'accept','clay',99),null,'clock set back does not reopen');
 assert.ok(harbourAct(s,'accept','clay',101));
 for(let day=0;day<40;day++){
  const r=ventReadings(day),hot=r.filter(q=>q.hot);assert.equal(hot.length,1);
  for(const q of r)if(!q.hot)assert.ok(hot[0].heat>q.heat+4&&hot[0].sulphur>q.sulphur+10,'the anomaly is legible on day '+day);
  let v={};assert.equal(harbourAct(v,'classify',hot[0].id,day),null,'no classification unsampled');
  for(const q of r){v=harbourAct(v,'sample',q.id,day);assert.ok(v);assert.equal(harbourAct(v,'sample',q.id,day),null);}
  assert.equal(harbourAct(v,'classify',r.find(q=>!q.hot).id,day),null);
  v=harbourAct(v,'classify',hot[0].id,day);assert.ok(v.vents.done);assert.equal(harbourAct(v,'classify',hot[0].id,day),null);
  assert.equal(harbourAct(v,'sample',r[0].id,day-1),null);assert.ok(harbourAct(v,'sample',r[0].id,day+1));
  let f={};for(let i=0;i<3;i++){const frame=D.REEF_FRAMES[i].id,want=REEF_WORK[reefCondition(day,i)].fix;
   for(const fix of ['brush','free','leave'])if(fix!==want)assert.equal(harbourAct(f,'tend',{frame,fix},day),null);
   f=harbourAct(f,'tend',{frame,fix:want},day);assert.ok(f);}
  assert.ok(harbourAct(f,'file-reef',null,day).reef.done);
 }
 assert.equal(new Set([...Array(30).keys()].map(d=>reefCondition(d,0))).size,3,'all three nursery conditions occur');
 let b={};assert.equal(harbourAct(b,'file-beacons',null,5),null);for(const q of D.BEACONS)b=harbourAct(b,'light',q.id,5);
 assert.ok(harbourAct(b,'file-beacons',null,5).beacons.done);
 assert.ok(harbourAct({},'lantern',null,5));assert.equal(harbourAct({lantern:5},'lantern',null,5),null);
}

// ---- ground, collision and ordinary walking
G.zone='elyndra';
const scene=buildElyndraScene(),undo=setFloor('elyndra',groundHeight),unbox=addProvider('elyndra',(x,z,r,out)=>{for(const b of scene.boxes)if(b.x0<x+r&&b.x1>x-r&&b.z0<z+r&&b.z1>z-r)out.push(b);});
const body=(x,z)=>({p:V3(x,groundHeight(x,z),z),v:V3(),w:.32,h:1.75,ground:true});
function walk(b,x,z){for(let i=0;i<3000;i++){const dx=x-b.p.x,dz=z-b.p.z,d=Math.hypot(dx,dz);if(d<.3&&b.ground)return;b.v.x=d>.25?dx/d*Math.min(4,d*30):0;b.v.z=d>.25?dz/d*Math.min(4,d*30):0;b.v.y=Math.max(-42,b.v.y-22/30);moveBody(b,1/30);}assert.fail('blocked walking to '+[x,z]+' at '+b.p.toArray().map(n=>n.toFixed(1)));}
// From the existing Vesper Cells floor, down the causeway, through the gate.
const b=body(-700,749);walk(b,-676,764);
for(const [x,z] of D.CAUSEWAY)walk(b,x,z);
walk(b,-564,806);assert.ok(Math.abs(b.p.y-D.HARBOUR.y)<.1,'on the quay');
// And back up.
for(const [x,z] of [...D.CAUSEWAY].reverse())walk(b,x,z);walk(b,-676,764);walk(b,-564,806);
console.log('Causeway walked both ways between Vesper Cells and the quay');
const into=(room,[x,,z])=>{const r=D.ROOMS[room],[dx,dz]=D.doorOf(r),q=body(-564,D.PROMENADE_Z);walk(q,dx,D.PROMENADE_Z);walk(q,dx,dz-r.face*.8);walk(q,x,z);walk(q,dx,dz-r.face*.8);walk(q,dx,D.PROMENADE_Z);};
into('hall',D.HARBOUR_SPOTS.desk);into('station',D.HARBOUR_SPOTS.bench);into('chandlery',D.HARBOUR_SPOTS.counter);into('tea',D.HARBOUR_SPOTS.host);into('loft',D.HARBOUR_SPOTS.suite);
const out=(x,z)=>{const q=body(-564,D.PROMENADE_Z);walk(q,x,D.PROMENADE_Z);walk(q,x,z);walk(q,x,D.PROMENADE_Z);};
for(const q of [D.VENTS[0],D.VENTS[2],...D.REEF_FRAMES])out(q.at[0],q.at[2]);
{const q=body(-564,806);for(const [x,z] of [[-566,806],[-566,821],[-570,836]])walk(q,x,z);}
for(const [key,[x,y,z]] of Object.entries(D.HARBOUR_SPOTS)){assert.ok(Math.abs(groundAt(x,y+.5,z)-y)<.1,key+' floor');assert.equal(solid(x,y+1,z,.35,.75).length,0,key+' clear');}
for(const q of [...D.VENTS,...D.REEF_FRAMES,...D.BEACONS,...Object.values(D.CARGO)]){const [x,y,z]=q.at;assert.ok(Math.abs(groundAt(x,y+.5,z)-y)<.3,q.name+' floor '+groundHeight(x,z));assert.equal(solid(x,groundHeight(x,z)+1,z,.35,.75).length,0,q.name+' clear');}
// Nothing beside the rails lifts a walker onto the arch or gate posts.
for(const [x,z,vx] of [[-500,800,4],[-500,812,4],[-500,799.7,4],[-579,796,4],[-579,816,4]]){const q=body(x,z);for(let i=0;i<120;i++){q.v.set(vx,-.8,0);moveBody(q,1/30);}assert.ok(q.p.y<D.HARBOUR.y+1,'not lifted at '+[x,z]+' '+q.p.y);}
// The ferry pier is level, walkable and fenced.
{const q=body(-495,809);walk(q,-492,809);walk(q,-486,806);walk(q,-483.5,806);assert.ok(Math.abs(q.p.y-D.HARBOUR.y)<.1,'on the pier');
 for(const [vx,vz] of [[4,0],[0,4],[0,-4]]){const p=body(-495,808);walk(p,-486,806);for(let i=0;i<120;i++){p.v.set(vx,-.8,vz);moveBody(p,1/30);}assert.ok(Math.abs(p.p.y-D.HARBOUR.y)<.1&&p.p.x<-482&&p.p.z>801.5&&p.p.z<810.5,'pier fence '+[vx,vz]+' '+p.p.toArray());}}
// The rails hold a walker on the quay on the three seaward sides.
for(const [x,z,vx,vz] of [[-500,800,4,0],[-540,806,0,0],[-502,779,0,-4],[-502,836,0,4]]){const q=body(x,z);for(let i=0;i<200;i++){q.v.set(vx,-.8,vz);moveBody(q,1/30);}assert.ok(q.p.x<=D.QUAY.x1&&q.p.z>=D.QUAY.z0&&q.p.z<=D.QUAY.z1&&q.p.y>3.5,'held on quay '+q.p.toArray());}
assert.ok(surfaceFor('elyndra').landable(D.HARBOUR.x,D.HARBOUR.z,4));

// ---- static budget, with the same ceilings as the rest of Elyndra
// Triangles a mesh draws. A batch is counted by the shapes its visible instances use, not by its stored pool.
const drawn=m=>{if(m.isBatchedMesh){let t=0;for(let i=0;i<m.instanceCount;i++)if(m.getVisibleAt(i))t+=m.getGeometryRangeAt(m.getGeometryIdAt(i)).count/3;return t;}return(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);};
const count=()=>{let draws=0,tris=0;const see=o=>{if(!o.visible)return;if(o.isMesh){draws++;tris+=drawn(o);}o.children.forEach(see);};see(scene.group);return{draws,tris};};
for(const [name,at] of [['harbour',V3(-532,6,808)],['gate',V3(-590,8,795)],['cinder steps',V3(-700,20,700)],['silent basin',V3(-730,20,570)],['crownwater',V3(0,9,0)],...REGIONS.map(r=>[r.id,V3(r.x,r.y,r.z)])]){
 scene.update(at,0);const n=count();assert.ok(n.draws<35&&n.tris<145000,name+' '+JSON.stringify(n));if(['harbour','gate','cinder steps','silent basin','crownwater'].includes(name))console.log('Static budget',name,n.draws,n.tris);
}
scene.update(V3(-532,6,808),0);assert.ok(scene.harbour.detail.visible&&!scene.harbour.distant.visible);
scene.update(V3(-900,60,808),0);assert.ok(!scene.harbour.detail.visible&&scene.harbour.distant.visible);
scene.update(V3(600,60,-400),0);assert.ok(!scene.harbour.detail.visible&&!scene.harbour.distant.visible);
// The reused fixtures really resolve from the approved manifest, and their
// footprints leave every counter and aisle clear.
{
 const {readFile}=await import('node:fs/promises'),{createAssetLibrary,acquireRegional}=await import('../js/asset-library.js'),{ELYNDRA_SURFACE_VARIANTS}=await import('../js/regional-asset-variants.js'),{placeAssets}=await import('../js/asset-places.js'),{HARBOUR_PROPS,HARBOUR_FURNISHINGS}=await import('../js/elyndra-scene-data.js'),{THREE}=await import('../js/core.js');
 const lib=createAssetLibrary({root:new URL('https://fixture.invalid/'),fetcher:async u=>{const f=await readFile(new URL(u.pathname.slice(1),new URL('../',import.meta.url)));return{ok:true,json:async()=>JSON.parse(f.toString()),arrayBuffer:async()=>f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)};}});
 const parent=new THREE.Group(),placed=placeAssets({parent,zone:'elyndra',rows:HARBOUR_PROPS,ground:groundHeight,manifest:lib.listing,acquire:acquireRegional(ELYNDRA_SURFACE_VARIANTS,lib.get,{listing:lib.listing})});
 // Keep original four-fixture coverage at the original centre. New narrow-
 // range placements need not all remain resident outside their own rooms.
 const original=HARBOUR_PROPS.filter(row=>!HARBOUR_FURNISHINGS.includes(row));
 for(const row of original){placed.update(0,V3(row.at[0],row.y+2,row.at[1]));await placed.ready;}
 placed.update(0,V3(-521,6,808));await placed.ready;
 const shown=row=>placed.group.children.find(o=>o.userData.placementId===row.id&&o.position.x===row.at[0]&&o.position.z===row.at[1]);
 assert.equal(original.length,4);for(const row of original)assert.ok(shown(row),'original fixture '+row.id+' mounts');
 const {ELYNDRA_SURFACE_ASSET_IDS}=await import('../js/elyndra-asset-catalog.js'),oldQuality=G.quality;
 assert.equal(HARBOUR_FURNISHINGS.length,7);
 for(const row of HARBOUR_FURNISHINGS){
  assert.ok(ELYNDRA_SURFACE_ASSET_IDS.includes(row.id),'declared in scoped package '+row.id);
  // Every quality tier keeps its real support and collision: tabletop
  // models reuse counter collision, the chair has its canonical floor proxy.
  for(const q of [0,1,2]){
   G.quality=q;placed.update(0,V3(row.at[0],row.y+2,row.at[1]));await placed.ready;
   const model=shown(row);assert.ok(model&&model.visible,'native prop '+row.id+' at quality '+q);
   const want=row.id+(q===1?'-medium':q===2?'-high':'');assert.equal(model.userData.assetVariantId,want);
   model.updateWorldMatrix(true,true);const bb=new THREE.Box3().setFromObject(model);
   assert.ok(Math.abs(bb.min.y-row.y)<.015,'base sits on tabletop '+row.id);
   if(row.solid){
    assert.equal(row.id,'quarters-lounge-chair');assert.ok(Math.abs(groundAt(row.at[0],row.y+.5,row.at[1])-row.y)<.1,'chair on dry floor');
    assert.ok(!scene.boxes.some(b=>b.x0<bb.max.x&&b.x1>bb.min.x&&b.y0<bb.max.y&&b.y1>bb.min.y&&b.z0<bb.max.z&&b.z1>bb.min.z),'chair clears original furniture/walls');
    assert.equal(solid(row.at[0],row.y+.55,row.at[1],.3,.4).length,1,'one real body collider for chair');
   }else{
    assert.ok(scene.boxes.some(b=>b.x0<bb.min.x&&b.x1>bb.max.x&&b.z0<bb.min.z&&b.z1>bb.max.z&&bb.min.y-b.y1>=-.01&&bb.min.y-b.y1<.18),'actual furniture supports '+row.id+' '+JSON.stringify(bb));
    assert.equal(row.solid,false,'existing table owns collision');
   }
  }
 }
 // With the chair's collider still registered, the existing body can
 // use the loft door/suite route and approach the seat on its free side.
 into('loft',D.HARBOUR_SPOTS.suite);
 const visitor=body(-510,821.5);walk(visitor,-511.6,822.5);walk(visitor,-510,821.5);
 G.quality=oldQuality;
 for(const [key,[x,y,z]] of Object.entries(D.HARBOUR_SPOTS))assert.equal(solid(x,y+1,z,.35,.75).length,0,key+' clear of fixtures');
 placed.update(0,V3(2000,200,2000));assert.equal(placed.mounted,0);
 assert.equal(solid(-514.7,4.55,822.5,.3,.4).length,0,'chair collider leaves with the native lease');
 placed.dispose();assert.equal(parent.children.length,0);
 console.log('Four original harbour fixtures and seven approved native furnishings, compatible Low/Medium/High mounting, support and complete release');
}
scene.dispose();undo();unbox();

// ---- the mounted surface: every registered interaction
const {ui}=await import('../js/ui.js');let options=[],text='',shop='',saved=0,toast='';
ui.choose=o=>{options=o.opts;text=o.text;};ui.banner=noop;ui.toast=t=>toast=t;
const {rpgLoad}=await import('../js/rpg.js');
G.flags={hush:false};G.story=0;G.credits=3000;G.zone='elyndra';G.mode='foot';G.handles=[];G.vehicles=[];G.player={alive:true,pos:V3()};G.places=[];rpgLoad();
G.api={interact(h){const hh={...h,remove(){G.handles.splice(G.handles.indexOf(hh),1);}};G.handles.push(hh);return hh;},save(){saved++;},radio:noop,heal:noop,shop:id=>shop=id,arrive:noop};
const planet=surfaceFor('elyndra');G.places.push(...planet.regions());await prepareZone('elyndra');planet.load();
assert.ok(planet.chart().places.some(p=>p.id===D.HARBOUR.id&&p.noTaxi));
const at=label=>{const h=G.handles.find(h=>h.label===label);assert.ok(h,label);G.player.pos.copy(h.pos).y+=1.1;options=[];h.f();return h;};
const pick=t=>{const o=options.find(o=>o.t.startsWith(t));assert.ok(o,'option '+t+' in '+options.map(o=>o.t).join(' | '));return o.f();};
const realNow=Date.now;let day=20000;Date.now=()=>day*86400000+1000;
const state=()=>cleanHarbour(G.flags.elyndra.harbour);

at('Browse Strand Chandlery');assert.equal(shop,'elyndra-strand-chandlery');assert.equal(merchant(shop).place,D.HARBOUR.id);
// Trade: choose at the hall, sign at the far desk, once a day.
for(const [id,c] of Object.entries(D.CARGO)){
 at('Ask at the Harbour Hall desk');pick('Carry '+c.name);assert.equal(state().cargo,id);
 const before=G.credits;
 for(const h of G.handles.filter(h=>h.label==='Emberstrand consignment desk')){if(h.pos.distanceTo(V3(...c.at))<1)continue;G.player.pos.copy(h.pos).y+=1.1;options=[];h.f();assert.ok(!options.some(o=>o.t.startsWith('Hand over')));}
 const desk=G.handles.find(h=>h.label==='Emberstrand consignment desk'&&h.pos.distanceTo(V3(...c.at))<1);G.player.pos.copy(desk.pos).y+=1.1;desk.f();
 const hand=options.find(o=>o.t.startsWith('Hand over'));assert.ok(hand);hand.f();assert.equal(G.credits,before+c.pay);hand.f();assert.equal(G.credits,before+c.pay,'no second payment');
 at('Ask at the Harbour Hall desk');assert.ok(!options.some(o=>o.t.startsWith('Carry')));day++;
}
assert.equal(state().trips,3);
at('Ask at the Harbour Hall desk');pick('Carry pump gaskets');at('Ask at the Harbour Hall desk');pick('Return the sealed');assert.equal(state().cargo,null);
// Research: three samples, a wrong call refused, the right one paid once.
for(const v of D.VENTS){at('Sample the '+v.name);pick('Take a sample');}
{const r=ventReadings(day),before=G.credits;at('Use the station research bench');for(const q of r)assert.ok(text.includes(String(q.heat)));
 pick('Flag the '+r.find(q=>!q.hot).name);assert.equal(G.credits,before);pick('Flag the '+r.find(q=>q.hot).name);assert.equal(G.credits,before+130);
 at('Use the station research bench');assert.ok(!options.some(o=>o.t.startsWith('Flag')));}
// Conservation: the right care for what each frame shows.
const label={brush:'Brush the silt',free:'Lift the line',leave:'Leave it be'};
for(let i=0;i<3;i++){const q=D.REEF_FRAMES[i],fix=REEF_WORK[reefCondition(day,i)].fix;at('Check the '+q.name);
 for(const k of Object.keys(label))if(k!==fix)pick(label[k]);assert.equal(state().reef.mask&1<<i,0);pick(label[fix]);assert.ok(state().reef.mask&1<<i);}
{const before=G.credits;at('Use the station research bench');pick('File today');assert.equal(G.credits,before+100);at('Use the station research bench');assert.ok(!options.some(o=>o.t.startsWith('File today')));}
// Exploration: three beacons, then the log.
for(const q of D.BEACONS){at('Tend the '+q.name);pick('Clean the glass');}
{const before=G.credits;at('Ask at the Harbour Hall desk');pick('Enter the beacon walk');assert.equal(G.credits,before+120);}
// Custom, rest and lodging.
at('Sit at the Net Loft');pick('Share a pot');at('Sit at the Net Loft');pick('Set a tide lantern for the night');assert.equal(state().lantern,day);
at('Sit at the Net Loft');assert.ok(!options.some(o=>o.t.startsWith('Set a tide')));
{const before=G.credits;at('Strand Loft lodging');pick('Buy it');assert.equal(G.credits,before-1700);assert.ok(G.flags.homes.own.includes('elyndra-strand-loft'));
 // The shared room sheet opens a moment later and needs a DOM; step off foot first.
 G.mode='title';await new Promise(r=>setTimeout(r,80));G.mode='foot';}
// A choice offered yesterday, from elsewhere or by another save does nothing.
day++;at('Sample the '+D.VENTS[0].name);const stale=options[0];day++;assert.equal(stale.f(),false);
at('Sample the '+D.VENTS[0].name);const away=options[0];G.player.pos.set(0,9,0);assert.equal(away.f(),false);
at('Sample the '+D.VENTS[0].name);const other=options[0],kept=G.flags;G.flags={...kept};assert.equal(other.f(),false);G.flags=kept;
G.player.alive=false;options=[];G.handles.find(h=>h.label==='Sit at the Net Loft').f();assert.equal(options.length,0);G.player.alive=true;
// Ferries: offered both ways and refused without the fare. Placing the player
// needs the rendered rig, so the crossing itself is browser coverage.
{const fare=G.credits;G.credits=10;at('Take the Emberstrand ferry');assert.equal(options.length,7);assert.equal(pick('Crownwater'),false);assert.equal(toast,'Need 30 credits.');
 const h=G.handles.find(h=>h.label==='Take a public ferry');G.player.pos.copy(h.pos).y+=1.1;h.f();const o=options.find(o=>o.t.startsWith('Emberstrand'));assert.ok(o);G.player.pos.copy(h.pos).y+=1.1;o.f();assert.equal(G.credits,10);G.credits=fare;}
// Format-2 round trip.
const {upgrade}=await import('../js/saves.js');const {VEH}=await import('../js/ships.js');
const disk=upgrade(JSON.parse(JSON.stringify({v:2,credits:G.credits,story:0,flags:G.flags,cargo:{},owned:['kestrel'],ship:'kestrel'})),VEH);
assert.deepEqual(cleanElyndra(disk.flags.elyndra).harbour,state());assert.ok(saved>10);
Date.now=realNow;
console.log('Trade, research, nursery, beacons, lantern, lodging, ferry and save guards passed');

// ---- residents keep to open floor through every change of hour
{
 const {createHarbour,residentRoute,phaseOf}=await import('../js/elyndra-harbour.js');
 const {RESIDENTS}=await import('../js/elyndra-catalog.js');
 assert.deepEqual([0,.25,.5,.8].map(phaseOf),['day','evening','night','morning']);
 const s2=buildElyndraScene();const un=addProvider('elyndra',(x,z,r,out)=>{for(const q of s2.boxes)if(q.x0<x+r&&q.x1>x-r&&q.z0<z+r&&q.z1>z-r)out.push(q);}),uf=setFloor('elyndra',groundHeight);
 const phases=['morning','day','evening','night'];let bad=[];
 for(const p of RESIDENTS)for(const a of phases)for(const c of phases){
  if(a===c)continue;let from=p.posts[a];
  for(const to of residentRoute(from,p.posts[c])){const n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.25)||1;
   for(let i=0;i<=n;i++){const x=from[0]+(to[0]-from[0])*i/n,z=from[1]+(to[1]-from[1])*i/n;if(solid(x,D.HARBOUR.y+1,z,.22,.6).length){bad.push([p.name,a,c,x.toFixed(1),z.toFixed(1)]);i=n;}}
   from=to;}
 }
 assert.deepEqual(bad.slice(0,8),[],'resident routes are clear');
 const handles=G.handles.length,parent=new (await import('../js/core.js')).THREE.Group(),figures=()=>parent.children.filter(o=>!o.isMesh).length;
 const h=createHarbour(parent);assert.equal(G.handles.length,handles+6+9+3+RESIDENTS.length);
 assert.ok(h.residents.every(q=>q.h.zone===''),'unmounted figures never offer interaction');
 const cam=V3(-532,6,806);h.setPhase(.8);h.update(.016,cam);assert.ok(figures()>0&&figures()<=4,'at most four figures');
 assert.equal(h.residents.filter(q=>q.h.zone==='elyndra').length,h.residents.filter(q=>q.g?.visible).length);
 for(const q of h.residents.filter(q=>!q.g?.visible)){assert.equal(q.h.zone,'');G.player.pos.copy(q.pos);options=[];q.h.f();assert.equal(options.length,0,'invisible resident rejects stale interaction');}
 {const d=Math.floor(Date.now()/86400000);G.flags={elyndra:{}};h.update(.016,cam);
  h.nurserySigns.forEach((m,i)=>{const state=reefCondition(d,i);assert.equal(m.silt.visible,state==='silted');assert.equal(m.line.visible,state==='snagged');});
  G.flags.elyndra.harbour={reef:{day:d,mask:7,done:false}};h.update(.016,cam);assert.ok(h.nurserySigns.every(m=>!m.silt.visible&&!m.line.visible),'tended basins read clean');}
 const jory=h.residents.find(q=>q.p.id==='elyndra-jory'),start=jory.pos.clone();h.setPhase(.25);for(let i=0;i<900;i++)h.update(.1,cam);
 assert.ok(jory.pos.distanceTo(start)>10&&!jory.path.length,'a resident walked to the evening post');assert.ok(jory.h.pos.distanceTo(jory.pos)<.01,'talk follows the person');
 h.update(.1,V3(2000,200,2000));assert.equal(figures(),0,'figures released at range');assert.ok(h.residents.every(q=>q.h.zone===''));
 h.dispose();assert.equal(G.handles.length,handles);assert.equal(parent.children.length,0);un();uf();s2.dispose();
}
planet.unload?.();
console.log('Emberstrand Harbour checks passed');
