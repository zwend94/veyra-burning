// The existing Book IX workshop reads only a completed VIII outcome.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { default: book, clockWorkshopRelief } = await imp('saga-heirs.js');
const { BOOK } = await imp('saga-books.js');
const { upgrade } = await imp('saves.js'), { VEH } = await imp('ships.js');
const stub=()=>()=>{};
for(const [clock,count,ally] of [
  [undefined,2,null], [{done:3,picks:{ending:'stayed'}},2,null],
  [{done:4,picks:{ending:'invalid'}},2,null],
  [{done:4,picks:{ending:'stayed'}},1,null],
  [{done:4,picks:{ending:'home'}},2,'Perr’s harbour watch'],
]) {
  const flags=clock?{saga:{v:1,books:{clock},heard:[]}}:{}, before=JSON.stringify(flags);
  const config=clockWorkshopRelief(flags);
  const k={G:{flags},at:stub,sky:stub,person:stub,gather:stub,quiet:stub,weigh:stub,escort:stub,hold:(_t,o)=>o};
  const steps=book(k).chapters[3]();
  assert.equal(steps.length,BOOK.heirs.chapters[3].steps);
  const h=steps[1]; assert.equal(h.secs,60); assert.equal(h.zone,'chandra');
  assert.deepEqual(h.allies,[['marksman',1],...(ally?[['marksman',1,ally]]:[])]);
  assert.deepEqual(h.waves.map(w=>[w[0],w[1]]),[[15,[['baton',2]]],[39,[['hookman',count]]]]);
  assert.match(h.waves[0][2][1],/counterfeit lenses/);
  if(count===1)assert.match(h.waves[1][2][1],/Sor copied.*ledger/);
  else assert.match(h.waves[1][2][1],/Second group approaching/);
  if(ally)assert.match(h.radio[1],/adult harbour watch.*volunteer/);
  else assert.equal(h.radio,undefined);
  assert.deepEqual(clockWorkshopRelief(upgrade({v:2,story:1,flags:JSON.parse(before)},VEH).flags),config);
  assert.equal(JSON.stringify(flags),before);
}
console.log('PASS Book IX workshop completed VIII memory: prior ledger removes one second-wave collector or voluntary adult watch joins; old, incomplete and invalid fallback unchanged; duration and chapter length stable; Format-2 stable');
