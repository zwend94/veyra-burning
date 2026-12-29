import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const {G}=await import('../js/core.js'),R=await import('../js/rpg.js'),{EXPANDED_GEAR,EXPANDED_CONSUMABLES,REGIONAL_STOCK,QUALITIES}=await import('../js/item-families.js'),M=await import('../js/merchants.js'),C=await import('../js/commerce.js');
const reset=()=>{Object.assign(G,{flags:{blade:true,hush:true},cargo:{scrap:8},credits:10000,mode:'foot',mods:[],story:1});R.rpgLoad(undefined);R.rpgState().bag=[];};
reset();
assert.equal(EXPANDED_GEAR.length+EXPANDED_CONSUMABLES.length,230);
const items=[...EXPANDED_GEAR,...EXPANDED_CONSUMABLES];
assert.equal(new Set(items.map(x=>x.id)).size,items.length);
for(const it of items){assert.ok(QUALITIES.includes(it.quality));assert.equal(R.def(it.id).origin,it.origin);assert.ok(REGIONAL_STOCK.get(it.vendor).some(s=>s[0]===it.id));if(it.slot)assert.ok(Object.keys(it.fx).every(k=>R.STATS[k]));}
assert.ok(M.merchant('quill').stock.some(x=>x[0]==='veyra_work_coat'));
const x=R.give('veyra_work_coat'), h=R.give('veyra_work_head'),g=R.give('veyra_work_hands');
assert.equal(R.equip(x.uid),'coat');assert.equal(R.equip(h.uid),'head');assert.equal(R.equip(g.uid),'hands');assert.equal(R.stat('hpMax'),117);
const before=R.rpgSave();assert.equal(R.equipmentWorkshop(x.uid,'dismantle').ok,false);assert.deepEqual(R.rpgSave(),before);
const quote=R.equipmentQuote(x.uid,'upgrade'), credits=G.credits, scrap=G.cargo.scrap;
assert.ok(quote.ok);assert.ok(R.equipmentWorkshop(x.uid,'upgrade').ok);assert.equal(G.credits,credits-quote.cost);assert.equal(G.cargo.scrap,scrap-quote.scrap);assert.equal(R.itemQuality(x),'professional');assert.ok(R.stat('hpMax')>117);
assert.ok(R.saveLoadout('Work').ok);R.unequip('head');assert.equal(R.equipmentSets().find(x=>x.family==='veyra_work').active,false);
R.rpgLoad(R.rpgSave());assert.ok(R.applyLoadout('Work').ok);assert.equal(R.equippedItem('head').uid,h.uid);
R.unequip('head');assert.ok(R.equipmentWorkshop(h.uid,'dismantle').ok);assert.equal(R.applyLoadout('Work').ok,false);assert.equal(R.equippedItem('head'),null);
const rare=R.give('first_key');assert.equal(R.equipmentWorkshop(rare.uid,'dismantle').ok,false);assert.equal(R.equipmentWorkshop(rare.uid,'upgrade').ok,false);
const snapshot=JSON.stringify([G.credits,G.cargo,R.rpgSave()]);G.credits=0;assert.equal(R.equipmentWorkshop(g.uid,'upgrade').ok,false);G.credits=JSON.parse(snapshot)[0];assert.equal(JSON.stringify([G.credits,G.cargo,R.rpgSave()]),snapshot);
const regional=new Set();for(let i=0;i<1000;i++){const a=R.rollItem('coat',i,1,{origin:'kharuun',activity:'job',level:5,flags:{}});if(a.id==='kharuun_work_coat')regional.add(a.id);assert.deepEqual(R.rollItem('coat',i,1),R.rollItem('coat',i,1,{origin:'kharuun',activity:'chapter',level:5,flags:{}}));}assert.ok(regional.size);
const rel=R.give('veyra_hush_relic');R.addXp(6000,'fixture');assert.equal(R.equip(rel.uid),'relic');assert.ok(!R.attuneEquipped().ok);G.zone='city';G.player={alive:true,pos:{x:-1815,y:181,z:-1122}};assert.ok(R.attuneEquipped().ok);assert.ok(R.attunementRank(rel)>=1);R.rpgLoad(R.rpgSave());assert.ok(R.attunementRank(R.equippedItem('relic'))>=1);
for(const it of items.filter(x=>x.slot))assert.equal(R.ITEMS[it.id].drop,false);
console.log('PASS 230 new catalogue entries, bounded quality, regional shelf mapping, atomic workshop transactions, protection, set bonuses and persisted loadouts');


// Regression: the automatic remedy used to duplicate Stim when a player
// explicitly assigned it to slot 2 or 3, and their Medkits ran out.
const {resolveQuickSlots}=await import('../js/inventory-quick-slots.js');
const count=stock=>item=>stock[item]||0;
const frozen=Object.freeze(['','stim','']);
assert.deepEqual(resolveQuickSlots('foot',frozen,count({stim:3})),['medkit','stim','']);
assert.deepEqual(frozen,['','stim','']);
assert.deepEqual(resolveQuickSlots('foot',['','',''],count({stim:3})),['stim','','']);
assert.deepEqual(resolveQuickSlots('foot',['','medkit','stim'],count({medkit:2,stim:3})),['','medkit','stim']);
assert.deepEqual(resolveQuickSlots('foot',['','medkit',''],count({medkit:2,stim:3})),['stim','medkit','']);
assert.deepEqual(resolveQuickSlots('foot',['stim','stim','medkit'],count({medkit:2,stim:3})),['stim','','medkit']);
assert.deepEqual(resolveQuickSlots('fly',['','repair_kit',''],count({repair_kit:3})),['','repair_kit','']);
assert.deepEqual(resolveQuickSlots('fly',['','stim',''],count({repair_kit:3,stim:1})),['repair_kit','stim','']);
assert.deepEqual(resolveQuickSlots('foot',['focus_tonic','','stim'],count({focus_tonic:1,stim:1})),['focus_tonic','','stim']);
const {doc,imp}=await import('./node-dom.mjs');
const hudLine=doc.createElement('div');doc.body.appendChild(hudLine);doc.querySelector=()=>hudLine;
const {inp}=await imp('input.js'), {quickTick}=await imp('invui.js');
G.mode='foot';G.player={alive:false};R.rpgState().bag=[{id:'stim',n:3}];R.rpgState().quick=['','stim',''];
inp.touch=false;quickTick();inp.touch=true;quickTick();
const quickButtons=()=>doc.uiRoot.all().filter(e=>e.classList.contains('qkb')&&!e.hidden).map(e=>e.textContent);
assert.deepEqual(quickButtons(),['Stim 3']);
R.rpgState().bag.push({id:'medkit',n:2});quickTick();assert.deepEqual(quickButtons(),['Medkit 2','Stim 3']);
R.rpgState().bag=R.rpgState().bag.filter(i=>i.id!=='medkit');quickTick();assert.deepEqual(quickButtons(),['Stim 3']);
R.rpgState().quick=['','','stim'];quickTick();assert.deepEqual(quickButtons(),['Stim 3']);
assert.deepEqual(R.rpgState().quick,['','','stim']);
console.log('PASS actual quick-use DOM: one Stim control, remedy exhaustion and device-mode change, no save mutation');


// Unlocked public Codex entries can locate precisely the same local map
// destination without creating new travel access or revealing a hidden row.
const J=await imp('journal.js'),{V3}=await imp('core.js'),{openCharacter}=await imp('rpgui.js');
const {codexMapRule,codexMapRows,codexMapWaypoint}=await imp('codex-map.js');
const {surfaceFor,orbitFor}=await imp('universe.js');
const row=(id,name,zone,at,extra={})=>({id,name,zone,pos:at,...extra});
const haldenPlace=row('halden','Halden Terrace','city',V3(125,0,-400));
const glassPlace=row('glass','Glass Market','city',V3(200,60,-100));
Object.assign(G,{zone:'city',mode:'foot',prologueActive:false,player:{alive:true,pos:V3(14,1,32)},
 places:[haldenPlace,glassPlace,row('hollow','The Hollow','city',V3(0,-600,0),{under:true}),row('ward','The Quiet Ward','city',V3(900,80,-600),{access:{}})],
 waypoint:{zone:'city',pos:V3(5,6,7),label:'Existing waypoint'}});
J.journalLoad({codex:['halden','hollow','ward','ashwater','odessa','cinder']});
let opened=0,closed=0;
G.api={openMap(){opened++;assert.equal(doc.uiRoot.all().some(e=>e.classList.contains('char')),false,'Character closes before native map opens');},save(){assert.fail('Locate must not invoke a new save authority');}};
const openJournal=()=>openCharacter(()=>closed++,{tab:'journal'});
const locateButtons=()=>doc.uiRoot.all().filter(e=>e.dataset.k?.startsWith('codex-locate-'));
const currentButton=id=>locateButtons().find(e=>e.dataset.k==='codex-locate-'+id);
const closeCharacter=()=>doc.uiRoot.all().find(e=>e.dataset.k==='close'&&e.parent?.parent?.classList?.contains('sheet')).click();
openJournal();assert.deepEqual(locateButtons().map(e=>e.dataset.k),['codex-locate-halden']);
assert.equal(currentButton('halden').getAttribute('aria-label'),'Locate Halden Terrace on map');
const original=JSON.stringify([G.zone,G.player.pos,G.flags,G.credits,J.journalSave(),R.rpgSave()]);
const buttonHalden=currentButton('halden');buttonHalden.click();
assert.equal(opened,1);assert.equal(closed,1);assert.equal(G.waypoint.zone,'city');assert.equal(G.waypoint.label,'Halden Terrace');
assert.deepEqual(G.waypoint.pos.toArray(),haldenPlace.pos.toArray());assert.notEqual(G.waypoint.pos,haldenPlace.pos);
assert.equal(JSON.stringify([G.zone,G.player.pos,G.flags,G.credits,J.journalSave(),R.rpgSave()]),original);
const selected=G.waypoint;buttonHalden.click();assert.equal(opened,1);assert.equal(G.waypoint,selected,'detached stale button cannot replace the waypoint');
assert.equal(codexMapWaypoint(J.CODEX.halden,'city',[{id:'halden',name:'Halden Terrace',p:V3(),kind:'place'}],false),null);
assert.equal(codexMapWaypoint(J.CODEX.halden,'city',[{id:'halden',name:'Halden Terrace',p:V3(),kind:'place',remote:true}],true),null);
assert.equal(codexMapWaypoint(J.CODEX.halden,'city',[{id:'halden',name:'Halden Terrace',p:V3(),kind:'place',secret:true}],true),null);
assert.equal(codexMapWaypoint(J.CODEX.hollow,'city',[{id:'hollow',name:'The Hollow',p:V3(),kind:'place'}],true),null);
assert.equal(codexMapWaypoint(J.CODEX.glass,'kharuun',[{id:'glass',name:'Glass Expanse',p:V3(),kind:'place'}],true),null,'same ID on another world cannot resolve');
G.places.push({...haldenPlace});openJournal();assert.equal(locateButtons().length,0,'duplicate registered ID fails closed');closeCharacter();G.places.pop();
openJournal();const stale=currentButton('halden');G.zone='kharuun';stale.click();assert.equal(opened,1);assert.equal(G.waypoint,selected);G.zone='city';closeCharacter();
G.prologueActive=true;openJournal();assert.equal(locateButtons().length,0);closeCharacter();G.prologueActive=false;
G.player.alive=false;openJournal();assert.equal(locateButtons().length,0);closeCharacter();G.player.alive=true;

// Match actual current planetary chart providers (without activating or
// loading their worlds). No remote surface browse is used or implied.
await imp('kharuun.js');await imp('elyndra.js');await imp('chandra.js');
for(const [zone,ids] of [
 ['kharuun',['ashwater','wells','aureate-terrace','highwater-court']],
 ['elyndra',['pelagic-reef-overlook','verdant-high-canopy','shattered-east-watch','cinder-saddle-watch','pelagic-lagoon-platform','pelagic-terrace-hall','pelagic-terrace-lab','pelagic-terrace-court']],
]){
 const rows=codexMapRows(zone,G.places);assert.ok(rows.length);
 for(const id of ids){assert.ok(codexMapRule(J.CODEX[id],zone),id+' explicit public binding');const waypoint=codexMapWaypoint(J.CODEX[id],zone,rows,true);assert.ok(waypoint,id+' actual unique chart destination');assert.equal(waypoint.zone,zone);}
}
const sevenPlanet=surfaceFor('chandra'),sevenMap=codexMapRows('chandra',G.places);
const sevenRegistered=sevenPlanet.regions().find(q=>q.id==='chandra-sevenbridge'),sevenRows=sevenMap.filter(q=>q.id==='chandra-sevenbridge');
assert.equal(sevenRows.length,1);const sevenRow=sevenRows[0];assert.equal(sevenRow.name,sevenRegistered.name);assert.ok(sevenRow.p.equals(sevenRegistered.pos),'chart uses the exact registered public city center');
assert.ok(sevenRow.noTaxi&&sevenRow.kind==='place','public waypoint only, no new travel permission');
const sevenWaypoint=codexMapWaypoint(J.CODEX.sevenbridge,'chandra',sevenMap,true);assert.ok(sevenWaypoint?.pos.equals(sevenRegistered.pos));
assert.equal(codexMapWaypoint(J.CODEX.sevenbridge,'chandra',sevenMap,false),null);
const {CHART:sevenChart}=await imp('chandra-seven-data.js');
assert.deepEqual(sevenChart.slice(1).map(q=>q[0]),['seven-ward-hall','seven-playhouse','seven-tileworks','seven-letter-office','seven-tram-hall','seven-clay-pits'],'all original sublocations retained');
G.zone='kharuun';J.journalLoad({codex:['halden','ashwater','glass']});openJournal();assert.deepEqual(locateButtons().map(e=>e.dataset.k),['codex-locate-ashwater']);
const ashwaterRow=surfaceFor('kharuun').chart().places.find(q=>q.id==='ashwater');
currentButton('ashwater').click();assert.equal(opened,2);assert.equal(G.waypoint.zone,'kharuun');assert.equal(G.waypoint.label,'Ashwater');assert.ok(G.waypoint.pos.equals(ashwaterRow.p));
const kite=J.CODEX['kite-harbour'];assert.ok(codexMapRule(kite,'chandra-orbit'));
const chandraOrbit=orbitFor('chandra-orbit');assert.ok(chandraOrbit);
// A real native registry init creates the exact station chart row, without
// mounting a new world or allowing a remote transit. The Codex alias cannot
// resolve before the registered station exists.
assert.equal(codexMapWaypoint(kite,'chandra-orbit',codexMapRows('chandra-orbit'),true),null);
chandraOrbit.init();const kiteRow=chandraOrbit.chart().places.find(q=>q.id==='chandra-kite-harbour');
assert.ok(kiteRow);assert.equal(codexMapWaypoint(kite,'chandra-orbit',codexMapRows('chandra-orbit'),true)?.label,'Kite Harbour');
G.zone='chandra-orbit';J.journalLoad({codex:['kite-harbour','cinder']});openJournal();
assert.deepEqual(locateButtons().map(e=>e.dataset.k),['codex-locate-kite-harbour']);
currentButton('kite-harbour').click();assert.equal(opened,3);assert.equal(G.waypoint.zone,'chandra-orbit');assert.ok(G.waypoint.pos.equals(kiteRow.p));
assert.equal(codexMapWaypoint(kite,'city',[],true),null);
G.zone='chandra';J.journalLoad({codex:['sevenbridge','kite-harbour']});openJournal();assert.deepEqual(locateButtons().map(e=>e.dataset.k),['codex-locate-sevenbridge']);
const sevenBefore=JSON.stringify([G.zone,G.player.pos,G.flags,G.credits,J.journalSave(),R.rpgSave()]);currentButton('sevenbridge').click();assert.equal(opened,4);assert.equal(G.waypoint.zone,'chandra');assert.equal(G.waypoint.label,'Sevenbridge');assert.ok(G.waypoint.pos.equals(sevenRegistered.pos));
assert.equal(JSON.stringify([G.zone,G.player.pos,G.flags,G.credits,J.journalSave(),R.rpgSave()]),sevenBefore);

// The earned public refuge remains locatable when the player protects the
// vulnerable stone. No waypoint to that protected location is synthesized.
const watershed=J.CODEX['chandra-north-village'],refuge=sevenPlanet.regions().find(q=>q.id==='chandra-watershed-hamlet');
const refugeRows=sevenMap.filter(q=>q.id===refuge.id);assert.equal(refugeRows.length,1);
const refugeRow=refugeRows[0];assert.ok(refugeRow.p.equals(refuge.pos)&&refugeRow.noTaxi&&refugeRow.kind==='place');
assert.equal(codexMapWaypoint(watershed,'chandra',sevenMap,false),null);
assert.equal(codexMapWaypoint(watershed,'city',sevenMap,true),null);
assert.equal(codexMapWaypoint(watershed,'chandra',[{...refugeRow,hidden:true}],true),null);
G.flags.chandra={...G.flags.chandra,northern:{seen:7,decision:'protected'}};
J.journalLoad({codex:['chandra-north-ridge']});openJournal();assert.equal(currentButton('chandra-north-village'),undefined,'unearned refuge has no Locate button');closeCharacter();
G.zone='city';J.journalLoad({codex:['chandra-north-village']});openJournal();assert.equal(locateButtons().length,0,'earned remote refuge has no local Locate button');closeCharacter();G.zone='chandra';
J.journalLoad({codex:['chandra-north-ridge','chandra-north-shelter','chandra-north-village','chandra-watershed-reflection','kite-harbour']});
openJournal();assert.deepEqual(locateButtons().map(e=>e.dataset.k),['codex-locate-chandra-north-village']);
const refugeBefore=JSON.stringify([G.zone,G.player.pos,G.flags,G.credits,J.journalSave(),R.rpgSave()]);
currentButton('chandra-north-village').click();assert.equal(opened,5);assert.equal(G.waypoint.zone,'chandra');assert.equal(G.waypoint.label,'Watershed Hamlet');assert.ok(G.waypoint.pos.equals(refugeRow.p));
assert.equal(JSON.stringify([G.zone,G.player.pos,G.flags,G.credits,J.journalSave(),R.rpgSave()]),refugeBefore);

console.log('PASS Codex Locate actual Character DOM: exact earned local destination, closed before map, native waypoint; remote, restricted, stale, duplicate and locked entries fail closed, actual public planetary chart bindings');
