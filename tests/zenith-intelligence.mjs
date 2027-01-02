// Existing side-job provider, pure position/checkpoint fixture. Browser separately drives real UI.
import assert from 'node:assert/strict';
import {imp} from './node-dom.mjs';
const {G,V3}=await imp('core.js'),O=await imp('open-road.js'),R=await imp('rpg.js'),J=await imp('journal.js'),{upgrade}=await imp('saves.js');
const {clearancePoint,ZENITH_INTEL_KIND:K,ZENITH_INTEL_RECEIPT:KEY}=await imp('zenith-intelligence.js');
let menu,job,handle,player=V3(),docked=null,toast=[];
const H={later:f=>()=>f?.(),converse:(p,d)=>{assert.ok(p.every(q=>q[1]));d?.();},choose:(name,sub,text,opts)=>{menu=opts;},toast:t=>toast.push(t),
 npcMark:id=>({zone:'city',pos:V3(1,0,2),label:id}),step:(text,o)=>{
  let b={interact:q=>{handle={...q,removed:false,remove(){this.removed=true;}};return handle;}};
  const s={text,cp:o.cp,talk:o.talk,done:false,marker:()=>o.marker(),start(){s.done=false;o.start?.(s,b);},tick(){return s.done;},end(){handle?.remove();},onTalk:()=>o.onTalk?.(s)};return s;
 },makeJob:k=>arc.jobs[k](),startJob:j=>{job=j;return true;},running:()=>job?K:null,uiOpen:()=>false};
const arc=O.createOpenRoad(H);
Object.assign(G,{flags:{},story:1,joined:true,zone:'city',mode:'foot',credits:1000,cargo:{},prologueActive:false,player:{alive:true}});
G.api={playerPos:()=>player,dockedAt:()=>docked,place:()=>null,save(){},radio(){}};
R.rpgLoad(undefined);J.journalLoad(undefined);
assert.ok(!arc.offers().some(o=>o.kind===K));G.story=2;assert.ok(arc.offers().some(o=>o.kind===K&&o.who==='moth'));assert.ok(arc.services('moth',true).find(o=>o.t.startsWith('Ask')).off);
const pick=t=>{const o=menu.find(q=>q.t===t);assert.ok(o,t);o.f();return o;};
arc.services('moth',false).find(o=>o.t.startsWith('Ask')).f();pick('Investigate the clearance (240 cr)');assert.equal(job.reward,240);assert.ok(job.roams);
let list=job.steps();assert.equal(list.length,3);assert.ok(list.every(s=>s.cp));list[0].start();const first=handle;
first.f();assert.ok(!list[0].done,'wrong zone cannot collect');
G.zone='space';docked='zenith';player=clearancePoint('records');first.f();const stale=pick('Copy clearance Z-17');assert.ok(list[0].done&&first.removed);list[0].end();
list[1].start();player=clearancePoint('observatory');stale.f();assert.ok(!list[1].done,'prior callback cannot change later step');handle.f();pick('Z-71: recipient signed');assert.ok(!list[1].done&&toast.some(x=>x.includes('Z-71')));
handle.f();pick('Z-17: authorised, departure denied');assert.ok(list[1].done);list[1].end();
G.zone='city';docked=null;list[2].start();list[2].onTalk();assert.ok(list[2].done);job.win();
assert.equal(G.flags.granted[KEY],1);assert.ok(arc.spent(K)&&arc.finished().some(o=>o.kind===K));assert.ok(!arc.offers().some(o=>o.kind===K));
const cr=G.credits,count=J.log().length;job.win();assert.equal(G.credits,cr);assert.equal(J.log().length,count);
const saved=upgrade(JSON.parse(JSON.stringify({v:2,story:G.story,flags:G.flags})),{});G.flags=saved.flags;
assert.ok(arc.spent(K));assert.ok(arc.services('moth',false).some(o=>o.t.includes('What happened')));assert.ok(!arc.services('moth',false).some(o=>o.t.startsWith('Ask about the Zenith')));
console.log('zenith intelligence native PASS: existing provider, local gating, physical checkpoint guards, wrong answer, single completion receipt, Format2');
