import assert from 'node:assert/strict';
import { imp,doc } from './node-dom.mjs';
const {G,V3,THREE}=await imp('core.js');
const {mountHistoricalShipboard,SHIPBOARD_STAGES,HISTORICAL_BERTH,nextShipboardStage}=await imp('prologue-shipboard.js');
const {groundAt,solid,moveBody}=await imp('world.js');
const {advancePrologue}=await imp('prologue-state.js');
const root=new THREE.Group(), before={capitalFleet:{owned:{sentinel:{owned:true}},active:'sentinel'},capitalCommand:{links:[]},other:1};
const state={zone:'space',mode:'foot',places:[],prologueActive:true,quality:0,credits:217,flags:structuredClone(before)};
G.zone='space';G.quality=0;
let phase=SHIPBOARD_STAGES[0], dialog;
const player={pos:V3()};
const opts={state,stage:()=>phase,advance:next=>{assert.equal(next,nextShipboardStage(phase));phase=next;},place:p=>player.pos.copy(p.clone().add(V3(0,1.1,0))),choose:d=>{dialog=d;},root,acquire:async()=>{throw new Error('native fixture uses existing procedural fit-out');}};
assert.equal(mountHistoricalShipboard({...opts,state:{...state,prologueActive:false}}),null,'ordinary campaign cannot mount a historical deck');
assert.equal(mountHistoricalShipboard({...opts,makeBerth:()=>{throw Error('synchronous berth error');}}),null,'failed berth construction permits the briefing fallback');
assert.equal(mountHistoricalShipboard({...opts,fitOut:()=>{throw Error('synchronous fit-out error');}}),null,'failed fit-out permits the briefing fallback');
assert.equal(root.children.length,0,'failed adapter removes the mounted hull');assert.equal(state.places.length,0,'failed adapter never registers a historical place');
const mount=mountHistoricalShipboard(opts);assert.ok(mount,'genuine authored deck must supply usable stations and lift endpoints');
assert.equal(state.places.length,1);assert.equal(state.places[0].id,HISTORICAL_BERTH);assert.equal(state.places[0].name,'Measured Horizon');assert.equal(state.places[0].people.length,0,'no ordinary crowd or merchant registration');
assert.ok(root.children.includes(mount.berth.cap.group));
for(const spot of [mount.start,mount.liftEnd,...Object.values(mount.points)]){
  assert.ok(Math.abs(groundAt(spot.x,spot.y+1,spot.z)-spot.y)<.4,`actual deck support ${spot.toArray()}`);
  assert.equal(solid(spot.x,spot.y+1,spot.z,.32,.86).length,0,`body clearance at ${spot.toArray()}`);
}
opts.place(mount.spawn(phase));assert.equal(mount.interaction(player),null,'walking is necessary to reach commander');
const walkTo=q=>{
  const body={p:player.pos.clone().add(V3(0,-1.1,0)),v:V3(),w:.32,h:1.8,ground:true};
  let elapsed=0;
  for(;elapsed<60&&body.p.distanceTo(q)>2.8;elapsed+=.05){const delta=q.clone().sub(body.p);delta.y=0;body.v.copy(delta.normalize().multiplyScalar(5));body.v.y=-2;moveBody(body,.05);}
  assert.ok(body.p.distanceTo(q)<=2.8,`ordinary direct walking route reaches station ${q.toArray()}`);
  player.pos.copy(body.p.add(V3(0,1.1,0)));
};
for(const id of SHIPBOARD_STAGES){
  assert.equal(phase,id);const q=mount.marker(id);assert.ok(q.pos===mount.points[id]);
  // Ordinary runtime Use is offered only inside the authored approach radius.
  walkTo(q.pos);const act=mount.interaction(player);assert.ok(act?.t);
  mount.update(1/60,player.pos);assert.ok(act.f());
  if(id==='bridgeLift')assert.ok(player.pos.distanceTo(mount.liftEnd)<1.3,'actual shared lift relocation callback');
  else{assert.ok(dialog.text.length);dialog.opts[0].f();dialog.onClose();}
  assert.equal(phase,nextShipboardStage(id));assert.equal(act.f(),false,'stale interaction cannot advance a later checkpoint');
}
assert.equal(phase,'flight');assert.equal(state.credits,217);assert.deepEqual(state.flags,before,'historical exercise never changes ordinary fleet, funds or state');
await mount.ready;const sample=mount.points.bridgeOrders.clone();mount.dispose();mount.dispose();
assert.equal(state.places.length,0);assert.equal(root.children.length,0);assert.equal(groundAt(sample.x,sample.y+1,sample.z),-Infinity,'historical collision provider detached');
// Reload a different historical checkpoint and skip: no retained places or actor.
phase='bridgeDispatch';const resumed=mountHistoricalShipboard(opts);assert.ok(resumed);opts.place(resumed.spawn(phase));assert.ok(player.pos.distanceTo(resumed.liftEnd)<1.3);resumed.dispose();await resumed.ready;
assert.equal(state.places.length,0);assert.equal(root.children.length,0);assert.deepEqual(state.flags,before);
// Optional practical review is an actual manifest choice and a local deck
// route. Only a receipt from the corresponding native UI may complete a step.
phase='bridgeManifest';let openedPractice=[];const practiceMount=mountHistoricalShipboard({...opts,practice:id=>openedPractice.push(id),advance:next=>{assert.equal(next,'bridgeInventory');phase=advancePrologue(phase,'shipboardPractice');}});
assert.ok(practiceMount);opts.place(practiceMount.spawn(phase));practiceMount.interaction(player).f();assert.match(dialog.opts[1].t,/field kit and route/);dialog.opts[1].f();dialog.onClose();assert.equal(phase,'bridgeInventory');
for(const [id,receipt,next] of [['bridgeInventory','inventory-filter','bridgeJournal'],['bridgeJournal','journal-show-map','bridgeChart'],['bridgeChart','deck-lift-marker','bridgeLift']]){
 assert.equal(phase,id);opts.place(practiceMount.spawn(id));assert.equal(practiceMount.interaction(player).f(),true);assert.equal(openedPractice.at(-1),id);assert.equal(phase,id,'opening a native menu cannot manufacture a receipt');
 if(id==='bridgeChart'){assert.equal(practiceMount.map.setTarget('missing'),false);assert.equal(practiceMount.map.setTarget('briefCapitalTransitFore'),true);assert.equal(practiceMount.map.target,'briefCapitalTransitFore');assert.equal(practiceMount.map.marker().label,'Lift (forward)');}
 phase=advancePrologue(id,receipt);assert.equal(phase,next);
}
practiceMount.dispose();await practiceMount.ready;assert.equal(state.places.length,0);assert.equal(root.children.length,0);assert.equal(state.credits,217);assert.deepEqual(state.flags,before);
console.log('ok    actual historical deck support, station clearance, four proximity-gated exercises, native lift, checkpoint spawn, stale action, state isolation, repeated mount/disposal');

// Optional navigation uses the existing physical console and deck map; neither
// simply reaching nor reading a stale dialogue advances the checkpoint.
phase='bridgeManifest';
const routeMount=mountHistoricalShipboard({...opts,advance:next=>{
  phase=advancePrologue(phase,next==='bridgeNavigation'?'navigationMarker':'navigationConfirmed');
  assert.equal(phase,next);
}});
assert.ok(routeMount);opts.place(routeMount.spawn(phase));
assert.ok(routeMount.interaction(player).f());
const routeChoice=dialog.opts.find(o=>o.t.includes('Mark Navigation'));
assert.ok(routeChoice);routeChoice.f();dialog.onClose();
assert.equal(phase,'bridgeNavigation');assert.equal(routeMount.map.target,'briefCapitalNav');
assert.equal(routeMount.interaction(player),null,'helm is not the nav console');
assert.equal(advancePrologue(phase,'shipboardComplete'),phase,'generic completion rejected');
walkTo(routeMount.points.bridgeNavigation);assert.ok(routeMount.interaction(player).f());
dialog.opts[1].f();dialog.onClose();assert.equal(phase,'bridgeNavigation','read-only deferral does not advance');
assert.ok(routeMount.interaction(player).f());
const stale=dialog.opts[0];player.pos.copy(routeMount.points.bridgeManifest);
stale.f();dialog.onClose();assert.equal(phase,'bridgeNavigation','remote stale confirmation rejected');
routeMount.dispose();await routeMount.ready;
const routeResume=mountHistoricalShipboard({...opts,advance:next=>{phase=advancePrologue(phase,'navigationConfirmed');assert.equal(phase,next);}});
assert.ok(routeResume);opts.place(routeResume.spawn(phase));assert.equal(routeResume.map.target,'briefCapitalNav');assert.equal(routeResume.interaction(player),null,'retry begins at the captain console');
walkTo(routeResume.points.bridgeNavigation);assert.ok(routeResume.interaction(player).f());dialog.opts[0].f();dialog.onClose();assert.equal(phase,'bridgeLift');assert.equal(routeResume.map.target,'briefCapitalTransitFore');
routeResume.dispose();await routeResume.ready;assert.equal(state.places.length,0);assert.equal(root.children.length,0);assert.deepEqual(state.flags,before);assert.equal(state.credits,217);

// Native UI actions in the actual Character/Inventory and Mission journal
// modules, using the existing DOM stub. Real browser input remains a separate gate.
const El=doc.createElement('div').constructor;
El.prototype.querySelector=function(sel){return this.all().find(e=>sel==='.acts'&&e.classList.contains('acts'))||null;};
doc.createElementNS=(_,tag)=>doc.createElement(tag);
doc.createTextNode=value=>{const t=doc.createElement('span');t.textContent=value;return t;};
const ce=doc.createElement;doc.createElement=tag=>{const e=ce(tag);e.style.setProperty=(k,v)=>{e.style[k]=v;};return e;};
const R=await imp('rpg.js'), {openCharacter}=await imp('rpgui.js');
const {missionPrefs}=await imp('mission-presentation.js'),{journalScreen}=await imp('mission-journal.js');
G.mode='foot';G.flags={startingCreditsGrant:{pending:true}};G.credits=882183;G.cargo={ore:17};
R.rpgLoad();assert.ok(R.give('plated_coat'),'ordinary seeded coat distinct from historical issue');R.rpgState().bag=[{id:'stim',n:3}];R.rpgState().points=37;
let saves=0;G.api={save:()=>saves++};const baseline=R.rpgSave(),flags=structuredClone(G.flags),cargo=structuredClone(G.cargo),prefs=missionPrefs.snapshot();
const byKey=k=>doc.uiRoot.all().find(e=>e.dataset.k===k),allKeys=()=>doc.uiRoot.all().filter(e=>e.tagName==='BUTTON').map(e=>e.dataset.k);
let receipt;
openCharacter(r=>{receipt=r;},{tab:'inventory',historicalInventory:true});
assert.ok(doc.uiRoot.textContent.includes('Ivo Serrat'));assert.equal(byKey('tab-hero'),undefined);
assert.match(doc.uiRoot.textContent,/Historical issue record/);for(const title of ['Dock Coat','Dock boots','Field medkit','Hull patch kit'])assert.ok(doc.uiRoot.textContent.includes(title),`canonical temporary row ${title}`);
assert.doesNotMatch(doc.uiRoot.textContent,/Plated Longcoat|Rush stim|Belt ore|882183|37 skill points|Worth about/,'ordinary possessions, cargo, credits and skill data absent');
assert.ok(allKeys().every(k=>['close','tab-inventory','inv-view','inv-f-all','inv-f-gear','inv-f-use'].includes(k)),'historical inventory has only view actions');
byKey('close').click();assert.deepEqual(receipt,{inventoryFiltered:false},'opening and closing alone is not exercise completion');
openCharacter(r=>{receipt=r;},{tab:'inventory',historicalInventory:true});
byKey('inv-f-gear').click();assert.equal(byKey('inv-f-gear').getAttribute('aria-pressed'),'true');assert.match(doc.uiRoot.textContent,/Dock Coat/);assert.doesNotMatch(doc.uiRoot.textContent,/Field medkit|Plated Longcoat/);
const search=byKey('inv-search');search.value='boots';search.oninput();assert.equal(doc.uiRoot.all().find(e=>e.classList.contains('card')&&e.textContent.includes('Dock Coat')).hidden,true);assert.equal(doc.uiRoot.all().find(e=>e.classList.contains('card')&&e.textContent.includes('Dock boots')).hidden,false);search.value='';search.oninput();
byKey('inv-view').click();assert.ok(doc.uiRoot.all().some(e=>e.classList.contains('list')&&e.classList.contains('rows')),'native list toggle retained');
assert.ok(allKeys().every(k=>['close','tab-inventory','inv-view','inv-f-all','inv-f-gear','inv-f-use'].includes(k)),'gear filter cannot expose equip or discard actions');
byKey('inv-f-use').click();assert.equal(byKey('inv-f-use').getAttribute('aria-pressed'),'true');assert.match(doc.uiRoot.textContent,/Field medkit/);assert.doesNotMatch(doc.uiRoot.textContent,/Dock Coat|Rush stim/);byKey('close').click();
assert.deepEqual(receipt,{inventoryFiltered:true});assert.deepEqual(R.rpgSave(),baseline);assert.deepEqual(G.flags,flags);assert.equal(G.credits,882183);assert.deepEqual(G.cargo,cargo);assert.equal(saves,0);
// Strong negative: the historical renderer must not even consult campaign pack,
// cargo, wallet or skill state. Ordinary inventory still renders its own rows.
const descriptors=Object.fromEntries(['rpg','credits','cargo'].map(k=>[k,Object.getOwnPropertyDescriptor(G,k)]));
for(const k of Object.keys(descriptors))Object.defineProperty(G,k,{configurable:true,get(){throw Error('historical UI read live '+k);}});
try{openCharacter(r=>{receipt=r;},{tab:'inventory',historicalInventory:true});byKey('inv-f-use').click();byKey('close').click();assert.deepEqual(receipt,{inventoryFiltered:true});}
finally{for(const [k,d] of Object.entries(descriptors))Object.defineProperty(G,k,d);}
const {inventory}=await imp('invui.js'),ordinary=doc.createElement('div');doc.uiRoot.appendChild(ordinary);
const ordinaryView={filter:'all'},drawOrdinary=()=>{ordinary.textContent='';inventory(ordinary,drawOrdinary,ordinaryView,{effect:(k,v)=>`${k}: ${v}`});};drawOrdinary();
assert.match(ordinary.textContent,/Plated Longcoat/);assert.match(ordinary.textContent,/Rush stim/);assert.match(ordinary.textContent,/Belt ore/);assert.match(ordinary.textContent,/882183 cr/);
assert.ok(ordinary.all().some(e=>e.dataset.k?.startsWith('inv-on-')),'ordinary gear equip control retained');assert.ok(ordinary.all().some(e=>e.dataset.k==='inv-use-stim'),'ordinary consumable action retained');ordinary.remove();

const menu=doc.createElement('div');doc.uiRoot.appendChild(menu);let mapped=null;
const kit={
 $:(tag,cls,parent,text)=>{const e=doc.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;parent?.appendChild(e);return e;},
 button:(parent,text,cls,f)=>{const e=doc.createElement('button');e.textContent=text;e.className=cls;e.onclick=f;parent.appendChild(e);return e;},
 sub:()=>{const el=doc.createElement('div');menu.appendChild(el);return {el};},remove:s=>s.el.remove(),
};
const model={active:[{id:'memory-dispatch',cls:'main',title:'The Uncounted Run',zone:'space',pos:{x:0,y:0,z:0}}],available:[],completed:[]};
const buttons=()=>menu.all().filter(e=>e.tagName==='BUTTON');const buttonText=prefix=>buttons().find(e=>e.textContent.startsWith(prefix));
let journal=journalScreen({model,here:'space',readOnlyTracking:true,onMap:id=>{mapped=id;}},kit);
assert.equal(buttonText('Mission tracking:'),undefined);assert.equal(buttonText('Collapse in HUD'),undefined);assert.equal(buttonText('Expand in HUD'),undefined);
assert.equal(mapped,null,'journal opening alone cannot emit map receipt');buttonText('Show on map').click();assert.equal(mapped,'memory-dispatch');journal.back();
assert.deepEqual(missionPrefs.snapshot(),prefs,'historical journal leaves ordinary HUD preferences unchanged');
journal=journalScreen({model,here:'space'},kit);buttonText('Mission tracking:').click();assert.notEqual(missionPrefs.visible(),!prefs.hidden,'ordinary visibility toggle retained');
const fold=buttonText('Collapse in HUD')||buttonText('Expand in HUD');assert.ok(fold,'ordinary collapse remains available');fold.click();assert.equal(missionPrefs.collapsed('main'),!prefs.collapsed.main);journal.back();menu.remove();
assert.deepEqual(R.rpgSave(),baseline);assert.deepEqual(G.flags,flags);assert.equal(G.credits,882183);assert.deepEqual(G.cargo,cargo);assert.equal(saves,0);
console.log('ok    actual native historical stock/filter/search/list and journal receipt, no equipment/wallet/save/HUD preference mutation; ordinary HUD controls retained');
