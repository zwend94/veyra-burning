// Bounded Finch flight adapter: names, actual existing spawn contract,
// preferred wave targets, factual counts and no extra entities / ownership.
import assert from 'node:assert/strict';
import { finchRoster, launchFinchEscort, assignFinchWave, finchSortieStatus } from '../js/resistance-flight-group.js';
const at={x:4,y:20,z:-700};
function fixture(relief){
  const calls=[], scene={ships(type,faction,n,at,o){calls.push({type,faction,n,at,o});return [{kind:'ship',type,faction,zone:'space',name:o.name,alive:true,target:null}];}};
  const wing=launchFinchEscort(scene,at,relief);
  const names=['Finch Two','Finch Three','Finch Four',...(relief===true?['Relief Finch']:[])];
  assert.deepEqual(wing.map(s=>s.name),names);
  assert.deepEqual(calls,names.map(name=>({type:'finch',faction:'kindling',n:1,at,o:{spread:40,name}})));
  assert.equal(new Set(finchRoster(relief).map(s=>s.id)).size,names.length);
  return wing;
}
const wing=fixture(false), relief=fixture(true);
for(const v of [undefined,null,1,'true',false])fixture(v);
const foe=(zone='space',alive=true,faction='dominion',kind='ship')=>({zone,alive,faction,kind});
const wave1=Array.from({length:4},()=>foe()), wave2=Array.from({length:6},()=>foe());
assignFinchWave(wing,[foe('city'),foe('space',false),foe('space',true,'civil'),foe('space',true,'dominion','troop'),...wave1]);
assert.deepEqual(wing.map(s=>s.target),wave1.slice(0,3));
wing[1].alive=false;
assignFinchWave(wing,wave2);
assert.equal(wing[0].target,wave2[0]);assert.equal(wing[2].target,wave2[2]);assert.equal(wing[1].target,wave1[1],'do not retask a lost escort');
assignFinchWave(wing,[foe('city')]);assert.equal(wing[0].target,null);assert.equal(wing[2].target,null);
assignFinchWave(relief,wave1);assert.deepEqual(relief.map(s=>s.target),wave1);
assert.deepEqual(finchSortieStatus([{alive:true},{alive:false},{alive:true}],wing),{haulers:2,haulersTotal:3,escorts:2,escortsTotal:3});
assert.deepEqual(finchSortieStatus([{alive:true},{alive:true},{alive:true}],relief),{haulers:3,haulersTotal:3,escorts:4,escortsTotal:4});
console.log('PASS Finch identities, original spawn bounds, existing live hostile target contract, losses and factual sortie counts');
