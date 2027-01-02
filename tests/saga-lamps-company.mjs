// Book VII's existing rescue reads a completed Book VI record, without
// granting equipment, changing rewards, or writing new save-facing fields.
import assert from 'node:assert/strict';
import { imp } from './node-dom.mjs';
const { default: book, evenhandRelief } = await imp('saga-lamps.js');
const { BOOK } = await imp('saga-books.js');
const { upgrade } = await imp('saves.js'), { VEH } = await imp('ships.js');
const stub = () => () => {};
const given = 'Undermist Post Courier';
const cases = [
  [undefined, null, 28, 280, null, null],
  [{ done:3,picks:{ending:'given'} }, null, 28, 280, null, null],
  [{ done:4,picks:{ending:'invalid'} }, null, 28, 280, null, null],
  [{ done:4,picks:{ending:'given'} }, given, 28, 280, /volunteered/, /post courier/],
  [{ done:4,picks:{ending:'taught'} }, null, 28, 400, /spare shield bank/, /spare shield bank/],
  [{ done:4,picks:{ending:'voted'} }, null, 34, 280, /signed|signature/, /separately signed lane marks/],
];
for (const [company, ally, speed, shield, brief, launch] of cases) {
  const flags = company ? { saga:{ v:1,books:{company},heard:[] } } : {};
  const before = JSON.stringify(flags), config = evenhandRelief(flags);
  const k = { G:{flags}, at:stub,sky:stub,talkCity:(_n,_t,run)=>({run}),flyTo:stub,quiet:stub,gather:stub,person:stub,doc:stub,thing:stub,escort:(_t,o)=>o };
  let pages, called = 0;
  k.speak=(rows,next)=>{pages=rows;next();};
  const steps=book(k).chapters[0]();
  assert.equal(steps.length,BOOK.lamps.chapters[0].steps);
  steps[0].run(()=>called++);
  assert.equal(called,1);
  if(brief) assert.match(pages.at(-1)[1],brief); else assert.equal(pages.length,4);
  const e=steps[3];
  assert.equal(e.ship.type,'freighter');assert.equal(e.ship.name,'Deck four boats');assert.equal(e.ship.hull,1500);
  assert.equal(e.speed,speed);assert.equal(e.ship.shield,shield);
  assert.deepEqual(e.allies || [],ally ? [['stiletto',1,ally]] : []);
  assert.deepEqual(e.waves.map(w=>w[1]),[[['scrapper',3,'Salvor']]]);
  assert.match(e.radio.start[1],/^Boats away\. I am counting heads on each one\./);
  if(launch) assert.match(e.radio.start[1],launch);else assert.equal(e.radio.start[1],'Boats away. I am counting heads on each one.');
  assert.equal(config?.ally ?? null,ally);
  const restored=upgrade({v:2,story:1,flags:JSON.parse(before)},VEH).flags;
  assert.deepEqual(evenhandRelief(restored),config,'Format-2 restores the same encounter projection');
  assert.equal(JSON.stringify(flags),before,'projection, dialogue and geometry parameters do not mutate a receipt');
}
console.log('PASS Book VII rescue reads only completed Book VI: named voluntary courier, temporary shield bank, marked faster route; old/incomplete/invalid records unchanged, existing chapter length and enemies preserved, Format-2 stable');
