// Native browser-sampling plumbing fixture; no browser/rendering claim.
// Existing picture thresholds and real functional browser assertions remain.
const assert=require('node:assert/strict'),vm=require('node:vm'),{instrument}=require('./live-functional.cjs'),{pictures}=require('./liveness.cjs');
const pending=[],frame={frame:0};let reads=0;
const pixel={data:Uint8ClampedArray.from([22,22,22,255,160,160,160,255])};
const ctx={drawImage(){reads++},getImageData(){return pixel}};
const window={requestAnimationFrame(fn){pending.push(fn)},VB:{renderer:{info:{render:frame}}}};
const document={querySelector(){return {}},createElement(){return {getContext(){return ctx}}}};
vm.runInNewContext('('+instrument.toString()+')()',{window,document});
const L=window.__functional;L.want=1;
window.requestAnimationFrame(()=>{});pending.shift()(1);assert.equal(L.want,1);assert.equal(reads,0);
window.requestAnimationFrame(()=>{frame.frame++});pending.shift()(2);assert.equal(L.want,0);assert.equal(reads,1);assert.equal(L.pics[0].renderFrame,1);
window.requestAnimationFrame(()=>{frame.frame++});pending.shift()(3);assert.equal(reads,1);
assert.equal(L.frames,3);assert.equal(pictures([L.pics[0],L.pics[0]]).ok,false);
L.want=1;pixel.data[0]=40;window.requestAnimationFrame(()=>{frame.frame++});pending.shift()(4);assert.equal(L.pics[1].renderFrame,3);assert.equal(pictures(L.pics).ok,true);
console.log('PASS unrelated animation callback never consumes sample; actual render capture preserves changing-pictures assertions');
