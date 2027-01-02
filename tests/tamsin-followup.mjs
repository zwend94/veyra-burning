// Existing Three Names quest aftercare through actual published service callbacks.
import assert from 'node:assert/strict';
import { register } from 'node:module';
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:new URL('../js/vendor/three/build/three.module.min.js',${JSON.stringify(import.meta.url)}).href,shortCircuit:true}:n(s,c)}`));
const {G,V3}=await import('../js/core.js'),Rel=await import('../js/relations.js'),{createTamsin,names}=await import('../js/tamsin.js'),{upgrade}=await import('../js/saves.js');
let pages,done,menu,saves=0;
const H={later:f=>()=>f?.(),converse:(p,d)=>{pages=p;done=d;},choose:(who,sub,text,opts)=>{menu={who,sub,text,opts}},toast:()=>{},running:()=>null};
const t=createTamsin(H);G.api={save:()=>saves++,radio:()=>{}};G.credits=320;
const setup=(end,told,v=40,fac={})=>{G.flags={fac,rel:{tamsin:{v}},arc:{names:{end,told,heard:true}}};pages=done=menu=null;saves=0};
const option=()=>t.services('tamsin',false).find(o=>o.t==='Ask about the three names');
setup(null,null);assert.ok(!option());assert.equal(t.services('tamsin',false).some(q=>q.t==='Three Names'),true,'unresolved friend keeps original quest service');
const greetings=new Set();
for(const [end,told] of [['stayed','all'],['stayed','part'],['stepped','none'],['stepped','all'],['stepped',undefined]]){
 setup(end,told);assert.ok(option());greetings.add(t.greet('tamsin'));
 assert.equal(t.services('tamsin',false).some(q=>q.t==='Three Names'),false,'completed job cannot restart');
}
assert.equal(greetings.size,5,'historically distinct outcomes get contextual named reply');
setup('stayed','all');option().f();assert.ok(pages?.length&&!done&&!menu,'honest resolution has read-only conversation');assert.equal(saves,0);
setup('stayed','part');option().f();assert.equal(menu.sub,'Three names, afterwards');menu.opts.find(q=>/leave/i.test(q.t)).f();assert.equal(Rel.value('tamsin'),40);assert.equal(saves,0);
option().f();menu.opts.find(q=>/Tell her/.test(q.t)).f();assert.equal(Rel.value('tamsin'),40,'no event until conversation completed');
const callback=done;callback();assert.equal(Rel.value('tamsin'),44);assert.equal(Rel.seen('tamsin','names_followup'),true);assert.equal(saves,1);
callback();assert.equal(saves,1,'duplicate completion refused');assert.equal(Rel.value('tamsin'),44);
assert.equal(names().end,'stayed');assert.equal(names().told,'part');assert.equal(G.credits,320,'no second payout');
const save=upgrade({v:2,credits:G.credits,story:0,ship:'kestrel',owned:['kestrel'],flags:JSON.parse(JSON.stringify(G.flags))},{kestrel:{}});
G.flags=save.flags;assert.match(t.greet('tamsin'),/speak plainly/);menu=pages=done=null;option().f();assert.ok(pages?.length&&!done&&!menu,'saved acknowledgment cannot reap relationship again');
setup('stepped','none',-28,{in:{dominion:1}});assert.ok(!option());assert.match(t.greet('tamsin'),/licence/);
setup('stepped','none',14);option().f();menu.opts.find(q=>/Tell her/.test(q.t)).f();assert.ok(pages[0][1].includes('trail went cold'));const stale=done;
setup('stepped',undefined,14);stale();assert.equal(saves,0);assert.equal(Rel.value('tamsin'),14,'stale completion cannot alter another save/outcome');
setup('stepped','none',14);option().f();menu.opts.find(q=>/Tell her/.test(q.t)).f();done();assert.equal(Rel.value('tamsin'),18);assert.equal(names().end,'stepped');assert.equal(names().told,'none');
// Same ending in another slot must not make old callbacks eligible again.
setup('stayed','part');const oldService=option();setup('stayed','part');oldService.f();assert.equal(menu,null,'stale service row cannot open another slot');
setup('stayed','part');option().f();const oldOption=menu.opts.find(q=>/Tell her/.test(q.t));
setup('stayed','part');oldOption.f();assert.equal(pages,null,'same outcome in a different slot is not the original dialogue');
setup('stayed','part');option().f();menu.opts.find(q=>/Tell her/.test(q.t)).f();const oldDone=done;
setup('stayed','part');oldDone();assert.equal(saves,0);assert.equal(Rel.value('tamsin'),40,'same outcome in a different slot cannot gain affinity');

// Actual native update schedules the offer and times out after eight other jobs.
G.flags={fac:{},rel:{tamsin:{v:40}}};G.journal={stats:{jobs:3}};saves=0;
t.update(1,false);assert.equal(names().heard,true);assert.equal(names().since,3);
G.journal.stats.jobs=10;t.update(1,false);assert.equal(names().end,null,'seven jobs do not expire the offer');
G.journal.stats.jobs=11;t.update(1,false);assert.equal(names().end,'stepped');assert.equal(names().told,undefined);
assert.ok(option());assert.ok(!t.services('tamsin',false).some(q=>q.t==='Three Names'),'timeout does not reopen the quest');
const prior=structuredClone(G.flags.arc.names), credits=G.credits;
option().f();assert.match(menu.text,/waited/);menu.opts.find(q=>/Leave the matter/.test(q.t)).f();
assert.equal(Rel.value('tamsin'),40);assert.equal(saves,2);
option().f();menu.opts.find(q=>/I left you waiting/.test(q.t)).f();assert.match(pages[0][1],/waiting/);assert.equal(Rel.value('tamsin'),40);
const timeoutDone=done;timeoutDone();assert.equal(Rel.value('tamsin'),44);assert.equal(saves,3);assert.equal(Rel.seen('tamsin','names_followup'),true);
timeoutDone();assert.equal(saves,3);assert.equal(Rel.value('tamsin'),44);assert.equal(G.credits,credits);assert.deepEqual(G.flags.arc.names,prior);
const resumed=upgrade({v:2,credits:G.credits,story:0,ship:'kestrel',owned:['kestrel'],flags:structuredClone(G.flags)},{kestrel:{}});
G.flags=resumed.flags;assert.match(t.greet('tamsin'),/not a job/);assert.match(t.talk('halden')[0],/not taking meetings mornings/);
menu=pages=done=null;option().f();assert.ok(pages?.length&&!done&&!menu,'acknowledgment is now read-only, still stepped');
assert.deepEqual(G.flags.arc.names,prior);assert.equal(Rel.value('tamsin'),44);
setup('stepped',undefined,40);G.flags.arc.names.heard=false;option().f();assert.ok(pages?.length&&!done&&!menu,'unearned/incomplete old record is not a genuine timeout');
setup('stepped',undefined,40,{in:{dominion:1}});assert.ok(!option(),'active Dominion still bars this conversation');
console.log('ok native Three Names timeout, optional acknowledgement, original half-days ending, same-slot/other-slot guards and Format-2 reload');
console.log('ok named Three Names outcome greetings, actual service choices, completion guard, faction refusal, no duplicate reward, existing save roundtrip');

// Drive the original quest callbacks on both roster variants, then all three
// report choices and the existing truthful-command branch. No new stage or reward.
const {journalLoad, log}=await import('../js/journal.js');
let transmissions=[];
const live=createTamsin({...H, step:(text,o)=>({text,...o}), landAt:(id,text,o)=>({id,text,...o}), worth:()=>200, posOf:()=>V3(), npcMark:()=>({zone:'city',pos:V3()})});
const useWitness=step=>{let handle;const s={done:false,d:{}};step.start(s,{interact:o=>(handle={...o,remove(){}})});handle.f();const lines=pages.map(x=>x[1]).join(' ');done();assert.equal(s.done,true);return lines;};
for(const [told,command,won,end,delta] of [
 ['all',false,false,'stayed',15], ['all',true,true,'stepped',15], ['part',false,true,'stayed',6], ['none',false,false,'stepped',-8],
]){
 setup(null,null,40);G.flags.won=won;G.flags.arc.kin=command?{end:'command'}:{};G.handles=[];G.npcs={};G.zone='city';G.credits=320;journalLoad();transmissions=[];
 G.api={save:()=>saves++,radio:(speaker,line)=>transmissions.push({speaker,line}),place:()=>({pos:V3(),nodes:[],links:[]}),playerPos:()=>V3()};
 const job=live.jobs.fac_names(()=>.5),steps=job.steps();assert.equal(steps.length,6);assert.equal(job.reward,200);
 assert.match(useWitness(steps[1]),/not an invitation.*not to come here/);
 assert.match(useWitness(steps[3]),/Dov did not live.*I do not know who/);
 if(won)assert.match(useWitness(steps[4]),/berth number.*no account of what it means/);
 else { const s={d:{}};G.zone='space';assert.equal(steps[4].tick(s,{},4),true);assert.match(transmissions.at(-1).line,/Next of kin: none declared.*berth number/); }
 G.zone='city';const state={done:false};steps[5].onTalk(state);done();
 assert.match(menu.text,/asks Tamsin not to visit/);
 assert.match(menu.text,/not an account of why he serves/);
 const prefix={all:'All of it',part:'What she can carry',none:'Say the trail went cold'}[told];
 const selected=menu.opts.find(o=>o.t.startsWith(prefix));
 if(told==='all')assert.match(selected.note,/no-visit request/);
 if(told==='part')assert.match(selected.note,/Nadia’s boundary.*withhold/);
 selected.f();assert.equal(state.done,true);assert.equal(names().told,told);
 const prev=log().length,before=saves;
 job.win();assert.equal(names().end,end);assert.equal(Rel.value('tamsin'),40+delta);
 assert.equal(G.credits,320,'report callback does not introduce extra payment; native runner already pays the job');
 assert.equal(log().length,prev+1);assert.equal(saves,before+1);
 assert.match(log().at(-1).text,told==='all'?/full findings.*no-visit request/:told==='part'?/withheld the details/:/trail went cold/);
 const line=transmissions.at(-1).line;
 assert.match(line,told==='all'?(command?/told me everything.*not to come.*who speaks/:/not to come.*where Rusk worked, not why/):told==='part'?/something folded.*I decide/:/trail went cold/);
 job.win();assert.equal(log().length,prev+1);assert.equal(saves,before+1);
 const saved=upgrade({v:2,credits:G.credits,story:0,ship:'kestrel',owned:['kestrel'],flags:structuredClone(G.flags)},{kestrel:{}});
 G.flags=saved.flags;assert.equal(names().end,end);assert.equal(names().told,told);assert.ok(live.greet('tamsin'));
 if(told==='all'&&command)assert.match(live.greet('tamsin'),/whole account.*Kindling to another voice/);
}
console.log('ok original Three Names witness and live/file roster callbacks, exact reporting choices, once-only historical journal, all/command distinction, saved outcome and no new payout');
