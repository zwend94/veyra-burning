// Verify the touch harness translates the keyboard vocabulary into actual visible
// touch controls. It must not silently discard Escape/KeyP in the prologue test.
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const calls = [];
const menu = {
  offsetParent: {},
  getBoundingClientRect: () => ({ left: 10, top: 10, width: 40, height: 40 }),
  contains: el => el === menu,
  dispatchEvent: e => calls.push([e.type, e.changedTouches[0].clientX, e.changedTouches[0].clientY])
};
const B = {};
const document = {
  querySelector: selector => { assert.equal(selector,'.tb[data-act="menu"]'); return menu; },
  elementFromPoint: () => menu
};
runInNewContext(readFileSync(join(__dirname,'touchbot.js'),'utf8'), {
  window: { B }, document, Event, VB: { ui: { isOpen: () => false } }
});
for (const key of ['Escape','KeyP']) B.tap(key);
assert.deepEqual(calls, [['touchstart',30,30],['touchend',30,30],['touchstart',30,30],['touchend',30,30]]);
assert.equal(B.used.menu,2);
console.log('touch harness translates both Pause keys through visible touch menu');
