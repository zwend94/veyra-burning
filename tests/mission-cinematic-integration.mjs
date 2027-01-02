// Actual campaign director + earned cue invitations on the same fixture.
// Engine/modal are renderless; this does not assert browser UI or GPU quality.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?'':any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),window:globalThis,addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})});
const {THREE,V3,G}=await import('../js/core.js');
const {createCampaignCinematics,allowedCinematicRail}=await import('../js/campaign-cinematics.js');
const {missionCueOption,availableMissionCues}=await import('../js/mission-cues.js');
const {createVeyraCampaign}=await import('../js/veyra-campaign.js');
const {upgrade}=await import('../js/saves.js');
const state={zone:'city',mode:'foot',story:15,credits:200,flags:{won:true,veyraCampaign:{started:1,ending:'charter'},arc:{valech:{contact:1,custody:'public'}}}};
const camera=new THREE.PerspectiveCamera(45,1.6,.3,2000);camera.position.set(0,5,10);camera.lookAt(0,3,0);camera.updateMatrixWorld();
const pose=camera.matrixWorld.toArray();let shown,modal=false,frozen=false,saved=0;
const cinema=createCampaignCinematics({zone:()=>state.zone,flags:()=>state.flags,camera:()=>camera,
  canPlay:()=>!modal&&!frozen,suspend(){frozen=true;return{zone:state.zone};},valid:s=>state.zone===s.zone,restore(){frozen=false;},
  acceptRail:r=>allowedCinematicRail(r,V3(),80,()=>true),save(){saved++;},show(o){shown=o;modal=true;o.onCue(o.script[0]);return()=>{if(modal){modal=false;o.onDismiss();}};}});
state.api={cinematic:cinema,playerPos:()=>V3(),npcPos:()=>V3(1,0,0),busy:()=>false};
const source=structuredClone(state.flags);
let option=missionCueOption('hale',state)[0];assert(option);modal=true;option.f();modal=false;await Promise.resolve();
assert.equal(cinema.activeId,'veyra.act3.receipt.public');const shot=cinema.update(.1,.46);assert(shot&&shot!==camera);assert.deepEqual(camera.matrixWorld.toArray(),pose);
assert.equal(cinema.update(.1,.46,true),null);shown.onEnd('skipped');assert.equal(cinema.active,false);assert.equal(frozen,false);
assert.equal(state.credits,200);assert.deepEqual(state.flags,{...source,cinematicSeen:['veyra.act3.receipt.public']});assert.equal(saved,1);
option=missionCueOption('hale',state)[0];assert(option);option.f();await Promise.resolve();assert.equal(cinema.activeId,'veyra.act3.mandate.charter');shown.onEnd('completed');
assert.deepEqual(state.flags.cinematicSeen,['veyra.act3.receipt.public','veyra.act3.mandate.charter']);assert.equal(saved,2);
const loaded=upgrade({v:2,story:15,flags:state.flags},{kestrel:{}});assert.deepEqual(loaded.flags.cinematicSeen,state.flags.cinematicSeen);assert.equal(loaded.flags.veyraCampaign.ending,'charter');
state.flags=loaded.flags;state.zone='kharuun';state.story=0;state.flags.kharuun={step:5,choice:'rigged'};
option=missionCueOption('hadda',state)[0];option.f();await Promise.resolve();assert.equal(cinema.activeId,'kharuun.act1.receipt.rigged');
state.zone='city';cinema.update(.1,1.6);assert.equal(cinema.active,false);assert(!state.flags.cinematicSeen.includes('kharuun.act1.receipt.rigged'));assert.equal(saved,2);
assert.equal(availableMissionCues('hadda',state).length,0,'old zone cannot offer local story');assert.equal(state.credits,200);
// The new Habes cue is earned independently, cannot select an incomplete
// reception, and records only presentation state on a valid skip.
state.zone='habes';state.flags.habes={step:7,evidence:15,choice:'audit',civic:{mediation:{stage:4,papers:7,resolution:'pool'},liaison:'guide',reception:{accepted:true,heard:1,choice:'open'}}};
assert.deepEqual(availableMissionCues('habes-dara',state),[]);
state.flags.habes.civic.reception.heard=3;
for(const choice of ['open','separate']){
 state.flags.habes.civic.reception.choice=choice;
 const prior=structuredClone(state.flags), n=saved;
 option=missionCueOption('habes-dara',state)[0];assert(option);option.f();await Promise.resolve();
 assert.equal(cinema.activeId,'habes.reception.'+choice);assert.equal(shown.script.length,3);
 assert.equal(cinema.update(.1,.46,true),null);
 shown.onEnd(choice==='open'?'skipped':'completed');assert.deepEqual(state.flags,{...prior,cinematicSeen:[...prior.cinematicSeen,'habes.reception.'+choice]});assert.equal(saved,n+1);assert.equal(state.credits,200);
 assert.deepEqual(missionCueOption('habes-dara',state),[]);
}
const reloaded=upgrade({v:2,story:0,flags:state.flags},{kestrel:{}});assert.deepEqual(reloaded.flags.cinematicSeen,state.flags.cinematicSeen);
console.log('ok actual director plays and skips earned branch-specific cues, retains source state, persists only presentation history, and cancels on zone change');

{
  const id='veyra.act1.02.patience-briefing';
  Object.assign(state,{zone:'space',mode:'foot',story:2,joined:true,credits:200,flags:{v:1}});
  state.api={cinematic:cinema,playerPos:()=>V3(2,0,0),npcPos:()=>V3(),busy:()=>false,dockedAt:()=>'patience'};
  const before=structuredClone(state.flags),n=saved;
  missionCueOption('varro',state,id)[0].f();await Promise.resolve();
  assert.equal(cinema.activeId,id);assert.equal(shown.script.length,3);assert.equal(frozen,true);
  assert.ok(cinema.update(.1,1.6));shown.onCue(shown.script[1]);assert.ok(cinema.update(.1,.46));
  shown.onEnd('skipped');assert.equal(frozen,false);assert.equal(cinema.active,false);assert.equal(state.story,2);assert.equal(state.joined,true);assert.equal(state.credits,200);assert.deepEqual(state.flags,{...before,cinematicSeen:[id]});assert.equal(saved,n+1);
  assert.deepEqual(missionCueOption('varro',state,id),[]);const reload=upgrade({v:2,story:2,flags:state.flags},{kestrel:{}});assert.deepEqual(reload.flags.cinematicSeen,[id]);
}

{
  const later = 'veyra.act1.04.relays', earlier = 'veyra.act1.02.patience';
  Object.assign(state, { zone: 'space', mode: 'foot', story: 5, flags: {} });
  let position = V3(), menu;
  state.api = { cinematic: cinema, playerPos: () => position, npcPos: () => V3(1, 0, 0), busy: () => false };
  for (const id of [later, earlier]) {
    missionCueOption('varro', state, id)[0].f();
    await Promise.resolve();
    assert.equal(cinema.activeId, id);
    shown.onEnd('completed');
  }

  const continued = upgrade({ v: 2, story: state.story, flags: state.flags, credits: 200 }, { kestrel: {} });
  state.flags = continued.flags;
  Object.assign(G, state);
  const branch = createVeyraCampaign({ step() {}, choose: (title, sub, text, options) => { menu = options; } });
  const openScenes = () => branch.options('varro').find(option => option.t === 'Review Liberation story scenes');
  const before = structuredClone(state.flags), writes = saved;
  assert.equal(branch.options('deke').some(option => option.t === 'Review Liberation story scenes'), false);
  openScenes().f();
  assert.deepEqual(menu.map(option => option.t), ['Replay: The ship that came back', 'Replay: After the signals', 'Leave']);
  modal = true;
  menu[1].f();
  modal = false;
  await Promise.resolve();
  assert.equal(cinema.activeId, later, 'player selects an exact chapter scene');
  shown.onEnd('skipped');
  menu[0].f();
  await Promise.resolve();
  assert.equal(cinema.activeId, earlier);
  shown.onEnd('completed');
  assert.deepEqual(state.flags, before);
  assert.equal(state.story, 5);
  assert.equal(state.credits, 200);
  assert.equal(saved, writes, 'replay does not write another presentation receipt');

  position = V3(30, 0, 0);
  menu[0].f();
  await Promise.resolve();
  assert.equal(cinema.activeId, null, 'walking away invalidates old replay choice');
  assert.equal(openScenes(), undefined);
  position = V3();
  const stale = openScenes();
  Object.assign(G, { flags: {} });
  menu[1].f();
  await Promise.resolve();
  assert.equal(cinema.activeId, null, 'replacing the active slot invalidates old replay choice');
  menu = undefined;
  stale.f();
  assert.equal(menu, undefined);
  console.log('ok Liberation dialogue selects and replays earned scenes with no state or save mutation');
}
