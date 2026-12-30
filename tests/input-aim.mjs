// Real input event handlers, no renderer or game state shortcuts beyond mode.
import assert from 'node:assert/strict';
import {register} from 'node:module';
const root=new URL('..',import.meta.url).pathname.replace(/\/$/,'');
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:${JSON.stringify('file://'+root+'/js/vendor/three/build/three.module.min.js')},shortCircuit:true}:n(s,c)}`));
const handlers={}, mouse={}, events={}, doc={pointerLockElement:null,addEventListener(k,f){events[k]=f;},exitPointerLock(){this.pointerLockElement=null;}};
Object.assign(globalThis,{document:doc,window:globalThis,matchMedia:()=>({matches:false}),addEventListener:(k,f)=>(handlers[k]??=[]).push(f)});
const {G}=await import('../js/core.js');
const I=await import('../js/input.js');
G.mode='foot'; G.flags={}; G.sens=1;
let playing=true;
let requests=0; const canvas={addEventListener:(k,f)=>mouse[k]=f,requestPointerLock(){requests++;}};
I.initInput(canvas,()=>playing);
const key=(k,code,repeat=false)=>handlers[k].forEach(f=>f({code,repeat,preventDefault(){}}));
const a=I.aimKey();assert.equal(a,'KeyU');
key('keydown',a);assert(I.down('aim'));assert(I.hit('aim'));
key('keydown',a,true);assert(!I.hit('aim'));
key('keyup','KeyN');assert(I.down('aim'),'unrelated key release cannot clear aim');
key('keyup',a);assert(!I.down('aim'));
assert(!I.setAimKey('KeyW'),'movement conflict refused');
assert(I.setAimKey('KeyN'));key('keydown',a);assert(!I.down('aim'));
key('keydown','KeyN');assert(I.down('aim'));I.setAimKey('KeyK');assert(!I.down('aim'));
key('keydown','KeyK');assert(I.down('aim'));handlers.blur.forEach(f=>f());assert(!I.down('aim'));
playing=false;key('keydown','KeyK');assert(!I.down('aim'));playing=true;
G.mode='fly';key('keydown','KeyK');assert(!I.down('aim'));assert(!I.hit('aim'),'foot aim cannot fire a missile');
G.mode='foot';mouse.mousedown({button:2});assert(I.down('aim'));key('keydown','KeyK');key('keyup','KeyK');assert(I.down('aim'),'mouse and keyboard independent');
handlers.mouseup.forEach(f=>f({button:2}));assert(!I.down('aim'));
// Delayed cinematic pointer unlock arrives after a fast skip. It must
// never inject a Pause edge, and the prior lock receives one retry.
I.releaseAll(); requests=0;
doc.pointerLockElement=canvas; events.pointerlockchange(); assert.equal(I.inp.locked,true);
playing=false;assert.ok(I.releaseCinematicPointer());
playing=true;I.returnCinematicPointer(true);assert.equal(requests,0);
events.pointerlockchange();assert.equal(requests,1);assert.equal(I.hit('menu'),false);
doc.pointerLockElement=canvas;events.pointerlockchange();doc.pointerLockElement=null;events.pointerlockchange();
assert.equal(I.hit('menu'),true,'ordinary pointer unlock still opens pause');
// A request made just before the cue can finish after its modal opens.
playing=false; requests=0; assert.equal(doc.pointerLockElement,null);
assert.equal(I.releaseCinematicPointer(),false);
doc.pointerLockElement=canvas; events.pointerlockchange();
assert.equal(doc.pointerLockElement,null,'late lock must immediately release while cinematic owns input');
playing=true; I.returnCinematicPointer(false); events.pointerlockchange();
assert.equal(I.hit('menu'),false); assert.equal(requests,0,'prior unlocked state does not acquire lock');
console.log('ok    cinematic late unlock/return, ordinary unlock pause edge, aim remapping, conflict rejection, keyup, blur, menu isolation, flight isolation and mouse source');

// Dialogue-to-delayed-shop transition: the old request is in flight when
// the new sheet owns input. Native pointerlockchange must release it, not
// redirect desktop Buy/Sell clicks to the game canvas.
playing=true;requests=0;I.lock();assert.equal(requests,1);
playing=false;I.lock();assert.equal(requests,1,'no new lock request while a modal owns input');
doc.pointerLockElement=canvas;events.pointerlockchange();
assert.equal(doc.pointerLockElement,null,'late gameplay capture is relinquished while modal open');
events.pointerlockchange();assert.equal(I.inp.locked,false);assert.equal(I.hit('menu'),false);assert.equal(requests,1,'modal does not reacquire');
playing=true;I.lock();assert.equal(requests,2,'close resumes intended gameplay pointer lock');
doc.pointerLockElement=canvas;events.pointerlockchange();assert.equal(I.inp.locked,true);
doc.pointerLockElement=null;events.pointerlockchange();assert.equal(I.hit('menu'),true,'ordinary escape after modal resume still opens Pause');
// A close can precede the asynchronous exit notification. Reacquire only on
// that explicit active-game lock request, without manufacturing Pause.
playing=true;requests=0;I.lock();playing=false;
doc.pointerLockElement=canvas;events.pointerlockchange();assert.equal(doc.pointerLockElement,null);
playing=true;I.lock();assert.equal(requests,1);
events.pointerlockchange();assert.equal(requests,2);assert.equal(I.hit('menu'),false);
doc.pointerLockElement=canvas;events.pointerlockchange();
doc.pointerLockElement=null;events.pointerlockchange();assert.equal(I.hit('menu'),true);
console.log('ok    delayed desktop modal capture, explicit close reacquire, no synthetic Pause, ordinary escape preserved');

// A blur or modal/world transition may occur before a touchend reaches a
// hidden control. A fresh finger must acquire immediately, with no stale
// visual state or late old event cancelling its movement.
function touchTarget() {
  const listeners = {}, classes = new Set();
  return {
    style: { setProperty(name, value) { this[name] = value; } },
    classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name) },
    firstElementChild: { offsetWidth: 60, style: {} },
    getBoundingClientRect: () => ({ left: 0, top: 0, bottom: 200, height: 200 }),
    addEventListener(name, fn) { (listeners[name] ??= []).push(fn); },
    touch(name, ...points) {
      const changedTouches = points.map(([identifier, clientX, clientY]) => ({ identifier, clientX, clientY }));
      for (const fn of listeners[name] ?? []) fn({ changedTouches, preventDefault() {} });
    }
  };
}
const stick = touchTarget(), throttle = touchTarget(), look = touchTarget(), touchCanvas = touchTarget();
doc.getElementById = id => ({ 'tl-stick': stick, 'tl-thr': throttle, 'tl-look': look })[id];
doc.querySelector = () => null;
const boost = touchTarget(), otherBoost = touchTarget();
boost.dataset = otherBoost.dataset = { act: 'boost' };
doc.querySelectorAll = () => [boost, otherBoost];
globalThis.matchMedia = () => ({ matches: true });
const T = await import('../js/input.js?touch-reset');
T.initInput(touchCanvas, () => true);
G.mode = 'fly';
function acquire(base) {
  stick.touch('touchstart', [base, 50, 50]); stick.touch('touchmove', [base, 75, 50]);
  throttle.touch('touchstart', [base + 1, 0, 30]);
  look.touch('touchstart', [base + 2, 5, 5]); look.touch('touchmove', [base + 2, 8, 8]);
  assert(T.inp.tx > 0, 'new touch stick acquired');
  assert(T.inp.thr > 0, 'new throttle acquired');
  assert(T.inp.mx > 0, 'new look acquired');
}
function verifyReleased() {
  assert.equal(T.inp.tx, 0); assert.equal(T.inp.ty, 0); assert.equal(T.inp.thr, null);
  assert.equal(T.inp.mx, 0); assert.equal(T.inp.my, 0);
  assert(!stick.classList.contains('on')); assert(!throttle.classList.contains('on'));
  assert.equal(stick.firstElementChild.style.left, '');
  assert.equal(stick.style['--x'], '0px');
}
acquire(1);
handlers.blur.forEach(fn => fn());
verifyReleased();
acquire(11);
stick.touch('touchend', [1, 50, 50]); throttle.touch('touchcancel', [2, 0, 30]); look.touch('touchend', [3, 5, 5]);
assert(T.inp.tx > 0); assert(T.inp.thr > 0);
const priorLook = T.inp.mx; look.touch('touchmove', [13, 10, 10]); assert(T.inp.mx > priorLook);
T.releaseAll();
verifyReleased();
acquire(21);
stick.touch('touchcancel', [21, 75, 50]); throttle.touch('touchend', [22, 0, 30]); look.touch('touchcancel', [23, 8, 8]);
assert.equal(T.inp.tx, 0); assert.equal(T.inp.thr, null);
console.log('ok    touch ownership resets on blur and modal/world release, ignoring stale touchend');

boost.touch('touchstart', [31, 10, 10]); assert(T.down('boost')); assert(T.hit('boost'));
handlers.blur.forEach(fn => fn()); assert(!T.down('boost'));
boost.touch('touchstart', [32, 10, 10]); assert(T.down('boost'));
boost.touch('touchend', [31, 10, 10]); assert(T.down('boost'), 'stale pre-blur touch cannot release new boost');
boost.touch('touchstart', [33, 10, 10]); boost.touch('touchcancel', [32, 10, 10]);
assert(T.down('boost'), 'second finger retains button ownership');
otherBoost.touch('touchstart', [34, 10, 10]); boost.touch('touchend', [33, 10, 10]);
assert(T.down('boost'), 'second control keeps same action held');
key('keydown', 'ShiftLeft'); otherBoost.touch('touchend', [34, 10, 10]); assert(T.down('boost'), 'keyboard retains independent boost');
key('keyup', 'ShiftLeft'); assert(!T.down('boost'));
boost.touch('touchstart', [35, 10, 10]); T.releaseAll(); assert(!T.down('boost'));
boost.touch('touchstart', [36, 10, 10]); boost.touch('touchcancel', [35, 10, 10]); assert(T.down('boost'));
boost.touch('touchend', [36, 10, 10]); assert(!T.down('boost'));
console.log('ok    boost action retains fresh and overlapping touch IDs across blur and release without cancelling independent keyboard source');

let gamepad;
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { getGamepads: () => [gamepad] } });
const pad = (pressed, axes = [0, 0, 0, 0]) => ({ buttons: Array.from({length:18}, (_, i) => ({ pressed: pressed.includes(i) })), axes });
T.releaseAll();
gamepad = pad([5], [0, 0, .8, -.7]); T.pollInput(1/60, true);
assert(T.down('boost')); assert(T.inp.padOn); assert(T.inp.stick.x > .6);
gamepad = null; T.pollInput(1/60, true);
assert(!T.down('boost'), 'disconnect releases pad boost');
assert(!T.hit('boost'), 'disconnect clears stale pad-only edge');
assert(!T.inp.padOn); assert.notEqual(T.inp.dev, 'pad');
assert.equal(T.inp.stick.x, 0); assert.equal(T.inp.stick.y, 0);
gamepad = pad([5]); T.pollInput(1/60, true);
assert(T.hit('boost'), 'reconnected gamepad produces a new press');
key('keydown', 'ShiftLeft'); boost.touch('touchstart', [41, 10, 10]);
gamepad = null; T.pollInput(1/60, true);
assert(T.down('boost'), 'disconnect does not release independent keyboard or touch boost');
key('keyup', 'ShiftLeft'); assert(T.down('boost'), 'touch remains after keyboard release');
boost.touch('touchend', [41, 10, 10]); assert(!T.down('boost'));
console.log('ok    disconnect releases pad-owned buttons, queued edges and steering without affecting independent input');
