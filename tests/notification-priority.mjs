import assert from 'node:assert/strict';
import { notificationLane, notificationDuration } from '../js/notifications.js';
for(const priority of ['routine','ambient','inventory','credits','xp','relationship','unknown',undefined]){
  assert.equal(notificationLane(priority,true),'feed');
  assert.equal(notificationLane(priority,false),'center');
}
for(const priority of ['mission-assigned','mission-completed','mission-failed','narrative','critical']){
  assert.equal(notificationLane(priority,true),'center');
}
for(const text of ['Second Helping impounded','XP\ncredit\nitems\nrelations']){
  assert.ok(notificationDuration(text,true)>=3000&&notificationDuration(text,true)+400<=5000);
}
assert.equal(notificationDuration('a\nb\nc',false),5000);
console.log('ok notification semantic routing and bounded mobile expiry');
