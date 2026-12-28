import assert from 'node:assert/strict';
import {register} from 'node:module';
import {readFile} from 'node:fs/promises';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,next){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:next(s,c);}`));
const noop=()=>{};const ctx=new Proxy({}, {get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):noop,set:(t,k,v)=>(t[k]=v,true)});globalThis.document={createElement:()=>({getContext:()=>ctx,style:{}})};
globalThis.matchMedia=()=>({matches:false});globalThis.addEventListener=()=>{};
const {G,V3,THREE}=await import('../js/core.js');
const {HZONE,HORBIT,height}=await import('../js/habes-data.js');
const {solid}=await import('../js/world.js');
const {surfaceFor,orbitFor,registerOrbit}=await import('../js/universe.js');
const {ui}=await import('../js/ui.js');
const {rpgLoad}=await import('../js/rpg.js');
const {value}=await import('../js/relations.js');
const {upgrade}=await import('../js/saves.js');
const {VEH}=await import('../js/ships.js');
await import('../js/habes.js');
const {COURT_SPOTS,cleanCourt,courtAct,courtEnding,courtOrbitStep}=await import('../js/habes-court.js');
registerOrbit({zone:'space'});const p=surfaceFor(HZONE),handles=[];orbitFor(HORBIT);
Object.assign(G,{zone:HZONE,mode:'foot',flags:{habes:{step:7,evidence:15,choice:'audit'}},credits:100,player:{alive:true,pos:V3(),hp:10,maxHp:100,focus:5,focusMax:60},places:p.regions(),handles,vehicles:[],ents:[]});rpgLoad();
let opts=[],line='',saves=0;
ui.choose=q=>{opts=q.opts;line=q.text;};ui.banner=ui.toast=()=>{};
G.api={save(){saves++;},radio(){},shop(){},dockedAt:()=>null,interact(d){const h={...d,remove(){handles.splice(handles.indexOf(h),1);}};handles.push(h);return h;},removeEnts(){}};
p.load();
// Every court figure and object stands on open ground the player can reach.
for(const [k,[x,z]] of Object.entries(COURT_SPOTS))assert.equal(solid(x,height(x,z)+1,z,.32,.8).length,0,`${k} court clearance`);
// Part two opens only after the first campaign closes.
assert.equal(cleanCourt(courtAct({},'open',null,6)??{}).step,0);
assert.equal(G.flags.habesCourt.step,1,'part two opens on load after the first campaign');
function click(label,choice){const h=handles.find(h=>h.label===label&&h.zone===HZONE);assert.ok(h,label);G.player.pos.copy(h.pos);opts=[];h.f();if(choice!==undefined){const q=opts[choice];assert.ok(q?.f,label+' choice');q.f();}}
const step=()=>G.flags.habesCourt.step;
// Talking to the heads before both charter copies are read does nothing.
click('Read the archive copy of the founding charter',0);assert.equal(step(),1);
click('Read the observatory star almanac',0);assert.equal(step(),2);
const update=()=>{for(const pl of [p])pl.campaign?.update?.(1/30);};
update();
click('Talk to Steward Halric Aulren',0);click('Talk to Lady Corvane Tessivar',0);assert.equal(step(),3);update();
click('Talk to Wenna Aulren',1);assert.equal(step(),4);assert.equal(G.flags.habesCourt.marriage,'refuse');assert.ok(value('habes-wenna')>0);update();
click('Open the Ashvale family ledger');assert.equal(step(),4,'ledger needs the harbour master first');
click('Talk to Harbour master Odile Varre',0);click('Open the Ashvale family ledger',0);assert.equal(step(),5);assert.equal(G.flags.habesCourt.pilots,'seat');
// The fleet order is read in orbit, from a slow ship near the Fleet in Review.
assert.equal(courtOrbitStep(),true);assert.equal(step(),6);assert.equal(courtOrbitStep(),false);
click('Read the archive copy of the founding charter',0);assert.equal(step(),7);assert.equal(G.flags.habesCourt.order,'publish');update();
const before=G.credits;click('Convene the renewal council',0);assert.equal(step(),8);assert.equal(G.credits,before+2200);assert.ok(/restores the struck line/.test(line),'third seat ending');
// Closing twice pays once.
click('Convene the renewal council');assert.equal(G.credits,before+2200);
// Saves keep the state through the format-2 upgrade, and bad values are cleaned.
const kept=upgrade({v:2,story:0,flags:{habesCourt:{step:8,seen:31,marriage:'refuse',pilots:'seat',order:'publish'}},owned:['kestrel']},VEH);assert.equal(cleanCourt(kept.flags.habesCourt).step,8);
assert.deepEqual(cleanCourt({step:6,seen:31,marriage:'refuse',pilots:'bogus'}),{step:4,seen:31,marriage:'refuse',pilots:null,order:null});
assert.equal(cleanCourt({step:3,seen:4}).step,1);
// All four endings are reachable from pure transitions.
const endings=new Set();
for(const m of ['betrothal','refuse','letters'])for(const pl of ['seat','role','refuse'])for(const o of ['publish','quiet']){
 let s={};for(const [a,arg] of [['open',null],['read',0],['read',1],['house',2],['house',3],['marriage',m],['harbour'],['pilots',pl],['order'],['decide',o]]){s=courtAct(s,a,arg,7);assert.ok(s,a);}
 endings.add(courtEnding(s,'audit').id);assert.equal(courtAct(s,'council').step,8);assert.equal(courtAct(courtAct(s,'council'),'council'),null);
}
assert.deepEqual([...endings].sort(),['joined-houses','quiet-crown','third-seat','written-balance']);
p.unload();assert.equal(handles.filter(h=>h.label?.includes('renewal')).length,0,'court handles removed on unload');
console.log('Habes court: part two opens after the first campaign, eight steps with the orbit order, four endings, one payout, save cleaning and clearance pass');
