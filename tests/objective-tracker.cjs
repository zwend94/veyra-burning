// Deterministic presentation test, not a browser or gameplay playthrough.
const fs = require('fs'), vm = require('vm'), assert = require('assert/strict');
const source = fs.readFileSync(require('path').join(__dirname, '../js/ui.js'), 'utf8');
const controls = [], summaries = [], timers = new Map(); let serial = 0;
const element = () => ({ hidden: false, attrs: {}, events: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.events[k] = f; } });
const coarse = { matches: false };
const ctx = vm.createContext({ coarse,
  $(tag, cls) { const e = element(); if (cls === 'objective-summary') summaries.push(e); return e; },
  txt(e, v) { e.textContent = v; },
  CustomEvent: class { constructor(type, o) { this.type = type; this.detail = o.detail; } },
  button(parent, label, cls, onclick) { const e = Object.assign(element(), { label, onclick }); controls.push(e); return e; },
  show(e, on) { e.hidden = !on; },
  setTimeout(f, ms) { assert.equal(ms, 6500); timers.set(++serial, f); return serial; },
  clearTimeout(id) { timers.delete(id); },
});
const factory = vm.runInContext(source.slice(source.indexOf('function objectiveTracker('), source.indexOf('function buildHud()')) + '\nobjectiveTracker;', ctx);
const owner = () => ({ insertBefore() {}, listeners: [], addEventListener(k, f) { this.listeners.push(f); }, dispatchEvent(e) { this.listeners.forEach(f => f(e)); } });
const expire = () => { for (const [id, fn] of [...timers]) { timers.delete(id); fn(); } };
const tracker = (parent, label) => {
  const panel = element(), index = controls.length, update = factory(parent, panel, label, label === 'Side objective' ? 'L' : 'Y');
  return { panel, update, restore: controls[index], close: controls[index + 1], summary: summaries.at(-1) };
};
const check = (t, expanded, present = true) => {
  assert.equal(t.panel.hidden, !present || !expanded);
  assert.equal(t.restore.hidden, !present || expanded);
  assert.equal(t.restore.attrs['aria-expanded'], String(present && expanded));
};
const objective = { title: 'Delivery', text: 'Land at the dock', sub: '1 / 3' }, original = JSON.stringify(objective);
const desktop = tracker(owner(), 'Mission');
// Untouched desktop mode still previews and expires; counters do not extend the timer.
desktop.update(objective); check(desktop, true);
const timer = [...timers.keys()][0];
desktop.update({ ...objective, sub: '2 / 3' }); assert.deepEqual([...timers.keys()], [timer]);
expire(); check(desktop, false);
desktop.update({ ...objective, sub: '3 / 3' }); check(desktop, false);
desktop.update({ ...objective, text: 'Talk to the recipient' }); check(desktop, true);
assert.equal(timers.size, 1);
// Explicit collapse stays collapsed across new instructions, not just counters.
desktop.close.onclick(); check(desktop, false); assert.equal(timers.size, 0);
desktop.update({ ...objective, text: 'Return to the broker' }); check(desktop, false);
assert.equal(desktop.summary.textContent, 'Return to the broker');
// Explicit restore stays open across the default timeout and instruction changes.
desktop.restore.onclick(); check(desktop, true); assert.equal(timers.size, 0);
expire(); check(desktop, true);
desktop.update({ ...objective, text: 'Deliver the supplies' }); check(desktop, true); assert.equal(timers.size, 0);
desktop.update(null); check(desktop, false, false); assert.equal(timers.size, 0);
desktop.update(objective); check(desktop, true);
desktop.close.onclick(); desktop.update(null); check(desktop, false, false);
desktop.update(objective); check(desktop, false);
assert.equal(JSON.stringify(objective), original);
// Input events remain isolated from the engine for both expanded and collapsed controls.
for (const el of [desktop.panel, desktop.restore]) {
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup']) {
    let stopped = false; el.events[type]({ stopPropagation() { stopped = true; } }); assert.equal(stopped, true, type);
  }
}
coarse.matches = true;
const touchOwner = owner(), mobile = tracker(touchOwner, 'Mission'), side = tracker(touchOwner, 'Side objective');
const job = { title: 'Job', text: 'Meet the broker' };
mobile.update(objective); side.update(job); check(mobile, false); check(side, false); assert.equal(timers.size, 0);
mobile.restore.onclick(); check(mobile, true); check(side, false);
expire(); check(mobile, true);
mobile.update({ ...objective, text: 'Speak with the pilot' }); check(mobile, true);
// Categories expand independently on touch: opening one never closes the other.
side.restore.onclick(); check(mobile, true); check(side, true);
mobile.update({ ...objective, text: 'Find the clerk' }); check(mobile, true); check(side, true);
side.update({ ...job, text: 'Return to the ship' }); check(side, true);
mobile.close.onclick(); check(mobile, false); mobile.restore.onclick(); check(mobile, true); check(side, true);
side.update(null); check(side, false, false);
mobile.close.onclick(); check(mobile, false);
assert.equal(timers.size, 0);
// Only a currently authored touch-flight lesson overrides the compact
// automatic default. It is not a timer, and ending it restores default compactness.
const lesson = { ...objective, hint: { keys: [['Up', 'Rise'], ['Speed slider', 'Go']], coach: 'thr jump' } };
const tutorialOwner = owner(), tutorial = tracker(tutorialOwner, 'Mission'), extra = tracker(tutorialOwner, 'Side objective');
tutorial.update(objective, true); extra.update(job); check(tutorial, false); check(extra, false);
tutorial.update(lesson, true); check(tutorial, true); check(extra, false);
assert.equal(tutorial.panel.attrs['data-flight-lesson'], 'true'); assert.equal(timers.size, 0);
expire(); check(tutorial, true);
tutorial.update({ ...lesson, sub: 'Lesson continues' }, true); check(tutorial, true); assert.equal(timers.size, 0);
tutorial.update(lesson, false); check(tutorial, false); assert.equal(tutorial.panel.attrs['data-flight-lesson'], 'false');
tutorial.update(lesson, true); check(tutorial, true);
tutorial.close.onclick(); check(tutorial, false);
tutorial.update({ ...lesson, text: 'Next authored coaching step' }, true); check(tutorial, false);
tutorial.restore.onclick(); check(tutorial, true);
tutorial.update(objective, false); check(tutorial, true); assert.equal(tutorial.panel.attrs['data-flight-lesson'], 'false');
// Expanding the side card is itself an explicit choice, not overwritten by
// another coached step appearing on the mission card.
extra.restore.onclick(); check(tutorial, true); check(extra, true);
tutorial.update(lesson, true); check(tutorial, true); check(extra, false); // an authored lesson still takes the space itself
const noLesson = tracker(owner(), 'Mission');
noLesson.update({ ...objective, hint: { keys: [] } }, true); check(noLesson, false);
const noFlight = tracker(owner(), 'Mission');
noFlight.update(lesson); check(noFlight, false);
assert.equal(timers.size, 0);
console.log('ok    automatic previews, persistent explicit choices, instruction updates, independent touch categories, absence/reappearance, authored flight lesson and input isolation (presentation only)');

// Execute the actual capture-phase keydown registration using a Node
// EventTarget. Existing tracker controls and modal callback are the real
// source functions, with stubbed game/DOM rather than rendered gameplay.
coarse.matches = false;
const shortcutOwner = owner(), primary = tracker(shortcutOwner, 'Mission'), secondary = tracker(shortcutOwner, 'Side objective');
assert.equal(secondary.restore.attrs['aria-keyshortcuts'], 'L');
assert.equal(secondary.close.attrs['aria-keyshortcuts'], 'L');
assert.equal(primary.restore.attrs['aria-keyshortcuts'], 'Y');
assert.equal(primary.close.attrs['aria-keyshortcuts'], 'Y');
assert.equal(primary.restore.label, 'Mission · Y');
assert.equal(primary.close.label, 'Hide · Y');
assert.equal(mobile.restore.label, 'Mission');
assert.equal(mobile.restore.attrs['aria-keyshortcuts'], undefined);
const dispatcher = new EventTarget(); dispatcher.tagName = 'DIV';
const state = { mode:'foot', player:{alive:true}, frozen:false, skip:false, crossing:false };
const modalStack = [], doc = {activeElement:null};
Object.assign(ctx, { G:state, H:{trackJob:secondary.update,trackObjective:primary.update,mt:{toggleCard:k=>(k==='obj'?primary.update:secondary.update).toggle(),toggleAll:()=>true}}, toast(){}, hudEl:{hidden:false}, stack:modalStack, document:doc,
  addEventListener:(...args)=>dispatcher.addEventListener(...args), performance:{now:()=>1000} });
vm.runInContext(source.slice(source.indexOf('function objectiveShortcut('),source.indexOf('let padOn = false,')),ctx);
const press = (code='KeyL',fields={}) => {
  const e = new Event('keydown',{cancelable:true});
  Object.assign(e,{code,...fields}); dispatcher.dispatchEvent(e); return e.defaultPrevented;
};
primary.update(objective); primary.close.onclick(); secondary.update(job);
check(primary,false); check(secondary,true);
assert.equal(press(),true); check(secondary,false); check(primary,false);
secondary.update({...job,text:'Speak to the broker'}); check(secondary,false);
assert.equal(press(),true); check(secondary,true); expire(); check(secondary,true); check(primary,false);
for(const flags of [{repeat:true},{ctrlKey:true},{metaKey:true},{altKey:true},{shiftKey:true},{isComposing:true}]){
  assert.equal(press('KeyL',flags),false); check(secondary,true);
}
assert.equal(press('KeyM'),false); check(secondary,true);
// Desktop canvas pointer capture does not prevent a normal key event.
assert.equal(press('KeyY'),true); check(primary,true); check(secondary,true);
primary.update({...objective,text:'Return to the dock',sub:'1 / 2'}); check(primary,true);
expire(); check(primary,true);
assert.equal(press('KeyY'),true); check(primary,false); check(secondary,true);
primary.update({...objective,text:'Return to the dock',sub:'2 / 2'}); check(primary,false);
for(const flags of [{repeat:true},{ctrlKey:true},{metaKey:true},{altKey:true},{shiftKey:true},{isComposing:true}]) {
  assert.equal(press('KeyY',flags),false); check(primary,false); check(secondary,true);
}
doc.activeElement={isContentEditable:true}; assert.equal(press(),false); assert.equal(press('KeyY'),false); check(primary,false); check(secondary,true);
doc.activeElement={closest:()=>true}; assert.equal(press(),false); doc.activeElement=null;
for(const [key,value] of [['frozen',true],['crossing',true],['skip',true],['mode','title']]){
  const prior=state[key]; state[key]=value; assert.equal(press(),false); check(secondary,true); state[key]=prior;
}
state.player.alive=false; assert.equal(press(),false); state.player.alive=true;
ctx.hudEl.hidden=true; assert.equal(press(),false); ctx.hudEl.hidden=false;
coarse.matches=true; assert.equal(press(),false); assert.equal(press('KeyY'),false); coarse.matches=false;
let modalL=0;
modalStack.push({kind:'map',t0:0,key:e=>{if(e.code==='KeyL'){modalL++;return true;}return false;}});
press(); assert.equal(modalL,1); check(secondary,true); press('KeyY'); check(primary,false); modalStack.pop();
secondary.update(null); check(secondary,false,false); assert.equal(press(),false);
secondary.update(job); check(secondary,true);
state.mode='fly'; assert.equal(press(),true); check(secondary,false);
state.mode='drive'; assert.equal(press(),true); check(secondary,true);
assert.deepEqual(job,{title:'Job',text:'Meet the broker'}); assert.equal(JSON.stringify(objective),original);
assert.match(source,/\['L', 'Show or hide side objective'\]/);
assert.match(source,/\['Y', 'Show or hide mission objective'\]/);
primary.update(null); assert.equal(press('KeyY'),false);
primary.update(objective); check(primary,false);
assert.equal(press('KeyY'),true); check(primary,true); check(secondary,true);
console.log('ok    actual registered desktop L dispatch toggles only existing side-card, ignores invalid input, and delegates modal map L unchanged');
