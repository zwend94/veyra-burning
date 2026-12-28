// Deterministic presentation test, not a browser or gameplay playthrough.
const fs = require('fs'), vm = require('vm'), assert = require('assert/strict');
const source = fs.readFileSync(require('path').join(__dirname, '../js/ui.js'), 'utf8');
const controls = [], timers = new Map(); let serial = 0;
const element = () => ({ hidden: false, attrs: {}, events: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.events[k] = f; } });
const coarse={matches:false};
const ctx = vm.createContext({coarse, $(){return element();}, txt(e,v){e.textContent=v;}, CustomEvent: class {constructor(type,o){this.type=type; this.detail=o.detail;}},
  button(parent, label, cls, onclick) { const e = Object.assign(element(), { label, onclick }); controls.push(e); return e; },
  show(e, on) { e.hidden = !on; },
  setTimeout(f, ms) { assert.equal(ms, 6500); timers.set(++serial, f); return serial; },
  clearTimeout(id) { timers.delete(id); },
});
const factory = vm.runInContext(source.slice(source.indexOf('function objectiveTracker('), source.indexOf('function buildHud()')) + '\nobjectiveTracker;', ctx);
const owner={insertBefore(){}, listeners:[], addEventListener(k,f){this.listeners.push(f);}, dispatchEvent(e){this.listeners.forEach(f=>f(e));}};
const panel = element(), update = factory(owner, panel, 'Mission');
const [restore, close] = controls, objective = { title: 'Delivery', text: 'Land at the dock', sub: '1 / 3' };
const original = JSON.stringify(objective);
update(objective); assert.equal(panel.hidden, false); assert.equal(restore.hidden, true);
close.onclick(); assert.equal(panel.hidden, true); assert.equal(restore.hidden, false);
update({ ...objective, sub: '2 / 3' }); assert.equal(panel.hidden, true); assert.equal(timers.size, 0);
restore.onclick(); assert.equal(panel.hidden, false); assert.equal(restore.attrs['aria-expanded'], 'true');
[...timers.values()][0](); assert.equal(panel.hidden, true);
update({ ...objective, text: 'Talk to the recipient' }); assert.equal(panel.hidden, false);
assert.equal(JSON.stringify(objective), original);
let stopped = false; panel.events.touchstart({ stopPropagation() { stopped = true; } }); assert.equal(stopped, true);
update(null); assert.equal(panel.hidden, true); assert.equal(restore.hidden, true); assert.equal(timers.size, 0);
coarse.matches=true;
const offset=controls.length;const mobile=element(), other=element(), phone=factory(owner,mobile,'Mission'), side=factory(owner,other,'Side objective');
phone(objective);side({title:'Job',text:'Meet the broker'});
assert.equal(mobile.hidden,true);assert.equal(other.hidden,true);
controls[offset].onclick();assert.equal(mobile.hidden,false);assert.equal(other.hidden,true);
controls[offset+2].onclick();assert.equal(mobile.hidden,true);assert.equal(other.hidden,false);
console.log('ok    objective dismissal, restoration, expiry, meaningful updates and input isolation (presentation only)');
