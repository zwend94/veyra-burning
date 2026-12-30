// Things that wait for you at home (docs/design/gameplay-depth): notes and parcels from people your deeds touched,
// including what became of a warrant after you closed it. Each is claimed once (commerce's granted record). What a choice
// earned waits even if a later choice differs; nothing costs upkeep. A district parcel waits while the district is free. Tests: tests/table.mjs.
import { G } from './core.js';
import { grant } from './commerce.js';
import { deeds, recorded } from './deeds.js';

const rows = [];
// { id: deed id, from, note, reward?, when?: value of the recorded deed }
export function registerTableItem(r) { if (r?.id && r.from && r.note) rows.push(r); }
export const tableItems = () => rows.slice();
// talking somebody in and paying them out leave the same parcel, so they share one claim
const key = r => `table.${r.id}${r.when ? '.' + (r.when === 'pay' ? 'talk' : r.when) : ''}`;

export function waiting(flags = G.flags) {
  const done = new Set(deeds(flags).map(d => d.id)), seen = new Set();
  return rows.filter(r => {
    const k = key(r), earned = r.when ? !!recorded(`got.${r.id}.${r.when}`, flags) : done.has(r.id);
    if (!earned || flags.granted?.[k] || seen.has(k)) return false;
    seen.add(k); return true;
  }).map(r => ({ ...r, key: key(r) }));
}
export function claim(k) {
  const r = waiting().find(q => q.key === k);
  if (!r) return { ok: false, why: 'Nothing there' };
  return grant(r.reward || {}, r.key);
}

const T = (id, from, note, reward, when) => registerTableItem({ id, from, note, reward, when });
T('freed.halden', 'The bakery', 'Still warm when it was left. No levy on it, the note says, underlined.', { items: [['steam_bun', 3]] });
T('freed.glass', 'Pim', 'First pot after the checkpoint came down. Eat it before it sets.', { items: [['noodle_bowl', 2]] });
T('held.halden', 'The late shift', 'You stood in our street. We had a collection.', { credits: 200 });
T('enc.wallet', 'A grateful owner', 'My rent was in there. All of it.', { credits: 90 }, 'returned');
T('enc.informer', 'A neighbour', 'My name was on that list. I have no other way to say it.', { items: [['medkit', 2]] }, 'kindling');
T('enc.toll', 'The family on the gangway', 'We made these. They are better than they look.', { items: [['steam_bun', 2]] }, 'paid');
T('crisis.cough', 'A patient at Sable\'s', 'I am told you carried it. I am up and walking.', { items: [['stim', 2]] });
T('crisis.blight', 'Marsh', 'First cutting from the new beds. It is yours.', { items: [['botanicals', 2]] });

// What became of each warrant target, by how it ended: district, name, then forced, talked or paid out, bribed
const W = (place, name, force, quiet, bribed, gift) => {
  T('warrant.' + place, name, force, undefined, 'force');
  T('warrant.' + place, name, quiet, gift, 'talk');
  T('warrant.' + place, name, quiet, gift, 'pay');
  T('warrant.' + place, name, bribed, undefined, 'bribe');
};
W('halden', 'Dapper Sool', 'My hand still hurts. My stamps are worse for it.', 'I do signs now. Legal ones. Take these, I had spares.', 'I raised my prices to cover you. No hard feelings.', { items: [['steam_bun', 2]] });
W('glass', 'Rivet Annagh', 'You broke the engine. All four owners are furious with you too.', 'I fix engines now, one owner each. A part for your trouble.', 'I have sold a fifth share. You paid for none of it.', { items: [['circuit', 1]] });
W('canopy', 'Pennyweight Orlo', 'The garden taps are mine no longer. I water your boot prints.', 'I mind the mains for the growers. Cuttings, from them and me.', 'Water is up again. You drink it too.', { items: [['botanicals', 2]] });
W('foundry', 'Marrow Kell', 'The crew got their wages and my teeth.', 'I pay the crew back weekly. They send you this.', 'I spent it. You helped.', { credits: 120 });
W('anchorage', 'Ilsabet Crane', 'Your manners need work. So does my collarbone.', 'I ship under other people\'s names with their permission now. A sample.', 'We could have been partners. You only took a fee.', { credits: 150 });
W('sump', 'Tam Ferrule', 'Somebody else collects now. He is worse.', 'I tore up the book. Some of it. Here is what one man did not owe.', 'You and I are both collectors, then.', { credits: 160 });
W('pier', 'Vey Harrowgate', 'I will remember the uniform you tore.', 'I gave the payroll back. They let me keep this.', 'An officer knows another officer\'s price.', { items: [['stim', 2]] });
W('keelside', 'Gault Nine-Keys', 'Locks I remember. Faces too.', 'I fit locks now. Yours is free.', 'I kept a key to remember you by. Not yours. Probably.', { items: [['repair_kit', 1]] });
W('collegium', 'Mother Quench', 'My bottles. My beautiful bottles.', 'I sell real medgel. Appalling margin. One for you.', 'Nobody has complained twice. You did not complain once.', { items: [['medkit', 1]] });
