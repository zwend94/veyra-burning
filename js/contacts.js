// The contacts screen: who the player knows, what a gift or a favor would do, and what the friendship is worth. Rules: bonds.js.
import * as Rel from './relations.js';
import { tutorialExercises } from './tutorial-exercises.js';
import { bondOf, BONDS, courier, giftList, give, giftsGiven, favor, askFavor, perkText, rankWith } from './bonds.js';
import { merchant } from './merchants.js';
import { callFrom, answer, settled } from './calls.js';

export function openContacts(onClose) {
  // the character screen that asked for this has to close first
  setTimeout(async () => board(await import('./sheet.js'), (await import('./audio.js')).audio, (await import('./core.js')).G, onClose));
}
export const known = () => Rel.knownContacts().filter(c => bondOf(c.id));
const WORDS = t => (t > 5 ? 'They would love this' : t > 1 ? 'They would like this' : t > 0 ? 'A polite thank you' : 'They would not like this');

function board({ $, button, openSheet }, audio, G, onClose) {
  const list = known(), worlds = [...new Set(BONDS.map(b => b.world))].filter(w => list.some(c => c.world === w));
  let who = null, said = '';
  const sh = openSheet({ title: 'People you know', tabs: Object.fromEntries(worlds.map(w => [w, w])), show: () => { who = null; said = ''; draw(); }, onClose: () => { G.api?.refresh?.(); G.api?.save?.(); onClose?.(); } });
  if (!sh) return;
  // Contacts has no .main wrapper: keep its own scroll container even on
  // narrow touch layouts where the common sheet delegates scrolling to .main.
  const body = $('div', 'body', sh.box); body.style.flex = '1'; body.style.overflowY = 'auto';
  const done = (r, text) => { audio.sfx(r.ok ? 'win' : 'deny'); said = r.ok ? text : r.why; if (r.ok) { G.api?.refresh?.(); G.api?.save?.(); } draw(); };
  const standing = c => `${Rel.STAGE_NAME[c.stage]}, ${c.value > 0 ? '+' : ''}${c.value}`;
  function draw() {
    sh.redraw(body, () => {
      const people = known();
      sh.sub.textContent = people.length ? 'Friends share prices, favors and a small lasting benefit' : 'Nobody yet';
      if (!people.length) { $('p', '', body, 'Talk to people, take their work, and they will start to appear here.'); return; }
      if (said) { const p = $('p', 'note', body, said); p.setAttribute('role', 'status'); }
      if (who) return one(people.find(c => c.id === who));
      const grid = $('div', 'list', body);
      for (const c of people.filter(c => c.world === sh.tab)) {
        const card = $('div', 'card' + (rankWith(c.id) >= 2 ? ' on' : ''), grid), head = $('b', '', card); $('span', '', head, c.name); $('span', '', head, standing(c));
        const f = favor(c.id); if (callFrom(c.id)) $('small', 'call', card, 'Is asking something of you'); $('small', '', card, f?.ok ? 'Has a favor ready for you' : f?.why && rankWith(c.id) >= 2 ? f.why : rankWith(c.id) >= 2 ? `Benefit: ${perkText(c.id)}` : 'A gift is a good beginning');
        button(card, 'Open', 'btn small', 'who-' + c.id, () => { who = c.id; said = ''; draw(); });
      }
    });
  }
  function one(c) {
    const b = bondOf(c.id), rank = rankWith(c.id), f = favor(c.id), fee = courier(c.id);
    const top = $('div', 'card' + (rank >= 2 ? ' on' : ''), body), head = $('b', '', top); $('span', '', head, c.name); $('span', '', head, standing(c));
    $('small', '', top, `${rank >= 3 ? 'Benefit, doubled for a confidant' : rank === 2 ? 'Benefit' : 'As a friend'}: ${perkText(c.id)}`);
    const shops = b.shops.map(id => merchant(id)?.name).filter(Boolean); if (shops.length) $('small', '', top, `${rank ? 'Better prices' : 'Friends pay less'} at ${shops.join(' and ')}`);
    if (b.kept) { const m = merchant(b.kept[0]); if (m) $('small', '', top, `${m.name} keeps something back for friends`); }
    if (f) { const k = button(top, f.name, 'btn small', 'favor', () => { const r = askFavor(c.id); done(r, r.line); }); k.disabled = !f.ok; if (!f.ok) $('small', '', top, f.why); }
    const after = settled(c.id); if (after) $('small', 'call after', top, after);
    const call = callFrom(c.id);
    if (call) {
      $('p', 'note call', top, call.ask);
      const shown = { key: call.key, flags: G.flags };
      const give = button(top, `Bring ${call.n} ${call.name} (you hold ${call.have})`, 'btn small', 'call-give', () => { const r = answer(c.id, 'give', shown); done(r, r.line); }); give.disabled = !call.canGive;
      const own = button(top, `${call.own.t} [${call.ownWhy}]`, 'btn small', 'call-own', () => { const r = answer(c.id, 'own', shown); done(r, r.line); }); own.disabled = !call.canOwn;
    }
    button(top, 'Back to everyone', 'btn small', 'back', () => { who = null; said = ''; draw(); });
    const gifts = giftList(c.id);
    $('p', 'note', body, gifts.length ? `Give something from your pack. Each kind of gift counts once${fee ? `, and the courier from here takes ${fee} cr` : ''}. ${giftsGiven(c.id)} given so far.` : 'Nothing in your pack that would do as a gift.');
    const grid = $('div', 'list', body);
    for (const g of gifts) {
      const card = $('div', 'card', grid), h = $('b', '', card); $('span', '', h, g.name); if (g.have > 1) $('span', '', h, 'x' + g.have);
      $('small', '', card, g.had ? 'They have had one from you' : WORDS(g.taste));
      if (!g.had) button(card, 'Give', 'btn small', 'give-' + g.id, () => { const r = give(c.id, g.ref); if(!G.prologueActive&&r.ok&&r.n>0)tutorialExercises.observe(G.flags,'gift',r); done(r, r.ok ? `${r.line} (${r.n >= 0 ? '+' : ''}${r.n})` : ''); });
    }
  }
  sh.start();
}
