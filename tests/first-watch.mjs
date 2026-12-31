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
  dock='halden';F.fountainSlip();assert.match(shown.text,/Each boarding entry records 100 people aboard, not just bunks available/);assert.match(shown.text,/cargo column reads EMPTY; the passenger entries do not/);pick('rubbing');assert.match(said,/boarding entries/);reload();
  dock='zenith';assert.match(F.census(100),/Rejected.*one hundred people boarded/);assert.equal(G.flags.watchChart,undefined);assert.equal(F.census(300),undefined);assert.match(said,/300 recorded departures, not verified arrivals/);reload();
  dock='cinder';F.manifestOptions('bar')[0].f();
}
reset();
dock='zenith';assert.equal(F.census(300),undefined);assert.equal(G.flags.watchChart,undefined,'no chart without the slip');
dock='cinder';assert.equal(F.manifestOptions('brannik').length,0);
F.manifestOptions('bar')[0].f();assert.equal(shown.opts.length,1,'nothing to settle yet');
reset();trail();assert.match(shown.opts[0].note,/convoy escort/);assert.match(shown.text,/pay one driver to fly the relief convoy/);assert.match(shown.text,/Neither choice tells us who arrived/);const stale=shown.opts[0].f;reload();stale();assert.equal(G.credits,0,'stale settlement cannot pay a reloaded slot');F.manifestOptions('bar')[0].f();pick('Post the count');assert.match(said,/300 recorded departures without names/);reload();
assert.equal(G.credits,120);assert.equal(G.flags.watchPublic,true);assert.equal(F.manifestOptions('bar').length,0,'one settlement');
assert.equal(R.standing?R.standing('kindling'):R.rpgState().standing.kindling,0,'before the convoy the pledge is the pilot, not standing');
assert.equal(G.story,1,'the story does not move');
dock='halden';F.fountainSlip();assert.match(shown.text,/public count of 300 departures without publishing the household names/);assert.match(shown.text,/not an arrival receipt/);
reset(9);trail();assert.doesNotMatch(shown.opts[0].note,/escort/);assert.match(shown.text,/convoy has already flown/);pick('Post the count');
assert.equal(G.credits,120);assert.equal(R.rpgState().standing.kindling,4,'a convoy already flown is answered with standing');
reset();trail();pick('families');assert.match(said,/only departure record to the families/);assert.equal(G.credits,260);assert.equal(G.flags.watchPublic,false);reload();dock='halden';F.fountainSlip();assert.match(shown.text,/only departure record went to the families/);assert.match(shown.text,/not an arrival receipt/);delete G.flags.watchPublic;F.fountainSlip();assert.match(shown.text,/Six damp signatures/);assert.doesNotMatch(shown.text,/public count|only departure record/,'legacy settled save makes no invented choice claim');
console.log('Lift Nine trail: order, save round trips, one payment, early and late pilots passed');
process.exit(0);
