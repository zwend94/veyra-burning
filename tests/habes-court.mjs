import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop=()=>{};const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3,THREE}=await import('../js/core.js');
const {HZONE,HORBIT,height}=await import('../js/habes-data.js');
const {solid,zoneRoot}=await import('../js/world.js');
const {surfaceFor,orbitFor,registerOrbit}=await import('../js/universe.js');
const {ui}=await import('../js/ui.js');
const {rpgLoad,rpgSave}=await import('../js/rpg.js');
const {journalSave,journalLoad}=await import('../js/journal.js');
const {value}=await import('../js/relations.js');
const {upgrade,stow,createSaves}=await import('../js/saves.js');
const {VEH}=await import('../js/ships.js');
await import('../js/habes.js');
const {COURT_SPOTS,cleanCourt,courtAct,courtEnding}=await import('../js/habes-court.js');
registerOrbit({zone:'space'});const p=surfaceFor(HZONE),handles=[],orbit=orbitFor(HORBIT);
Object.assign(G,{zone:HZONE,mode:'foot',flags:{habes:{step:7,evidence:15,choice:'audit'}},credits:100,player:{alive:true,pos:V3(),hp:10,maxHp:100,focus:5,focusMax:60},places:p.regions(),handles,vehicles:[],ents:[]});rpgLoad();
let opts=[],line='',saves=0;
const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
let slots=createSaves({ls:storage,ships:VEH});
const snapshot=()=>stow({v:2,story:1,owned:['kestrel'],credits:G.credits,flags:G.flags,rpgx:{journal:journalSave(),rpg:rpgSave()}});
const reload=()=>{slots=createSaves({ls:storage,ships:VEH});const s=slots.read(1);assert.equal(s.v,2);G.flags=s.flags;G.credits=s.credits;rpgLoad(s.rpgx.rpg);journalLoad(s.rpgx.journal);return s;};
function saved(){const s=slots.read(1);assert.deepEqual(s.flags.habesCourt,G.flags.habesCourt);assert.deepEqual(s.flags.rel||{},G.flags.rel||{});assert.deepEqual(s.rpgx.rpg.standing,G.rpg.standing);assert.deepEqual(s.rpgx.journal.log,G.journal.log);return s;}
function unchanged(f){const before=JSON.stringify(snapshot()),n=saves;f();assert.equal(JSON.stringify(snapshot()),before,'stale choice must not add consequences');assert.equal(saves,n);}

ui.choose=q=>{opts=q.opts;line=q.text;};ui.banner=ui.toast=()=>{};
G.api={save(){saves++;assert.ok(slots.write(1,snapshot()));},radio(){},shop(){},dockedAt:()=>null,interact(d){const h={...d,remove(){handles.splice(handles.indexOf(h),1);}};handles.push(h);return h;},removeEnts(){}};
await (await import('../js/universe.js')).prepareZone('habes');
p.load();
// Every court figure and object stands on open ground the player can reach.
for(const [k,[x,z]] of Object.entries(COURT_SPOTS))assert.equal(solid(x,height(x,z)+1,z,.32,.8).length,0,`${k} court clearance`);
// Part two opens only after the first campaign closes.
assert.equal(cleanCourt(courtAct({},'open',null,6)??{}).step,0);
assert.equal(G.flags.habesCourt.step,1,'part two opens on load after the first campaign');
function click(label,choice){const h=handles.find(h=>h.label===label&&h.zone===HZONE);assert.ok(h,label);G.player.pos.copy(h.pos);opts=[];h.f();if(choice!==undefined){const q=opts[choice];assert.ok(q?.f,label+' choice');q.f();}}
const step=()=>G.flags.habesCourt.step;
// Talking to the heads before both charter copies are read does nothing.
click('Read the archive copy of the founding charter');
const archive=opts[0].f;G.player.pos.x+=10;unchanged(archive);click('Read the archive copy of the founding charter',0);assert.equal(step(),1);
assert.ok(saved().rpgx.journal.log.some(l=>/scraped third signature/.test(l.text)));unchanged(archive);
click('Read the observatory star almanac');const oldAlmanac=opts[0].f;reload();unchanged(oldAlmanac);
click('Read the observatory star almanac',0);assert.equal(step(),2);assert.ok(saved().rpgx.journal.log.some(l=>/third signatory/.test(l.text)));reload();
const update=()=>{for(const pl of [p])pl.campaign?.update?.(1/30);};
update();
click('Talk to Steward Halric Aulren',0);assert.equal(value('habes-halric',saved().flags),6);reload();
click('Talk to Lady Corvane Tessivar',0);assert.equal(step(),3);assert.equal(value('habes-corvane',saved().flags),6);update();
const preMarriage=slots.read(1);
for(const [i,choice,wenna,halric] of [[0,'betrothal',-5,21],[2,'letters',8,6],[1,'refuse',20,-6]]){
  assert.ok(slots.write(1,preMarriage));reload();
  const standing=G.rpg.standing.traders;
  click(i===2?'Talk to Tarn Tessivar':'Talk to Wenna Aulren');
  const earlier=opts.slice(0,3).map(o=>o.f);
  earlier[i]();assert.equal(step(),4);assert.equal(G.flags.habesCourt.marriage,choice);assert.equal(value('habes-wenna',saved().flags),wenna);assert.equal(value('habes-halric',saved().flags),halric);
  assert.equal(G.rpg.standing.traders,standing+(i===0?3:0));
  const marriageRecorded={betrothal:/public betrothal brings the houses/,refuse:/refused a public betrothal/,letters:/letters remain on record/}[choice];
  assert.ok(saved().rpgx.journal.log.some(l=>marriageRecorded.test(l.text)));
  for(const f of earlier)unchanged(f);reload();for(const f of earlier)unchanged(f);
  update();click('Talk to Wenna Aulren');assert.match(line,{betrothal:/betrothal banner/,refuse:/refused the compact/,letters:/not given either house permission/}[choice]);
  click('Talk to Tarn Tessivar');assert.match(line,{betrothal:/public betrothal/,refuse:/We refused the compact/,letters:/letters, not an announcement/}[choice]);
}
assert.ok(value('habes-wenna')>0);update();
click('Open the Ashvale family ledger');assert.equal(step(),4,'ledger needs the harbour master first');
click('Talk to Harbour master Odile Varre',0);assert.equal(value('habes-odile',saved().flags),10);
const prePilots=slots.read(1);
for(const [i,choice,corvane,mirren] of [[1,'role',-6,8],[2,'refuse',6,0],[0,'seat',-21,-5]]){
  assert.ok(slots.write(1,prePilots));reload();
  click('Open the Ashvale family ledger');const options=opts.slice(0,3).map(o=>o.f);
  options[i]();assert.equal(step(),5);assert.equal(G.flags.habesCourt.pilots,choice);const s=saved();
  assert.equal(value('habes-corvane',s.flags),corvane);assert.equal(value('habes-mirren',s.flags),mirren);
  const pilotsRecorded={seat:/pilots’ chair stands/,role:/written role without a council vote/,refuse:/without a formal role or council seat/}[choice];
  assert.ok(s.rpgx.journal.log.some(l=>pilotsRecorded.test(l.text)));
  options.forEach(unchanged);reload();options.forEach(unchanged);
  update();click('Talk to Lady Corvane Tessivar');assert.match(line,{seat:/third chair/,role:/written part/,refuse:/did not get the formal role/}[choice]);
  click('Talk to Tarn Tessivar');assert.match(line,{seat:/pilots’ chair/,role:/written role, not a vote/,refuse:/refused a seat and a formal role/}[choice]);
}
console.log('Habes civic dialogue: archive notes and all local decision alternatives persist atomically in Format 2 slots; stale, distant and prior-slot callbacks do not mutate.');
// The fleet order is read in orbit, from a slow ship near the Fleet in Review.
G.zone=HORBIT;G.mode='fly';
orbit.init();orbit.load();
const marker=orbit.operations.marker();
const {SPOT,THREAD}=await import('../js/habes-drift-station.js');
let removed=0;
G.api.ringSet=pts=>({pts,next:0,remove(){removed++;}});
G.api.dockedAt=()=> 'threadneedle-light';
G.mode='foot';G.player.pos.copy(SPOT.keeper);
const keeper=handles.find(h=>h.label==='Talk to Brae Corrow');
keeper.f();opts.find(q=>q.t==='Fly the thread').f();
assert.match(orbit.operations.marker().title,/Pilots/);
assert.ok(orbit.operations.marker().pos.equals(THREAD[0]));
keeper.f();opts.find(q=>q.t==='Give up the thread').f();
assert.equal(removed,1);
assert.deepEqual(orbit.operations.marker(),marker,'the court marker resumes when the race is withdrawn');
G.mode='fly';
G.api.dockedAt=()=>null;
assert.deepEqual(marker,{zone:HORBIT,kind:'job',title:'Fleet in Review',label:'Read the unsigned order',pos:marker.pos});
const fleet=orbit.chart().places.find(p=>p.id==='habes-fleet-in-review');
assert.ok(fleet?.ship);
assert.equal(fleet.p,marker.pos);
const {pushOut}=await import('../js/world.js');
for(let i=0;i<=26;i++){
 const point=fleet.arrival.clone().lerp(marker.pos,i/26),expected=point.clone();
 pushOut(point,VEH.kestrel.r*.55);
 assert.ok(point.equals(expected),'clear flight approach through the native formation');
}
G.veh={zone:HORBIT,D:{space:true},pos:fleet.arrival.clone(),vel:V3()};
unchanged(()=>orbit.update(1/60));
G.veh.pos.copy(marker.pos);
G.veh.vel.x=61;
unchanged(()=>orbit.update(1/60));
G.veh.vel.x=60;
G.skip={};
unchanged(()=>orbit.update(1/60));
G.skip=null;
G.prologueActive=true;
unchanged(()=>orbit.update(1/60));
G.prologueActive=false;
const orbitFunds=G.credits;
orbit.update(1/60);
assert.equal(step(),6);
assert.equal(G.credits,orbitFunds);
assert.ok(saved().rpgx.journal.log.some(l=>/order with no signature/.test(l.text)));
assert.notEqual(orbit.operations.marker()?.title,marker.title);
reload();
unchanged(()=>orbit.update(1/60));
orbit.unload();
assert.equal(handles.filter(h=>h.zone===HORBIT).length,0);
assert.equal(zoneRoot(HORBIT).children.length,3,'only the three persistent dock shells remain');
G.zone=HZONE;G.mode='foot';G.veh=null;
click('Read the archive copy of the founding charter',0);assert.equal(step(),7);assert.equal(G.flags.habesCourt.order,'publish');update();
const before=G.credits;click('Convene the renewal council',0);assert.equal(step(),8);assert.equal(G.credits,before+2200);assert.ok(/restores the struck line/.test(line),'third seat ending');
// Closing twice pays once.
click('Convene the renewal council');assert.equal(G.credits,before+2200);
assert.match(line,/pilots’ chair stands beside the two houses/);assert.match(line,/unsigned order hangs in the public gallery/);assert.match(line,/refused a public betrothal/);
// The court's actual political consequence is playable after the
// existing eight-step renewal, without overwriting any existing choice.
const {PETITION,cleanPetition,petitionAct,petitionOrigin}=await import('../js/habes-petition.js');
const {knownContacts}=await import('../js/relations.js'),{unlocked}=await import('../js/journal.js');
for(const origin of ['local','crest','plain'])for(const ruling of ['waitlist','rota']){
 assert.equal(petitionAct({},'start',null,7,origin),null);
 let v=petitionAct({},'start',null,8,origin);assert.equal(v.step,1);assert.equal(petitionAct(v,'rule',ruling,8),null);
 v=petitionAct(v,'transit','shifts',8);assert.equal(v.step,1);assert.equal(petitionAct(v,'transit','passengers',8),null);
 v=petitionAct(v,'water','reserve',8);assert.equal(v.step,2);v=petitionAct(v,'rule',ruling,8);assert.equal(v.step,3);
 v=petitionAct(v,'verify',null,8);assert.equal(v.step,4);assert.equal(v.ruling,ruling);assert.equal(petitionAct(v,'verify',null,8),null);
}
assert.equal(cleanPetition({step:4,origin:'crest',water:'reserve'}).step,1);
assert.equal(petitionOrigin({convergence:{v:1,done:['cv_habes'],picks:{habes:'crest'}}}),'local');
// Use the canonical Format-2 record before our new mid-petition Continue checks.
G.flags.convergence={v:1,heard:true,done:['cv_arrivals','cv_kharuun','cv_habes'],picks:{habes:'plain'},resolution:null};
const cvBefore=JSON.stringify(G.flags.convergence),oldCourt=JSON.stringify(cleanCourt(G.flags.habesCourt)),oldHabes=JSON.stringify(G.flags.habes);
const petitionCr=G.credits,petitionXp=G.rpg.xp;
click('Talk to Harbour master Odile Varre');assert.match(line,/plain papers/);
click('Talk to Harbour master Odile Varre',0);assert.equal(G.flags.habesCourt.petition.origin,'plain');
click('Talk to Tarn Tessivar',1);assert.equal(G.flags.habesCourt.petition.transit,'shifts');
reload();update();click('Talk to Tarn Tessivar');assert.match(line,/relief shift visible for delayed crossings/);assert.ok(!opts.some(o=>o.f),'recorded passenger account is acknowledged, not re-offered');
click('Talk to Wenna Aulren',1);assert.equal(G.flags.habesCourt.petition.water,'reserve');assert.equal(G.flags.habesCourt.petition.step,2);
reload();update();click('Talk to Wenna Aulren');assert.match(line,/emergency reserve separately/);assert.ok(!opts.some(o=>o.f),'recorded reservoir account is acknowledged, not re-offered');
click('Convene the renewal council');assert.match(line,/protected emergency reserve/);assert.match(line,/visible relief shift/);
click('Convene the renewal council',1);assert.equal(G.flags.habesCourt.petition.ruling,'rota');assert.equal(G.credits,petitionCr,'council alone does not pay a witness');
click('Talk to Harbour master Odile Varre');assert.match(line,/limited relay rota/);
click('Talk to Harbour master Odile Varre',0);assert.equal(G.flags.habesCourt.petition.step,4);assert.equal(G.credits,petitionCr+150);assert.equal(G.rpg.xp,petitionXp+55);
assert.ok(unlocked(PETITION.codex.rota)&&!unlocked(PETITION.codex.waitlist));assert.ok(knownContacts().some(c=>c.id==='habes-odile'&&c.world==='Habes'));
click('Talk to Wenna Aulren');assert.match(line,/Reservoir emergency allocation remains separate/);assert.match(line,/emergency reserve separately/);
click('Talk to Tarn Tessivar');assert.match(line,/passenger ledger will use it/);assert.match(line,/relief shift visible/);
click('Convene the renewal council');assert.match(line,/Wenna entered the emergency reserve/);assert.match(line,/Tarn asked the harbour/);assert.match(line,/earlier seats and fleet order stand unchanged/);
click('Talk to Harbour master Odile Varre');assert.ok(!opts.some(o=>o.t===PETITION.verify));assert.equal(G.credits,petitionCr+150);
const {petition,...unchangedCourt}=cleanCourt(G.flags.habesCourt);
assert.equal(JSON.stringify(unchangedCourt),oldCourt);assert.equal(JSON.stringify(G.flags.habes),oldHabes);assert.equal(JSON.stringify(G.flags.convergence),cvBefore);
const petitionSaved=upgrade(JSON.parse(JSON.stringify({v:2,story:1,flags:G.flags,owned:['kestrel']})),VEH);
assert.equal(cleanCourt(petitionSaved.flags.habesCourt).petition.ruling,'rota');
assert.equal(cleanCourt(petitionSaved.flags.habesCourt).petition.step,4);
assert.equal(cleanCourt(petitionSaved.flags.habesCourt).order,'publish');
console.log('Habes First Petition: both practical policy choices, either hearing order, real callbacks, distinct codex/relation and once-only verified register reward, old court/galactic state preserved.');
// Saves keep the state through the format-2 upgrade, and bad values are cleaned.
const kept=upgrade({v:2,story:0,flags:{habesCourt:{step:8,seen:31,marriage:'refuse',pilots:'seat',order:'publish'}},owned:['kestrel']},VEH);assert.equal(cleanCourt(kept.flags.habesCourt).step,8);
assert.deepEqual(cleanCourt({step:6,seen:31,marriage:'refuse',pilots:'bogus'}),{step:4,seen:31,marriage:'refuse',pilots:null,order:null});
assert.equal(cleanCourt({step:3,seen:4}).step,1);
// All four endings are reachable from pure transitions.
const endings=new Set();
for(const m of ['betrothal','refuse','letters'])for(const pl of ['seat','role','refuse'])for(const o of ['publish','quiet']){
 let s={};for(const [a,arg] of [['open',null],['read',0],['read',1],['house',2],['house',3],['marriage',m],['harbour'],['pilots',pl],['order'],['decide',o]]){s=courtAct(s,a,arg,7);assert.ok(s,a);}
 const expectedId=pl==='seat'&&o==='publish'?'third-seat':m==='betrothal'&&pl!=='seat'?'joined-houses':o==='quiet'&&pl==='refuse'?'quiet-crown':'written-balance';
 const marriageLine={betrothal:/public betrothal brings the houses/,refuse:/refused a public betrothal/,letters:/letters remain on record/};
 const pilotsLine={seat:/pilots’ chair stands/,role:/written role without a council vote/,refuse:/without a formal role or council seat/};
 const orderLine={publish:/unsigned order hangs in the public gallery/,quiet:/unsigned order remains sealed/};
 for(const [first,firstLine] of [['audit',/independent auditors sign/],['joint',/Both house keys turn/],['crown',/review clock starts again/]]){
  const e=courtEnding(s,first);endings.add(e.id);assert.equal(e.id,expectedId);
  // Every recorded decision must appear exactly once, never a contrary outcome.
  for(const [labels,pick] of [[marriageLine,m],[pilotsLine,pl],[orderLine,o]])for(const [id,re] of Object.entries(labels))
    assert.equal(re.test(e.text),id===pick,`ending ${expectedId} misstates ${id} for ${pick}`);
  assert.match(e.text,firstLine);
  assert.deepEqual(courtEnding(courtAct(s,'council'),first),e,'post-renewal account must match the actual final decision');
 }
 assert.equal(courtAct(s,'council').step,8);assert.equal(courtAct(courtAct(s,'council'),'council'),null);
}
assert.deepEqual([...endings].sort(),['joined-houses','quiet-crown','third-seat','written-balance']);
p.unload();assert.equal(handles.filter(h=>h.label?.includes('renewal')).length,0,'court handles removed on unload');
console.log('Habes court: part two opens after the first campaign, eight steps with the orbit order, four endings, 54 exact first-charter/renewal recaps, one payout, save cleaning and clearance pass');

// Start a fresh independent local campaign with no seeded outcome. Earn all
// earlier decisions through the real registered handles, applying real disk
// checkpoints and native update calls after each conversation. The orbit
// observation is a declared staged native arrival, not a browser flight.
{
 Object.assign(G,{zone:HZONE,mode:'foot',flags:{},credits:100,veh:null,places:p.regions(),vehicles:[],ents:[]});
 G.player.pos.set(0,0,0);rpgLoad();journalLoad();p.load();
 assert.equal(G.flags.habes.step,0);assert.equal(cleanCourt(G.flags.habesCourt).step,0);
 const earned=(label,choice=0)=>{click(label,choice);update();reload();update();};
 for(const label of ['Talk to Regent Mirren Ashvale','The succession register','The public witness','Talk to Regent Mirren Ashvale','Aulren maintenance account','Tessivar passenger manifest','Talk to Regent Mirren Ashvale','Talk to Archivist Sena Rell','Talk to Regent Mirren Ashvale'])earned(label);
 assert.equal(G.flags.habes.step,7);assert.equal(G.flags.habes.choice,'audit');assert.equal(step(),1);
 for(const [label,index] of [['Read the archive copy of the founding charter',0],['Read the observatory star almanac',0],['Talk to Steward Halric Aulren',0],['Talk to Lady Corvane Tessivar',0],['Talk to Wenna Aulren',1],['Talk to Harbour master Odile Varre',0],['Open the Ashvale family ledger',0]])earned(label,index);
 assert.equal(step(),5);assert.equal(G.flags.habesCourt.marriage,'refuse');assert.equal(G.flags.habesCourt.pilots,'seat');
 const nativeOrbit=orbitFor(HORBIT);G.zone=HORBIT;G.mode='fly';nativeOrbit.init();nativeOrbit.load();
 const objective=nativeOrbit.operations.marker();assert.ok(objective);
 G.veh={zone:HORBIT,D:{space:true},pos:objective.pos.clone(),vel:V3()};
 nativeOrbit.update(1/60);assert.equal(step(),6);reload();nativeOrbit.unload();
 assert.ok(G.journal.log.some(l=>/order with no signature/.test(l.text)));
 G.zone=HZONE;G.mode='foot';G.veh=null;update();
 const received=slots.read(1);
 for(const [i,order,who,amount] of [[0,'publish','habes-sena',12],[1,'quiet','habes-mirren',10]]){
  assert.ok(slots.write(1,received));reload();update();
  const prior=value(who);
  click('Read the archive copy of the founding charter');
  const old=opts[i].f;G.player.pos.x+=10;unchanged(old);
  click('Read the archive copy of the founding charter');const priorSlot=opts[i].f;
  reload();unchanged(priorSlot);
  click('Read the archive copy of the founding charter');const decide=opts[i].f,orderSaves=saves;
  decide();assert.equal(saves,orderSaves+1);assert.equal(step(),7);assert.equal(G.flags.habesCourt.order,order);
  assert.equal(value(who),prior+amount);
  assert.equal(value(who,slots.read(1).flags),prior+amount,'the exact order consequence must be committed before save');
  assert.ok(saved().rpgx.journal.log.some(l=>(order==='publish'?/unsigned order hangs in the public gallery/:/unsigned order remains sealed/).test(l.text)),'the selected order is journaled before Continue');
  saved();unchanged(decide);reload();unchanged(decide);assert.equal(value(who),prior+amount);update();
  click('Convene the renewal council');
  const closeFar=opts[0].f;G.player.pos.x+=10;unchanged(closeFar);
  click('Convene the renewal council');const oldSlot=opts[0].f;reload();unchanged(oldSlot);
  click('Convene the renewal council');const close=opts[0].f;
  const funds=G.credits,xp=G.rpg.xp,standing=G.rpg.standing.traders,priorMirren=value('habes-mirren'),priorSena=value('habes-sena'),
    ending=courtEnding(G.flags.habesCourt,G.flags.habes.choice),closeSaves=saves;
  close();assert.equal(saves,closeSaves+1);assert.equal(step(),8);assert.equal(G.credits,funds+2200);
  assert.equal(G.rpg.xp,xp+400);assert.equal(G.rpg.standing.traders,standing+8);
  assert.equal(value('habes-mirren'),priorMirren+(ending.id==='quiet-crown'?20:8));assert.equal(value('habes-sena'),priorSena+(ending.id==='third-seat'?20:8));
  const record=saved();assert.equal(record.credits,funds+2200);assert.equal(record.rpgx.rpg.xp,xp+400);assert.ok(record.flags.granted['habes-renewal-council']);
  assert.ok(record.rpgx.journal.log.some(l=>l.text.startsWith(ending.title+': ')));
  unchanged(close);reload();unchanged(close);assert.equal(G.rpg.xp,xp+400);assert.equal(G.credits,funds+2200);assert.equal(step(),8);assert.equal(G.flags.habesCourt.order,order);
 }
 p.unload();assert.equal(handles.length,0);
 console.log('Habes unseeded native campaign: real first account and Court handles, staged orbit observation, both order outcomes and final council atomically persisted through actual Format 2 slots; stale/distant/duplicate refusals.');
}
