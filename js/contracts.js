// Daily and weekly contracts, drawn from the UTC date so every player gets the same ones.
// They count the journal's own statistics from a baseline taken when the period is first seen; state is G.flags.contracts.
// The logic is pure and runs in Node (tests/contracts.mjs); the screen loads the interface only when opened.
import { G, rng, hash2 } from './core.js';
import { addItem, itemFits, def } from './rpg.js';

const DAY = 864e5;
export const dayKey = (now = Date.now()) => Math.floor(now / DAY);
// weeks turn over on Monday; day 0 was a Thursday
export const weekKey = day => Math.floor((day + 3) / 7);

// stat, daily targets, weekly targets, wording. Only counters that never run out and need no story flag.
const KINDS = [
  ['footKills', [8, 12, 16], [60, 80, 100], n => `Down ${n} enemies on foot`],
  ['shipKills', [4, 6, 8], [30, 40, 50], n => `Destroy ${n} ships`],
  ['walked', [800, 1200, 1800], [6000, 8000, 10000], n => `Walk ${n / 1000} km`],
  ['flown', [8000, 12000, 18000], [60000, 90000, 120000], n => `Fly ${n / 1000} km`],
  ['jobs', [2, 3, 4], [10, 12, 15], n => `Finish ${n} jobs`],
  ['earned', [800, 1200, 2000], [8000, 10000, 14000], n => `Earn ${n} credits`],
  ['races', [1, 1, 2], [3, 4, 5], n => (n > 1 ? `Win ${n} races` : 'Win a race')],
];
const PAY = { day: [150, 200, 260], week: [1200, 1500, 1800] };
const ITEM = { day: ['medkit', 'stim', 'focus_tonic', 'shield_cell', 'repair_kit', 'cool_gel', 'pulse_cell'], week: ['stim', 'repair_kit', 'shield_cell'] };
export const COUNT = { day: 3, week: 1 };

export function contractsFor(kind, key) {
  const r = rng(hash2(key, kind === 'week' ? 7 : 1)), pool = KINDS.slice();
  return Array.from({ length: COUNT[kind] }, () => {
    const [stat, daily, weekly, say] = pool.splice(Math.floor(r() * pool.length), 1)[0], tier = Math.floor(r() * 3);
    const need = (kind === 'week' ? weekly : daily)[tier];
    return { stat, need, title: say(need), credits: PAY[kind][tier], item: ITEM[kind][Math.floor(r() * ITEM[kind].length)] };
  });
}

// ---------------------------------------------------------------- state
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const statNow = k => { const v = G.journal?.stats?.[k]; return Number.isFinite(v) ? v : 0; };
// One period's record. A key from the past starts afresh; one from the future stands, so a clock set back pays nothing twice.
function period(old, kind, key) {
  const keep = plain(old) && Number.isInteger(old.k) && old.k >= key, k = keep ? old.k : key;
  const base = {}, was = keep && plain(old.base) ? old.base : {};
  for (const c of contractsFor(kind, k)) base[c.stat] = Number.isFinite(was[c.stat]) && was[c.stat] >= 0 ? was[c.stat] : statNow(c.stat);
  const got = keep && Array.isArray(old.got) ? [...new Set(old.got.filter(i => Number.isInteger(i) && i >= 0 && i < COUNT[kind]))] : [];
  return { k, base, got };
}
// Call often enough that a period's baseline is taken early (every second or so is plenty)
export function syncContracts(now = Date.now(), flags = G.flags) {
  const s = plain(flags.contracts) ? flags.contracts : {}, day = dayKey(now);
  return (flags.contracts = { d: period(s.d, 'day', day), w: period(s.w, 'week', weekKey(day)) });
}
export function contracts(now = Date.now(), flags = G.flags) {
  return contractRows(syncContracts(now, flags), now);
}
// Same rollback-safe projection as the open contract screen, without syncing any saved period.
export function previewContracts(now = Date.now(), flags = G.flags) {
  const s = plain(flags.contracts) ? flags.contracts : {}, day = dayKey(now);
  return contractRows({ d: period(s.d, 'day', day), w: period(s.w, 'week', weekKey(day)) }, now);
}
function contractRows(s, now) {
  return ['day', 'week'].flatMap(kind => {
    const p = s[kind[0]], end = kind === 'day' ? (p.k + 1) * DAY : ((p.k + 1) * 7 - 3) * DAY;
    return contractsFor(kind, p.k).map((c, i) => {
      const have = Math.min(c.need, Math.max(0, Math.floor(statNow(c.stat) - p.base[c.stat])));
      return { ...c, kind, i, have, done: have >= c.need, claimed: p.got.includes(i), left: Math.max(0, end - now) };
    });
  });
}
// Pays credits and the item once; a full pack leaves the claim waiting
export function claim(kind, i, now = Date.now(), flags = G.flags) {
  const c = contracts(now, flags).find(q => q.kind === kind && q.i === i);
  if (!c) return { ok: false, why: 'No such contract' };
  if (c.claimed) return { ok: false, why: 'Already paid' };
  if (!c.done) return { ok: false, why: 'Not finished' };
  if (!itemFits(c.item) || addItem(c.item, 1) !== 1) return { ok: false, why: 'Pack full. Make room first.' };
  G.credits += c.credits; flags.contracts[kind[0]].got.push(i);
  return { ok: true, credits: c.credits, item: c.item };
}

// ---------------------------------------------------------------- the screen
const until = ms => { const h = Math.floor(ms / 36e5); return h >= 48 ? `${Math.floor(h / 24)} days` : h >= 1 ? `${h} h` : `${Math.max(1, Math.ceil(ms / 6e4))} min`; };
export function openContracts() {
  // a dialogue that asked for this has to close first
  setTimeout(async () => board(await import('./sheet.js'), (await import('./audio.js')).audio, (await import('./local-work.js')).WORK, await import('./work-boards.js')));
}
function board({ $, button, openSheet }, audio, WORK, boards) {
  const sh = openSheet({ title: 'Contracts', show: () => draw(), onClose: () => G.api?.save?.() });
  if (!sh) return;
  const body = $('div', 'body', sh.box); body.style.flex = '1';
  function draw(said) {
    sh.redraw(body, () => {
      const list = contracts();
      sh.sub.textContent = 'Same work for everyone in Veyra. Days turn over at midnight UTC.';
      if (said) $('p', 'note', body, said);
      for (const c of list) {
        const card = $('div', 'card' + (c.done && !c.claimed ? ' on' : ''), body), head = $('b', '', card);
        $('span', '', head, c.title); $('span', '', head, c.claimed ? 'Paid' : `${c.have} of ${c.need}`);
        $('small', '', card, `${c.kind === 'week' ? 'This week' : 'Today'}, ${until(c.left)} left. Pays ${c.credits} cr and ${def(c.item)?.name || c.item}.`);
        if (c.claimed) continue;
        const b = button(card, 'Collect', 'btn small', `${c.kind}-${c.i}`, () => {
          const r = claim(c.kind, c.i); audio.sfx(r.ok ? 'win' : 'deny'); if (r.ok) G.api?.save?.();
          draw(r.ok ? 'Paid. The broker looks faintly surprised.' : r.why);
        });
        b.disabled = !c.done;
      }
      $('h3', '', body, 'Local work');
      for (const w of WORK) {
        const card = $('div', 'card', body), head = $('b', '', card); $('span', '', head, w.name); $('span', '', head, w.world); $('small', '', card, `${w.say()} Starts at ${w.where}.`);
        if (boards.workHere(w.id)) button(card, 'Mark it', 'btn small', 'mark-' + w.id, () => { boards.markWork(w.id); audio.sfx('ui'); draw(`Marked: ${w.name.toLowerCase()}.`); });
      }
    });
  }
  sh.start();
}
