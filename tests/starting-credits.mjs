import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G } = await imp('core.js'), R = await imp('rpg.js'), commerce = await imp('commerce.js');
const { upgrade } = await imp('saves.js'), { VEH } = await imp('ships.js');
const { DEFAULT_STARTING_CREDITS, MAX_STARTING_CREDITS, STARTING_CREDITS_FLAG:k, parseStartingCredits, startingCreditsPreference, prepareStartingCredits, awardStartingCredits } = await imp('starting-credits.js');
assert.equal(DEFAULT_STARTING_CREDITS,10_000_000);
for (const [input,want] of [['0',0],['1234567',1234567],[' 42 ',42],[MAX_STARTING_CREDITS,MAX_STARTING_CREDITS]]) assert.equal(parseStartingCredits(input),want);
for (const input of [null,undefined,'','-1','1.5','1e6','NaN','Infinity','1,000',-1,1.5,Infinity,MAX_STARTING_CREDITS+1]) assert.equal(parseStartingCredits(input),null);
assert.equal(startingCreditsPreference(undefined),10_000_000);
assert.equal(startingCreditsPreference(0),0);
const save = () => upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,credits:G.credits,flags:G.flags})),VEH);
for(const [preference,amount] of [[undefined,10_000_000],[1234567,1234567],[0,0]]) {
  Object.assign(G,{flags:{},credits:400,story:0,startingCredits:1});R.rpgLoad(undefined);
  prepareStartingCredits(G.flags,true);
  assert.deepEqual(G.flags[k],{pending:true});
  assert.equal(awardStartingCredits(G,-1,commerce.earn),null);
  assert.equal(G.credits,400);
  const midway=save();G.flags=midway.flags;G.startingCredits=preference;
  assert.deepEqual(G.flags[k],{pending:true},'pre-tutorial Continue preserves eligibility');
  G.story=1;
  assert.equal(awardStartingCredits(G,0,commerce.earn),amount);
  assert.equal(G.credits,400+amount);
  assert.deepEqual(G.flags[k],{amount});
  G.startingCredits=99;
  assert.equal(awardStartingCredits(G,0,commerce.earn),null,'changed settings cannot reaward');
  const persisted=save();G.flags=persisted.flags;G.credits=persisted.credits;
  assert.deepEqual(G.flags[k],{amount});
  assert.equal(awardStartingCredits(G,0,commerce.earn),null);
  assert.equal(G.credits,400+amount);
}
for(const flags of [{},{playtestMode:'fleet'},{[k]:{pending:true,amount:99}}]){
 Object.assign(G,{flags:structuredClone(flags),credits:500,story:0,startingCredits:10_000_000});
 prepareStartingCredits(G.flags,false);
 G.flags=save().flags;G.story=1;
 assert.equal(awardStartingCredits(G,0,commerce.earn),null);
 assert.equal(G.credits,500);
}
Object.assign(G,{flags:{[k]:{pending:true}},story:1,credits:999});
G.flags=save().flags;assert.equal(G.flags[k],undefined);assert.equal(awardStartingCredits(G,0,commerce.earn),null);
G.flags={playtestMode:'fleet'};prepareStartingCredits(G.flags,true);assert.equal(G.flags[k],undefined);
console.log('PASS configured default/custom/zero, invalid input, pre/post completion reload, exact grant, changed setting, old and isolated fleet saves');
