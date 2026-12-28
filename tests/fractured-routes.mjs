// Listener schools and the four-port passage terms, both following on from the Court's public filing.
import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {G}=await imp('core.js'),R=await imp('rpg.js'),Rel=await imp('relations.js');
const F=await imp('fractured-routes.js');
const {stow,upgrade}=await imp('saves.js'),{merchant,merchants}=await imp('merchants.js');
for(const id of ['veyra','kharuun','elyndra','chandra','habes'])await imp(id+'.js');
const {NERET}=await imp('halden-sanctuary-story.js');
const desk=zone=>merchants().find(m=>m.zone===zone&&m.world===zone&&m.name===F.ports[zone].stop);
const study=hearing=>({heard:true,accepted:true,record:true,consent:'public-only',finding:'hold',introduced:true,anchorage:true,zenith:true,hearing});
let writes=0;
function reset(){
  Object.assign(G,{zone:'city',mode:'foot',flags:{},credits:0,story:1,mods:[],cargo:{},ship:'kestrel',fleet:{},player:{alive:true},prologueActive:false,api:{save(){writes++;}}});
  R.rpgLoad(undefined);
}
function reload(){
  const snap=stow({v:2,flags:G.flags,credits:G.credits,story:G.story});
  G.flags=upgrade(JSON.parse(JSON.stringify(snap)),{kestrel:1}).flags;
}
for(const id of F.worlds)assert.ok(desk(id),'registered public counter '+id);

// Nothing is offered before the Court has filed, and old saves are not enrolled
reset();
assert.equal(F.readPassage({}),null);
G.zone='kharuun';assert.equal(F.passageCounter(desk('kharuun')),null);
G.flags.courtStudy=study(null);assert.equal(F.passageCounter(desk('kharuun')),null);
assert.equal(F.affiliation({courtSchool:'constructor'}),null);
// Forged or damaged tables give no progress
assert.deepEqual(F.readPassage({courtStudy:study('local'),fracturedRoutes:{version:1,terms:{habes:'bribe'},filed:true}}),{version:1,terms:{},filed:false});
reset();G.flags.fracturedRoutes='oops';reload();assert.equal(G.flags.fracturedRoutes,undefined);

for(const school of ['watch','measure']){
  reset();
  assert.equal(F.chooseSchool(school,true),false,'no Hush, no vow');
  G.flags.hush=1;
  const regen=R.stat('focusRegen'),max=R.stat('focusMax');
  assert.equal(F.chooseSchool(school,false),false,'the three chimes come first');
  assert.ok(F.chooseSchool(school,true));reload();
  assert.equal(R.stat('focusRegen')-regen,school==='watch'?1:0);
  assert.equal(R.stat('focusMax')-max,school==='measure'?12:0);
  assert.equal(Rel.value(NERET),school==='watch'?10:-3);
  G.prologueActive=true;assert.equal(R.stat('focusMax'),max);assert.equal(R.stat('focusRegen'),regen);G.prologueActive=false;
  assert.equal(F.chooseSchool(school==='watch'?'measure':'watch',true),false,'permanent');
}

for(const [i,hearing] of ['local','joint'].entries()){
  reset();G.flags.courtStudy=study(hearing);
  const prior=writes;
  assert.equal(F.filePassage(),false,'no filing before the ports have spoken');
  for(const id of [...F.worlds].reverse()){
    const code=F.ports[id].terms[i][0];
    G.zone='city';assert.equal(F.counterAction(desk(id),code),false,'only at the port itself');
    G.zone=id;
    assert.equal(F.counterAction(desk(id),'invalid'),false);
    assert.ok(F.counterAction(desk(id),code));reload();
    assert.equal(F.counterAction(desk(id),code),false,'terms are recorded once');
  }
  G.zone='city';assert.ok(F.filePassage());reload();
  assert.equal(F.filePassage(),false,'one reward');
  assert.ok(F.readPassage(G.flags).filed);
  assert.deepEqual(G.flags.courtStudy,study(hearing),'the existing story is untouched');
  assert.equal(G.story,1);assert.equal(G.credits,180);assert.equal(writes-prior,5);
}
console.log('Passage gating, four ports, filing reward and both Listener schools passed');
process.exit(0);
