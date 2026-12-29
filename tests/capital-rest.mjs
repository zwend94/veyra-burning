// Native berth identity and the existing residence refill contract. No engine
// or new persistent authority is required for the game's private rest action.
import assert from 'node:assert/strict';
import {CAPITAL_BERTH,deployCapital,relocateCapital} from '../js/capital-state.js';
import {capitalRestOffer,restOwnedCorvette} from '../js/capital-rest.js';
import {restorePersonalVitals,needsPersonalRest} from '../js/personal-rest.js';
let saves=0,busy=false,dock=CAPITAL_BERTH;
const spot={x:40,y:100,z:-20},player={alive:true,hp:19,maxHp:137,focus:4,focusMax:143,charges:0,chargeMax:5,since:12,pos:{x:40,y:101.1,z:-20}};
const berth={id:CAPITAL_BERTH,zone:'space',cap:{alive:true,ownedHull:'wayfarer'},spots:{briefCapitalNav:spot}};
const state={mode:'foot',zone:'space',player,places:[berth],flags:{capitalFleet:{active:'wayfarer',owned:{wayfarer:{owned:true},bastion:{owned:true}}},capitalLockers:{wayfarer:{gear:[],bag:[{id:'medkit',n:2}]}},homes:{own:['zenith']},locker:{gear:[],bag:[]},hush:1},last:CAPITAL_BERTH,lastZone:'space',credits:4321,cargo:{ore:3},ship:'kestrel',fleet:{kestrel:{wear:.6}},api:{dockedAt:()=>dock,busy:()=>busy,save:()=>saves++},heat:0,fight:0};
const ledger=()=>JSON.stringify([state.flags,state.last,state.lastZone,state.credits,state.cargo,state.ship,state.fleet]);
const vitals=()=>[player.hp,player.focus,player.charges];
const denied=token=>{const before=[vitals(),ledger(),saves];assert.equal(restOwnedCorvette(state,token).ok,false);assert.deepEqual([vitals(),ledger(),saves],before);};
const initial=capitalRestOffer(state);assert.equal(initial.ok,true);assert.equal(initial.id,'wayfarer');assert.equal(saves,0);
for(const [o,k,v] of [[state,'mode','fly'],[player,'alive',false],[state,'prologueActive',true],[state,'crossing',true],[state,'skip',{}],[state,'zone','kharuun-orbit'],[berth.cap,'ownedHull','sentinel'],[berth.cap,'alive',false],[player.pos,'x',45],[state,'heat',.4],[state,'fight',1],[player,'since',2]]){const old=o[k];o[k]=v;assert.equal(capitalRestOffer(state).ok,false,k);denied(initial);o[k]=old;}
dock='cinder';assert.equal(capitalRestOffer(state).ok,false);denied(initial);dock=CAPITAL_BERTH;
busy=true;assert.equal(capitalRestOffer(state).ok,false,'active ordinary side job cannot use the service');denied(initial);busy=false;
const save=state.api.save;delete state.api.save;assert.equal(capitalRestOffer(state).ok,false,'missing real save service denies');denied(initial);state.api.save=save;
const flag=state.flags;state.flags={...flag};denied(initial);state.flags=flag;
const cap=berth.cap;berth.cap={...cap};denied(initial);berth.cap=cap;
const before=ledger();assert.equal(restOwnedCorvette(state,initial).ok,true);assert.deepEqual(vitals(),[137,143,5]);assert.equal(saves,1);assert.equal(ledger(),before,'rest neither changes ownership/locker/last nor credits/cargo/fitting');assert.equal(capitalRestOffer(state).ok,false,'full vitals do not permit duplicate save');denied(initial);
// The originally available token cannot act on a newly deployed, remotely
// stored or re-mounted hull. A fresh real offer is required at the bridge.
player.hp=10;dock='cinder';assert.ok(deployCapital(state,'bastion',{id:'cinder',zone:'space'}));berth.cap.ownedHull='bastion';dock=CAPITAL_BERTH;denied(initial);const b=capitalRestOffer(state);assert.equal(b.id,'bastion');assert.ok(b.ok);
assert.ok(relocateCapital(state,'elyndra-orbit'));denied(b);state.zone=berth.zone='elyndra-orbit';denied(b);assert.ok(restOwnedCorvette(state,capitalRestOffer(state)).ok);assert.equal(saves,2);
const legacy={hp:3,maxHp:100,focus:0,focusMax:100,charges:0};assert.ok(needsPersonalRest(legacy));restorePersonalVitals(legacy);assert.deepEqual(legacy,{hp:100,maxHp:100,focus:100,focusMax:100,charges:3});assert.equal(needsPersonalRest(legacy),false);
console.log('PASS private bridge recovery: actual owned hull, local radius, blocked active job/combat/remote/transition/death, stale callback refusal, exact shared vitals and save without duplication or other-state mutations');
