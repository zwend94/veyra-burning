// Lift Nine: the optional freight trail. It touches no chapter, job or step number.
import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {G}=await imp('core.js'),R=await imp('rpg.js'),{ui}=await imp('ui.js');
const F=await imp('first-watch.js'),{stow,upgrade}=await imp('saves.js');
let dock,shown,said;
ui.choose=o=>{shown=o;};ui.toast=t=>{said=t;};
function reset(story=1){
  Object.assign(G,{mode:'foot',flags:{},credits:0,story,mods:[],cargo:{},ship:'kestrel',fleet:{},player:{alive:true},api:{save(){},dockedAt:()=>dock}});
  R.rpgLoad(undefined);shown=said=null;
}
const reload=()=>{G.flags=upgrade(JSON.parse(JSON.stringify(stow({v:2,flags:G.flags,credits:G.credits,story:G.story}))),{kestrel:1}).flags;};
const pick=label=>shown.opts.find(o=>o.t.includes(label)).f();
function trail(){
  dock='halden';F.fountainSlip();pick('rubbing');reload();
  dock='zenith';assert.match(F.census(100),/Rejected/);assert.equal(F.census(300),undefined);reload();
  dock='cinder';F.manifestOptions('bar')[0].f();
}
reset();
dock='zenith';assert.equal(F.census(300),undefined);assert.equal(G.flags.watchChart,undefined,'no chart without the slip');
dock='cinder';assert.equal(F.manifestOptions('brannik').length,0);
F.manifestOptions('bar')[0].f();assert.equal(shown.opts.length,1,'nothing to settle yet');
reset();trail();assert.match(shown.opts[0].note,/convoy escort/);pick('Post the count');reload();
assert.equal(G.credits,120);assert.equal(G.flags.watchPublic,true);assert.equal(F.manifestOptions('bar').length,0,'one settlement');
assert.equal(R.standing?R.standing('kindling'):R.rpgState().standing.kindling,0,'before the convoy the pledge is the pilot, not standing');
assert.equal(G.story,1,'the story does not move');
reset(9);trail();assert.doesNotMatch(shown.opts[0].note,/escort/);pick('Post the count');
assert.equal(G.credits,120);assert.equal(R.rpgState().standing.kindling,4,'a convoy already flown is answered with standing');
reset();trail();pick('families');assert.equal(G.credits,260);assert.equal(G.flags.watchPublic,false);
console.log('Lift Nine trail: order, save round trips, one payment, early and late pilots passed');
process.exit(0);
