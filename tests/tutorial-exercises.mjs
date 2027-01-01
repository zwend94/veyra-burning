import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const {createTutorialExercises,TUTORIAL_EXERCISES}=await imp('tutorial-exercises.js');
const run=createTutorialExercises(), current={credits:42}, other={credits:42};
assert.equal(new Set(TUTORIAL_EXERCISES.map(x=>x.id)).size,31);
assert.equal(new Set(TUTORIAL_EXERCISES.map(x=>x.action)).size,31);
const {wayfarerCodexEntry}=await imp('wayfarer-codex.js');
for(const lesson of TUTORIAL_EXERCISES)assert.ok(wayfarerCodexEntry('guide:'+lesson.guide),lesson.id+' links actual Codex guide');
assert.equal(run.begin(null,'wayfarer-equip'),false);
assert.equal(run.begin(current,'not-a-lesson'),false);
for (const lesson of TUTORIAL_EXERCISES.filter(q=>!q.distance)) {
  assert.equal(run.observe(current,lesson.action,{ok:true}),false,'no unsolicited completion');
  assert.equal(run.begin(current,lesson.id),true);
  assert.equal(run.progress(current).active,lesson.id);
  assert.ok(!run.progress(current).completed.includes(lesson.id),'starting never completes');
  assert.equal(run.observe(other,lesson.action,{ok:true}),false,'campaign isolation');
  assert.equal(run.observe(current,'wrong-action',{ok:true}),false);
  assert.equal(run.observe(current,lesson.action,{ok:false,why:'denied'}),false,'failed native action');
  assert.equal(run.observe(current,lesson.action,{ok:1}),false,'strict success receipt');
  assert.equal(run.observe(current,lesson.action,{ok:true}),true);
  assert.ok(run.progress(current).completed.includes(lesson.id));
  assert.equal(run.progress(current).active,null);
  assert.equal(run.observe(current,lesson.action,{ok:true}),false,'duplicate receipt');
  assert.equal(run.begin(current,lesson.id),true);
  assert.ok(!run.progress(current).completed.includes(lesson.id),'replay requires fresh action');
  run.cancel(current);
  assert.equal(run.observe(current,lesson.action,{ok:true}),false,'cancelled practice');
}
assert.deepEqual(current,{credits:42},'no new saved state or rewards');
assert.deepEqual(run.progress(other),{active:null,completed:[]});
assert.equal(run.begin(current,'wayfarer-equip'),true);
assert.equal(run.begin(current,'wayfarer-craft'),true);
assert.equal(run.observe(current,'equip',{ok:true}),false,'only one active lesson');
assert.equal(run.observe(current,'craft',{ok:true}),true);
console.log('PASS: thirty action-based replayable receipts, strict failures, cancellation, no duplicates, no mutations, campaign isolation');
// Service receipts are UI-originated: direct native game transactions below
// change real test state, but must not report a practice lesson by themselves.
const { G }=await imp('core.js'), R=await imp('rpg.js'), C=await imp('commerce.js'), Rel=await imp('relations.js');
const { tutorialExercises:live }=await imp('tutorial-exercises.js');
const { doc }=await import('./node-dom.mjs');
const K=await imp('contacts.js');
const saved={flags:G.flags,rpg:G.rpg,credits:G.credits,cargo:G.cargo,zone:G.zone,mode:G.mode,api:G.api,vehicles:G.vehicles};
try {
  G.flags={econ:{clock:1000}};G.rpg=null;G.credits=10000;G.cargo={scrap:3};G.zone='city';G.mode='foot';G.api={save(){},refresh(){}};
  R.addItem('medkit',2);
  live.begin(G.flags,'wayfarer-buyback');
  const sell=C.sell('odessa',{item:'medkit'},1);assert.ok(sell.ok);
  const back=C.buybacks('odessa').find(q=>q.name===R.def('medkit').name);
  assert.ok(back && C.buyback('odessa',back.i).ok);assert.equal(G.credits,10000);assert.equal(R.itemCount('medkit'),4);
  assert.equal(live.progress(G.flags).active,'wayfarer-buyback','direct native service API does not falsely witness an ordinary interactive lesson');
  const spare=R.give('work_coat');assert.ok(spare);
  live.begin(G.flags,'wayfarer-dismantle');
  const scrap=G.cargo.scrap;
  assert.ok(R.equipmentWorkshop(spare.uid,'dismantle').ok);assert.equal(G.cargo.scrap,scrap+1);
  assert.ok(!R.rpgState().inventory.some(it=>it.uid===spare.uid));
  assert.equal(live.progress(G.flags).active,'wayfarer-dismantle');
  // Actual contact DOM buttons: a disliked gift is a real consumption but it
  // cannot complete this lesson; a liked gift must improve actual standing.
  Rel.nudge('tamsin',12,'fixture-met');
  R.addItem('vacuum_gin',1);R.addItem('night_coffee',1);
  live.begin(G.flags,'wayfarer-gift');
  const node=key=>doc.uiRoot.all().find(e=>e.dataset.k===key);
  K.openContacts();for(let i=0;i<80&&!node('who-tamsin');i++)await new Promise(r=>setTimeout(r,10));
  assert.ok(node('who-tamsin'),'real contacts DOM');
  assert.equal(doc.uiRoot.all().find(e=>e.className==='body')?.style.overflowY,'auto','stand-alone Contacts body retains vertical scrolling on narrow layouts');
  node('who-tamsin').click();
  const before=Rel.value('tamsin'),gin=R.itemCount('vacuum_gin'),coffee=R.itemCount('night_coffee');
  node('give-vacuum_gin').click();
  assert.equal(R.itemCount('vacuum_gin'),gin-1);assert.ok(Rel.value('tamsin')<before);
  assert.equal(live.progress(G.flags).active,'wayfarer-gift','relationship penalty is not a successful lesson');
  const afterBad=Rel.value('tamsin');node('give-night_coffee').click();
  assert.equal(R.itemCount('night_coffee'),coffee-1);assert.ok(Rel.value('tamsin')>afterBad);
  assert.ok(live.progress(G.flags).completed.includes('wayfarer-gift'));
  assert.equal(live.progress(G.flags).active,null);
  assert.ok(!node('give-night_coffee'),'already-given gift cannot be repeated');
  node('close').click();
  console.log('PASS: actual Contacts native DOM-gift receipts; disliked gift denial, liked gift consumes item and improves standing; direct buyback/salvage transactions do not fake UI receipts');
} finally {
  Object.assign(G,saved);
}

// The capital success adapter is strict and refuses a historical memory even
// when a deliberately armed practice receipt exists on the same flags object.
const { observeCapitalPractice }=await imp('tutorial-exercises.js');
const ordinary={flags:{credits:17},prologueActive:false};
for(const [id,action] of [['deck-marker','deck-marker'],['capital-helm','capital-helm'],['capital-release','capital-release'],['capital-passage','capital-passage']]){
  assert.equal(live.begin(ordinary.flags,'wayfarer-'+id),true);
  assert.equal(observeCapitalPractice({...ordinary,prologueActive:true},action,true),false,'historical isolation');
  assert.equal(observeCapitalPractice(ordinary,action,false),false,'unsuccessful control');
  assert.equal(observeCapitalPractice(ordinary,action,1),false,'strict success');
  assert.equal(observeCapitalPractice(ordinary,'other-action',true),false);
  assert.equal(observeCapitalPractice(ordinary,action,true),true);
  assert.equal(observeCapitalPractice(ordinary,action,true),false,'no unsolicited duplicate receipt');
  assert.ok(live.progress(ordinary.flags).completed.includes('wayfarer-'+id));
}
assert.deepEqual(ordinary.flags,{credits:17},'no campaign or save-backed changes by receipts');
console.log('PASS: four real capital success receipt contracts, historical exclusion, strict failure and duplicate refusal');

const { observeTravelPractice }=await imp('tutorial-exercises.js');
const traveller={flags:{credits:29},prologueActive:false},foreign={flags:{credits:29}};
for(const [id,action] of [['orbital-docking','orbital-dock'],['surface-landing','surface-land'],['ground-exit','ground-exit']]){
 assert.equal(live.begin(traveller.flags,'wayfarer-'+id),true);
 assert.equal(observeTravelPractice({...traveller,prologueActive:true},action,true),false);
 assert.equal(observeTravelPractice(traveller,action,false),false);
 assert.equal(observeTravelPractice(foreign,action,true),false);
 assert.equal(observeTravelPractice(traveller,action,true),true);
 assert.equal(observeTravelPractice(traveller,action,true),false);
}
assert.equal(observeTravelPractice(traveller,'ground-drive',true,8),false,'no active distance lesson');
assert.ok(live.begin(traveller.flags,'wayfarer-ground-drive'));
assert.equal(live.observe(traveller.flags,'ground-drive',{ok:true}),false,'an action receipt cannot impersonate actual displacement');
for(const metres of [0,-1,NaN,Infinity])assert.equal(observeTravelPractice(traveller,'ground-drive',true,metres),false);
assert.equal(observeTravelPractice({...traveller,prologueActive:true},'ground-drive',true,8),false);
assert.equal(observeTravelPractice(foreign,'ground-drive',true,8),false);
assert.equal(observeTravelPractice(traveller,'ground-drive',false,8),false);
assert.equal(observeTravelPractice(traveller,'ground-drive',true,7.9),false,'below threshold');
assert.equal(live.progress(traveller.flags).active,'wayfarer-ground-drive');
assert.equal(observeTravelPractice(traveller,'ground-drive',true,.2),true,'actual cumulative distance');
assert.equal(observeTravelPractice(traveller,'ground-drive',true,8),false,'duplicate distance denied');
assert.ok(live.begin(traveller.flags,'wayfarer-ground-drive'));
assert.equal(observeTravelPractice(traveller,'ground-drive',true,4),false);
live.cancel(traveller.flags);assert.ok(live.begin(traveller.flags,'wayfarer-ground-drive'));
assert.equal(observeTravelPractice(traveller,'ground-drive',true,4),false,'cancel/replay resets partial distance');
assert.equal(observeTravelPractice(traveller,'ground-drive',true,4),true);
assert.deepEqual(traveller.flags,{credits:29});
console.log('PASS: real movement-distance receipt contract, failed/foreign/historical exclusion, replay reset and no persisted state');

const obedient={flags:{capitalCommand:{}},prologueActive:false};
for(const action of ['fleet-formation','escort-order','fighter-launch','fighter-recall']){
 assert.ok(live.begin(obedient.flags,'wayfarer-'+action));
 assert.equal(observeCapitalPractice({...obedient,prologueActive:true},action,true),false);
 assert.equal(observeCapitalPractice(obedient,action,false),false);
 assert.equal(observeCapitalPractice(obedient,action,true),true);
 assert.equal(observeCapitalPractice(obedient,action,true),false);
}
assert.deepEqual(obedient.flags,{capitalCommand:{}},'exercise receipts never synthesize fleet state');
console.log('PASS: fleet formation, escort, launch and recall receipt contracts');
