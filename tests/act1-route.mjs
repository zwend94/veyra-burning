// Real Act I mission runner, nested checkpoints, choice consequences and save
// parser with explicit world/input fixtures. Browser input is tested separately.
import assert from 'node:assert/strict';
import {economySaveComparison} from './economy-save-comparison.js';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return {url:${JSON.stringify(new URL('../js/vendor/three/build/three.module.min.js', import.meta.url).href)},shortCircuit:true};return n(s,c);}`));
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>"":any(),apply:()=>any(),construct:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),window:globalThis,localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},matchMedia:()=>({matches:false,addEventListener:noop}),requestAnimationFrame:noop,AudioContext:function(){return any();},addEventListener:noop});
const {G,V3}=await import('../js/core.js'),{missions:M}=await import('../js/missions.js'),{ui}=await import('../js/ui.js');
const S=await import('../js/act1-state.js'),R=await import('../js/rpg.js'),Rel=await import('../js/relations.js');
const {registerOrbit,orbitFor}=await import('../js/universe.js');
const {KHARUUN_ORBIT}=await import('../js/kharuun-orbit.js');if(!orbitFor(KHARUUN_ORBIT))registerOrbit({zone:KHARUUN_ORBIT,name:'Kharuun orbit'});
const {upgrade,stow,unstow}=await import('../js/saves.js'),{journalLoad,journalSave,unlocked}=await import('../js/journal.js');
let pending,handles,here,autosaves,foes,filmFinish,filmSeen=false; const me=V3(),player={pos:me,camYaw:0,focusMax:60,focus:0,alive:true,pushCd:0,pullCd:0};
const sites=new Map(), people=new Map();
function site(id){
  if(!sites.has(id)){const x=100*(sites.size+1),pos=V3(x,0,0);const spots=new Proxy({spawn:pos,awakeningStand:V3(x,0,0),awakeningBowl:V3(x,0,-3),act1Training:V3(x,0,12),act1Bowl:V3(x+10,0,-15),act1Archive:V3(x+15,0,-15),act1TrainingEntry:V3(x,0,5),act1TrainingExit:V3(x,0,-10),act1ArchiveEntry:V3(x+12,0,-15)}, {get(t,k){return t[k]||pos;}});sites.set(id,{id,pos,spots,nodes:[[x,0,0],[x+5,0,0]],links:[[1],[0]]});}
  return sites.get(id);
}
function person(id){if(!people.has(id))people.set(id,site({marsh:'canopy',varro:'patience',tamsin:'halden',brannik:'halden'}[id]||id).pos.clone());return people.get(id).clone();}
ui.choose=o=>{pending=o;};ui.isOpen=()=>!!pending;ui.toast=ui.radio=ui.banner=noop;ui.bundle=f=>f();
const api={ cinematic:{register:()=>true,seen:()=>filmSeen,play(id,{onComplete}){filmFinish=onComplete;return true;}},place:site,npcPos:person,playerPos:()=>me.clone(),onFoot:()=>G.mode==='foot',dockedAt:()=>here,save:()=>autosaves++,touch:()=>false,radio:noop,clearHeat:noop,capital:()=>null,
  interact(o){const h={...o,remove(){h.removed=true;}};handles.push(h);return h;},
  spawnTroops(look,faction,pts,o){const made=pts.map(pos=>({look,faction,pos,alive:true,hull:100,hullMax:100,duel:{},role:o.act1Role}));foes.push(...made);return made;},spawnShips:()=>[],removeEnts(list){for(const e of list){if(e.alive)e.removed=true;e.alive=false;}}};
G.api=new Proxy(api,{get:(t,k)=>Object.hasOwn(t,k)?t[k]:()=>null});
const snapshot=()=>upgrade(JSON.parse(JSON.stringify(stow({v:2,story:G.story,step:M.step(),hstep:M.hushStep(),flags:G.flags,credits:G.credits,rpgx:{rpg:R.rpgSave(),journal:journalSave()}}))),{kestrel:{}});
function reload(){
  const s=unstow(snapshot(),R.CAP,e=>R.def(e?.id)?.kind!=='quest');G.flags=s.flags;G.story=s.story;G.credits=s.credits;R.rpgLoad(s.rpgx.rpg);journalLoad(s.rpgx.journal);pending=null;handles=[];M.start(s.step,s);
}
function reset(story,flags={},at=0,saved=true){
  Object.assign(G,{flags,story,zone:story===2?'space':'city',mode:'foot',credits:0,rep:0,heat:0,joined:false,cargo:{},mods:[],fleet:{},ship:'kestrel',ents:[],vehicles:[],npcs:{},handles:[],player});
  here=null;foes=[];filmFinish=null;filmSeen=false;me.set(0,0,0);Object.assign(player,{camYaw:0,focus:0,pushCd:0,pullCd:0,alive:true});R.rpgLoad(undefined);journalLoad(undefined);pending=null;handles=[];autosaves=0;
  M.start(at,saved?{step:at}:undefined);
}
const talk=(choice,max=25)=>{for(let i=0;pending&&i<max;i++){const d=pending;pending=null;const o=(choice&&d.opts.find(o=>choice.test(o.t)))||d.opts[0];assert.ok(o);o.f?.();}};
const marker=()=>M.markers().find(m=>m.kind==='story');
const act=(label)=>{const h=handles.filter(h=>!h.removed&&h.label===label).at(-1);assert.ok(h,'missing handle '+label);h.f();};
const check=(name,f)=>{f();console.log('ok  '+name);};

check('legacy saves are not forced onto the revised route; actual fresh start opts in',()=>{
  reset(0,{},0,true);assert.equal(S.revisedAct1(G.flags),false);assert.match(M.objective().title,/Grease and Gravity/);
  reset(0,{},0,false);assert.equal(S.revisedAct1(G.flags),true);assert.match(M.objective().title,/Awakening/);assert.equal(M.chapter(0),'Grease and Gravity');
  assert.equal(M.chapter(7),'Meridian Falls');
});
check('Dead Weight objective distinguishes aboard, remote travel and reboarding after Format 2 restore',()=>{
 const savedVeh=G.veh;
 try{
  for(let part=0;part<4;part++){
   reset(0,{dw:part,flown:1},2,true);
   const objective=()=>M.objective().sub;
   const before=()=>[G.story,M.step(),G.flags.dw,G.credits,autosaves];
   G.mode='foot';G.veh=null;assert.match(objective(),/Get back to your ship/);
   const state=before();
   G.mode='fly';G.veh={pos:V3(0,200,0),vel:V3()};
   G.zone='space';assert.match(objective(),/Descend to Veyra/);
   G.zone=KHARUUN_ORBIT;assert.match(objective(),/chart.*Veyra orbit/i);
   G.zone='kharuun';assert.match(objective(),/Climb to orbit.*Veyra/i);
   G.mode='foot';G.veh=null;assert.match(objective(),/Board your ship.*Veyra/);
   assert.deepEqual(before(),state);
   reload();G.zone='space';G.mode='fly';G.veh={pos:V3(0,200,0),vel:V3()};
   assert.match(objective(),/Descend to Veyra/);
   assert.equal(G.flags.dw,part);assert.equal(M.step(),2);
  }
 }finally{G.veh=savedVeh;}
});
check('fresh-route Awakening follows the original Ibb choice, then real nested listening and a facing-gated Push',()=>{
  reset(0,{act1:S.freshAct1()},3,true);M.talkTo('marsh');talk(/Tear it up/);M.update(.1);
  assert.equal(G.story,0);assert.equal(G.flags.act1.awakeningStep,1);assert.equal(G.flags.ibbForm,'torn');
  assert.equal(G.credits,0);assert.equal(R.rpgState().standing.traders,0);assert.equal(R.rpgState().inventory.length,0);assert.ok(!G.flags.granted?.chapter0,'Marsh form alone cannot award chapter loot');
  me.copy(marker().pos);M.update(.1);act('Linger and listen');talk();M.update(.1);
  assert.equal(G.flags.hush,1);assert.equal(G.flags.act1.awake,1);assert.equal(player.focus,60);assert.equal(unlocked('hush'),true);
  assert.equal(G.flags.act1.awakeningStep,2);assert.equal(M.step(),3);
  reload();assert.equal(M.step(),3);assert.match(M.objective().text,/Push/);assert.equal(G.flags.act1.awake,1);
  me.copy(marker().pos).add(V3(0,0,20));player.pushCd=1.2;M.update(.1);assert.equal(G.flags.act1.firstPush,undefined,'remote cast advanced tutorial');
  player.pushCd=0;M.update(.1);me.copy(marker().pos).add(V3(0,0,3));player.camYaw=Math.PI;player.pushCd=1.2;M.update(.1);assert.equal(G.flags.act1.firstPush,undefined,'wrong-facing cast advanced tutorial');
  player.pushCd=0;M.update(.1);player.camYaw=0;const before={xp:R.rpgState().xp,kits:R.itemCount('repair_kit'),gear:R.rpgState().inventory.map(i=>i.uid)};player.pushCd=1.2;M.update(.1);assert.equal(G.story,1);assert.equal(G.flags.act1.firstPush,1);
  assert.equal(G.credits,400);assert.equal(G.flags.act1.awakeningStep,undefined);assert.equal(G.flags.blade,undefined);
  assert.equal(R.rpgState().standing.traders,4);assert.equal(R.rpgState().xp,before.xp+R.XP.chapter);
  assert.ok(R.rpgState().inventory.some(i=>!before.gear.includes(i.uid)),'chapter always earns real new gear');
  assert.equal(G.flags.granted.chapter0,1);assert.ok(R.itemCount('repair_kit')>=before.kits+2);
  const earned={credits:G.credits,standing:R.rpgState().standing.traders,gear:R.rpgState().inventory.map(i=>i.uid),xp:R.rpgState().xp,kits:R.itemCount('repair_kit')};
  reload();M.update(.1);assert.equal(G.story,1);assert.equal(G.credits,earned.credits);assert.equal(R.rpgState().standing.traders,earned.standing);assert.deepEqual(R.rpgState().inventory.map(i=>i.uid),earned.gear);assert.equal(R.rpgState().xp,earned.xp);assert.equal(R.itemCount('repair_kit'),earned.kits);
});
check('civilian hit is a separate exact standing debit, not a smaller chapter reward',()=>{
 reset(1,{act1:S.freshAct1()},0,true);
 R.addStanding('traders',4);G.civHurt({name:'Marsh',x:0,y:0,z:0},false);
 assert.equal(R.rpgState().standing.traders,3);assert.equal(R.rpgState().align,-2);
 assert.equal(R.rpgState().stats['align.harm'],-2);
});
check('Format-2 economy compares full persistent gear and bag by identity after its intentional partition',()=>{
 const {rpgSave,rpgLoad,give,addItem}=R;
 reset(1,{act1:S.freshAct1()},0,true);
 const visor=give('tally_visor'),coat=give('work_coat'),ship=give(R.rollItem('ship',5,2));
 assert.ok(visor&&coat&&ship);
 addItem('repair_kit',2);addItem('medkit',1);R.addStanding('traders',4);R.shift(-5,'fixture');
 const before=rpgSave(),saved=JSON.parse(JSON.stringify(stow({v:2,story:1,flags:G.flags,rpgx:{rpg:before}})));
 assert.ok(saved.flags.ext.gear.some(g=>g.uid===visor.uid));
 unstow(saved,R.CAP,e=>R.def(e?.id)?.kind!=='quest');rpgLoad(saved.rpgx.rpg);
 const after=rpgSave();
 assert.notDeepEqual(after.inventory.map(g=>g.uid),before.inventory.map(g=>g.uid),'extension deliberately appends gear at restore');
 assert.equal(economySaveComparison(after),economySaveComparison(before));
 const tampered=structuredClone(after);tampered.standing.traders--;assert.notEqual(economySaveComparison(tampered),economySaveComparison(before));
 tampered.standing.traders++;tampered.inventory[0].fx.hpMax=999;assert.notEqual(economySaveComparison(tampered),economySaveComparison(before));
});
check('First Blade reuses the original full Hush quest without duplicate markers or rewards',()=>{
  reset(1,{act1:{route:1,awake:1,firstPush:1},hush:1},3,true);M.talkTo('tamsin');talk();M.update(.1);
  assert.equal(G.story,1);assert.equal(G.flags.act1.bladeStep,1);assert.equal(M.step(),3);
  M.callingJump(0);assert.equal(M.markers().filter(m=>m.kind==='hush').length,0);
  assert.equal(M.markers().filter(m=>m.kind==='story').length,1);assert.equal(M.callingObjective(),null);
  G.flags.blade=1;M.update(.1);assert.equal(G.story,1,'mere possession skipped the existing calling');
  // The underlying calling has its own actual quest acceptance; this fixture
  // exercises the main gate using the completed persisted calling state.
  G.flags.hushQ=1;reload();assert.equal(M.step(),3);M.update(.1);
  assert.equal(G.story,2);assert.equal(G.credits,300);assert.equal(G.flags.act1.bladeStep,undefined);
});
check('Mentor lesson is a saved real skill/relationship choice with no repeat grant',()=>{
  const initial={act1:{route:1,awake:1,firstPush:1},hush:1,blade:1,hushQ:1};
  reset(2,initial,2,true);M.talkTo('varro');talk();M.update(.1);assert.match(M.objective().text,/Tollo/);assert.equal(M.step(),2);
  M.talkTo('varro');const option=pending.opts.find(o=>/Listen until/.test(o.t));assert.ok(option);pending=null;option.f();
  assert.equal(G.flags.act1.mentor,'listen');assert.equal(R.rank('well'),1);assert.equal(Rel.value('tollo'),12);
  const points=R.rpgState().points, align=R.rpgState().align;option.f();assert.equal(R.rank('well'),1);assert.equal(R.rpgState().points,points);assert.equal(R.rpgState().align,align);
  reload();assert.equal(R.rank('well'),1);assert.equal(Rel.value('tollo'),12);M.update(.1);assert.equal(G.story,3);
});
check('Ilse and Moth recall actual earlier decisions after Continue, without altering progress',()=>{
  for (const [mentor, expected] of [['act',/chose to act before/],[undefined,/different ways/]]) {
    reset(4,{act1:{route:1,hunter:1,...(mentor?{mentor}:{})},hush:1,blade:1},4,true);
    G.zone='space';here='patience';M.talkTo('varro');talk();M.update(.1);reload();
    G.zone='city';here=null;M.talkTo('ilse');
    assert.match(pending.text,expected);assert.equal(G.story,4);assert.equal(G.flags.act1.mentor,mentor);
  }
  for (const [sanctuary, expected] of [['custody',/left the two Tacet readings/],[undefined,/records describe observations/]]) {
    reset(5,{act1:{route:1,...(sanctuary?{sanctuary}:{})},hush:1,blade:1},2,true);
    M.talkTo('moth');talk();M.update(.1);reload();M.talkTo('moth');
    assert.match(pending.text,expected);assert.equal(G.flags.act1.evidence,undefined);assert.equal(G.story,5);
  }
});
check('damaged optional route records neither infer a power nor change other saved story data',()=>{
  assert.equal(S.cleanAct1({route:0}),null);
  const s=upgrade({v:2,story:0,step:3,flags:{act1:{route:1,awake:1,firstPush:1,awakeningStep:99,mentor:'bogus',junk:1},ibbForm:'torn'}},{kestrel:{}});
  assert.equal(s.flags.ibbForm,'torn');assert.equal(s.flags.act1.awakeningStep,1);assert.equal(s.flags.act1.awake,undefined);assert.equal(s.flags.act1.firstPush,undefined);assert.equal(s.flags.act1.junk,undefined);
});

check('Dominion Hunter is a local deck encounter, cannot clear by departing, and pays legacy chapter once',()=>{
  reset(3,{act1:{route:1},hush:1,blade:1},2,true);G.zone='space';here='patience';
  M.talkTo('deke');talk();M.update(.1);assert.match(M.objective().text,/Sera Renn/);
  me.copy(marker().pos);G.mode='fly';M.update(.1);assert.equal(foes.length,0);
  G.mode='foot';M.update(.1);assert.equal(foes[0].role,'examiner');
  here=null;M.update(.1);assert.equal(G.story,3);assert.equal(foes[0].removed,true);
  here='patience';M.update(.1);assert.equal(foes.length,2);
  foes[1].alive=false;M.update(.1);assert.equal(G.story,4);assert.equal(G.flags.act1.hunter,1);assert.equal(G.credits,900);
});
check('First Blood uses the same bounded convoy, recurring Finch actors, wave targets, failure retry, reentry and one unchanged reward',()=>{
  const originalShip=api.spawnShips, originalVehicle=api.vehicle, originalRadio=api.radio, originalVeh=G.veh;
  let launched=[], calls=[];
  api.spawnShips=(type,faction,n,at,o={})=>Array.from({length:n},()=>{const ship={kind:'ship',type,faction,zone:G.zone,name:o.name||type,pos:at.clone(),alive:true,target:o.target||null};launched.push(ship);return ship;});
  api.vehicle=()=>G.veh;api.radio=(who,line)=>calls.push([who,line]);
  const live=faction=>launched.filter(s=>s.alive&&s.faction===faction);
  const flight=()=>{G.zone='space';G.mode='fly';G.veh={pos:me.clone(),vel:V3()};G.joined=true;here=null;};
  try{
    for(const relief of [false,true]){
      launched=[];calls=[];reset(3,{watchPublic:relief},1,true);flight();
      M.update(.1);
      const names=['Finch Two','Finch Three','Finch Four',...(relief?['Relief Finch']:[])];
      assert.equal(live('civil').length,3);assert.deepEqual(live('kindling').map(s=>s.name),names);
      assert.match(M.objective().sub,new RegExp('Haulers 3/3. Finch escorts '+names.length+'/'+names.length));
      // Lost transport set rewinds the actual original checkpoint; no duplicate or payout.
      const failed=[...launched];live('civil').forEach(s=>s.alive=false);M.update(.1);assert.ok(failed.every(s=>!s.alive));assert.equal(G.credits,0);assert.equal(G.story,3);
      M.update(.1);assert.deepEqual(live('kindling').map(s=>s.name),names);assert.equal(live('civil').length,3);
      // A real zone-lifecycle cleanup is represented by the same removal API.
      const leaving=[...live('civil'),...live('kindling')];G.zone='city';api.removeEnts(leaving);M.update(.1);assert.equal(live('kindling').length,0);assert.equal(live('civil').length,0);
      flight();M.update(.1);assert.deepEqual(live('kindling').map(s=>s.name),names);assert.equal(live('civil').length,3);
      M.update(6.1);const wave1=live('dominion');assert.equal(wave1.length,4);assert.deepEqual(live('kindling').map(s=>s.target),wave1.slice(0,names.length));
      const escortLost=live('kindling')[1];escortLost.alive=false;const haulerLost=live('civil')[2];haulerLost.alive=false;
      wave1.forEach(s=>s.alive=false);M.update(6.1);const wave2=live('dominion');assert.equal(wave2.length,6);
      const wing=live('kindling');assert.equal(wing[0].target,wave2[0]);assert.equal(wing[1].target,wave2[2]);assert.match(M.objective().sub,new RegExp('Haulers 2/3. Finch escorts '+(names.length-1)+'/'+names.length));
      wave2.forEach(s=>s.alive=false);M.update(.1);
      assert.match(M.objective().text,/Return to the Long Patience/);assert.ok(calls.some(([who,line])=>who==='Deke'&&line.includes('2 of 3 haulers')&&line.includes((names.length-1)+' of '+names.length+' Finch escorts')));
      assert.equal(launched.filter(s=>s.alive).length,0,'original mission bag has released every sortie actor');assert.equal(G.credits,0);
      G.mode='foot';G.veh=null;here='patience';M.talkTo('deke');talk();M.update(.1);
      assert.equal(G.story,4);assert.equal(G.credits,900);reload();assert.equal(G.story,4);assert.equal(G.credits,900);
    }
  }finally{api.spawnShips=originalShip;api.radio=originalRadio;if(originalVehicle===undefined)delete api.vehicle;else api.vehicle=originalVehicle;G.veh=originalVeh;}
});
check('Relay intelligence handoff follows all three original objectives and the existing Court code/heat/Moth route, with checkpoints and rewards intact',()=>{
  const originalCapital=api.capital, originalUnlock=api.unlockCapital, originalSpawn=api.spawnShips, originalHeat=api.addHeat, originalVehicle=api.vehicle, originalVeh=G.veh;
  const opened=[], shields=[], flightCalls=[], spawned=[];
  // Match the actual relay builder's single native dish subsystem per relay.
  const relays=Object.fromEntries([1,2,3].map(n=>{const id='relay'+n;return [id,{pos:site(id).pos,subs:[{type:'dish',name:'Relay dish',alive:true}],setShield:value=>shields.push([id,value])}];}));
  api.capital=id=>relays[id]||null;api.unlockCapital=id=>opened.push(id);
  api.spawnShips=(type,faction,n,at,o)=>{flightCalls.push({type,faction,n,at,o});const made=Array.from({length:n},()=>({kind:'ship',type,faction,zone:G.zone,alive:true,pos:at.clone()}));spawned.push(...made);return made;};
  api.addHeat=n=>{G.heat+=n;};api.vehicle=()=>G.veh;
  const pages=()=>{const seen=[];for(let i=0;pending&&i<12;i++){const d=pending;pending=null;seen.push(d.text);assert.ok(d.opts[0]);d.opts[0].f?.();}return seen.join(' ');};
  try{
    reset(4,{},0,true);G.zone='space';G.mode='foot';G.joined=true;here='patience';
    assert.equal(M.chapter(4),'Put Out Its Eyes');assert.equal(M.chapter(5),'Black Cargo');
    M.talkTo('varro');const brief=pages();assert.match(brief,/Deke is checking the berth reports/);assert.match(brief,/Finch Flight is staying with the relief crews/);
    M.update(.1);assert.equal(M.step(),1);assert.equal(G.credits,0);
    G.mode='fly';G.veh={pos:me,vel:V3()};here=null;
    for(let n=1;n<=3;n++){
      const id='relay'+n;assert.match(M.objective().text,new RegExp('relay '+n+' of 3'));
      me.copy(relays[id].pos);M.update(.1);
      assert.equal(opened.at(-1),id);assert.deepEqual(shields.at(-1),[id,false]);
      assert.equal(flightCalls.at(-1).type,'lancet');assert.equal(flightCalls.at(-1).faction,'dominion');assert.equal(flightCalls.at(-1).n,1+n);
      // The native target subsystem, not simply defeating escort ships, is what advances.
      spawned.filter(s=>s.alive).forEach(s=>s.alive=false);M.update(.1);assert.match(M.objective().text,new RegExp('relay '+n+' of 3'));
      relays[id].subs[0].alive=false;M.update(.1);assert.equal(G.credits,0);
      if(n===1){assert.equal(M.step(),2);reload();assert.equal(M.step(),2);assert.match(M.objective().text,/relay 2 of 3/);assert.equal(G.credits,0);}
    }
    assert.deepEqual(opened,['relay1','relay2','relay3']);assert.deepEqual(flightCalls.map(c=>c.n),[2,3,4]);assert.match(M.objective().text,/Report to Varro/);assert.equal(G.story,4);
    G.mode='foot';G.veh=null;here='patience';M.talkTo('varro');const report=pages();assert.match(report,/All three relays are down/);assert.match(report,/Court terminal has the ship’s access record/);
    M.update(.1);assert.equal(G.story,5);assert.equal(G.credits,1200);assert.match(M.objective().text,/Court terminal/);
    G.zone='city';G.mode='foot';here=null;me.copy(site('terminal').pos);M.update(.1);assert.equal(foes.filter(e=>e.alive).length,4);
    // Real original interaction callback produces heat and cannot skip the native heat gate.
    act('Copy the access codes');assert.equal(G.heat,3);M.update(.1);assert.match(M.objective().text,/Lose the heat/);assert.equal(G.credits,1200);M.update(.1);assert.match(M.objective().text,/Lose the heat/);
    G.heat=0;M.update(.1);assert.match(M.objective().text,/Take the codes to Moth/);assert.equal(M.step(),2);reload();assert.equal(M.step(),2);assert.match(M.objective().text,/Take the codes to Moth/);
    M.talkTo('moth');const moth=pages();assert.match(moth,/Dominion access keys/);assert.match(moth,/not witness testimony/);
    M.update(.1);assert.equal(G.story,6);assert.equal(G.credits,2600);reload();assert.equal(G.story,6);assert.equal(G.credits,2600);
  }finally{
    api.capital=originalCapital;api.spawnShips=originalSpawn;
    if(originalUnlock===undefined)delete api.unlockCapital;else api.unlockCapital=originalUnlock;
    if(originalHeat===undefined)delete api.addHeat;else api.addHeat=originalHeat;
    if(originalVehicle===undefined)delete api.vehicle;else api.vehicle=originalVehicle;G.veh=originalVeh;
  }
});
check('Lost Sanctuary preserves the relay debrief, two distinct witnessed casts and archive choice',()=>{
  reset(4,{act1:{route:1,hunter:1,mentor:'listen'},hush:1,blade:1},4,true);G.zone='space';here='patience';M.talkTo('varro');talk();M.update(.1);
  assert.match(M.objective().text,/Ilse/);G.zone='city';here=null;M.talkTo('ilse');assert.match(pending.text,/chose to wait for an answer/);talk();M.update(.1);
  assert.equal(G.flags.act1.sanctuaryStep,2);me.copy(site('tacet').spots.act1Training).add(V3(0,0,3));player.camYaw=0;player.pushCd=1.1;M.update(.1);
  assert.equal(G.flags.act1.sanctuaryPush,1);assert.equal(G.flags.act1.sanctuaryStep,3);
  reload();me.copy(site('tacet').spots.act1Bowl).add(V3(0,0,3));player.focus=24;player.pullCd=.3;M.update(.1);assert.equal(G.flags.act1.sanctuaryPull,undefined);
  player.pullCd=0;M.update(.1);player.focus=60;player.pullCd=.3;M.update(.1);
  assert.equal(player.focus,35);assert.equal(G.flags.act1.sanctuaryPull,1);assert.equal(G.flags.act1.sanctuaryStep,4);
  me.copy(site('tacet').spots.act1Archive);M.update(.1);act('Decide');talk(/Share both readings/);M.update(.1);
  assert.equal(G.story,5);assert.equal(G.flags.act1.sanctuary,'shared');assert.equal(Rel.value('ilse'),8);assert.equal(G.credits,1200);
});

check('Forbidden Knowledge records once-only witness choice and at most one legitimate lesson point',()=>{
  reset(5,{act1:{route:1,sanctuary:'shared'},hush:1,blade:1},2,true);M.talkTo('moth');talk();M.update(.1);assert.match(M.objective().text,/supplemental/);
  M.talkTo('moth');assert.match(pending.text,/independent scholars compare/);const d=pending.opts.find(o=>/Give the witnesses/.test(o.t));pending=null;
  const before=R.rpgState().points;d.f();assert.equal(G.flags.act1.evidence,'witnesses');assert.equal(Rel.value('moth'),12);assert.equal(R.rpgState().standing.kindling,2);assert.equal(R.rpgState().points,before+1);
  d.f();assert.equal(R.rpgState().points,before+1);assert.equal(R.rpgState().standing.kindling,2);reload();M.update(.1);assert.equal(G.story,6);assert.equal(G.credits,1400);
});
check('Earned Meridian generator victory survives Format-2 reload and dock checkpoint',()=>{
  const originalCapital=api.capital;
  const generators=Array.from({length:4},()=>({type:'gen',alive:false,hull:0}));
  api.capital=id=>id==='meridian'?{subs:generators,pos:site(id).pos,setShield:noop}:null;
  reset(6,{act1:{route:1},hush:1,blade:1,gensOpen:true,gensDead:true},0,true);
  G.zone='space';G.mode='fly';me.copy(site('meridian').pos);M.update(.1);M.update(.1);
  assert.match(M.objective().text,/Dock inside/);assert.equal(M.step(),1,'earned victory saves the boarding checkpoint');
  const cr=G.credits;reload();assert.equal(M.step(),1);assert.equal(G.flags.gensDead,true);assert.match(M.objective().text,/Dock inside/);
  assert.equal(G.credits,cr,'resume pays no duplicate rewards');
  G.mode='foot';here='meridian';M.update(.1);assert.equal(M.step(),2);assert.match(M.objective().text,/reactor/i);
  api.capital=originalCapital;
});
const {armCaps,clearZone}=await import('../js/combat.js'),{caps}=await import('../js/space.js'),{buildCapital}=await import('../js/capitals.js');
check('Completed real flagship subsystem records do not rearm or remount after reload',()=>{
  const model=buildCapital('dreadnought');caps.meridian={id:'meridian',name:'Iron Meridian',alive:true,type:'dreadnought',faction:'dominion',pos:V3(3200,800,-4000),defs:model.subs};
  G.ents=[];G.flags={gensOpen:true};G.prologueActive=false;armCaps();assert.equal(caps.meridian.subs.filter(e=>e.type==='gen'&&e.alive).length,4);
  const saved=upgrade(JSON.parse(JSON.stringify(stow({v:2,flags:{gensOpen:true,gensDead:true},story:6,step:1}))),{kestrel:{}});
  G.flags=saved.flags;armCaps();const completed=caps.meridian.subs.filter(e=>e.type==='gen');assert.equal(completed.length,4);assert.ok(completed.every(e=>!e.alive&&e.hull===0&&!e.group));
  assert.ok(!G.ents.some(e=>e.type==='gen'));assert.ok(G.ents.some(e=>e.type==='turret'&&e.alive),'unrelated live fictional opponents remain');
  clearZone();delete caps.meridian;
});
check('Apprentice remains local and enters an actual second stance before reactor planting',()=>{
  reset(6,{act1:{route:1},hush:1,blade:1},2,true);G.zone='space';here='meridian';me.copy(marker().pos);
  M.update(.1);M.update(.1);assert.equal(G.flags.act1.apprenticeStep,1);me.copy(marker().pos);M.update(.1);
  const first=foes.find(e=>e.role==='apprentice');assert.ok(first,'named apprentice missing');
  first.hull=50;M.update(.1);assert.equal(first.act1Phase,2);assert.equal(first.duel.dmg,.7);assert.match(M.objective().sub,/Second stance/);
  first.alive=false;M.update(.1);assert.equal(G.flags.act1.apprentice,1);assert.match(M.objective().text,/Plant the charge/);assert.equal(G.story,6);
});
check('Original Meridian charge, escape, battle and core pay once and report an orbital passage, not a final planet victory',()=>{
  const originalCapital=api.capital, originalSpawn=api.spawnShips, originalRadio=api.radio, originalVehicle=api.vehicle, originalVeh=G.veh;
  const calls=[], ships=[], lines=[], core={type:'core',name:'Reactor core',pos:site('meridian').pos.clone(),alive:true};
  let destroyed=0;
  const hull={alive:true,subs:[core],pos:site('meridian').pos,setShield:noop,destroy(){this.alive=false;destroyed++;}};
  api.capital=id=>id==='meridian'?hull:null;
  api.spawnShips=(type,faction,n,at,o={})=>{calls.push([type,faction,n]);const made=Array.from({length:n},()=>({kind:'ship',type,faction,zone:G.zone,alive:true,pos:at.clone(),name:o.name||type}));ships.push(...made);return made;};
  api.radio=(who,line)=>lines.push([who,line]);api.vehicle=()=>G.veh;
  const pages=()=>{const seen=[];for(let i=0;pending&&i<12;i++){const d=pending;pending=null;seen.push(d.text);assert.ok(d.opts[0]);d.opts[0].f?.();}return seen.join(' ');};
  try{
    // Original generator/dock checkpoint is tested above; here take up its
    // actual reactor checkpoint and leave every original remaining step intact.
    reset(6,{gensOpen:true,gensDead:true},2,true);G.zone='space';G.mode='foot';G.joined=true;here='meridian';me.copy(marker().pos);
    assert.equal(M.chapter(6),'Belly of the Beast');assert.equal(M.chapter(7),'Meridian Falls');
    M.update(.1);assert.equal(foes.filter(e=>e.alive).length,10);assert.ok(foes.every(e=>e.faction==='dominion'));M.update(.1);assert.match(M.objective().text,/Plant the charge/);
    const m=marker();assert.equal(m.label,'Plant charge');assert.equal(m.pos.z,site('reactor').pos.z+7.5,'legacy fallback lies outside the pedestal');
    const model=buildCapital('dreadnought'), [x,y,z]=model.dock.spots.reactorCharge, [rx,ry,rz]=model.dock.spots.reactor;
    assert.equal(y,ry);assert.equal(x,rx);assert.equal(z-rz,7.5);
    assert.ok(!model.boxes.some(b=>x+.5>b.x0&&x-.5<b.x1&&y+.1<b.y1&&y+2>b.y0&&z+.5>b.z0&&z-.5<b.z1),'authored charge position must fit the player on the actual deck');
    act('Plant charge');M.update(.1);assert.match(M.objective().text,/2500 m/);assert.equal(G.credits,0);assert.ok(!G.flags.breached);
    G.mode='fly';G.veh={pos:me,vel:V3()};here=null;
    me.copy(site('meridian').pos).add(V3(0,0,2499));M.update(.1);assert.equal(G.story,6);assert.equal(G.credits,0);
    me.copy(site('meridian').pos).add(V3(0,0,2500));M.update(.1);assert.equal(G.story,7);assert.equal(G.credits,2500);assert.equal(G.flags.breached,true);
    assert.ok(lines.some(([who,line])=>who==='Varro'&&/core is exposed/.test(line)&&/relief crews/.test(line)));
    reload();assert.equal(G.story,7);assert.equal(G.credits,2500);assert.equal(G.flags.breached,true);
    G.mode='foot';G.veh=null;here='patience';M.talkTo('varro');
    const brief=pages();assert.match(brief,/Deke has the Finch crews/);assert.match(brief,/cannot decide the whole city’s future/);
    M.update(.1);assert.match(M.objective().text,/Dominion screen/);assert.ok(!G.flags.won);
    G.mode='fly';G.veh={pos:me,vel:V3()};here=null;me.copy(marker().pos);M.update(.1);
    assert.deepEqual(calls,[['finch','kindling',8],['lancet','dominion',8],['halberd','dominion',3]]);
    assert.ok(lines.some(([who,line])=>who==='Deke'&&/Finch crews/.test(line)));
    const enemies=ships.filter(s=>s.faction==='dominion');enemies.slice(0,-1).forEach(e=>e.alive=false);M.update(.1);assert.match(M.objective().text,/Dominion screen/);
    enemies.at(-1).alive=false;M.update(.1);assert.match(M.objective().text,/exposed reactor core/);assert.deepEqual(calls.at(-1),['finch','kindling',4]);
    M.update(.1);assert.match(M.objective().text,/exposed reactor core/);assert.equal(destroyed,0);assert.equal(G.credits,2500);
    core.alive=false;M.update(.1);assert.equal(destroyed,1);assert.match(M.objective().text,/Return to Varro/);assert.equal(G.story,7);assert.ok(!G.flags.won);
    G.mode='foot';G.veh=null;here='patience';M.talkTo('varro');const report=pages();assert.match(report,/opened a passage through Veyra’s orbit/);assert.match(report,/Not a proclamation that every district is free/);
    M.update(.1);assert.equal(G.story,8);assert.equal(G.credits,12500);assert.equal(G.flags.won,true);
    assert.equal(pending?.name,'The Meridian Passage');assert.equal(pending?.sub,'An opening, not the end');assert.match(pending?.text||'',/institutions that had governed the city had not vanished/);
    assert.ok(pending?.opts.some(o=>o.t==='Keep flying'));talk();reload();assert.equal(G.story,8);assert.equal(G.credits,12500);assert.equal(G.flags.won,true);assert.equal(destroyed,1);
    assert.ok(ships.every(s=>!s.alive),'existing scene bag released all battle actors');
  }finally{
    api.capital=originalCapital;api.spawnShips=originalSpawn;api.radio=originalRadio;
    if(originalVehicle===undefined)delete api.vehicle;else api.vehicle=originalVehicle;G.veh=originalVeh;
  }
});
check('Malek cinematic cancel cannot advance; skip still requires a consequential decision; legacy finale remains',()=>{
  reset(7,{act1:{route:1,evidence:'sealed'},hush:1,blade:1},0,true);G.zone='space';here='patience';
  M.talkTo('varro');talk();M.update(.1);assert.match(M.objective().text,/Dominion transmission/);
  me.copy(marker().pos);M.update(.1);act('Answer private transmission');assert.ok(filmFinish);filmFinish({reason:'cancelled'});assert.equal(pending,null);assert.equal(G.flags.act1.malek,undefined);
  act('Answer private transmission');filmSeen=true;filmFinish({reason:'skipped'});assert.equal(pending,null);act('Answer private transmission');assert.ok(pending);talk(/Who gets to audit/);
  assert.equal(G.flags.act1.malek,'question');assert.equal(G.flags.act1.malekEncounter,1);assert.equal(R.rpgState().standing.kindling,2);reload();assert.equal(R.rpgState().standing.kindling,2);M.update(.1);assert.match(M.objective().text,/Dominion screen/);assert.equal(G.story,7);
  // Stage only the original final debrief in this fixture; ship victory is
  // tested by the unchanged legacy campaign browser jobs.
  reset(7,{act1:{route:1,malek:'question',malekEncounter:1,evidence:'sealed'},hush:1,blade:1},3,true);G.zone='space';here='patience';
  M.talkTo('varro');talk();M.update(.1);assert.match(M.objective().text,/invitation/);M.talkTo('varro');assert.match(pending.text,/audit/);talk();M.update(.1);
  assert.equal(G.story,8);assert.equal(G.flags.act1.aftermath,1);assert.equal(G.credits,10000);
  assert.equal(G.flags.won,true);assert.equal(pending?.name,'The Meridian Passage');assert.match(pending?.text||'',/rest of Veyra’s story is still ahead/);
});
const {mountMalek,malekFilm}=await import('../js/act1-projection.js');const {THREE}=await import('../js/core.js');const {cinematicDefinition}=await import('../js/campaign-cinematics.js');
check('Malek’s original scene mounts a single isolated actor, accepts a cinematic definition and releases owned resources',()=>{const root=new THREE.Group(),at=V3(15,20,45),p=mountMalek(at,root);assert.equal(root.children.length,1);assert.equal(p.rig.userData.bladeForm,'bolster');assert.equal(p.rig.userData.look.hair,0xc7c4c6);assert.ok(cinematicDefinition(malekFilm(at)).beats.every(b=>b.camera));let disposed=0;p.rig.userData.j.blade.traverse(x=>{if(x.userData?.ownedBladeTrail)x.geometry.addEventListener('dispose',()=>disposed++);});p.update(.016);p.remove();p.remove();assert.equal(root.children.length,0);assert.equal(disposed,1);});

check('Revised and legacy chapter labels stay consistent across HUD, parked journal, completion and Continue',()=>{
  const oldNotice=ui.missionNotice, notices=[];
  ui.missionNotice=(text,kind,id)=>notices.push({text,kind,id});
  try{
    for(const revised of [false,true]){
      const route=revised?{act1:{route:1,awake:1,firstPush:1,mentor:'listen'},hush:1,blade:1,hushQ:1}:{};
      const label=(prefix,legacy)=>revised?prefix+' · '+legacy:legacy;
      const doneBefore=[{id:'done:story:0',cls:'main',title:label('Awakening','Grease and Gravity')},{id:'done:story:1',cls:'main',title:label('The First Blade','The Broken Compass')}];
      // Legacy has no intermediate checkpoint here: advance both actual
      // travel goals before talking, rather than staging an invalid report step.
      reset(2,structuredClone(route),0,true);G.zone='space';here='patience';G.joined=true;
      M.update(.1);M.update(.1);assert.match(M.objective().text,/Report to Commander Varro/);
      const model=()=>M.journal(), activeTitle=label('The Mentor','Break Atmosphere');
      assert.equal(M.objective().title,activeTitle);
      assert.equal(model().active.find(row=>row.id==='story')?.title,activeTitle);
      assert.deepEqual(model().completed.filter(row=>row.id.startsWith('done:story:')),doneBefore);
      const current=()=>({story:G.story,step:M.step(),credits:G.credits,act1:structuredClone(G.flags.act1),convergence:structuredClone(G.flags.convergence),autosaves});
      const before=current();model();assert.deepEqual(current(),before,'presentation read does not mutate progress, rewards or route flags');
      notices.length=0;M.talkTo('varro');talk();M.update(.1);if(revised)M.update(.1);
      assert.equal(G.story,3);assert.equal(G.credits,500);assert.equal(M.step(),0);
      assert.ok(notices.some(n=>n.text===activeTitle+' complete. +500 credits'&&n.kind==='good'&&n.id==='mission-completed'),'completion uses finished chapter index, not newly assigned chapter');
      const completed=[...doneBefore,{id:'done:story:2',cls:'main',title:activeTitle}];
      assert.deepEqual(model().completed.filter(row=>row.id.startsWith('done:story:')),completed);
      assert.equal(M.objective().title,label('The Dominion Hunter','First Blood'));
      assert.equal(M.chapter(2),'Break Atmosphere','stable legacy chapter/save-picker getter');
      reload();assert.equal(G.story,3);assert.equal(G.credits,500);assert.equal(M.step(),0);
      assert.deepEqual(model().completed.filter(row=>row.id.startsWith('done:story:')),completed);
      assert.equal(model().active.find(row=>row.id==='story')?.title,label('The Dominion Hunter','First Blood'));
      // An existing player who actually progressed Convergence may still have
      // its guidance parked over the otherwise available Chapter 2. This is
      // not a new default lock or a fabricated completed Liberation chapter.
      reset(1,{...structuredClone(route),convergence:{v:1,first:true,done:['cv_arrivals'],picks:{}}},0,true);
      const parked=()=>model().available.find(row=>row.id==='story');
      assert.equal(parked()?.title,label('The First Blade','The Broken Compass'));
      assert.equal(parked()?.cls,'main');assert.ok(!model().active.some(row=>row.id==='story'));
      const parkedBefore=current();model();assert.deepEqual(current(),parkedBefore);
      reload();assert.equal(parked()?.title,label('The First Blade','The Broken Compass'));
      assert.equal(G.story,1);assert.equal(M.step(),0);assert.equal(G.credits,0);assert.deepEqual(G.flags.convergence.done,['cv_arrivals']);
    }
  }finally{ui.missionNotice=oldNotice;}
});
