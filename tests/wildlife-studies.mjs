import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const {G}=await imp('core.js'), J=await imp('journal.js'), R=await imp('rpg.js'), C=await imp('commerce.js');
const {FIELD_STUDIES,studyStatus,studySubmission}=await imp('wildlife-studies.js');
await imp('planetary-wildlife.js');await imp('work-boards.js');
G.flags={};G.credits=0;G.rpg=null;G.journal=null;
const has=key=>J.unlocked(key),received=key=>Object.hasOwn(G.flags.granted||{},key);
assert.equal(Object.keys(FIELD_STUDIES).length,4);assert.equal(FIELD_STUDIES.city,undefined);
for(const study of Object.values(FIELD_STUDIES)){
 const status=()=>studyStatus(study,has,received),right=study.answers.findIndex(a=>a[1]),bad=1-right;
 assert.ok(!studySubmission(study,status(),right).ok);
 assert.ok(J.unlock(study.accepted));assert.ok(!J.unlock(study.accepted));
 assert.ok(!studySubmission(study,status(),right).ok);
 for(const s of study.species)assert.ok(J.unlock('fauna-'+s.id));
 assert.ok(status().ready);assert.ok(!studySubmission(study,status(),bad).ok);
 const result=studySubmission(study,status(),right);assert.ok(result.ok);
 const initial=G.credits;const xp=R.rpgState().xp;
 assert.ok(C.grant({credits:result.credits},study.reward).ok);R.addXp(20,study.title);
 assert.equal(G.credits-initial,study.credits);assert.equal(R.rpgState().xp-xp,20);
 assert.ok(status().claimed);assert.ok(!studySubmission(study,status(),right).ok);assert.ok(!C.grant({credits:result.credits},study.reward).ok);
 assert.equal(G.credits-initial,study.credits);
}
console.log('PASS four native studies: first-hand evidence, wrong-answer no reward, unique transactional grant, persistent journal and claim flags, no Veyra study');
