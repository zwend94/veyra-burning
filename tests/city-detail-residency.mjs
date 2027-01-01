import assert from 'node:assert/strict';
import {createCityDetailResidency,detailRanges} from '../js/city-detail-residency.js';
assert.deepEqual(detailRanges(0),{restore:1500,suspend:1900});
assert(detailRanges(100).restore>1500);
assert(detailRanges(230,230).restore>=3800,'prepare before maximal boosted flight reaches old visibility limit');
assert(detailRanges(NaN,NaN).restore===1500);
let time=0,queues=[],archives=[],events=[];
const makeArchive=canSuspend=>{
 let pending=false,attributes=0,resolve=null;
 const a={get active(){return pending||attributes>0;},
 stats:()=>({pending,attributes,originalBytes:attributes*100,archiveBytes:attributes*30}),
 suspend(){assert(canSuspend());pending=true;events.push('pack');queues.push(()=>{if(pending&&canSuspend())attributes=1;pending=false;});},
 pause(){pending=false;resolve?.(false);resolve=null;events.push('pause');},
 transferInto(target){target.count+=attributes;attributes=0;},
 resume(){attributes=0;pending=false;resolve?.(false);resolve=null;events.push('sync');},
 resumeAsync(){pending=true;events.push('preload');return new Promise(r=>{resolve=r;queues.push(()=>{if(resolve){attributes=0;pending=false;resolve(true);resolve=null;}});});}};
 archives.push(a);return a;
};
const c=createCityDetailResidency({archiveFor:makeArchive,now:()=>time});
const root=()=>({visible:false});
const a=root(),b=root(),near=root();
const p=(detail,x)=>({zone:'city',x,y:0,z:0,group:{userData:{detail}}});
const x=0,places=[p(a,2400),p(b,3300),p(near,300)];
const tick=(eye=0,opts={})=>c.tick({places,eye:{x:eye,y:0,z:0},scene:{},...opts});
const advance=(n=250)=>{time+=n;};const run=async()=>{queues.shift()?.();await Promise.resolve();};
tick();assert.equal(events.length,0);advance(1000);tick();assert.equal(events.length,0);
advance(500);tick();assert.equal(events.filter(v=>v==='pack').length,1);assert.equal(queues.length,1);await run();
advance();tick();assert.equal(queues.length,1,'one incremental packing queue at a time');await run();
assert.equal(c.stats().attributes,2);
advance();tick(1000,{speed:30});assert(events.includes('preload'),'ordinary approach prefetches beyond original visual range');await run();
assert.equal(c.stats().attributes,1);
a.visible=true;c.ensureVisible(a);assert.equal(c.stats().visibleRecoveries,0,'ordinary approach never needs emergency sync');
assert.equal(a.visible,true,'cache never changes existing visibility');
// Instant camera recovery must restore original bytes before draw, not delay
// visibility or expose an empty attribute. The other owner remains separate.
b.visible=true;c.beforeDraw();assert.equal(c.stats().attributes,0);assert.equal(c.stats().visibleRecoveries,1);assert.equal(b.visible,true);
a.visible=b.visible=false;advance(2000);tick(0,{ground:false,flightBoost:230});assert.equal(queues.length,0,'flight never starts new background archives');
advance(250);tick();advance(1500);tick();assert.equal(queues.length,1);
c.pause();await run();assert.equal(c.stats().pending,false,'offworld quiesces local archive work');
advance(250);tick(0,{thermal:false});assert.equal(queues.length,0,'non-Low profiles do not start background archives');
advance(250);tick();advance(1500);tick();await run();const target={count:0};cache_transfer();function cache_transfer(){c.transferInto(target);assert.equal(c.stats().attributes,0);assert(target.count>0);c.transferInto(target);assert.equal(c.stats().attributes,0);}
console.log('PASS existing hidden-detail cache policy: hysteresis, boost-aware prefetch, one queue, exact-visible fallback, offworld quiescence and quality isolation');
