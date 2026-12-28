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
