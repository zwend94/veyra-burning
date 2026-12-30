// Existing Grain Run dialogue, actual production service + final deciding
// handle callbacks, real Format-2 slot; the encounter simulation is outside
// this dialogue/choice-guard slice and keeps its existing ordinary browser coverage.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true};if(s==='./audio.js'&&c.parentURL?.endsWith('/js/quests.js'))return{url:'data:text/javascript,export const audio={sfx(){}}',shortCircuit:true};return n(s,c)}`));
const { G, V3 } = await import('../js/core.js'), { createQuests } = await import('../js/quests.js'), { lasting } = await import('../js/economy.js'), { createSaves, stow, unstow } = await import('../js/saves.js');
const stub = () => {}, pick = (rows, label) => rows.find(r => r.t === label);
const cases=[
 {choice:'market',action:'Send it to the market',note:/Extra pay.*Ngozi\/Cobb saltroot −15%/,reply:/Cobb and I.*saltroot price/,after:'How did the grain sell?',afterText:/Cobb and I dropped our saltroot prices/,bonus:500,sway:-2,stands:[['traders',7]],vendors:['ngozi','cobb'],mul:.85},
 {choice:'hungry',action:'Send it to the soup line',note:/No extra pay.*Moth\/Vessa saltroot −20%/,reply:/Moth and Vessa.*saltroot for less/,after:'About that grain',afterText:/Moth and Vessa have dropped their saltroot prices/,bonus:0,sway:8,stands:[['kindling',6],['traders',2]],vendors:['moth','vessa'],mul:.8},
];
for(const c of cases) {
 const memory=new Map(),ls={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
 let slots=createSaves({ls,ships:{kestrel:{}}}), dialogue, choices, offer, handle, removed=0,swayCalls=[],standCalls=[],saleCalls=[],saves=0;
 Object.assign(G,{zone:'city',mode:'foot',flags:{},credits:1000,story:1,joined:true});
 const home=V3(0,0,0);
 G.api={place:()=>({pos:home,nodes:[[10,0,1]],links:[[0]]}),npcPos:()=>home,playerPos:()=>home,radio:stub,save:()=>saves++};
 const q=createQuests({step:(text,o)=>({text,...o}),worth:()=>1000,posOf:()=>home,off:(v,x,y,z)=>v.clone().add(V3(x,y,z)),npcMark:()=>({pos:home}),flying:()=>false,gone:()=>false,clock:String,converse:pages=>{dialogue=pages},choose:(who,title,body,rows)=>{choices=rows;offer={who,title,body}},sway:n=>swayCalls.push(n),stands:p=>standCalls.push(p),lasting:(key,who,good,mul)=>{saleCalls.push({key,who,good,mul});lasting(G.flags,key,who,good,mul)},land:()=>({text:'Existing land step'})});
 const service=q.services('ngozi',(t,id,line)=>({t,id,line}));
 assert.equal(service.length,1);assert.equal(service[0].id,'quest_escort');assert.equal(service[0].t,'Why the long face?');assert.match(service[0].line,/Halden stalls and the Sump kitchens/);
 const bag={interact:h=>{handle={...h,remove(){removed++}};return handle}};
 const openFinal=(last)=>{
  last.done=false;last.d={};last.start(last,bag);assert.equal(handle.label,'Instruct the unloaders');handle.f();
  assert.match(offer.body,/Ngozi and Cobb.*saltroot prices/);assert.match(offer.body,/Moth and Vessa.*saltroot prices/);
  const selected=pick(choices,c.action);assert.ok(selected);assert.match(selected.note,c.note);return selected;
 };
 const openRun=()=>{
  const job=q.jobs[service[0].id](),steps=job.steps();assert.equal(steps.length,4);assert.equal(job.title,'The grain run');assert.equal(job.reward,1000);
  const last=steps.at(-1);return {job,last,selected:openFinal(last)};
 };
 let run=openRun();const before=JSON.stringify(G.flags);pick(choices,'Not yet').f();assert.equal(run.last.done,false);assert.equal(JSON.stringify(G.flags),before);
 // Same dialogue before a real Format-2 replacement: it must not select in
 // the new slot even when all saved values are identical.
 assert.ok(slots.write(1,stow({v:2,story:1,credits:G.credits,joined:true,ship:'kestrel',owned:['kestrel'],flags:G.flags})));
 slots=createSaves({ls,ships:{kestrel:{}}});G.flags=unstow(slots.read(1),99).flags;
 run.selected.f();assert.equal(run.last.done,false);assert.equal(dialogue,undefined);assert.equal(removed,0);
 // Starting the same quest anew in the same slot invalidates the prior run.
 const oldRun=openRun();run=openRun();
 oldRun.selected.f();assert.equal(oldRun.last.done,false);assert.equal(dialogue,undefined);assert.equal(removed,0);assert.equal(run.job.bonus(),0);
 // The real runner resets s.d and s.done on start; an old prompt cannot
 // choose for a restarted step even when its run and slot still match.
 const oldRestart=run.selected;run.selected=openFinal(run.last);
 oldRestart.f();assert.equal(run.last.done,false);assert.equal(removed,0);assert.equal(dialogue,undefined);
 // Actual normal choice closure, then two stale clicks in the prior menu.
 const {job,last,selected}=run, alternate=choices.find(o=>o.t.startsWith('Send it')&&o.t!==c.action);
 selected.f();assert.equal(last.done,true);assert.equal(removed,1);assert.match(dialogue[0][1],c.reply);
 const firstReply=dialogue;alternate.f();selected.f();assert.equal(dialogue,firstReply);assert.equal(removed,1);
 assert.equal(job.bonus(),c.bonus);job.win();assert.equal(G.flags.quests.escort,c.choice);
 assert.deepEqual(swayCalls,[c.sway]);assert.deepEqual(standCalls,[c.stands]);
 assert.deepEqual(saleCalls,c.vendors.map(who=>({key:'escort_'+who,who,good:'saltroot',mul:c.mul})));
 assert.deepEqual(Object.values(G.flags.econ.lasting),saleCalls.map(({who,good,mul})=>({who,good,mul})));
 assert.ok(slots.write(1,stow({v:2,story:1,credits:G.credits,joined:true,ship:'kestrel',owned:['kestrel'],flags:G.flags})));
 slots=createSaves({ls,ships:{kestrel:{}}});G.flags=unstow(slots.read(1),99).flags;
 assert.equal(G.flags.quests.escort,c.choice);assert.equal(Object.keys(G.flags.econ.lasting).length,2);
 const snapshot=JSON.stringify(G.flags),returnRows=q.services('ngozi',()=>{throw Error('finished job offered twice')});
 assert.equal(returnRows.length,1);assert.equal(returnRows[0].t,c.after);returnRows[0].f();
 assert.match(dialogue[0][1],c.afterText);assert.equal(JSON.stringify(G.flags),snapshot);assert.equal(G.credits,1000);assert.equal(saves,0);
}
console.log('PASS actual Grain Run both unchanged outcomes, stale sibling/restart/run/slot refusals, precise vendor prices, bonus and saved return dialogue');
