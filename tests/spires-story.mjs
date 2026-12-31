// Native story contract: the resistance investigation and all four original decision branches retain causal state.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { G, V3 } = await imp('core.js');
const { ui } = await imp('ui.js');
const { createSpires } = await imp('spires.js');
const { engine, scenes } = await imp('tower-scenes.js');
const { grantKey, setFact, fact, cleanSpires } = await imp('spires-state.js');
const { rpgLoad, addItem, itemCount } = await imp('rpg.js');
const { upgrade, stow } = await imp('saves.js');
const { VEH } = await imp('ships.js');
let panel, pages, stands, saved, started, handle;
ui.choose = x => { panel=x; };
const pos=V3(1,6001,1), rm={towerFloor:'vigil-vault',x:1,y:6000,z:1,spots:{warden_front:pos,spawn:pos,'lift:vigil':pos}};
const reset=()=>{ Object.assign(G,{mode:'foot',zone:'city',story:8,flags:{},ents:[],credits:1000,cargo:{},mods:[],journal:null,player:{alive:true,pos,body:{p:pos}},api:{save:()=>saved++,radio:()=>{}}}); rpgLoad(undefined); pages=[];stands=[];saved=0;started=null;panel=null;handle=null;engine.floorRoom=()=>rm; };
const contract=()=>createSpires({step:(text,o)=>({text,d:{},done:false,tick:o.tick,end:()=>{}}),converse:(lines,done)=>{pages.push(...lines);done?.();},toast:()=>{},sway:()=>{},stands:rows=>stands.push(...rows),npcMark:()=>({pos,zone:'city'}),startJob:k=>{started=k},running:()=> 'spire_op'});
reset();let h=contract(); h.services('quellan',false)[0].f(); assert.match(pages.flat().join(' '),/Neris Keel/); assert.match(pages.flat().join(' '),/witness/); panel.opts[0].f(); assert.equal(started,'spire_op'); assert.ok(fact('offered'));
const publicVoices=new Set();
// Source dialogue routes a missing witness, authenticated evidence and a moral decision through the existing last job step.
for (const [choice,ending,price] of [[/publish the authenticated/,'warden_exposed',0],[/ninety-day/,'warden_traded',1800],[/Rewrite the register/,'warden_altered',0],[/Seize the authenticated/,'warden_broken',0]]) {
  reset();h=contract();grantKey('vault');setFact('seal_given');setFact('informant_freed');const op=h.jobs.spire_op(), step=op.steps()[9];
  const b={interact:o=>(handle={...o,remove(){}})}; assert.equal(step.tick(step,b,0),false); handle.f(); assert.ok(panel?.opts.some(x=>choice.test(x.t))); panel.opts.find(x=>choice.test(x.t)).f();
  if (ending==='warden_broken') {assert.ok(G.ents.length>0,'seizure spawns real game guards'); for(const e of G.ents)e.alive=false; scenes.get('vigil-vault').get('spires').tick(rm);}
  assert.ok(fact(ending)&&fact('ledger')); assert.equal(G.credits,1000+price); assert.equal(step.tick(step,b,0),true);
  handle.f(); assert.equal(G.credits,1000+price,'repeat conversation never pays again');
  op.win(); assert.ok(fact('done')&&fact('extracted')); assert.ok(stands.length>0); assert.ok(h.services('quellan',false).some(x=>/Spire work/.test(x.t)));
  const data=upgrade(JSON.parse(JSON.stringify(stow({v:2,step:0,story:G.story,credits:G.credits,flags:G.flags,ship:'kestrel'}))),VEH);assert.deepEqual(data.flags.spires,cleanSpires(G.flags.spires));assert.equal(data.flags.spires.facts[ending],1);assert.ok(data.flags.spires.keys.vault);
  const voice=scenes.get('standing-concourse').get('spires').talk;voice.concourse_claimant();assert.ok(panel.text.length>50,'persistent outcome supplies a public response'); publicVoices.add(panel.text); assert.equal(['warden_exposed','warden_traded','warden_altered','warden_broken'].filter(fact).length,1);
}
assert.equal(publicVoices.size,4,'every ending has a different public response');
// Repeatable tea job delivery consumes a real carried item; merely standing by the Prefect is insufficient.
reset();h=contract();for (const k of ['visitor','command','span','vigil','vault']) grantKey(k);setFact('done');const job=h.jobs.spire_shift(()=>.7), steps=job.steps();assert.match(job.title,/Tea/);
rm.towerFloor='standing-command';rm.spots.holo=pos;const delivery=steps[1], b={interact:o=>(handle={...o,remove(){}})};
assert.equal(delivery.tick(delivery,b,0),false);handle.f();assert.equal(delivery.tick(delivery,b,0),false,'no delivery without actual tea');addItem('culvert_tea',1);handle.f();assert.equal(delivery.tick(delivery,b,0),true);assert.equal(itemCount('culvert_tea'),0);handle.f();assert.equal(itemCount('culvert_tea'),0,'duplicate input cannot consume again');job.win();assert.equal(G.flags.spires.shifts,1);
console.log('PASS Spires last request, all four decision paths, persistence, alternate public responses and repeatable access');
