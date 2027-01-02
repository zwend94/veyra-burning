import assert from 'node:assert/strict';
import { availableMissionCues, missionCueOption, missionCueIds } from '../js/mission-cues.js';
// This is a pure-data availability test, not proof of browser camera framing.
let state={zone:'city',mode:'foot',story:0,flags:{}};
const ids=npc=>availableMissionCues(npc,state).map(q=>q.id);
const none=npc=>assert.deepEqual(ids(npc),[]);
none('marsh'); state.story=1;assert(ids('marsh').includes('veyra.act1.00.arrival'));
none('odessa');state.flags.arc={valech:{receipt:1}};assert(ids('odessa').includes('veyra.act1.valech'));state.prologueActive=true;none('marsh');state.prologueActive=false;
state.zone='space';state.story=7;assert(ids('varro').includes('veyra.act1.06.departure'));assert(!ids('varro').includes('veyra.act1.07.aftermath'));
state.story=8;assert(!ids('varro').includes('veyra.act1.07.aftermath'));state.flags.won=true;assert(ids('varro').includes('veyra.act1.07.aftermath'));
state.zone='city';state.story=8;state.flags.veyraCampaign={started:1,hollow:1,truth:1};none('vane');
state.story=9;assert(ids('vane').includes('veyra.act2.buoy'));assert(!ids('vane').includes('veyra.act2.hollow'));
state.flags.hush=1;state.flags.blade=1;state.flags.hushQ=1;assert(ids('vane').includes('veyra.calling.noise'));assert(!ids('vane').includes('veyra.calling.rooms'));state.flags.hushQ=2;state.flags.keepsakes=3;assert(ids('vane').includes('veyra.calling.rooms'));
state.story=10;assert(ids('vane').includes('veyra.act2.hollow'));none('hale');state.flags.arc.valech.contact=1;assert(ids('hale').includes('veyra.act2.receipt'));
state.story=12;state.flags.veyraCampaign.keystone=1;state.flags.veyraCampaign.disposition='teach';assert(ids('vane').includes('veyra.act2.counterweight'));assert(!ids('vane').includes('veyra.act3.truth'));
state.story=13;assert(ids('vane').includes('veyra.act3.truth'));
state.flags.veyraCampaign.companions={tamsin:'released'};assert(ids('tamsin').includes('veyra.companion.tamsin'));
state.story=14;state.flags.veyraCampaign.ending='charter';state.flags.arc.valech.custody='public';assert(!ids('hale').some(id=>/act3\.(mandate|receipt)\./.test(id)));
state.story=15;for (const e of ['charter','council','continuity']) {state.flags.veyraCampaign.ending=e;assert.deepEqual(ids('hale').filter(id=>id.includes('act3.mandate.')),['veyra.act3.mandate.'+e]);}
for (const v of ['witness','public','meter','declined']) {state.flags.arc.valech.custody=v;assert.deepEqual(ids('hale').filter(id=>id.includes('act3.receipt.')),['veyra.act3.receipt.'+v]);}
state.flags.veyraCampaign.ending='wrong';assert(!ids('hale').some(id=>/act3\.(mandate|receipt)\./.test(id)));
state.flags.ug={ch:6,hearing:'share'};none('hessel'); // main Stillwater not seen because its source flag is unset
state.flags.ug.ch=7;assert(ids('hessel').includes('veyra.ug.hearing'));
state.flags.ug.ch=11;state.flags.ug.ending='bell';assert(!ids('vessa').some(id=>id.includes('ug.ending.')));
state.flags.ug.ch=12;for (const v of ['bell','treaty','floor']) {state.flags.ug.ending=v;assert.deepEqual(ids('vessa').filter(id=>id.includes('ug.ending.')),['veyra.ug.ending.'+v]);}
state.flags.arc.kin={at:4,end:'accord',pick:{quiet:'fight',cargo:'take',runner:'tamsin'}};assert(ids('tamsin').includes('veyra.kindling.end.accord'));assert(!ids('tamsin').includes('veyra.kindling.end.council'));
state.flags.arc.names={end:'stepped'};assert(!ids('tamsin').includes('veyra.companion.three-names'));state.flags.arc.names.told='none';assert(ids('tamsin').includes('veyra.companion.three-names'));
state.flags.trip={done:1};assert(ids('odessa').includes('veyra.journey.buoy'));state.flags.quests={heist:'sold'};assert(ids('lusk').includes('veyra.job.heist'));state.flags.quests.heist='bad';assert(!ids('lusk').includes('veyra.job.heist'));
state.zone='kharuun';state.flags.kharuun={step:4,choice:'rigged',act2:{step:6,choice:'deal'},act3:{step:6,choice:'local'}};none('hadda');state.flags.kharuun.step=5;assert.equal(ids('hadda').length,3);
for(const v of ['cut','rigged']){state.flags.kharuun.choice=v;assert.deepEqual(ids('hadda').filter(id=>id.includes('act1.')),['kharuun.act1.receipt.'+v]);}
for(const v of ['fight','deal']){state.flags.kharuun.act2.choice=v;assert.deepEqual(ids('hadda').filter(id=>id.includes('act2.')),['kharuun.act2.weir.'+v]);}
for(const v of ['local','shared','meter']){state.flags.kharuun.act3.choice=v;assert.deepEqual(ids('hadda').filter(id=>id.includes('act3.')),['kharuun.act3.custody.'+v]);}
state.zone='space';state.flags.orbitalOps={space:{'loose-ledger':3}};none('orbit:loose-ledger');state.flags.orbitalOps.space['loose-ledger']=4;assert.deepEqual(ids('orbit:loose-ledger'),['veyra.orbit.loose-ledger']);
state.zone='kharuun-orbit';state.flags.orbitalOps['kharuun-orbit']={'three-witnesses':4};assert.deepEqual(ids('orbit:three-witnesses'),['kharuun.orbit.three-witnesses']);none('hadda');
const all=missionCueIds();assert.equal(new Set(all).size,all.length);assert(all.every(id=>id.length<=80&&/^[a-z][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*){1,5}$/.test(id)));
// No infrastructure means no new menu option (safe independent integration).
assert.deepEqual(missionCueOption('orbit:three-witnesses',state),[]);
let records=[],played=[],seen=new Set();state.api={cinematic:{register:q=>{records.push(q);return true;},play:id=>{played.push(id);return true;},seen:id=>seen.has(id)},playerPos:()=>({x:8,y:0,z:0})};
state.mode='fly';assert.deepEqual(missionCueOption('orbit:three-witnesses',state),[]);state.mode='foot';
state.heat=1;assert.deepEqual(missionCueOption('orbit:three-witnesses',state),[]);state.heat=0;state.api.busy=()=>true;assert(missionCueOption('orbit:three-witnesses',state).length,'paused Veyra job does not block a Kharuun orbital scene');state.zone='space';assert.deepEqual(missionCueOption('orbit:loose-ledger',state),[]);state.zone='kharuun-orbit';state.api.busy=()=>false;
let opt=missionCueOption('orbit:three-witnesses',state)[0];assert(opt);const before=JSON.stringify(state.flags);opt.f();assert.equal(played.length,0);await Promise.resolve();assert.equal(played.length,1);assert.equal(records[0].id,'kharuun.orbit.three-witnesses');assert.equal(JSON.stringify(state.flags),before);
seen.add(played[0]);assert.deepEqual(missionCueOption('orbit:three-witnesses',state),[]);
state.zone='kharuun';opt=missionCueOption('hadda',state)[0];assert(opt);opt.f();state.zone='city';await Promise.resolve();assert.equal(played.length,1); // revalidate after modal close
state.zone='kharuun';opt=missionCueOption('hadda',state)[0];assert(opt);opt.f();await Promise.resolve();assert.equal(played.length,2);assert(records.at(-1).beats[0].camera);assert.equal(JSON.stringify(state.flags),before);
// Cross-planet comparison reads exact local decisions only; withheld contents
// remain withheld, and a transit receipt is not inferred from an act ending.
state.story=15;state.flags.veyraCampaign={started:1,ending:'charter'};state.flags.arc={valech:{contact:1,custody:'declined'}};state.flags.won=true;
assert(ids('hadda').includes('galactic.compare.kharuun.receipts'));
state.zone='city';assert(!ids('hale').includes('galactic.compare.veyra.transit'));
state.flags.orbitalOps['kharuun-orbit']['reach-transit-copy']=4;assert(ids('hale').includes('galactic.compare.veyra.transit'));
state.flags.arc.valech.custody='bad';assert(!ids('hale').includes('galactic.compare.veyra.transit'));
// Malformed/absent source never creates an outcome. Planet-specific story
// state is intentionally independent of Veyra's global campaign progress.
state={zone:'kharuun',mode:'foot',story:0,flags:{kharuun:{step:5,choice:'rigged',act2:{step:6,choice:'bad'}}}};assert.deepEqual(ids('hadda'),['kharuun.act1.receipt.rigged']);
console.log(JSON.stringify({ok:true,cues:all.length,optionalPlayback:played.length,sourceFlagsUnchanged:true}));

// Revised Act I only: all earned histories are separately gated; legacy
// and malformed records do not invent memory or grant a new local mission.
state={zone:'city',mode:'foot',story:8,flags:{won:true}};
const revised=npc=>ids(npc).filter(id=>id.includes('.revised.')||id==='galactic.compare.kharuun.tacet');
assert.deepEqual(revised('ilse'),[]);
state.flags.act1={route:1,aftermath:1,malekEncounter:1,sanctuaryPush:1,sanctuaryPull:1,sanctuary:'shared',evidence:'witnesses',malek:'question'};
assert.deepEqual(revised('ilse'),['veyra.revised.sanctuary.shared']);assert.deepEqual(revised('moth'),['veyra.revised.witness.witnesses']);assert.deepEqual(revised('hale'),[]);
state.flags.veyraCampaign={started:1};state.flags.arc={valech:{contact:1}};state.story=9;assert.deepEqual(revised('hale'),[]);
state.story=10;assert.deepEqual(revised('hale'),['veyra.revised.measure.question']);
for(const id of ['refuse','question','delay']){state.flags.act1.malek=id;assert.deepEqual(revised('hale'),['veyra.revised.measure.'+id]);}
for(const id of ['sealed','witnesses','erased']){state.flags.act1.evidence=id;assert.deepEqual(revised('moth'),['veyra.revised.witness.'+id]);}
state.zone='kharuun';state.flags.kharuun={step:5,choice:'rigged'};assert.deepEqual(revised('hadda'),['galactic.compare.kharuun.tacet']);
state.flags.act1.sanctuaryPush=0;assert.deepEqual(revised('hadda'),[]);state.flags.act1.route=0;state.zone='city';assert.deepEqual(revised('moth'),[]);assert.deepEqual(revised('hale'),[]);
console.log('revised Act I memories: gated, exclusive and no legacy inference');

{
  const id='veyra.convergence.arrivals';
  const cv={v:1,first:true,heard:true,done:[],picks:{}};
  state={ zone:'city', mode:'foot', story:1, flags:{ convergence:cv },
    api:{
      cinematic:{ register:q=>records.push(q), play:k=>played.push(k), seen:k=>seen.has(k) },
      npcPos:()=>({ x:0, y:0, z:0 }), playerPos:()=>({ x:2, y:0, z:2 }),
    } };
  assert(!ids('odessa').includes(id),'legacy automatic first/heard-only record does not expose a forced opening scene');
  // A real recorded witness decision proves the existing later campaign was
  // selected; preserve its optional scene and all playback contracts.
  cv.picks.witness='public';
  assert(ids('odessa').includes(id));
  const before=JSON.stringify(state.flags);
  missionCueOption('odessa',state)[0].f();
  await Promise.resolve();
  assert.equal(played.at(-1),id);
  assert.equal(records.at(-1).beats[0].shots.length,2);
  assert.equal(records.at(-1).beats[0].events[0].cue,'transitPass');
  assert.equal(JSON.stringify(state.flags),before);
  state.flags.convergence.aside={cv_arrivals:0};
  assert(!ids('odessa').includes(id),'a set-aside job keeps its existing entry');
  delete state.flags.convergence.aside;
  state.flags.convergence.done.push('cv_arrivals');
  assert(!ids('odessa').includes(id));
  state.flags.convergence={v:1,done:[]};
  assert(!ids('odessa').includes(id),'legacy saves retain their existing optional entry');
}

{
  const id='veyra.act1.02.patience-briefing';
  let dock='patience',player={x:2,y:0,z:0};
  state={zone:'space',mode:'foot',story:2,joined:true,flags:{},api:{dockedAt:()=>dock,playerPos:()=>player,npcPos:()=>({x:0,y:0,z:0}),busy:()=>false,cinematic:{register:q=>records.push(q),play:k=>played.push(k),seen:k=>seen.has(k)}}};
  assert.deepEqual(ids('varro'),[id]);assert(!ids('varro').includes('veyra.act1.02.patience'));
  const last=played.length, before=JSON.stringify(state.flags);
  const request=()=>missionCueOption('varro',state,id)[0];
  assert(request());assert.deepEqual(missionCueOption('varro',state,'veyra.act1.02.patience'),[]);
  request().f();dock='cinder';await Promise.resolve();assert.equal(played.length,last,'stale dock cannot start');dock='patience';
  request().f();player={x:10,y:0,z:0};await Promise.resolve();assert.equal(played.length,last,'stale approach cannot start');player={x:2,y:0,z:0};
  state.joined=false;assert.equal(request(),undefined);state.joined=true;
  state.heat=1;assert.equal(request(),undefined);state.heat=0;
  request().f();await Promise.resolve();assert.equal(played.at(-1),id);
  const cue=records.at(-1);assert.equal(cue.id,id);assert.equal(cue.beats.length,3);assert(cue.beats.every(x=>x.camera&&x.camera.look[1]===1.35));assert.match(cue.beats[2].line,/Deke/);
  assert.equal(JSON.stringify(state.flags),before);seen.add(id);assert.equal(request(),undefined);
  state.story=3;assert(!ids('varro').includes(id));assert(ids('varro').includes('veyra.act1.02.patience'));
  console.log('ok optional Varro briefing: real carrier/nearby caller gate, stale dock and approach refusal, original recap remains distinct, no reward or progression mutation');
}

// Optional Liberation recaps use only completed chapter evidence; preserve
// the original cue identities, eligible speakers, scenes and saved state.
{
 const state={zone:'space',mode:'foot',story:4,flags:{}}, relay='veyra.act1.04.relays', cargo='veyra.act1.05.cargo';
 const cue=(npc,id)=>availableMissionCues(npc,state).find(q=>q.id===id);
 assert.equal(cue('varro',relay),undefined);state.story=5;
 const afterRelay=cue('varro',relay);assert(afterRelay?.scenic);assert.match(afterRelay.lines[0].line,/Three relay dishes/);assert.match(afterRelay.lines[1].line,/Deke is still counting the people.*Court terminal/);assert.equal(cue('deke',relay),undefined);
 state.zone='city';assert.equal(cue('moth',cargo),undefined);state.story=6;
 const afterCargo=cue('moth',cargo);assert(afterCargo&&!afterCargo.scenic);assert.match(afterCargo.lines[0].line,/Court access codes.*Moth/);assert.match(afterCargo.lines[1].line,/A key is not testimony/);assert.equal(cue('varro',relay),undefined);assert.deepEqual(state.flags,{});
 state.prologueActive=true;assert.equal(cue('moth',cargo),undefined);
 console.log('PASS Liberation relay and Court intelligence recaps: earned gates, original speakers, scene shape, unchanged save flags');
}
