import assert from 'node:assert/strict';
import fs from 'node:fs';
import { upgrade } from '../js/saves.js';
const M=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync(new URL('../js/mini-golf.js',import.meta.url),'utf8')));
const roll=(s)=>{for(let i=0;i<2000&&s.phase==='moving';i++)M.advance(s,1/60);assert.notEqual(s.phase,'moving');};
assert.equal(M.HOLES.length,9);assert.equal(new Set(M.HOLES.map(h=>h.name)).size,9);
let s=M.newRound();assert.equal(M.putt(s,NaN,1),false);assert(M.putt(s,0,.55));assert.equal(M.putt(s,0,.5),false);roll(s);assert.equal(s.phase,'holed');assert.equal(s.strokes,1);assert(M.nextHole(s));assert.equal(s.hole,1);
for(const h of M.HOLES){for(const p of [h.tee,h.cup]){assert(p[0]>0&&p[0]<M.WIDTH&&p[1]>0&&p[1]<M.HEIGHT);assert(![...h.walls,...h.water].some(([x,y,w,d])=>p[0]>x&&p[0]<x+w&&p[1]>y&&p[1]<y+d));}}
// These are legitimate shot sequences, not forced completion. Each hole reaches its cup below par.
const shots=[[[67.5,.92],[30,1]],[[37.5,1]],[[0,.6]],[[30,.84],[75,.92]],[[150,1],[0,.12]],[[22.5,1],[67.5,.92]],[[15,.52],[67.5,.68],[7.5,.2]],[[330,.76]]];
for(const seq of shots){for(const [angle,power] of seq){assert(M.putt(s,angle*Math.PI/180,power));roll(s);}assert.equal(s.phase,'holed');assert(!s.message.includes('Stroke limit'));assert(s.strokes<=M.HOLES[s.hole].par);assert(M.nextHole(s));}
assert.equal(s.phase,'complete');const g={flags:{},credits:10};assert.equal(M.finishRound(g,s).reward,120);assert.equal(g.credits,130);assert.equal(M.finishRound(g,s),null);const replay={...s,recorded:false};assert.equal(M.finishRound(g,replay).reward,0);assert.equal(g.credits,130);
const saved=upgrade(JSON.parse(JSON.stringify({v:2,story:4,credits:g.credits,flags:g.flags})),{});assert.equal(saved.v,2);assert.deepEqual(saved.flags.braxtonGolf,g.flags.braxtonGolf);assert.equal(saved.credits,130);assert(!('braxtonGolf' in upgrade({v:2,story:4,flags:{won:1}},{}).flags));assert.deepEqual(upgrade({v:2,story:4,flags:{braxtonGolf:{best:-1,rewarded:'yes'},won:1}},{}).flags,{braxtonGolf:{best:null,rewarded:false},won:1});
assert.deepEqual(M.cleanGolfRecord({best:'x',rewarded:1}),{best:null,rewarded:false});
s=M.newRound();M.putt(s,Math.PI,.75);roll(s);assert(s.x>=M.BALL&&s.x<=M.WIDTH-M.BALL);assert(M.recover(s));assert.equal(s.strokes,2);
console.log('ok nine distinct holes, physics, capped recovery, scoring and one-time reward');

// Native sheet callback regression using the shared lightweight DOM, not a
// second putting implementation. The actual sheet routes Enter/gamepad to
// the focused button's click; emulate the DOM click's zero-detail event.
{
 const {doc,imp}=await import('./node-dom.mjs');
 const events=new Map();
 globalThis.addEventListener=(k,f)=>{if(!events.has(k))events.set(k,new Set());events.get(k).add(f);};
 globalThis.removeEventListener=(k,f)=>events.get(k)?.delete(f);
 doc.addEventListener=globalThis.addEventListener;doc.removeEventListener=globalThis.removeEventListener;
 const emit=(k,e={})=>{for(const f of [...(events.get(k)||[])])f({preventDefault(){},stopPropagation(){},stopImmediatePropagation(){},...e});};
 const {G}=await imp('core.js'),{P}=await imp('player.js'),{ui}=await imp('ui.js'),{openGolf}=await imp('mini-golf-ui.js');
 ui.fade=async()=>true;G.zone='city';G.mode='foot';G.frozen=false;G.heat=0;G.prologueActive=false;G.crossing=false;P.alive=true;G.flags={};G.credits=500;let saves=0;
 G.api={busy:()=>false,dockedAt:()=> 'footings',npcPos:()=>P.pos.clone(),save:()=>{saves++;}};
 openGolf();await new Promise(r=>setTimeout(r,20));
 const pick=k=>doc.uiRoot.querySelectorAll('[data-k]').find(q=>q.dataset.k===k);
 const putter=pick('putt');assert.ok(putter&&!putter.disabled&&G.frozen,'actual course opened');
 const score=()=>Number(doc.uiRoot.all().find(e=>e.className==='golf-score').textContent.match(/1: (\d+)/)[1]);
 const pointer=(kind,id=1)=>{for(const f of putter.ls[kind]||[])f({button:0,pointerId:id,pointerType:'touch',preventDefault(){}});};
 putter.click=()=>{if(!putter.disabled)putter.onclick({detail:0,pointerType:''});};
 const preset=()=>{putter.focus();emit('keydown',{code:'Enter'});};
 const initial=score();pointer('pointerdown');emit('blur');pointer('lostpointercapture');
 putter.onclick({detail:1,pointerType:'touch'});assert.equal(score(),initial,'orphaned pointer click cannot putt after interruption');
 preset();assert.equal(score(),initial+1,'ordinary Enter preset recovers after interrupted pointer capture');
 pick('recover').click();assert.equal(score(),initial+2);
 pointer('pointerdown',2);pointer('pointerup',2);putter.onclick({detail:1,pointerType:'touch'});
 assert.equal(score(),initial+3,'ordinary touch release plus its generated click scores only once');
 pick('recover').click();pointer('pointerdown',3);pointer('lostpointercapture',3);
 putter.onclick({detail:1,pointerType:'touch'});assert.equal(score(),initial+4,'lost capture alone cannot create a stroke');
 putter.click();assert.equal(score(),initial+5,'zero-detail gamepad/assistive activation recovers after capture loss');
 pick('close').click();assert.ok(!G.frozen);assert.equal(G.credits,500);assert.equal(G.flags.braxtonGolf,undefined);assert.equal(saves,0);
 console.log('ok actual native mini-golf sheet: interrupted capture, preset Enter/gamepad, ordinary touch duplicate protection and unchanged incomplete state');
}
