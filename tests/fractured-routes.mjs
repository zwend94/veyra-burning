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
// Neret's existing receipt recalls every chosen guarantee after a Format 2
// round trip, but never grants a second reward or displays unfiled outcomes.
{
 const {ui}=await imp('ui.js');const originalChoose=ui.choose;let shown;
 ui.choose=q=>{shown=q;};
 const review=()=>{const o=F.keeperOptions(false).find(o=>o.t==='Passage between worlds');assert.ok(o);o.f();return [shown.text].flat().join(' ');};
 try{
  for(const hearing of ['local','joint'])for(let mask=0;mask<16;mask++){
   reset();G.flags.courtStudy=study(hearing);
   reload();const before=review();assert.match(before,/Visit a surface shop/);assert.ok(!before.includes('four crossings are guaranteed'));
   for(const id of F.worlds)assert.ok(before.includes(F.ports[id].stop),'actual registered counter named '+id);
   for(const [i,id] of F.worlds.entries()){
    G.zone=id;const term=F.ports[id].terms[(mask>>i)&1];assert.ok(F.counterAction(desk(id),term[0]));
    if(i<F.worlds.length-1){
     reload();const pending=review();assert.ok(pending.includes(term[1])&&pending.includes(term[2]),'earned term acknowledged before filing');
     assert.ok(!pending.includes(F.ports[id].stop),'completed stop removed from guidance');
     assert.ok(pending.includes(F.ports[F.worlds[i+1]].stop),'next physical counter named');
    }
   }
   G.zone='city';reload();const pending=review();assert.equal(shown.opts[0].t,'File the four guarantees');assert.ok(!pending.includes('four crossings are guaranteed'));
   assert.ok(F.filePassage());reload();
   const flags=JSON.stringify(G.flags),saved=writes,credits=G.credits;
   const receipt=review();assert.match(receipt,/four crossings are guaranteed/i);
   assert.match(receipt,hearing==='joint'?/joint comparison invites each port/:/local hearing records the undertakings/);
   for(const [i,id] of F.worlds.entries()){
    const chosen=F.ports[id].terms[(mask>>i)&1],other=F.ports[id].terms[1-((mask>>i)&1)];
    assert.ok(receipt.includes(F.ports[id].name)&&receipt.includes(chosen[1])&&receipt.includes(chosen[2]),id+' earned receipt');
    assert.ok(!receipt.includes(other[1])&&!receipt.includes(other[2]),id+' unchosen term hidden');
   }
   assert.deepEqual(shown.opts.map(o=>o.t),['Leave']);assert.equal(G.credits,credits);assert.equal(writes,saved);assert.equal(JSON.stringify(G.flags),flags);
  }
 }finally{ui.choose=originalChoose;}
 console.log('Neret completed passage receipt: all 32 earned combinations after Format 2; pending guidance, rewards and state unchanged');
}
console.log('Passage gating, four ports, filing reward and both Listener schools passed');
process.exit(0);
