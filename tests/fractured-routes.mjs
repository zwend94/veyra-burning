import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {G}=await imp('core.js'),R=await imp('rpg.js'),Rel=await imp('relations.js');
const {courtAction,counterAction,readRoutes,worlds,ports,affiliation}=await imp('fractured-routes.js');
const {stow,upgrade}=await imp('saves.js'),{merchant,merchants}=await imp('merchants.js');
for(const id of ['veyra','kharuun','elyndra','chandra','habes'])await imp(id+'.js');
const desk=zone=>merchants().find(m=>m.zone===zone&&m.world===zone&&m.name===ports[zone].stop);
let writes=0,dock='zenith';
function reset(){
  Object.assign(G,{zone:'city',mode:'foot',flags:{},credits:0,story:1,mods:[],cargo:{},ship:'kestrel',fleet:{},player:{alive:true},api:{save(){writes++;},dockedAt:()=>dock}});
  R.rpgLoad(undefined);
}
function reload(){
  const snap=stow({v:2,flags:G.flags,credits:G.credits,story:G.story});
  G.flags=upgrade(JSON.parse(JSON.stringify(snap)),{kestrel:1}).flags;
}
reset();
assert.equal(readRoutes({}),null);
assert.equal(affiliation({courtSchool:'constructor'}),null);
assert.equal(readRoutes({fracturedRoutes:[]}),null);
assert.deepEqual(readRoutes({fracturedRoutes:{version:1,started:true,docket:true,terms:{habes:'house'},resolution:'joint'}}),{version:1,started:true,terms:{}});
for(const id of worlds)assert.ok(desk(id),'registered public counter '+id+' '+merchants().filter(m=>m.zone===id).map(m=>m.name));
for(const school of ['watch','measure']){
  reset();
  assert.equal(courtAction('school',school,true),false);
  G.flags.hush=1;G.flags.crew={who:'ilse'};
  const regen=R.stat('focusRegen'),max=R.stat('focusMax');
  assert.equal(courtAction('school',school,false),false);
  assert.ok(courtAction('school',school,true));reload();
  assert.equal(R.stat('focusRegen')-regen,school==='watch'?1:0);
  assert.equal(R.stat('focusMax')-max,school==='measure'?12:0);
  assert.equal(Rel.value('ilse'),school==='watch'?6:-3);
  G.prologueActive=true;assert.equal(R.stat('focusMax'),max);assert.equal(R.stat('focusRegen'),regen);G.prologueActive=false;
  assert.equal(courtAction('school',school==='measure'?'watch':'measure',true),false);
}
const zenith=merchant('s_zenith_provisions');
for(const i of [0,1]){
  reset();
  const witness=['sealed','limited'][i],filing=['joint','local'][i];
  const prior=writes;
  assert.ok(counterAction(merchant('s_halden'),'start'));
  assert.equal(courtAction('start'),false);
  assert.equal(courtAction('file',filing),false);
  G.zone='space';assert.equal(counterAction(zenith,'stamp'),false);
  G.zone='city';assert.ok(courtAction('witness',witness));reload();
  assert.equal(courtAction('witness',witness),false);
  G.zone='space';dock='meridian';assert.equal(counterAction(zenith,'stamp'),false);
  dock='zenith';assert.ok(counterAction(zenith,'stamp'));reload();
  for(const id of [...worlds].reverse()){
    const code=ports[id].terms[i][0];
    assert.equal(counterAction(desk(id),code),false);
    G.zone=id;
    assert.equal(counterAction(desk(id),'invalid'),false);
    assert.ok(counterAction(desk(id),code));reload();
    assert.equal(counterAction(desk(id),code),false);
  }
  G.zone='city';assert.ok(courtAction('file',filing));reload();
  assert.equal(courtAction('file',filing),false);
  assert.equal(readRoutes(G.flags).resolution,filing);
  assert.equal(readRoutes(G.flags).witness,witness);
  assert.equal(G.story,1);assert.equal(G.flags.hush,undefined);
  assert.equal(G.credits,180);assert.equal(writes-prior,8);
}
console.log('Both schools, consent paths, native shop registry, four ports, continuity, duplicate reward protection passed');
process.exit(0);
