// Real camera mathematics and format-2 parser; modal/engine adapter is mocked.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c)}`));
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=> '':any(),apply:()=>any(),set:()=>true});
Object.assign(globalThis,{document:any(),window:globalThis,innerWidth:960,innerHeight:540,addEventListener:()=>{},matchMedia:()=>({matches:false,addEventListener(){}})});
const {THREE,V3}=await import('../js/core.js');
const {createCampaignCinematics,cinematicDefinition,allowedCinematicRail}=await import('../js/campaign-cinematics.js');
const {CINEMATIC_LIMITS,cleanCinematicSeen}=await import('../js/cinematic-state.js');
const {upgrade,createSaves}=await import('../js/saves.js');

const id='veyra.act1.00.arrival', noRecord='kharuun.act1.receipt', state={flags:{other:{keep:1}},time:14,zone:'city',stage:3,credits:123,alive:true,modal:false,frozen:false,locked:true};
const camera=new THREE.PerspectiveCamera(48,1.6,.3,2000);camera.position.set(0,5,10);camera.lookAt(0,3,0);camera.updateMatrixWorld();
const oldPose=camera.matrixWorld.toArray();
let uiConfig, restores=0, saves=0, result=[], blocked=false;
const engine={
  zone:()=>state.zone,flags:()=>state.flags,camera:()=>camera,
  canPlay:()=>state.alive&&!state.modal&&!state.frozen,
  suspend(){const copy={zone:state.zone,locked:state.locked};state.frozen=true;state.locked=false;return copy;},
  valid:s=>state.zone===s.zone&&state.alive,
  restore(s){restores++;state.frozen=false;state.locked=s.locked;},
  acceptRail:r=>allowedCinematicRail(r,V3(),80,()=>!blocked),
  save(){saves++;},
  show(o){state.modal=true;uiConfig=o;o.onCue(o.script[0]);return ()=>{if(state.modal){state.modal=false;o.onDismiss();}};},
};
const director=createCampaignCinematics(engine);
const cameraSpec={from:[0,5,10],to:[8,5,10],look:[0,3,0],lookTo:[0,3,0],seconds:2};
const definition={id,zone:'city',title:'Fixture story',beats:[{who:'Test',line:'Visual acknowledgement only',camera:cameraSpec},{line:'Stationary caption'}]};
assert.equal(director.register(definition),true);
assert.equal(director.register(definition),false,'duplicate IDs cannot overwrite existing cues');
assert.equal(director.register({id:'constructor',zone:'city',beats:[{line:'invalid'}]}),false);
assert.equal(director.register({id:'test.invalid',zone:'city',beats:Array(13).fill({line:'too many'})}),false);
assert.equal(cinematicDefinition({id:'test.bad',zone:'city',beats:[{line:'x',camera:{from:[NaN,0,0]}}]}).beats[0].camera,null);
assert.equal(director.register({id:noRecord,zone:'city',recordSeen:false,beats:[{line:'Optional replay'}]}),true);
assert.equal(director.active,false); assert.equal(director.seen(id),false);
cameraSpec.from[0]=999; definition.beats[0].line='late caller mutation'; // registration owns copy
state.modal=true;assert.equal(director.play(id),false);state.modal=false;
state.frozen=true;assert.equal(director.play(id),false);state.frozen=false;
state.zone='space';assert.equal(director.play(id),false);state.zone='city';
assert.equal(director.play(id,{onComplete:x=>result.push(x)}),true);
assert.equal(director.play(noRecord),false);assert.equal(state.frozen,true);assert.equal(state.locked,false);
assert.match(uiConfig.script[0].line,/acknowledgement/);
const shot=director.update(.1,1.6);assert.ok(shot&&shot!==camera);
const start=shot.position.clone();
for(let i=0;i<20;i++)director.update(.1,.46);
assert.ok(shot.position.distanceTo(start)>7);
assert.equal(shot.aspect,.46);assert.equal(shot.fov,58);
assert.deepEqual(camera.matrixWorld.toArray(),oldPose,'original player camera was never modified');
assert.equal(director.update(.1,.46,true),null,'reduced motion renders unchanged live viewpoint');
uiConfig.onCue(uiConfig.script[1]);assert.equal(director.update(.1,1.6),null,'caption-only cue has no rail');
for(let i=0;i<200;i++)director.update(.1,1.6);
assert.equal(director.active,true,'elapsed time cannot auto-complete a cue');
assert.equal(state.time,14);assert.equal(state.stage,3);assert.equal(state.credits,123);
uiConfig.onEnd('completed');uiConfig.onEnd('completed');
assert.equal(director.active,false);assert.equal(state.frozen,false);assert.equal(state.locked,true);
assert.equal(director.seen(id),true);assert.equal(saves,1);assert.equal(restores,1);
assert.deepEqual(result,[{id,reason:'completed'}]);
assert.deepEqual(state.flags.other,{keep:1});
blocked=true;assert.equal(director.play(id),true);
assert.equal(director.update(.1,1.6),null,'blocked authored ray safely falls back');
uiConfig.onEnd('skipped');assert.equal(saves,1,'replay cannot change presentation state twice');
assert.equal(director.play(noRecord),true); uiConfig.onEnd('skipped');assert.equal(director.seen(noRecord),false);
assert.equal(director.play(noRecord,{onComplete:x=>result.push(x)}),true);
state.modal=false;uiConfig.onDismiss();assert.equal(result.at(-1).reason,'dismissed');assert.equal(director.active,false);
assert.equal(director.play(noRecord,{onComplete:x=>result.push(x)}),true);
state.zone='space';director.update(.1,1);assert.equal(director.active,false);assert.equal(result.at(-1).reason,'cancelled');
assert.equal(director.seen(noRecord),false);assert.equal(state.frozen,false);
state.zone='city';assert.equal(director.play(noRecord,{onComplete:x=>result.push(x)}),true);
state.zone='space';uiConfig.onEnd('completed');assert.equal(result.at(-1).reason,'cancelled','stale UI cannot mark a new zone as seen');
assert.equal(allowedCinematicRail(cinematicDefinition({id:'test.far',zone:'city',beats:[{line:'x',camera:{from:[0,0,0],look:[100,0,0]}}]}).beats[0].camera,V3(),80,()=>true),false);
const durable={v:2,story:1,flags:{cinematicSeen:[id,id,'constructor',null,noRecord],other:7}};
const loaded=upgrade(durable,{kestrel:{}});
assert.deepEqual(loaded.flags.cinematicSeen,[id,noRecord]);assert.equal(loaded.flags.other,7);assert.equal(durable.flags.cinematicSeen.length,5);
assert.equal(upgrade({v:2,story:0,flags:{other:7}},{kestrel:{}}).flags.cinematicSeen,undefined);
const list=Array.from({length:1000},(_,i)=>'test.cue.'+i);
assert.equal(cleanCinematicSeen(list).length,CINEMATIC_LIMITS.seen);
const box=new Map(),disk=createSaves({ls:{getItem:k=>box.get(k),setItem:(k,v)=>box.set(k,v)},ships:{kestrel:{}},title:()=>''});
assert.ok(disk.write(1,durable));disk.write(2,{v:2,story:0,flags:{prologue:'briefing'}});
disk.keep(1);assert.equal(disk.read(1).flags.cinematicSeen.length,2);
assert.equal(disk.read(2).flags.prologue,'briefing');assert.equal(disk.read(2).flags.cinematicSeen,undefined);
console.log('ok    declarative cinematic registry, frozen control/time contract, real camera, cue skip/dismiss/cancel, optional format-2 history and independent slots');

// A second approved rail cuts on the same caption. Pause freezes its clock
// and releases sounds. Invalid audio never interrupts the remaining cues.
{
  const events = [], stops = [];
  const film = createCampaignCinematics(engine, {
    cue(name) {
      events.push(name);
      if (name === 'missing') throw Error('decode');
      return () => stops.push(name);
    },
    dialogue() { throw Error('unavailable'); },
  });
  const opening = { from: [0, 5, 10], to: [2, 5, 10], look: [0, 3, 0], seconds: .5 };
  const close = { from: [2, 4, 5], to: [1, 4, 5], look: [0, 3, 0], seconds: .5 };
  const program = { id: 'test.multi.shot', zone: 'city', recordSeen: false, beats: [
    { line: 'First caption', shots: [{ at: 0, camera: opening }, { at: .4, camera: close }],
      events: [{ at: 0, cue: 'radio' }, { at: .35, cue: 'missing' }, { at: .4, cue: 'dock' }, { at: 1, voice: 'https://example.com/voice.ogg' }] },
    { line: 'Next caption', events: [{ at: 0, voice: 'assets/audio/fixture.ogg' }, { at: 0, cue: 'sense' }] },
  ] };
  assert.equal(film.register(program), true);
  blocked = false;
  state.zone = 'city';
  assert.equal(film.play(program.id), true);
  assert.deepEqual(events, ['radio']);
  film.update(0, 1.6);
  assert.deepEqual(events, ['radio']);
  const firstShot = film.update(.1, 1.6).position.clone();
  uiConfig.onPause(true);
  for (let i = 0; i < 8; i++) assert.deepEqual(film.update(.1, 1.6).position, firstShot);
  assert.deepEqual(stops, ['radio']);
  uiConfig.onPause(false);
  for (let i = 0; i < 3; i++) film.update(.1, 1.6);
  assert.deepEqual(film.update(0, 1.6).position.toArray(), close.from);
  assert.deepEqual(events, ['radio', 'missing', 'dock']);
  assert.equal(uiConfig.script[0].line, 'First caption');
  assert.deepEqual(uiConfig.script[0].events.map(e => e.cue), ['radio', 'missing', 'dock']);
  uiConfig.onCue(uiConfig.script[1]);
  assert.deepEqual(stops, ['radio', 'dock']);
  assert.deepEqual(events, ['radio', 'missing', 'dock', 'sense']);
  film.cancel();
  assert.deepEqual(stops, ['radio', 'dock', 'sense']);
  assert.equal(state.frozen, false);
  assert.equal(film.play(program.id), true);
  uiConfig.onEnd('skipped');
  assert.deepEqual(stops, ['radio', 'dock', 'sense', 'radio']);
  assert.equal(film.seen(program.id), false);
}
console.log('ok    timed cuts, synchronized caption cues, pause, replay, audio failure and cancellation cleanup');
