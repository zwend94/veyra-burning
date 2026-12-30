// The human side of a market event (docs/design/gameplay-depth): somebody needs the goods more than the best buyer does.
// Sell high as before, or hand a load over at cost, once per kind of event. Selling stays the ordinary trade; nothing
// here is required. The choice is kept as a deed (flags.deeds) and the helped counter remembers it in its prices.
import { G } from './core.js';
import * as E from './economy.js';
import * as R from './rpg.js';
import { record, recorded, registerDeeds } from './deeds.js';
import { priceHooks } from './commerce.js';

const table = [];
// { event, at: merchant id, good, n, ask, thanks, stands, title, counter, street, world, place }
export function registerCrisis(c) { if (c && !table.some(q => q.event === c.event)) table.push({ world: 'veyra', ...c }); }
export const crises = () => table.slice();

const done = (c, flags) => !!recorded('crisis.' + c.event, flags);
const have = id => (Object.hasOwn(G.cargo || {}, id) ? G.cargo[id] : 0);
// what this counter is asking for right now
export function openCrises(mid, flags = G.flags) {
  const on = new Set(E.active(flags).map(e => e.id));
  return table.filter(c => c.at === mid && on.has(c.event) && !done(c, flags)).map(c => ({ ...c, pay: E.GOODS[c.good].base * c.n, have: have(c.good) }));
}
export function relieve(mid, event) {
  const c = openCrises(mid).find(q => q.event === event);
  if (!c) return { ok: false, why: 'Nobody here is asking for that now' };
  if (c.have < c.n) return { ok: false, why: `Needs ${c.n} ${E.GOODS[c.good].name} in the hold` };
  if (!(G.cargo[c.good] -= c.n)) delete G.cargo[c.good];
  G.credits += c.pay;
  record('crisis.' + event, 'relieved', c.place);
  for (const [f, n] of c.stands) R.addStanding(f, n);
  return { ok: true, total: c.pay, text: c.thanks };
}

registerDeeds(flags => table.filter(c => done(c, flags)).map(c => ({ id: 'crisis.' + c.event, world: c.world, place: c.place, rank: 3, title: c.title, counter: c.counter, street: c.street })));
priceHooks.push(m => (table.some(c => c.at === m.id && done(c, G.flags)) ? .96 : 1));

const C = (event, at, place, good, n, ask, thanks, stands, title, counter, street) => registerCrisis({ event, at, place, good, n, ask, thanks, stands, title, counter, street });
C('blight', 'marsh', 'canopy', 'saltroot', 6, 'The blight took my beds. I have patients who eat what I grow.', 'Six sacks. Nobody on the ward goes without this week.', [['traders', 4]],
  'You fed the Glasshouse through the blight.', 'You brought saltroot at cost when I could not have paid more.', 'We ate from the Glasshouse when the beds failed. That was your cargo.');
C('strike', 'odessa', 'halden', 'coolant', 4, 'Stokers are out and the block heating loop is cooking. I can run it on what you carry.', 'That keeps the loop under the red. The neighbours will sleep.', [['kindling', 4]],
  'You kept a block\'s heating loop running through the strike.', 'The loop held because of your coolant. So does your discount.', 'Our pipes did not burst. Odessa says thank you, loudly.');
C('picket', 'brannik', 'halden', 'saltroot', 5, 'Picket up top, nothing comes down, and I have a late shift to feed.', 'The pot is on. Tonight nobody pays extra and nobody goes hungry.', [['kindling', 3], ['dominion', -2]],
  'You fed the late shift while the picket sat overhead.', 'You got food past the picket and did not gouge me for it.', 'Brannik\'s stayed open the whole picket. I know how.');
C('kilns', 'sable', 'halden', 'lumen', 3, 'Glass is cheap and my clinic windows are boards. Sell me some before it is a doorstop.', 'Daylight in the sick room. It does more than you would think.', [['syndicate', 3]],
  'You glazed the Sable Clinic windows.', 'There is daylight in the back room now. Your doing.', 'The clinic has windows again.');
C('drive', 'sable', 'halden', 'medgel', 3, 'Inspectors are seizing dressings at the gate. What is already in your hold, I can use.', 'Into the floor safe with it. You were never here.', [['syndicate', 4], ['dominion', -2]],
  'You got dressings to the clinic during an inspection drive.', 'The inspectors found nothing. The patients found you very useful.', 'My brother got a dressing when there were none to be had.');
C('lanterns', 'pim', 'glass', 'lumen', 2, 'Lantern Week, and I cannot afford a single pane for the stall front.', 'Look at it shine. Come by after dark, the first bowl is on me.', [['traders', 3]],
  'You lit a noodle stall for Lantern Week.', 'My stall was the brightest on the row. First customers in a month.', 'Pim\'s had lanterns after all.');
C('cough', 'sable', 'halden', 'medgel', 4, 'The cough has reached my beds and the price of medgel has left the planet.', 'Four units at cost. Some of them will walk out of here because of it.', [['syndicate', 4], ['kindling', 2]],
  'You brought medgel at cost through the Undercroft cough.', 'They recovered. I told them who carried it.', 'The cough went through our stair. Sable had medgel, from you.');
C('spill', 'quill', 'halden', 'coolant', 3, 'Spilled coolant is cheap today. My forge is not fussy about where it came from.', 'She sings again. I will not forget who did not mark it up.', [['traders', 3]],
  'You kept Quill\'s forge cool from a barge spill.', 'Forge is running. Your coolant, your price.', 'Quill is taking repairs again.');
