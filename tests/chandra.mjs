import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
let denyPool=false,deniedPool=0,holdResidence=null;
const noop=()=>{},any=()=>new Proxy(function(){},{get:(_t,k)=>k===Symbol.toPrimitive?()=>'' : any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{fetch:async url=>{if(denyPool&&String(url).includes("civic-plaza-pool.glb")){deniedPool++;return new Response(null,{status:404});}if(holdResidence&&String(url).includes('residence-stack-high.glb')){holdResidence.started=true;await holdResidence.promise;}return new Response(await readFile(url));},document:any(),addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop})});
const {G,V3,THREE}=await import('../js/core.js');
const {NORTHERN_ROAD,NORTHERN_SITES,NORTHERN_LIMIT,NORTHERN_PAD,NORTHERN_SPAWN,NORTHERN_SPURS,NORTHERN_CIRCLE,northernWeight}=await import('../js/chandra-northern-data.js');
const {WILD_ROAD,WILD_SPURS,WILD_SITES}=await import('../js/chandra-wilds-data.js');
const {foldAct,foldState}=await import('../js/chandra-fold-state.js');
const {ZONE,ORBIT,CAPITAL,STATION,SITES,STEPS,state,height,advance,REGIONAL_ROADS,REMOTE,CIVIC_ASSETS,COLONNADE}=await import('../js/chandra-data.js');
const {registerOrbit,surfaceFor,orbitFor,orbitJump,descentTarget,savedPlace,planetTransit,prepareZone}=await import('../js/universe.js');
const {roots,solid,groundAt,moveBody}=await import('../js/world.js');
const {makeNorthernRoadMask}=await import('../js/chandra-northern-scene.js');
const {buildChandraScene}=await import('../js/chandra-scene.js');
const {createChandraCampaign}=await import('../js/chandra-campaign.js');
const {createFold}=await import('../js/chandra-fold.js');
const {ui}=await import('../js/ui.js');
const {merchant}=await import('../js/merchants.js');
const {createSaves}=await import('../js/saves.js');
const {rpgLoad,rpgSave,addItem,itemCount}=await import('../js/rpg.js');
const {CHANDRA_CRAFT}=await import('../js/craft-places.js');
const {CERAMIC_PROP_ROWS,NORTH_PROP_ROWS,WILD_PROP_ROWS,CULTURAL_PROP_ROWS,CHANDRA_SURFACE_ASSET_IDS,chandraSurfaceAssetUsage,openChandraSurfaceCatalog}=await import('../js/chandra.js');
const {CHANDRA_SURFACE_VARIANTS}=await import('../js/regional-asset-variants.js');
const {acquireRegional,assetVariant,assetManifest,assetResources}=await import('../js/asset-library.js');
const {canonicalAssetId}=await import('../js/asset-catalog.js');
const {ASSET_QUALITY}=await import('../js/asset-quality.js');
const regionalSurface=acquireRegional(CHANDRA_SURFACE_VARIANTS);
const p=surfaceFor(ZONE),o=orbitFor(ORBIT);
assert.ok(p&&o);assert.equal(p.orbit,ORBIT);assert.equal(p.landable(315,45),false);assert.equal(p.landable(...SITES.pad),true);for(let a=0;a<Math.PI*2;a+=.1)assert.ok(height(315+100*Math.cos(a),45+100*Math.sin(a))>=-2.00001,'dry lake rim');
registerOrbit({zone:'chandra-test-other'});assert.equal(orbitJump('chandra-test-other',p).zone,ORBIT);
assert.equal(descentTarget(ORBIT,p.center),p);
assert.equal(planetTransit(ORBIT,p,'arrive').zone,ZONE);
assert.equal(planetTransit(ZONE,p,'depart').zone,ORBIT);
const places=p.regions(),pl=places[0];G.places.push(...places);assert.deepEqual(places.map(q=>q.id),[CAPITAL,'chandra-lakecrest','chandra-orchard','chandra-watershed-hamlet','chandra-sevenbridge','chandra-lantern-market','chandra-kilnside','chandra-glasswood']);assert.equal(savedPlace(G.places,CAPITAL,ZONE),pl);
assert.ok(pl.people.length>0);assert.equal(pl.pads.length,1);
// The registered save-facing world is cold: chart/recovery/commerce, contact,
// residence and Codex records must exist before scene preparation or mounting.
const coldChildren=roots[ZONE].children.filter(c=>!c.userData?.transport).length;
assert.equal(coldChildren,0);
assert.ok(merchant('chandra-ceramics')&&merchant('chandra-lantern-stalls')&&merchant('chandra-watershed-provisions'));
const {worldMarkets}=await import('../js/economy.js'),{knownContacts}=await import('../js/relations.js');
const {CODEX}=await import('../js/journal.js'),{ownedResidenceDirectory}=await import('../js/safehouse.js');
assert.ok(worldMarkets(ZONE).some(m=>m.who==='chandra-ceramics'));
assert.ok(worldMarkets(ZONE).some(m=>m.who==='chandra-lantern-stalls'));
assert.ok(merchant('chandra-lantern-stalls').stock.some(([id,n])=>id==='glass_candy'&&n===8));
assert.ok(CODEX['sevenbridge-first-white']&&CODEX['sevenbridge-goodnight']);
assert.ok(knownContacts({rel:{'chandra-ottoline':{v:5},'chandra-north-mira':{v:5}}}).some(c=>c.id==='chandra-ottoline'));
assert.ok(knownContacts({rel:{'chandra-north-mira':{v:5}}}).some(c=>c.id==='chandra-north-mira'));
assert.ok(CODEX['chandra-north-ridge']);
const bootFlags=G.flags;try {G.flags={homes:{own:['chandra-canal-flat']}};assert.ok(ownedResidenceDirectory().some(r=>r.id==='chandra-canal-flat'));}finally{G.flags=bootFlags;}
assert.throws(()=>p.load(),/not prepared/,'cold direct mount is refused');
const pending=prepareZone(ZONE);assert.ok(pending?.then);assert.equal(prepareZone(ZONE),pending,'concurrent preparation shares one request');
assert.equal(roots[ZONE].children.filter(c=>!c.userData?.transport).length,coldChildren);await pending;
assert.equal(prepareZone(ZONE),null,'prepared scene module is reused');assert.equal(roots[ZONE].children.filter(c=>!c.userData?.transport).length,coldChildren,'preparation does not mount geometry');
console.log('Chandra save-facing boot registry, cold mount refusal and shared prepare without geometry pass');
assert.deepEqual(chandraSurfaceAssetUsage(),{leases:0,bytes:0,assets:[]});
// Asked by ID, so the listing brings in whichever catalogue holds each one.
const declared=new Set(CHANDRA_SURFACE_ASSET_IDS),manifest=await assetManifest([...declared]);
assert.equal(declared.size,CHANDRA_SURFACE_ASSET_IDS.length);assert.ok([...declared].every(id=>manifest.some(a=>a.id===id)),'every declared source ID is registered');
for(const row of [...CERAMIC_PROP_ROWS,...NORTH_PROP_ROWS,...WILD_PROP_ROWS,...CULTURAL_PROP_ROWS])assert.ok(declared.has(row.id));
const catalogueProbe=openChandraSurfaceCatalog();assert.ok(manifest.some(a=>a.id==='kharuun-hab')&&!declared.has('kharuun-hab'));
await assert.rejects(catalogueProbe.acquire('kharuun-hab'),/outside package chandra-surface/);assert.deepEqual(catalogueProbe.usage(),{leases:0,bytes:0,assets:[]});catalogueProbe.close();
const scene=buildChandraScene();const fieldTerminal=scene.visualSlots.find(q=>q.id==='witness-terminal'&&q.x===-370);assert.ok(fieldTerminal&&fieldTerminal.y>=1.15);let triangles=0,draws=0;
scene.group.traverse(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
assert.ok(triangles<65000&&draws<10,{triangles,draws});
for(const k in SITES){const [x,z]=SITES[k],y=height(x,z);assert.ok(!scene.boxes.some(b=>x>b.x0-.4&&x<b.x1+.4&&z>b.z0-.4&&z<b.z1+.4&&y+1.6>b.y0&&y<b.y1),'clear approach '+k);}
for(const [k,[x,z]] of Object.entries(WILD_SITES)){const y=height(x,z);assert.ok(!scene.boxes.some(b=>x>b.x0-.4&&x<b.x1+.4&&z>b.z0-.4&&z<b.z1+.4&&y+1.6>b.y0&&y<b.y1),"clear western approach "+k);}
// Sample actual terrain triangles using production raycasting, not the
// same floor helper twice. New high-country walking never sinks into the mesh.
const mask=makeNorthernRoadMask(),pixels=mask.image.data;
for(let i=1;i<NORTHERN_ROAD.length;i++){
 const [ax,az]=NORTHERN_ROAD[i-1],[bx,bz]=NORTHERN_ROAD[i];
 for(let j=0;j<=20;j++){
  const x=ax+(bx-ax)*j/20,z=az+(bz-az)*j/20,ix=Math.floor((x+1030)*512/2060),iz=Math.floor((z+1030)*512/2060);
  assert.ok(pixels[iz*512+ix]>=135,'continuous trail mask '+x+','+z);
 }
}mask.dispose();
scene.group.updateMatrixWorld(true);
const groundMesh=scene.group.children[0],ray=new THREE.Raycaster();
for(let i=1;i<NORTHERN_ROAD.length;i++){
 const [ax,az]=NORTHERN_ROAD[i-1],[bx,bz]=NORTHERN_ROAD[i];
 for(let j=0;j<=12;j++){
  const x=ax+(bx-ax)*j/12,z=az+(bz-az)*j/12;
  if(northernWeight(x,z)<.25)continue;
  ray.set(V3(x,500,z),V3(0,-1,0));const [hit]=ray.intersectObject(groundMesh);
  assert.ok(hit&&Math.abs(hit.point.y-height(x,z))<.02,'actual terrain contact '+x+','+z);
  if(Object.values(NORTHERN_SITES).every(q=>Math.hypot(q[0]-x,q[1]-z)>30)){
   ray.set(V3(x,height(x,z)+.55,z),V3(0,-1,0));
   const [visible]=ray.intersectObjects(scene.group.children,true);
   assert.ok(visible&&Math.abs(visible.point.y-height(x,z))<.025,'no floating trail mesh '+x+','+z);
  }
 }
}
// Existing garden centres are retained in the one regional natural batch.
const originalQuality=G.quality,natureSites=[];
for(const side of [-1,1])for(let i=0;i<6;i++)natureSites.push({x:side*(25+i*16),y:.35,z:96,w:5,h:.35});
for(const p of REMOTE)for(const side of [-1,1])for(let i=0;i<3;i++)natureSites.push({x:p.x+side*(17+3*i),y:.35,z:p.z+13,w:1.1,h:.35});
for(let i=0;i<5;i++){const x=-330+(i-2)*5,z=151;natureSites.push({x,y:height(x,z)+.32,z,w:2.1,h:.32});}
const dryEast={x:196.41391260083765,z:52.397275522816926};
natureSites.push({...dryEast,y:height(dryEast.x,dryEast.z)});
const close=(a,b)=>Math.abs(a-b)<.001;
for(const q of natureSites.filter(q=>q.w))assert.ok(scene.boxes.some(b=>close(b.x0,q.x-q.w/2)&&close(b.x1,q.x+q.w/2)&&close(b.z0,q.z-q.w/2)&&close(b.z1,q.z+q.w/2)&&close(b.y1,q.y)&&close(b.y0,q.y-q.h)), 'original planter collision '+q.x+','+q.z);
let batch=null,natureIds=[];
for(const q of [0,2,3]){
 G.quality=q;scene.update(V3(25,1,96));batch=scene.group.getObjectByName('natural-chandra-batch');
 assert.ok(batch?.isBatchedMesh&&batch.parent.children.length===1,'one existing vegetation draw batch');
 const mt=new THREE.Matrix4(),at=[];
 for(let i=0;i<batch.instanceCount;i++){batch.getMatrixAt(i,mt);at.push(mt.elements.slice(12,15));}
 natureIds=natureSites.map(q=>at.findIndex(([x,y,z])=>close(x,q.x)&&close(y,q.y)&&close(z,q.z)));
 assert.ok(natureIds.every(i=>i>=0),'all original garden and orchard centers survive quality '+q);
 assert.equal(new Set(natureIds).size,natureSites.length);
 assert.ok(batch.getVisibleAt(natureIds[6]),'near public garden tree visible');
}
scene.update(V3(5000,1,5000));assert.ok(natureIds.every(i=>!batch.getVisibleAt(i)),'far trees and shrubs culled');
scene.update(V3(25,1,96));assert.ok(batch.getVisibleAt(natureIds[6]),'garden returns without changing placement');
const geometry=batch.geometry;let naturalFreed=0;geometry.addEventListener('dispose',()=>naturalFreed++);
G.quality=originalQuality;scene.dispose();assert.equal(naturalFreed,1,'natural garden batch disposed once');
console.log('ok    Chandra 30 original vegetation centers and planter collision, one batch at Low/High/Ultra, cull/return and dispose');
let player,dialog,handles=new Set(),shop;
ui.choose=d=>dialog=d;ui.toast=noop;ui.banner=noop;
G.api={interact(o){const h={...o,remove(){handles.delete(h)}};handles.add(h);return h;},playerPos:()=>player,save:noop,shop:id=>shop=id,heal:noop,radio:noop,removeEnts:noop,dockedAt:()=>STATION};
G.zone=ZONE;G.mode='foot';G.player={alive:true};G.flags={unrelated:{safe:true}};G.credits=1000;rpgLoad({});
let story=createChandraCampaign(createFold);
const press=(name,site)=>{player=V3(SITES[site][0],height(...SITES[site]),SITES[site][1]);const h=[...handles].find(h=>h.label===name);assert.ok(h,name);h.f();};
const choose=(name)=>{const o=dialog.opts.find(o=>o.t===name);assert.ok(o,name);dialog=null;o.f?.();};
const actions=[
 ['Talk to Clerk Mara Vei','assembly','Take the public commission'],
 ['Talk to Auditor Senn Rake','ministry','Record the two receipts'],
 ['Talk to Ione Kelt','archive','Certify the copy'],
 ['Talk to Professor Neris Aven','university','Publish the record'],
 ['Talk to Envoy Pel Orrun','embassy','Record the delegation’s terms'],
 ['Talk to Keeper Essa Fenn','garden','Compare the watershed account'],
 ['Talk to Clerk Mara Vei','assembly','Recommend independent review'],
 ['Talk to Witness Ren Sova','civic','Witness the proposed reform'],
 ['Talk to Clerk Mara Vei','assembly','Ratify the recommendation'],
];
for(let i=0;i<actions.length;i++){
 assert.equal(state(G.flags).step,i);
 assert.equal(story.objective().title,STEPS[i][0]);
 const [name,site,a]=actions[i];press(name,site);choose(a);
}
press('Read the forum minutes','forum');assert.match(dialog.text,/independent review office/);
assert.equal(G.flags.chandra.step,9);assert.equal(G.flags.econ.lasting['chandra-public-record'].mul,.92);assert.equal(G.flags.econ.lasting['chandra-public-reform'].mul,.97);assert.equal(G.flags.chandra.response,'publish');assert.equal(G.flags.chandra.reform,'review');assert.equal(G.flags.unrelated.safe,true);
const alternate={};for(const [site,choice] of [['assembly','accept'],['ministry','inspect'],['archive','verify'],['university','mediate'],['embassy','listen'],['garden','compare'],['assembly','sunset'],['civic','witness'],['assembly','ratify']])assert.ok(advance(alternate,site,choice));
assert.equal(alternate.chandra.response,'mediate');assert.equal(alternate.chandra.reform,'sunset');assert.equal(advance(alternate,'assembly','ratify'),false);
const {applyChandraMarketTerms}=await import('../js/chandra-campaign.js');applyChandraMarketTerms(alternate,alternate.chandra);applyChandraMarketTerms(alternate,alternate.chandra);assert.equal(Object.keys(alternate.econ.lasting).length,2);assert.equal(alternate.econ.lasting['chandra-public-record'].mul,.97);assert.equal(alternate.econ.lasting['chandra-public-reform'].mul,.92);
const primaryFlags=G.flags;G.flags=alternate;press('Read the forum minutes','forum');assert.match(dialog.text,/temporary authority expires/);G.flags={};press('Read the forum minutes','forum');assert.match(dialog.text,/first open session/);G.flags=primaryFlags;
assert.equal(G.credits,2400);
press('Talk to Ione Kelt','archive');choose('Witness the independent review docket');assert.equal(G.flags.chandra.accountability,'review');assert.equal(G.credits,2570);
press('Talk to Envoy Pel Orrun','embassy');choose('Carry two diplomatic copies');press('Talk to Delegate Sallin Tor','lakecrest');choose('Hand over the public reform copy');press('Talk to Researcher Yven Mell','orchard');choose('Hand over the public reform copy');press('Talk to Envoy Pel Orrun','embassy');choose('Submit the two acknowledged copies');assert.equal(G.flags.chandra.liaison,'done');assert.equal(G.credits,2950);
press('Talk to Rill Venn','market');assert.match(dialog.text,/ceramic sample/);assert.match(dialog.text,/terms/);choose('Browse wares');assert.equal(shop,'chandra-ceramics');assert.ok(merchant(shop));press('Talk to Market steward','lakecrestMarket');choose('Browse provisions');assert.equal(shop,'chandra-lakecrest-market');assert.equal(merchant(shop).place,'chandra-lakecrest');
press('Visit Votive residence','residence');choose('Buy apartment (900)');assert.equal(G.credits,2050);assert.equal(G.flags.chandra.residence,true);
// Exercise its existing real service callbacks, not just the ownership flag.
assert.equal(addItem('medkit',1),1);const medBefore=itemCount('medkit');
press('Visit Votive residence','residence');choose('Store one medkit');assert.equal(itemCount('medkit'),medBefore-1);
press('Visit Votive residence','residence');choose('Retrieve one medkit');assert.equal(itemCount('medkit'),medBefore);
let healAmount=0;G.api.heal=n=>healAmount=n;
press('Visit Votive residence','residence');choose('Rest and save');assert.equal(healAmount,999);G.api.heal=noop;
assert.equal(G.credits,2050);

press('File a public service note','service');assert.equal(G.flags.chandra.service,'assigned');
press('Log Commonwater shoreline sample','shore');assert.equal(G.flags.chandra.service,'sampled');press('File a public service note','service');assert.equal(G.flags.chandra.services,1);const paid=G.credits;
press('File a public service note','service');assert.equal(G.credits,paid);assert.equal(G.flags.chandra.service,'assigned');
assert.equal(G.flags.chandra.serviceSite,'fieldCommons');assert.match(story.objective().text,/Orchard/);assert.deepEqual(story.marker().pos.toArray(),V3(SITES.fieldCommons[0],height(...SITES.fieldCommons),SITES.fieldCommons[1]).toArray());press('Log Commonwater shoreline sample','shore');assert.equal(G.flags.chandra.service,'assigned');
press('Record the public field sample','fieldCommons');choose('Enter the observation');press('File a public service note','service');assert.equal(G.flags.chandra.services,2);assert.equal(G.credits,paid+90);
press('File a public service note','service');assert.equal(G.flags.chandra.serviceSite,'lakecrestMarket');press('Check the public passenger provisions record','lakecrestMarket');choose('Enter the observation');press('File a public service note','service');assert.equal(G.flags.chandra.services,3);assert.equal(G.credits,paid+180);press('File a public service note','service');assert.equal(G.flags.chandra.serviceSite,'shore');
assert.equal(state({chandra:{step:9,service:'assigned'}}).serviceSite,'shore');

const ls=new Map(),disk=createSaves({ls:{getItem:k=>ls.get(k),setItem:(k,v)=>ls.set(k,v)},ships:{kestrel:1}});
assert.ok(disk.write(1,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));
const loaded=disk.read(1);assert.equal(loaded.flags.chandra.step,9);assert.equal(loaded.flags.chandra.residence,true);assert.equal(loaded.lastZone,ZONE);
story.dispose();assert.equal(handles.size,0);assert.equal(roots[ZONE].children.filter(c=>!c.userData?.transport).length,0);
G.flags=loaded.flags;story=createChandraCampaign(createFold);assert.equal(story.objective().title,'Public Service');story.dispose();
// Ordinary local content callbacks, all three decisions, two observed secrets,
 // recurrence, actual shared merchant and fully scoped persistence.
 G.flags={chandra:{step:9,response:'mediate',reform:'sunset'},unrelated:{safe:true}};G.credits=1000;story=createChandraCampaign(createFold);
 const wildPress=(label,k)=>{const [x,z]=WILD_SITES[k];player=V3(x,height(x,z),z);const h=[...handles].find(x=>x.label===label);assert.ok(h,label);h.f();};
 wildPress('Talk to Archivist Isha Drenn','reader');choose('Open The Unwritten Margin');assert.equal(story.objective().title,'The Unwritten Margin · I');
 wildPress('Talk to Surveyor Vel Tern','recorder');choose('Record the indistinguishable grooves and conflicting dates');
 wildPress('Talk to Archivist Isha Drenn','reader');choose('Seal workers’ identities, retain public measurements');
 wildPress('Inspect the contemporary path markers','sanctuary');choose('Trace the modern markers');
 wildPress('Talk to Keeper Lor Harin','keeper');assert.ok(!dialog.opts.some(x=>x.t.includes('Choose a silent')));
 choose('Observe the eastern light through the ribs');wildPress('Talk to Keeper Lor Harin','keeper');choose('Compare the empty place where a marker once stood');
 wildPress('Talk to Keeper Lor Harin','keeper');choose('Choose a silent practice of attention');assert.equal(story.objective().title,'The Unwritten Margin · III');
 wildPress('Talk to Archivist Isha Drenn','reader');choose('Open scheduled supervised visits');assert.equal(G.credits,1690);assert.equal(G.flags.chandra.fold.access,'supervised');assert.equal(G.flags.chandra.step,9);assert.equal(G.flags.chandra.reform,'sunset');assert.equal(G.flags.unrelated.safe,true);
 wildPress('Talk to Archivist Isha Drenn','reader');assert.match(dialog.text,/supervised/);choose('Invite Isha as your recurring field adviser');
 wildPress('Read the weathered field cache','cache');choose('Record this unmarked observation');
 wildPress('Read the unmarked edge rubbing','rubbing');choose('Record this unmarked observation');
 wildPress('Talk to Keeper Lor Harin','keeper');choose('Complete a daily reflection at the hall');assert.equal(G.credits,1880);wildPress('Talk to Keeper Lor Harin','keeper');assert.ok(!dialog.opts.some(x=>x.t.includes('daily reflection')));
 wildPress('Browse Margin Refuge Provisions','market');assert.equal(shop,'chandra-margin-exchange');assert.ok(merchant(shop));
 assert.ok(G.flags.rel['chandra-isha'].seen['fold-resolution']);assert.equal(G.flags.chandra.fold.seen,3);
 assert.ok(disk.write(2,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));
 const reloaded=disk.read(2);assert.equal(reloaded.flags.chandra.fold.access,'supervised');assert.equal(reloaded.flags.chandra.fold.adviser,true);assert.equal(reloaded.flags.chandra.fold.seen,3);
 for(const testimony of ['public','protected'])for(const practice of ['silence','count'])for(const access of ['commons','supervised','deferred']){
  let f;for(const [a,b] of [['start',null],['observe',null],['testimony',testimony],['trace',null],['reflect',1],['reflect',2],['practice',practice],['access',access]]){f=foldAct(f,a,b,9);assert.ok(f,a);}assert.equal(f.step,6);assert.equal(f.access,access);assert.equal(foldAct(f,'access',access,9),null);
 }
 assert.equal(foldAct({},'start',null,8),null);assert.equal(foldState({step:6}).step,2);
 story.dispose();assert.equal(handles.size,0);assert.equal(roots[ZONE].children.filter(c=>!c.userData?.transport).length,0);
 // Folded Sky dialogue must not authorize a new save session or an
 // old UTC day. Use native handles, real Format-2 reload and actual rewards.
 {
  const R=await import('../js/rpg.js'),J=await import('../js/journal.js'),{stow,unstow}=await import('../js/saves.js');
  const old={flags:G.flags,credits:G.credits,rpg:R.rpgSave(),journal:J.journalSave(),player,save:G.api.save,clock:Date.now};
  G.flags={chandra:{step:9,response:'mediate',reform:'sunset'}};G.credits=1000;R.rpgLoad();J.journalLoad();let writes=0;G.api.save=()=>writes++;
  const localRoot=new THREE.Group(),fold=createFold(localRoot);
  const visit=label=>{const h=[...handles].find(h=>h.label===label);assert.ok(h,label);player=h.pos.clone();h.f();return h;};
  const pick=t=>{const opt=dialog.opts.find(o=>o.t===t);assert.ok(opt?.f,t);return opt.f;};
  const read=()=>JSON.stringify({flags:G.flags,credits:G.credits,rpg:R.rpgSave(),journal:J.journalSave(),writes});
  const map=new Map(),ls={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},slots=createSaves({ls,ships:{kestrel:1}});
  const snap=()=>stow({v:2,story:1,ship:'kestrel',last:'chandra-orchard',lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}});
  const restore=n=>{const s=unstow(slots.read(n),R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=s.flags;G.credits=s.credits;R.rpgLoad(s.rpgx.rpg);J.journalLoad(s.rpgx.journal);};
  const reader='Talk to Archivist Isha Drenn',keeper='Talk to Keeper Lor Harin',protectedLabel='Seal workers’ identities, retain public measurements',daily='Complete a daily reflection at the hall';
  try{
   visit(reader);pick('Open The Unwritten Margin')();visit('Talk to Surveyor Vel Tern');pick('Record the indistinguishable grooves and conflicting dates')();
   visit(reader);const staleTestimony=pick(protectedLabel);assert.ok(slots.write(2,snap()));restore(2);let before=read();staleTestimony();assert.equal(read(),before,'obsolete protected testimony cannot alter another loaded slot');
   visit(reader);const freshTestimony=pick(protectedLabel);player.x+=100;before=read();freshTestimony();assert.equal(read(),before);visit(reader);G.player.alive=false;freshTestimony();assert.equal(read(),before);G.player.alive=true;
   pick(protectedLabel)();assert.equal(G.flags.chandra.fold.testimony,'protected');assert.equal(G.flags.chandra.fold.step,3);assert.equal(G.flags.rel['chandra-lor'].seen['fold-testimony'],1);
   visit('Inspect the contemporary path markers');pick('Trace the modern markers')();visit(keeper);pick('Observe the eastern light through the ribs')();visit(keeper);pick('Compare the empty place where a marker once stood')();visit(keeper);pick('Choose a silent practice of attention')();
   visit(reader);const staleAccess=pick('Maintain a public commons path');assert.ok(slots.write(1,snap()));restore(1);before=read();staleAccess();assert.equal(read(),before,'obsolete access decision cannot resolve a new slot');
   visit(reader);const access=pick('Open scheduled supervised visits'),credits=G.credits,xp=R.rpgSave().xp;access();assert.equal(G.flags.chandra.fold.access,'supervised');assert.equal(G.credits,credits+690);assert.equal(R.rpgSave().xp,xp+170);before=read();access();assert.equal(read(),before);
   visit(reader);pick('Invite Isha as your recurring field adviser')();assert.ok(G.flags.chandra.fold.adviser);
   // A date rollover while an ordinary choice is open must not create two payments.
   const dayNum=20000;Date.now=()=>dayNum*86400000;visit(keeper);const yesterday=pick(daily);
   Date.now=()=>(dayNum+1)*86400000;before=read();yesterday();assert.equal(read(),before,'old UTC day cannot pay on the next day');
   visit(keeper);const today=pick(daily),prior=G.credits,priorXp=R.rpgSave().xp;today();assert.equal(G.credits,prior+80);assert.equal(R.rpgSave().xp,priorXp+20);assert.equal(G.flags.chandra.fold.last,dayNum+1);
   assert.ok(slots.write(2,snap()));restore(2);before=read();today();assert.equal(read(),before);visit(keeper);assert.ok(!dialog.opts.some(q=>q.t===daily));assert.equal(G.flags.chandra.fold.adviser,true);
   Date.now=()=>(dayNum+2)*86400000;visit(keeper);const disposedDaily=pick(daily);fold.dispose();assert.equal(handles.size,0);assert.equal(localRoot.children.length,0);before=read();disposedDaily();assert.equal(read(),before);
  }finally{Date.now=old.clock;G.flags=old.flags;G.credits=old.credits;R.rpgLoad(old.rpg);J.journalLoad(old.journal);player=old.player;G.api.save=old.save;}
  console.log('Native Folded Sky stale testimony/access, legitimate quest/adviser, expired UTC daily, one paid current day, Format-2 and disposal pass');
 }
 // Actual zone registration mounts terrain collision, interactions, and a
// save-compatible carriage. Walk to the assembly and market through entrances.
G.flags={};G.vehicles=[];G.zone=ZONE;G.mode='foot';const preSurfaceLeases=assetResources().leases;p.load();
const before=roots[ZONE].children.filter(c=>!c.userData?.transport).length;
async function waitModels(count,msg){for(let i=0;i<200&&roots[ZONE].children.filter(c=>!c.userData?.transport).length!==before+count;i++)await new Promise(r=>setTimeout(r,15));assert.equal(roots[ZONE].children.filter(c=>!c.userData?.transport).length,before+count,msg);}
async function verifyStyledNative(id,instance){
  const selected=instance.userData.assetVariantId??id,lease=await regionalSurface(selected),recipe=assetVariant(CHANDRA_SURFACE_VARIANTS[id]);
  assert.equal(lease.sourceId,selected,'native selected quality asset retains its actual geometry');
  const native=[];instance.traverse(o=>{if(o.isMesh)native.push(o);});
  const materials=new Set();let matches=0;
  lease.scene.traverse(o=>{
    if(!o.isMesh)return;
    const actual=native.find(m=>m.geometry===o.geometry&&m.material.name===o.material.name&&m.material.color.equals(o.material.color)&&m.material.roughness===o.material.roughness&&m.material.metalness===o.material.metalness);
    assert.ok(actual,'native Chandra '+id+' geometry and finish match '+o.material.name);matches++;
    if(Object.hasOwn(recipe.materials,o.material.name)){assert.notEqual(actual.material,o.material);materials.add(actual.material);}
  });
  assert.ok(matches&&materials.size,id+' isolated owned material present');
  lease.release();return materials;
}
const styledCivic=CIVIC_ASSETS.filter(q=>CHANDRA_SURFACE_VARIANTS[q.id]);
let civicStyledCount=0;
let civicOwned=new Set(),civicReleased=0;
function assertCivicReleased(){assert.equal(civicReleased,civicOwned.size,'prior civic region isolated materials released');civicOwned=new Set();civicReleased=0;}

async function verifyCivic(predicate){
 for(const q of styledCivic.filter(predicate)){
   const instance=roots[ZONE].children.find(g=>g.position.x===q.x&&g.position.z===q.z);
   assert.ok(instance,'native civic asset '+q.id+' mounted at authored site');
   const owned=await verifyStyledNative(q.id,instance);for(const material of owned){civicOwned.add(material);material.addEventListener('dispose',()=>civicReleased++);}civicStyledCount++;
 }
}
await waitModels(8,'capital leases and original fixtures mounted');
{const u=chandraSurfaceAssetUsage();assert.equal(u.leases,8,'actual capital leases are owned by the surface catalogue');assert.ok(u.bytes>0&&u.assets.every(id=>declared.has(canonicalAssetId(id))));console.log('Chandra actual scoped assets '+JSON.stringify(u));}
await verifyCivic(q=>q.x>=-200&&q.x<=200);
let residenceEvictedCheck=noop;
// The actual solid Votive residence exterior selects only the authored
// geometry tier. The other three mounted civic group members stay identical.
{
 const id='residence-stack',family=ASSET_QUALITY[id],row=CIVIC_ASSETS.find(q=>q.id===id),oldQuality=G.quality;
 const current=()=>roots[ZONE].children.find(g=>g.position.x===row.x&&g.position.z===row.z);
 const groups=styledCivic.filter(q=>q.x>=-200&&q.x<=200),others=groups.filter(q=>q.id!==id).map(q=>roots[ZONE].children.find(g=>g.position.x===q.x&&g.position.z===q.z));
 assert.equal(groups.length,4);assert.equal(others.length,3);const origin=current().position.clone(),scale=current().scale.clone(),bounds=new THREE.Box3().setFromObject(current());
 const baseCollider=solid(row.x,origin.y+1,row.z,.4,.7);assert.ok(baseCollider.length>0);
 const propertyClear=solid(...[SITES.residence[0],height(...SITES.residence)+1,SITES.residence[1],.35,.8]);assert.equal(propertyClear.length,0);
 const manifest=await assetManifest(),profiles=[id,family.medium,family.high].map(k=>manifest.find(a=>a.id===k));
 const proof=[];
 async function waitResidence(k){for(let i=0;i<200;i++){const m=current();if(m?.userData.assetVariantId===k)return m;await new Promise(r=>setTimeout(r,15));}assert.fail('expected actual residential tier '+k);}
 const eye=V3(110,height(110,45)+1.7,45);
 for(const [quality,profile] of [[1,profiles[1]],[2,profiles[2]],[0,profiles[0]],[2,profiles[2]]]){
  const old=current(),owned=await verifyStyledNative(id,old),geometries=new Set();old.traverse(o=>{if(o.isMesh)geometries.add(o.geometry);});
  let md=0,gd=0;for(const m of owned)m.addEventListener('dispose',()=>md++);for(const g of geometries)g.addEventListener('dispose',()=>gd++);
  G.quality=quality;p.campaign.update(.02,eye);assert.equal(current(),old);
  const model=await waitResidence(profile.id);assert.deepEqual(model.position,origin);assert.deepEqual(model.scale,scale);assert.deepEqual(new THREE.Box3().setFromObject(model),bounds);
  assert.equal(roots[ZONE].children.filter(g=>g.position.x===row.x&&g.position.z===row.z).length,1);assert.ok(others.every(g=>g.parent===roots[ZONE]));
  assert.deepEqual(solid(row.x,origin.y+1,row.z,.4,.7),baseCollider);assert.deepEqual(solid(...[SITES.residence[0],height(...SITES.residence)+1,SITES.residence[1],.35,.8]),propertyClear);
  let localTris=0,localDraws=0;model.traverse(o=>{if(o.isMesh){localDraws++;localTris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  assert.equal(localTris,profile.triangles);assert.equal(localDraws,3);await verifyStyledNative(id,model);
  let groupTris=0,groupDraws=0;for(const g of [...others,model])g.traverse(o=>{if(o.isMesh){groupDraws++;groupTris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  const groupBytes=profile.bytes+groups.filter(q=>q.id!==id).reduce((sum,q)=>sum+manifest.find(a=>a.id===q.id).bytes,0);
  assert.equal(groupTris,localTris+1778);assert.equal(groupDraws,11);assert.equal(groupBytes,profile.bytes+35292);
  assert.ok(groupTris<=4000&&groupBytes<=80*1024);assert.equal(old.parent,null);assert.equal(md,owned.size);assert.equal(gd,geometries.size);
  proof.push([profile.id,localTris,localDraws,groupTris,groupDraws,groupBytes]);
 }
 p.campaign.update(.02,V3(80,height(80,45)+1.7,45));const canonical=await waitResidence(id);
 // Cancel a real pending high request before its fetch completes, then make
 // sure the old source survives and no late model is attached.
 let releaseFetch;holdResidence={started:false,promise:new Promise(r=>releaseFetch=r)};
 p.campaign.update(.02,eye);
 for(let i=0;i<200&&!holdResidence.started;i++)await new Promise(r=>setTimeout(r,5));
 assert.ok(holdResidence.started,'native pending variant fetch actually started');
 G.quality=0;p.campaign.update(.02,eye);releaseFetch();holdResidence=null;
 await new Promise(r=>setTimeout(r,100));assert.equal(current(),canonical);assert.ok(others.every(g=>g.parent===roots[ZONE]));
 assert.equal(roots[ZONE].children.filter(g=>g.position.x===row.x&&g.position.z===row.z).length,1);
 const lastOwned=await verifyStyledNative(id,canonical),lastGeometries=new Set();canonical.traverse(o=>{if(o.isMesh)lastGeometries.add(o.geometry);});let lastMd=0,lastGd=0;
 for(const m of lastOwned)m.addEventListener('dispose',()=>lastMd++);for(const g of lastGeometries)g.addEventListener('dispose',()=>lastGd++);
 residenceEvictedCheck=()=>{assert.equal(canonical.parent,null);assert.equal(lastMd,lastOwned.size);assert.equal(lastGd,lastGeometries.size);};
 G.quality=oldQuality;
 console.log('Native Votive quality repeated swaps, canonical far, cancellation and group budget PASS',JSON.stringify(proof));
}
const fixedColonnade=roots[ZONE].children.find(g=>g.position.x===COLONNADE.x&&g.position.z===COLONNADE.z);
assert.ok(fixedColonnade);const fixedOwned=await verifyStyledNative('metro-civic-colonnade',fixedColonnade);let fixedReleased=0;for(const material of fixedOwned)material.addEventListener('dispose',()=>fixedReleased++);
p.campaign.update(0,V3(-330,0,185));await waitModels(8,'orchard loaded and capital released');assertCivicReleased();residenceEvictedCheck();await verifyCivic(q=>q.x<-200);
p.campaign.update(0,V3(325,0,-248));await waitModels(6,'lakecrest loaded and orchard released');assertCivicReleased();await verifyCivic(q=>q.x>200);assert.equal(civicStyledCount,styledCivic.length);
p.campaign.update(0,V3(0,0,40));await waitModels(8,'capital reload remains bounded');assertCivicReleased();
const body={p:V3(0,0,118),v:V3(),w:.35,h:1.72,ground:true};
function walk(x,z){for(let i=0;i<900;i++){const dx=x-body.p.x,dz=z-body.p.z,d=Math.hypot(dx,dz);if(d<.2)return;body.v.set(dx/d*3,-.2,dz/d*3);moveBody(body,Math.min(.3,d/3));}assert.fail('blocked walk '+x+','+z);}
body.p.set(-18,0,107);walk(-18,104.5);walk(-18,106);body.p.set(0,0,118);
walk(0,-64);walk(0,64);walk(52,64);walk(52,45);assert.equal(groundAt(52,1,45),0);
walk(52,64);walk(90,64);walk(110,64);walk(...SITES.residence);const propertyHandle=[...handles].find(h=>h.label==='Visit Votive residence');assert.ok(propertyHandle&&body.p.distanceTo(propertyHandle.pos)<propertyHandle.r);
walk(110,64);walk(90,64);walk(52,64);walk(52,45);
p.campaign.update(.02,V3(52,0,45));const marketGroup=roots[ZONE].children.find(g=>g.name==='placed models');assert.ok(marketGroup);
// The craft (js/craft-places.js) share this group and stream by their own ranges.
const craftIds=new Set(CHANDRA_CRAFT.map(q=>q.id)),market=()=>marketGroup.children.filter(g=>!craftIds.has(g.userData.placementId));
for(let i=0;i<200&&market().length<5;i++)await new Promise(r=>setTimeout(r,15));
assert.equal(market().length,5,'native market arcade and ceramic shade/furnishings mounted from approved library');
assert.deepEqual(market().map(g=>g.userData.placementId).sort(),['chandra-garden-arcade','chandra-garden-arcade','market-arcade','table-set','table-set']);
assert.ok(solid(45.2,.55,44,.35,.55).length>0,'shared furniture collision persists with model');assert.equal(solid(52,.65,45,.35,.6).length,0,'central conversation remains clear');
// Both actual authored High ceramic arch spans remain passable from the
// original Ceramic Exchange entrance with the same controller/body.
assert.equal(marketGroup.children.filter(g=>g.userData.placementId==='chandra-garden-arcade'&&g.userData.assetVariantId===ASSET_QUALITY['chandra-garden-arcade'].high).length,2);
for(const [x,z] of [[52,64],[43.8,64],[43.8,57],[43.8,54.7],[43.8,64],[60.2,64],[60.2,57],[60.2,54.7],[60.2,64],[52,64],[52,45]])walk(x,z);
assert.ok(solid(45.2,.55,44,.35,.55).length>0);assert.equal(solid(52,.65,45,.35,.6).length,0);

// Test the actual production Ceramic Exchange placement, not a substitute
// scene or a renderer setting alias. The market stock and navigable aisle
// remain owned by their current systems.
const marketQuality=ASSET_QUALITY['market-arcade'],oldQuality=G.quality;
const marketModel=()=>marketGroup.children.find(g=>g.userData.placementId==='market-arcade');
const marketInitial=marketModel(),marketAt=marketInitial.position.clone(),marketBounds=new THREE.Box3().setFromObject(marketInitial);
const marketProfiles=(await assetManifest()).filter(a=>['market-arcade',marketQuality.medium,marketQuality.high].includes(a.id));
const furnitureCollision=solid(45.2,.55,44,.35,.55).length,conversationCollision=solid(52,.65,45,.35,.6).length;
async function waitMarket(id){for(let i=0;i<200;i++){const m=marketModel();if(m?.userData.assetVariantId===id)return m;await new Promise(r=>setTimeout(r,15));}assert.fail('expected actual market quality '+id);}
for(const [quality,id] of [[0,'market-arcade'],[1,marketQuality.medium],[2,marketQuality.high],[0,'market-arcade']]){
 const old=marketModel(),oldId=old.userData.assetVariantId,owned=await verifyStyledNative('market-arcade',old),geometries=new Set();
 old.traverse(o=>{if(o.isMesh)geometries.add(o.geometry);});let materialDisposals=0,geometryDisposals=0;
 for(const m of owned)m.addEventListener('dispose',()=>materialDisposals++);
 for(const g of geometries)g.addEventListener('dispose',()=>geometryDisposals++);
 G.quality=quality;p.campaign.update(.02,V3(52,0,45));const current=await waitMarket(id);
 assert.equal(marketGroup.children.filter(g=>g.userData.placementId==='market-arcade').length,1);
 assert.deepEqual(current.position,marketAt);assert.deepEqual(new THREE.Box3().setFromObject(current),marketBounds);
 const profile=marketProfiles.find(a=>a.id===id);let draws=0,tris=0;
 current.traverse(o=>{if(o.isMesh){draws++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 assert.equal(draws,3);assert.equal(tris,profile.triangles);await verifyStyledNative('market-arcade',current);
 assert.equal(solid(45.2,.55,44,.35,.55).length,furnitureCollision);assert.equal(solid(52,.65,45,.35,.6).length,conversationCollision);
 if(oldId!==id){assert.equal(old.parent,null);assert.equal(materialDisposals,owned.size);assert.equal(geometryDisposals,geometries.size);}
}
G.quality=2;p.campaign.update(.02,V3(52,0,45));const farOld=await waitMarket(marketQuality.high);
const farOwned=await verifyStyledNative('market-arcade',farOld);let farDisposals=0;for(const m of farOwned)m.addEventListener('dispose',()=>farDisposals++);
p.campaign.update(.02,V3(marketAt.x,marketAt.y,marketAt.z+31));await waitMarket('market-arcade');
assert.equal(farDisposals,farOwned.size,'distance fallback releases high regional variant');
G.quality=oldQuality;
console.log('Chandra actual Ceramic Exchange quality profiles',JSON.stringify(marketProfiles.map(a=>[a.id,a.triangles,a.draws,a.bytes])));
p.campaign.update(.02,V3(0,0,118));assert.equal(market().length,0,'market lease groups release after leaving district');
// Follow each preexisting ceramic/northern/western placement's own approach.
const styledProps=[...CERAMIC_PROP_ROWS,...WILD_PROP_ROWS,...NORTH_PROP_ROWS].filter(q=>CHANDRA_SURFACE_VARIANTS[q.id]);
for(const q of styledProps){
  const [x,z]=q.at;let instance;
  p.campaign.update(.02,V3(x,height(x,z),z));
  for(let i=0;i<200;i++){
    instance=marketGroup.children.find(g=>g.userData.placementId===q.id&&g.position.x===x&&g.position.z===z);
    if(instance)break;await new Promise(r=>setTimeout(r,15));
  }
  assert.ok(instance,'native Chandra '+q.id+' at '+q.at);
  if(q.id==='table-set')assert.equal(instance.userData.assetVariantId,ASSET_QUALITY['table-set'].high,'actual close Chandra table selects authored High geometry');
  if(q.id==='chandra-garden-arcade')assert.equal(instance.userData.assetVariantId,ASSET_QUALITY[q.id].high,'actual close Chandra arcade selects authored High geometry');
  const materials=await verifyStyledNative(q.id,instance);let released=0;for(const m of materials)m.addEventListener('dispose',()=>released++);
  p.campaign.update(.02,V3(1600,0,1600));assert.equal(released,materials.size,'region material lease released '+q.id);
}
p.campaign.update(.02,V3(0,0,118));await waitModels(8,'capital recovered after regional approaches');
console.log('native Chandra regional material fixtures',JSON.stringify({civic:civicStyledCount+1,surface:styledProps.length}));
body.p.set(-142,0,12);walk(-142,-24);assert.ok(p.chart().places.some(q=>q.id==='chandra-public-forum'));body.p.set(52,0,45);walk(52,84);walk(0,84);walk(0,12);walk(125,12); // leave via the civic thoroughfare
for(const road of REGIONAL_ROADS){
  body.p.set(road[0][0],height(...road[0]),road[0][1]);for(const [x,z] of road.slice(1))walk(x,z);
}
for(const q of REMOTE){assert.ok(savedPlace(G.places,q.id,ZONE));body.p.set(q.x,0,q.z+8);walk(...q.hall);}
body.p.set(-376,0,231);walk(-376,210);assert.ok(p.chart().places.some(q=>q.id==='chandra-field-commons'));body.p.set(-330,0,185);walk(...SITES.academyGarden);walk(...SITES.academy);walk(...SITES.academyArchive);
body.p.set(325,0,-248);walk(325,-253);walk(...SITES.culture);
// The real Lakecrest loan pavilion now mounts two shared study charts and
// two public discussion tables. Verify actual native viewer circulation and
// both existing loan decisions, not a second simulated venue.
{
 const oldQuality=G.quality,oldFlags=G.flags,oldCredits=G.credits,oldRpg=rpgSave();
 G.quality=2;
 p.campaign.update(.02,V3(325,0,-248));
 const hallRoots=()=>marketGroup.children.filter(o=>CULTURAL_PROP_ROWS.some(q=>o.userData.placementId===q.id&&o.position.x===q.at[0]&&o.position.z===q.at[1]));
 for(let i=0;i<200&&hallRoots().length<4;i++)await new Promise(r=>setTimeout(r,15));
 const mounted=hallRoots();assert.equal(mounted.length,4);
 const profiles=await assetManifest(),groups=new Map(),allGeos=new Set(),tableGeos=new Set(),owned=new Set();
 let draws=0,tris=0;
 for(const row of CULTURAL_PROP_ROWS){
   const g=mounted.find(o=>o.position.x===row.at[0]&&o.position.z===row.at[1]);assert.ok(g);
   const id=row.id==='table-set'?ASSET_QUALITY['table-set'].high:row.id;
   assert.equal(g.userData.assetVariantId,id);
   const profile=profiles.find(a=>a.id===id);assert.ok(profile);
   groups.set(id,profile.bytes);
   const geos=[];g.traverse(m=>{if(m.isMesh){draws++;tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;geos.push(m.geometry);allGeos.add(m.geometry);}});
   assert.equal(geos.length,profile.draws);
   if(row.id==='table-set'){for(const geom of geos)tableGeos.add(geom);for(const m of await verifyStyledNative('table-set',g))owned.add(m);}
   assert.ok(solid(row.at[0],.5,row.at[1],.35,.5).length,'actual furnishings have low collision');
 }
 assert.equal(draws,12);assert.equal(tris,4870);
 assert.equal([...groups.values()].reduce((a,b)=>a+b,0),57284);
 assert.equal(allGeos.size,6,'two shared source families, not duplicate geometry buffers');
 for(const z of [-255,-254,-253,-252,-251,-250,-249,-248,-247,-246,-245,-244,-243,-242]){
   for(const x of [322.5,324,325,326,327.5])assert.equal(solid(x,.8,z,.35,.7).length,0,'five metre central public aisle '+x+','+z);
 }
 // Start outside pavilion, ordinary foot route to central host and around
 // viewers on both sides without intersecting exhibits or discussion tables.
 body.p.set(307,height(307,-225),-225);
 for(const q of [[307,-248],[325,-248],[325,-253],[325,-248],[325,-247],[318,-247],[315.5,-247],[318,-247],[325,-247],[332,-247],[334.5,-247],[332,-247],[325,-247],[325,-242],[325,-248]])walk(...q);
 for(const [choice,label] of [['shared','Recommend a shared exhibition'],['rotate','Recommend rotating local loans']]){
   G.flags={unrelated:{safe:true}};G.credits=1000;rpgLoad({});
   for(const [site,action] of [['assembly','accept'],['ministry','inspect'],['archive','verify'],['university','publish'],['embassy','listen'],['garden','compare'],['assembly','review'],['civic','witness'],['assembly','ratify']])assert.ok(advance(G.flags,site,action));
   press('Talk to Delegate Sallin Tor','lakecrest');choose('Hear the exhibition dispute');
   player=body.p.clone();assert.ok(player.distanceTo(V3(325,0,-248))<.2);
   const h=[...handles].find(o=>o.label==='Visit Lakecrest cultural hall');assert.ok(h&&player.distanceTo(h.pos)<h.r);
   h.f();choose('Inspect the loan terms');
   press('Talk to Envoy Pel Orrun','embassy');choose('Ask the envoy for reciprocal terms');
   press('Talk to Delegate Sallin Tor','lakecrest');const done=dialog.opts.find(o=>o.t===label).f;done();done();
   assert.equal(G.credits,1320);assert.equal(G.flags.chandra.immersion.culture.choice,choice);assert.equal(G.flags.chandra.step,9);
   assert.ok(disk.write(3,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));assert.equal(disk.read(3).flags.chandra.immersion.culture.choice,choice);
 }
 G.flags=oldFlags;G.credits=oldCredits;rpgLoad(oldRpg);G.quality=oldQuality;
 let disposed=0,geometryDisposed=0;for(const m of owned)m.addEventListener('dispose',()=>disposed++);for(const g of tableGeos)g.addEventListener('dispose',()=>geometryDisposed++);
 // Two chart/table model leases share original buffers. Their geometry
 // remains valid until the last lease leaves this zone/range.
 p.campaign.update(.02,V3(1600,0,1600));
 assert.equal(hallRoots().length,0);assert.ok(mounted.every(o=>o.parent===null));assert.equal(disposed,owned.size);assert.equal(geometryDisposed,tableGeos.size,'last nearby High table lease releases its three shared geometries');
 for(const row of CULTURAL_PROP_ROWS)assert.equal(solid(row.at[0],.5,row.at[1],.35,.5).length,0,'evicted furniture collision');
 console.log('Lakecrest actual four furnishings/12 draws/4870 High triangles/57284 shared bytes, visitor movement and both persisted loan decisions pass');
}
body.p.set(372,0,-191);walk(...SITES.lakecrestMarket);assert.ok(p.chart().places.some(q=>q.id==='chandra-lakecrest-market'));
// Native western approach sampled by the same physical collision provider.
 body.p.set(-336,height(-336,255),255);for(const q of [[-336,245],[-319,245],[-310,223],[-310,205],[-309,171],[-320,160],[-330,160]])walk(...q);for(const q of WILD_ROAD.slice(1))walk(...q);
 walk(-445,-265);walk(-445,-248);walk(-440,-231);walk(-421,-190);walk(-415,-166);walk(-432,-174);walk(-415,-166);walk(-410,-158);walk(-410,-142);
 p.campaign.update(.02,V3(-410,14,-142));
 const wildGroup=roots[ZONE].children.find(g=>g.name==='placed models');assert.ok(wildGroup);
 for(let i=0;i<200&&wildGroup.children.length<3;i++)await new Promise(r=>setTimeout(r,15));
 assert.equal(wildGroup.children.length,3,'three approved native western furnishing leases actually mounted');
 body.p.set(-410,height(-410,-145),-145);for(const q of WILD_SPURS[0].slice(1)){walk(...q);}walk(...WILD_SITES.lodge);
 // Walk the full northern circuit through the same production body solver.
 body.p.set(NORTHERN_ROAD[0][0],height(...NORTHERN_ROAD[0]),NORTHERN_ROAD[0][1]);
 for(const q of NORTHERN_ROAD.slice(1))walk(...q);
 // Native wilderness interactions, exact one-time rewards and disk state.
 const commonNotice='Read the common-table notice';
 const notice=(match,notMatch)=>{
  const snapshot=JSON.stringify({flags:G.flags,credits:G.credits,rpg:rpgSave(),journal:G.journal});
  const oldSave=G.api.save;let writes=0;G.api.save=()=>writes++;
  try {
   choose(commonNotice);assert.equal(dialog.sub,'Common-table notice');assert.match(dialog.text,match);if(notMatch)assert.doesNotMatch(dialog.text,notMatch);
   const text=dialog.text;choose('Back to Mira');assert.equal(dialog.name,'Mira Solen');
   assert.equal(JSON.stringify({flags:G.flags,credits:G.credits,rpg:rpgSave(),journal:G.journal}),snapshot,'notice/return is read-only');assert.equal(writes,0);return text;
  }finally{G.api.save=oldSave;}
 };
 let expiredNotice=null;
 for(const [k,label,option] of [['ridge','Inspect Amethyst Ridge','Record this field observation'],['shelter','Inspect Slate Hollow','Record this field observation'],['village','Talk to Mira Solen','Publish observations; protect the fragile site']]){
  const q=NORTHERN_SITES[k];player=V3(q[0],height(...q),q[1]);const h=[...handles].find(h=>h.label===label);
  assert.ok(h,label);const prior=G.credits;h.f();
  if(k==='village'){
   notice(/visitors have not yet agreed/,/You asked that|completed ground/);
   const original=structuredClone(G.flags),rpgBefore=rpgSave(),journalBefore=structuredClone(G.journal);
   choose('Publish the public observations and route');assert.equal(G.credits,prior+45);
   assert.equal(G.flags.chandra.northern.decision,'public');h.f();assert.match(dialog.text,/observations and approach be published/);
   const publicText=notice(/Both are recorded for public review/,/without advertising/);
   assert.ok(disk.write(2,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));
   G.flags=disk.read(2).flags;h.f();assert.equal(notice(/Both are recorded for public review/),publicText,'public notice from actual saved decision');
   expiredNotice=dialog.opts.find(o=>o.t===commonNotice).f;
   // Return to the unchanged prechoice fixture for the original protected route.
   G.flags=original;G.credits=prior;rpgLoad(rpgBefore);G.journal=journalBefore;h.f();
  }
  choose(option);assert.equal(G.credits,prior+45);h.f();
  if(k==='village'){
   assert.match(dialog.text,/without advertising the fragile site/);
   assert.match(dialog.text,/There you are again/);
   const staleState=dialog;expiredNotice();assert.equal(dialog,staleState,'stale notice cannot open another saved slot');
   notice(/restriction are recorded.*public refuge and its marked path remain open/,/approach be published/);
  }
  assert.ok(!dialog.opts.some(o=>o.t===option));assert.equal(G.credits,prior+45);
  p.campaign.update(.02,player);const placed=roots[ZONE].children.find(g=>g.name==='placed models');
  const id={ridge:'ruin-stela',shelter:'listener-chime',village:'cargo-crate'}[k];
  for(let i=0;i<200&&!placed.children.some(g=>g.userData.placementId===id);i++)await new Promise(r=>setTimeout(r,15));
  assert.ok(placed.children.some(g=>g.userData.placementId===id),id+' native lease');
 }
 const refuge=savedPlace(G.places,'chandra-watershed-hamlet',ZONE);
 assert.ok(refuge&&refuge.pads.length===1);assert.deepEqual(refuge.spots.spawn.toArray(),V3(NORTHERN_SPAWN[0],height(...NORTHERN_SPAWN),NORTHERN_SPAWN[1]).toArray());
 const [px,pz]=NORTHERN_PAD,py=height(px,pz);for(const dx of [-7,0,7])for(const dz of [-7,0,7]){
  assert.ok(Math.abs(groundAt(px+dx,py+6,pz+dz)-py)<.7,'level physical landing sample');assert.equal(solid(px+dx,py+1.2,pz+dz,.5,.5).length,0,'landing clearance');
 }
 body.p.set(px,py,pz);for(const q of [...NORTHERN_SPURS[0]].reverse().slice(1))walk(...q);
 const circleEye=V3(NORTHERN_CIRCLE[0],height(...NORTHERN_CIRCLE),NORTHERN_CIRCLE[1]),circleQuality=G.quality;
 G.quality=2;
 p.campaign.update(.02,circleEye);
 const circleGroup=roots[ZONE].children.find(g=>g.name==='placed models');
 for(let i=0;i<200&&!circleGroup.children.some(g=>g.userData.placementId==='listener-cell');i++)await new Promise(r=>setTimeout(r,15));
 assert.ok(circleGroup.children.some(g=>g.userData.placementId==='listener-cell'),'native reflection circle GLB');
 for(let i=0;i<200&&!circleGroup.children.some(g=>g.userData.placementId==='listener-cell'&&g.userData.assetVariantId==='listener-cell-high');i++)await new Promise(r=>setTimeout(r,15));
 assert.ok(circleGroup.children.some(g=>g.userData.placementId==='listener-cell'&&g.userData.assetVariantId==='listener-cell-high'),'actual High native reflection chamber');
 assert.equal(G.flags.chandra.northern.seen,7);assert.equal(G.flags.chandra.northern.decision,'protected');choose('Browse refuge supplies');assert.equal(shop,'chandra-watershed-provisions');
 assert.ok(disk.write(1,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));
 assert.deepEqual(disk.read(1).flags.chandra.northern,{seen:7,decision:'protected'});
 const protectedFlags=G.flags;G.flags=disk.read(1).flags;
 player=V3(NORTHERN_SITES.village[0],height(...NORTHERN_SITES.village),NORTHERN_SITES.village[1]);
 [...handles].find(h=>h.label==='Talk to Mira Solen').f();
 notice(/without advertising the fragile site/,/approach be published/);G.flags=protectedFlags;
 console.log('Actual Watershed predecision/public/protected civic notice, both saved choices, changed relationship greeting, read-only return and stale-slot refusal pass.');

 // Physical reflection puzzle: old observed sites/choice remain and actual
 // leased circle colliders leave all three distinct marked approaches clear.
 const {REFLECTION_POINTS,REFLECTION_START,REFLECTION_CANCEL,REFLECTION_CODEX,reflectionAct,reflectionOrigin,cleanReflection}=await import('../js/chandra-reflection.js');
 const {boundedGroundPath}=await import('../js/surface-path.js'),{unlocked}=await import('../js/journal.js');
 assert.equal(reflectionAct({},'start',null,{agreed:false}),null);
 assert.equal(reflectionOrigin({convergence:{v:1,done:['cv_chandra'],picks:{chandra:'voices'}}}),'local');
 for(const origin of ['local','count','voices']){
  let t=reflectionAct({},'start',null,{agreed:true,origin}).state;
  assert.equal(reflectionAct({},'cancel',null,{agreed:true}),null);assert.equal(reflectionAct(t,'cancel',null,{agreed:false}),null);
  const abandoned=reflectionAct(t,'cancel',null,{agreed:true});assert.equal(abandoned.result,'cancelled');assert.deepEqual(abandoned.state,cleanReflection(null));
  t=reflectionAct(t,'touch','sky',{agreed:true}).state;assert.equal(t.index,0);assert.equal(t.attempts,1);
  for(const key of ['ground','shade','sky'])t=reflectionAct(t,'touch',key,{agreed:true}).state;
  assert.equal(t.step,2);assert.equal(reflectionAct(t,'touch','ground',{agreed:true}),null);assert.equal(reflectionAct(t,'cancel',null,{agreed:true}),null);
 }
 const oldNorthern=JSON.stringify(G.flags.chandra.northern),oldStep=G.flags.chandra.step,cr=G.credits,xp=G.rpg.xp;
 G.flags.convergence={v:1,heard:true,done:['cv_arrivals','cv_kharuun','cv_chandra'],picks:{chandra:'voices'}};
 const oldCv=JSON.stringify(G.flags.convergence);
 player=V3(NORTHERN_SITES.village[0],height(...NORTHERN_SITES.village),NORTHERN_SITES.village[1]);const mira=[...handles].find(h=>h.label==='Talk to Mira Solen');mira.f();choose(REFLECTION_START);
 assert.equal(G.flags.chandra.northern.reflection.origin,'voices');
 const clear=(x,z)=>height(x,z)>1&&solid(x,height(x,z)+1,z,.42,.75).length===0;
 body.p.copy(player);body.v.set(0,0,0);
 const touchMark=key=>{const q=REFLECTION_POINTS[key],begin=[body.p.x,body.p.z];assert.ok(clear(...q.at),'physical inlay clear of leased stones '+key);
  const route=boundedGroundPath(begin,q.at,{clear,center:[(begin[0]+q.at[0])/2,(begin[1]+q.at[1])/2],step:1,extent:42});assert.ok(route,'native circle path '+key);
  for(const w of route.slice(1))walk(...w);player=body.p.clone();p.campaign.update(.02,player);
  const h=[...handles].find(h=>h.label===q.label);assert.ok(h&&h.zone===ZONE);h.f();
 };
 touchMark('shade');assert.equal(G.flags.chandra.northern.reflection.index,0);assert.equal(G.flags.chandra.northern.reflection.attempts,1);
 touchMark('ground');assert.equal(G.flags.chandra.northern.reflection.index,1);
 assert.ok(disk.write(1,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));assert.equal(cleanReflection(disk.read(1).flags.chandra.northern.reflection).index,1);
 // Mira can intentionally abandon a partially saved sequence, without
 // changing the already recorded visit, reward, XP or relationship.
 const relBefore=JSON.stringify(G.flags.rel);
 player=V3(NORTHERN_SITES.village[0],height(...NORTHERN_SITES.village),NORTHERN_SITES.village[1]);body.p.copy(player);body.v.set(0,0,0);
 mira.f();assert.match(dialog.text,/set the circuit aside/);const stale=dialog.opts.find(o=>o.t===REFLECTION_CANCEL).f;choose(REFLECTION_CANCEL);
 assert.deepEqual(cleanReflection(G.flags.chandra.northern.reflection),cleanReflection(null));
 assert.equal(G.credits,cr);assert.equal(G.rpg.xp,xp);assert.equal(JSON.stringify(G.flags.rel),relBefore);
 assert.equal(G.flags.chandra.northern.seen,7);assert.equal(G.flags.chandra.northern.decision,'protected');
 assert.ok([...handles].filter(h=>Object.values(REFLECTION_POINTS).some(q=>q.label===h.label)).every(h=>h.zone===''));
 assert.ok(disk.write(1,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));
 assert.deepEqual(cleanReflection(disk.read(1).flags.chandra.northern.reflection),cleanReflection(null));
 mira.f();choose(REFLECTION_START);const restarted=G.flags.chandra.northern.reflection;stale();assert.equal(G.flags.chandra.northern.reflection,restarted);assert.equal(restarted.step,1);
 touchMark('ground');touchMark('shade');touchMark('sky');assert.equal(G.flags.chandra.northern.reflection.step,2);assert.equal(G.credits,cr+90);assert.equal(G.rpg.xp,xp+35);assert.ok(unlocked(REFLECTION_CODEX));
 assert.equal(G.flags.rel['chandra-north-mira'].seen['north-reflection-complete'],1);
 const h=[...handles].find(h=>h.label===REFLECTION_POINTS.sky.label);assert.equal(h.zone,'');h.f();assert.equal(G.credits,cr+90);
 const {reflection,...keptNorthern}=G.flags.chandra.northern;assert.equal(JSON.stringify(keptNorthern),oldNorthern);assert.equal(G.flags.chandra.step,oldStep);assert.equal(JSON.stringify(G.flags.convergence),oldCv);
 assert.ok(p.chart().places.some(q=>q.id==='chandra-reflection-circle'));
 player=V3(NORTHERN_SITES.village[0],height(...NORTHERN_SITES.village),NORTHERN_SITES.village[1]);mira.f();assert.match(dialog.text,/marked complete/);assert.ok(!dialog.opts.some(o=>[REFLECTION_START,REFLECTION_CANCEL].includes(o.t)));notice(/completed ground, shade and sky observation/,/approach be published/);stale();assert.equal(G.flags.chandra.northern.reflection.step,2);assert.equal(G.credits,cr+90);
 assert.ok(disk.write(1,{v:2,story:4,last:CAPITAL,lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:rpgSave()}}));assert.equal(disk.read(1).flags.chandra.northern.reflection.step,2);G.quality=circleQuality;
 console.log('Actual Chandra circle movement, wrong order/reset, partial saves, abandonment/restart, stale callback, completion/relation/Codex and old field/galactic state pass.');

  for(const [site,q] of Object.entries(NORTHERN_SITES)){assert.ok(Math.hypot(...q)<NORTHERN_LIMIT,site);assert.ok(p.chart().places.some(m=>Math.abs(m.x-q[0])<.01&&Math.abs(m.z-q[1])<.01),site);}
 p.unload();assert.deepEqual(chandraSurfaceAssetUsage(),{leases:0,bytes:0,assets:[]});assert.equal(assetResources().leases,preSurfaceLeases,'all surface catalogue leases return to pre-mount library baseline');assert.equal(fixedReleased,fixedOwned.size,'fixed colonnade releases regional materials on departure');assert.equal(handles.size,0);assert.equal(roots[ZONE].children.filter(c=>!c.userData?.transport).length,0);
// The local civic dialogue is not a portable authorization: a loaded slot,
 // replaced decision, lost proximity, death or disposed region invalidates it.
 {
  const {createNorthernActivities}=await import('../js/chandra-northern-activities.js'),R=await import('../js/rpg.js'),J=await import('../js/journal.js'),{stow,unstow}=await import('../js/saves.js');
  const old={flags:G.flags,credits:G.credits,rpg:R.rpgSave(),journal:J.journalSave(),player,shop,save:G.api.save};
  G.flags={};G.credits=1000;R.rpgLoad();J.journalLoad();shop='unopened';let writes=0;G.api.save=()=>writes++;
  const localRoot=new THREE.Group(),north=createNorthernActivities(localRoot),mira=[...handles].find(h=>h.label==='Talk to Mira Solen');
  const pick=t=>{const option=dialog.opts.find(o=>o.t===t);assert.ok(option?.f,t);return option.f;};
  const visit=()=>{player=mira.pos.clone();mira.f();};
  const capture=()=>JSON.stringify({flags:G.flags,credits:G.credits,rpg:R.rpgSave(),journal:J.journalSave(),writes,shop});
  const map=new Map(),ls={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},slots=createSaves({ls,ships:{kestrel:1}});
  const snap=()=>stow({v:2,story:1,ship:'kestrel',last:'chandra-watershed-hamlet',lastZone:ZONE,credits:G.credits,flags:G.flags,rpgx:{rpg:R.rpgSave(),journal:J.journalSave()}});
  const restore=n=>{const s=unstow(slots.read(n),R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=s.flags;G.credits=s.credits;R.rpgLoad(s.rpgx.rpg);J.journalLoad(s.rpgx.journal);};
  visit();const protectedChoice=pick('Publish observations; protect the fragile site'),publicChoice=pick('Publish the public observations and route'),oldShop=pick('Browse refuge supplies');
  assert.ok(slots.write(2,snap()));restore(2);let before=capture();protectedChoice();publicChoice();oldShop();assert.equal(capture(),before,'obsolete civic sheet cannot mutate loaded slot or open shop');
  const ridge=[...handles].find(h=>h.label==='Inspect Amethyst Ridge');player=ridge.pos.clone();ridge.f();const staleRidge=pick('Record this field observation');
  assert.ok(slots.write(1,snap()));restore(1);before=capture();staleRidge();assert.equal(capture(),before,'obsolete field observation cannot complete a loaded slot');
  visit();const chooseProtected=pick('Publish observations; protect the fragile site');player.x+=100;before=capture();chooseProtected();assert.equal(capture(),before);player=mira.pos.clone();G.player.alive=false;chooseProtected();assert.equal(capture(),before);G.player.alive=true;
  chooseProtected();assert.equal(G.flags.chandra.northern.decision,'protected');assert.equal(G.credits,1045);assert.equal(R.rpgSave().xp,15);assert.equal(G.flags.rel['chandra-north-mira'].seen['north-visitor-agreement'],1);
  // A different choice from the old sheet cannot reverse the decision or pay again.
  before=capture();chooseProtected();assert.equal(capture(),before);
  visit();const oldStart=pick('Try the caretakers’ reflection circuit'),oldSupply=pick('Browse refuge supplies');assert.ok(slots.write(2,snap()));restore(2);
  before=capture();oldStart();oldSupply();assert.equal(capture(),before,'loaded slot cannot start old reflection or shop');
  visit();pick('Browse refuge supplies')();assert.equal(shop,'chandra-watershed-provisions');
  visit();const freshStart=pick('Try the caretakers’ reflection circuit');freshStart();assert.equal(G.flags.chandra.northern.reflection.step,1);
  visit();const cancel=pick('Put the reflection circuit aside');cancel();assert.equal(G.flags.chandra.northern.reflection.step,0);
  before=capture();freshStart();assert.equal(capture(),before,'old start cannot revive a discarded practice');
  visit();const disposedStart=pick('Try the caretakers’ reflection circuit'),disposedSupply=pick('Browse refuge supplies');north.dispose();assert.equal(handles.size,0);assert.equal(localRoot.children.length,0);before=capture();disposedStart();disposedSupply();mira.f();assert.equal(capture(),before,'disposed region cannot publish, open or start');
  G.flags=old.flags;G.credits=old.credits;R.rpgLoad(old.rpg);J.journalLoad(old.journal);player=old.player;shop=old.shop;G.api.save=old.save;
  console.log('Native northern civic stale slot/record/death/distance/disposal guards, unchanged earned choice and reflection/merchant behavior pass');
 }
// Test a fresh load refusal before the separate late-load cancellation case:
// an immediately unloaded earlier load can still hold an in-flight model in
// the shared cache, making a subsequent mocked 404 nondeterministic.
denyPool=true;p.load();
for(let i=0;i<200&&!deniedPool;i++)await new Promise(r=>setTimeout(r,15));
assert.equal(deniedPool,1,'fresh capital pool request actually refused');
await waitModels(4,'failed capital kit retains original fixtures and fallback');
p.campaign.update(0,V3(-330,0,185));await waitModels(8,'capital refusal does not suppress Orchard');
p.unload();denyPool=false;
p.load();p.unload();await new Promise(r=>setTimeout(r,100));assert.equal(roots[ZONE].children.filter(c=>!c.userData?.transport).length,0,'late leases release instead of remount');assert.deepEqual(chandraSurfaceAssetUsage(),{leases:0,bytes:0,assets:[]});assert.equal(assetResources().leases,preSurfaceLeases,'late catalogue leases do not survive exit');
o.init();const dock=G.places.find(q=>q.id===STATION);assert.ok(dock?.pads?.length);assert.ok(merchant('chandra-parallax-store'));assert.equal(savedPlace(G.places,STATION,ORBIT),dock);assert.ok(o.chart().places.some(q=>q.id===STATION));assert.ok(dock.mouth.distanceTo(p.center)>p.entryRadius);
G.zone=ORBIT;G.mode='foot';G.player={alive:true};G.credits=1000;o.load();
const desk=[...handles].find(h=>h.label==='Parallax public manifest desk');
assert.equal(groundAt(desk.pos.x,desk.pos.y+1,desk.pos.z),desk.pos.y);
assert.equal(solid(desk.pos.x,desk.pos.y+1,desk.pos.z,.4,.7).length,0);
let orbitTriangles=0,orbitDraws=0;dock.cap.group.traverse(m=>{if(m.isMesh){orbitDraws++;orbitTriangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
assert.ok(orbitTriangles<120000&&orbitDraws<25);

player=desk.pos.clone();desk.f();G.mode='fly';const witness=[...handles].find(h=>h.label==='Read transit witness');
G.veh={zone:ORBIT,D:{space:true},pos:witness.pos.clone(),vel:V3()};witness.f();
G.mode='foot';player=desk.pos.clone();desk.f();assert.equal(G.credits,1410);desk.f();assert.equal(G.credits,1410);o.unload();assert.equal(handles.size,0);
console.log('ok    Chandra registration, civic geometry, campaign, property, commerce, repeatable survey, scoped save, and orbital dock',JSON.stringify({triangles,draws,orbitTriangles,orbitDraws}));

// New local merchant uses the ordinary atomic shared purchase path and stock record.
const commerce=await import('../js/commerce.js');G.zone=ZONE;G.mode='foot';G.credits=1000;player=V3(372,0,-199);rpgLoad();const price=commerce.listing('chandra-lakecrest-market').find(row=>row.key==='medkit');assert.ok(price&&price.max>=1);assert.ok(commerce.buy('chandra-lakecrest-market','medkit',1).ok);assert.ok(G.credits<1000);assert.equal(commerce.listing('chandra-lakecrest-market').find(row=>row.key==='medkit').left,price.left-1);
