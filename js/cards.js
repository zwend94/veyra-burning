// Undertow: a two-player bluffing game played against named locals for credits.
// The rules and the opponents are pure and seeded (tests/cards.mjs); the screen at the bottom loads the interface only when opened.
//
// 28 cards, four each of 1 to 7; ten dealt to each side. Each tide one side calls: a card face down, named Shallow (1-4) or
// Deep (4-7), truthfully or not. The other doubts it (whoever was right takes 2) or answers with a card (higher takes 1; but if
// the two total 10 or more the undertow takes it and lower wins). A level tide adds a point to the next. Eight tides, then
// extra ones while the score is level and both hands hold cards.
import { G, rng, clamp } from './core.js';

export const STAKES = [25, 100, 250];
export const HAND = 10, TIDES = 8, UNDERTOW = 10;
export const RANKS = [1, 2, 3, 4, 5, 6, 7], COPIES = 4;
export const CLAIMS = { shallow: 'Shallow', deep: 'Deep' };
export const truthful = (v, claim) => (claim === 'deep' ? v >= 4 : v <= 4);
// 1 if a beats b, -1 if it loses, 0 if level
export const beats = (a, b) => (a === b ? 0 : (a > b ? 1 : -1) * (a + b >= UNDERTOW ? -1 : 1));

// ---------------------------------------------------------------- the game
export function newGame(seed, first) {
  const r = rng(seed), deck = RANKS.flatMap(v => Array(COPIES).fill(v));
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const hand = from => deck.slice(from, from + HAND).sort((a, b) => a - b);
  return {
    hands: [hand(0), hand(HAND)], score: [0, 0], tide: 0, caller: first ?? (r() < .5 ? 0 : 1), phase: 'call', claim: null, down: null, swell: 0,
    seen: [], last: null, winner: null,
    // what each side has shown of itself: lies among revealed calls, doubts among answers
    habits: [0, 1].map(() => ({ calls: 0, lies: 0, answers: 0, doubts: 0 })),
  };
}
export const turn = s => (s.phase === 'call' ? s.caller : s.phase === 'answer' ? 1 - s.caller : null);
export function legalMoves(s) {
  const who = turn(s); if (who === null) return [];
  const cards = s.hands[who].map((_, i) => i);
  if (s.phase === 'call') return cards.flatMap(card => Object.keys(CLAIMS).map(claim => ({ type: 'call', card, claim })));
  return [{ type: 'doubt' }, ...cards.map(card => ({ type: 'play', card }))];
}
export const isLegal = (s, m) => !!m && legalMoves(s).some(q => q.type === m.type && q.card === m.card && q.claim === m.claim);
// Applies a legal move to s and returns true; an illegal one changes nothing
export function play(s, m) {
  if (!isLegal(s, m)) return false;
  const who = turn(s);
  if (m.type === 'call') { s.down = s.hands[who].splice(m.card, 1)[0]; s.claim = m.claim; s.phase = 'answer'; return true; }
  const card = s.down, lied = !truthful(card, s.claim), caller = s.caller;
  let reply = null, winner = null, pts = 0;
  s.habits[who].answers++; s.habits[caller].calls++; if (lied) s.habits[caller].lies++;
  s.seen.push(card);
  if (m.type === 'doubt') { s.habits[who].doubts++; winner = lied ? who : caller; pts = 2 + s.swell; }
  else {
    reply = s.hands[who].splice(m.card, 1)[0]; s.seen.push(reply);
    const w = beats(card, reply); if (w) { winner = w > 0 ? caller : who; pts = 1 + s.swell; }
  }
  if (winner === null) s.swell++; else { s.score[winner] += pts; s.swell = 0; }
  s.last = { caller, card, claim: s.claim, lied, doubted: m.type === 'doubt', reply, winner, pts };
  s.tide++; s.down = s.claim = null; s.caller = 1 - caller; s.phase = 'call';
  const level = s.score[0] === s.score[1];
  // every tide takes a card from its caller and no hand can empty before the eighth, so this always comes
  if (s.tide >= TIDES && (!level || s.hands.some(h => !h.length))) {
    s.phase = 'over'; s.winner = level ? null : s.score[0] > s.score[1] ? 0 : 1;
  }
  return true;
}
// What side `who` may know: never the other hand or the face-down card
export const view = (s, who) => ({
  who, hand: [...s.hands[who]], score: [...s.score], swell: s.swell, tide: s.tide, phase: s.phase, claim: s.claim,
  seen: [...s.seen], foe: { ...s.habits[1 - who] },
});

// ---------------------------------------------------------------- opponents
// liar: taste for calling false; doubt: taste for doubting. Both are small nudges on the odds.
export const PERSONAS = {
  fennimore: { liar: .5, doubt: -.3, open: 'House rules: there are no house rules. Sit.', call: ['It is what I said it is. Probably.', 'Would an old dice man lie to you? Do not answer.'], sure: 'I doubt that. Professionally.', meet: 'Very well. Wet your feet.', win: 'The tide pays its regulars.', lose: 'Enjoy it. I will be charging you for the chair.' },
  moth: { liar: .3, doubt: .4, open: 'Looking is free. Losing is itemised.', call: ['Fresh stock. Fell off nothing.', 'Guaranteed genuine, as far as it goes.'], sure: 'I have sold that story myself.', meet: 'Fine. Show me the goods.', win: 'A pleasure doing business at you.', lose: 'Refunds are a myth. I will make an exception, grudgingly.' },
  brannik: { liar: -.5, doubt: -.1, open: 'One match. Then you eat something.', call: ['I say what I hold. Mostly.', 'There. No tricks. One trick at most.'], sure: 'No. I have heard that voice about unpaid tabs.', meet: 'Fair enough. Here is mine.', win: 'Good. That covers the breakages.', lose: 'Well played. The soup is still not free.' },
  jinx: { liar: .4, doubt: .2, open: 'Cards! Racing for people who like chairs.', call: ['Flat out, no brakes.', 'Read it and weep. Well, do not read it.'], sure: 'You flinched. Doubt it.', meet: 'Coming through!', win: 'Photo finish, and the photo likes me.', lose: 'I let you have that one. All of it.' },
};
const PLAIN = { liar: 0, doubt: 0, open: 'Deal them, then.', call: ['There you are.', 'Make of that what you will.'], sure: 'I do not believe you.', meet: 'I will answer that.', win: 'Mine, I think.', lose: 'Yours. Fairly, as far as I saw.' };
export const persona = id => Object.hasOwn(PERSONAS,id) ? PERSONAS[id] : PLAIN;

// how likely the hidden or answering card is each rank, given what is in my hand (and, at skill 2, what has been shown)
function odds(v, skill) {
  const left = RANKS.map(() => COPIES);
  for (const c of v.hand) left[c - 1]--;
  if (skill > 1) for (const c of v.seen) left[c - 1]--;
  return left.map(n => Math.max(0, n));
}
const share = w => { const t = w.reduce((a, b) => a + b, 0) || 1; return w.map(x => x / t); };
// softmax, so a good player is still not a readable one
function sample(list, heat, r) {
  const top = Math.max(...list.map(e => e.ev)), w = list.map(e => Math.exp((e.ev - top) / heat));
  let x = r() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) if ((x -= w[i]) <= 0) return list[i].m;
  return list[list.length - 1].m;
}
// skill 0: guesses. skill 1: weighs odds roughly. skill 2: counts revealed cards and learns your habits.
export function aiMove(v, skill, who, r) {
  const p = typeof who === 'string' ? persona(who) : who || PLAIN, hand = v.hand;
  if (skill <= 0) {
    if (v.phase === 'answer') return r() < .35 + p.doubt * .2 ? { type: 'doubt' } : { type: 'play', card: Math.floor(r() * hand.length) };
    const card = Math.floor(r() * hand.length), honest = hand[card] >= 4 ? 'deep' : 'shallow';
    return { type: 'call', card, claim: r() < .2 + p.liar * .2 ? (honest === 'deep' ? 'shallow' : 'deep') : honest };
  }
  const left = odds(v, skill), stake = 1 + v.swell, heat = skill > 1 ? .2 : .7, list = [];
  const lies = skill > 1 ? (v.foe.lies + 1) / (v.foe.calls + 3) : .3;
  if (v.phase === 'answer') {
    const w = share(left.map((n, i) => n * (truthful(i + 1, v.claim) ? 1 - lies : lies)));
    const pLie = w.reduce((n, x, i) => n + (truthful(i + 1, v.claim) ? 0 : x), 0);
    list.push({ m: { type: 'doubt' }, ev: (2 * pLie - 1) * (stake + 1) + p.doubt * .25 });
    hand.forEach((c, card) => list.push({ m: { type: 'play', card }, ev: w.reduce((n, x, i) => n + x * beats(c, i + 1), 0) * stake }));
    return sample(list, heat, r);
  }
  const q = clamp(skill > 1 ? (v.foe.doubts + 1) / (v.foe.answers + 3) : .3, .08, .85);
  const unseen = share(left), reply = {};
  // a sensible opponent answers with what beats the range I named
  for (const claim in CLAIMS) {
    const range = share(left.map((n, i) => (truthful(i + 1, claim) ? n : 0)));
    reply[claim] = share(unseen.map((x, i) => x * (.25 + range.reduce((n, y, j) => n + (beats(i + 1, j + 1) > 0 ? y : 0), 0)) ** 2));
  }
  hand.forEach((c, card) => {
    for (const claim in CLAIMS) {
      const lie = !truthful(c, claim), met = reply[claim].reduce((n, x, i) => n + x * beats(c, i + 1), 0);
      list.push({ m: { type: 'call', card, claim }, ev: q * (lie ? -1 : 1) * (stake + 1) + (1 - q) * met * stake + (lie ? p.liar * .25 : 0) });
    }
  });
  return sample(list, heat, r);
}

// ---------------------------------------------------------------- money and records
const count = n => (Number.isInteger(n) && n > 0 ? n : 0);
// best: the largest stake won
export function record(flags = G.flags) {
  const c = flags?.cards, o = c && typeof c === 'object' && !Array.isArray(c) ? c : {};
  const played = count(o.played);
  return { played, won: Math.min(count(o.won), played), best: count(o.best) };
}
// Named opponents are the existing registered personas. A scoped optional
// history under the original cards record allows them to remember actual
// matches. Unknown ids and malformed imported rows neither expand the table
// nor alter the aggregate counters or stakes.
const plainRecord = v => !!v && typeof v === 'object' && !Array.isArray(v);
const knownOpponent = id => typeof id === 'string' && Object.hasOwn(PERSONAS,id);
const bounded = n => Math.min(1000000,Number.isSafeInteger(n)&&n>0?n:0);
const LAST_RESULT = ['started','won','lost','draw','forfeit'];
export function opponentRecord(id, flags=G.flags) {
  const memory = flags?.cards?.opponents;
  const o = knownOpponent(id)&&plainRecord(memory)&&Object.hasOwn(memory,id)&&plainRecord(memory[id])?memory[id]:{};
  const played=bounded(o.played);
  const last=played&&LAST_RESULT.includes(o.last)?o.last:null;
  return {played,won:Math.min(played,bounded(o.won)),last,stake:last==='started'&&STAKES.includes(o.stake)?o.stake:0};
}
function writeRecord(g,c,id=null,change=null) {
  const opponents={};
  // Registry-bounded copying, so malformed/obsolete optional rows do not grow.
  for(const who of Object.keys(PERSONAS)){
    const o=opponentRecord(who,g.flags);
    if(o.played)opponents[who]=o;
  }
  if(knownOpponent(id)&&change){
    const o=opponentRecord(id,g.flags);change(o);opponents[id]=o;
  }
  if(Object.keys(opponents).length)c.opponents=opponents;
  g.flags.cards=c;
}
// Credits change only here: the ante going in and the payout coming out.
export function ante(g, stake, id=null) {
  if (!STAKES.includes(stake) || !(g.credits >= stake)) return false;
  g.credits -= stake; const c = record(g.flags); c.played++;
  writeRecord(g,c,id,o=>{o.played=Math.min(1000000,o.played+1);o.last='started';o.stake=stake;});
  return true;
}
export function payout(g, stake, winner, id=null) {
  // An actual named table can settle only a hand it anted and has not already
  // settled/forfeited. The UI also guards its live match. Legacy aggregate
  // callers without an opponent id retain their established behavior.
  const tracked=knownOpponent(id), pending=tracked?opponentRecord(id,g.flags):null;
  if(tracked && (!STAKES.includes(stake)||![0,1,null].includes(winner)||pending.last!=='started'||pending.stake!==stake))return 0;
  const back = winner === 0 ? stake * 2 : winner === null ? stake : 0;
  g.credits += back;
  const c=record(g.flags);
  if(winner===0){c.won=Math.min(c.played,c.won+1);c.best=Math.max(c.best,stake);}
  if(winner===0||tracked)writeRecord(g,c,id,o=>{o.last=winner===0?'won':winner===1?'lost':'draw';o.stake=0;if(winner===0)o.won=Math.min(o.played,o.won+1);});
  return back;
}
export function rememberForfeit(g,id) {
  if(!knownOpponent(id)||opponentRecord(id,g.flags).last!=='started')return false;
  writeRecord(g,record(g.flags),id,o=>{o.last='forfeit';o.stake=0;});
  return true; // existing ante stays on the table; this function never pays
}
const REMATCH = {
  brannik:{won:"Back to take the house's credits again? The soup still costs what it costs.",lost:'Another tide? Leave yourself enough for dinner.',draw:'Level last time. The deck owes us neither a favor nor a grudge.'},
  fennimore:{won:'You took my pot last time. I remember remarkable accidents.',lost:'The tide paid me last time. No need to chase it.',draw:'We were level. A very disappointing sort of history.'},
  moth:{won:'Your last receipt was the larger one. I keep my receipts.',lost:'An old counterparty. Last deal went my way, as you recall.',draw:'Last deal closed at par. Rare, that.'},
  jinx:{won:'You had the finish last time. The chair and I are still here.',lost:'I had the last finish. A new deck has a new starting line.',draw:'Level at the line last time. New deal, fresh start.'},
};
export function rematchGreeting(id,flags=G.flags){
  const prior=opponentRecord(id,flags);
  if(prior.last==='started')return 'The last hand was left unfinished. A new deal starts fresh.';
  if(prior.last==='forfeit')return 'You left the ante on the table last time. We start fresh.';
  if(!prior.last)return persona(id).open;
  return REMATCH[id]?.[prior.last] || ({won:'You took the last match. I remember.',lost:'The last match went my way. A new deck is a new deal.',draw:'Level last time. Let the new deal decide.'}[prior.last] ?? persona(id).open);
}

// ---------------------------------------------------------------- the screen
const CSS = `
.ut { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 10px; align-items: center; text-align: center; padding: 3px; }
.ut > * { flex: none; max-width: 640px; }
.ut .row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; }
.ut .pc { width: 58px; height: 84px; min-width: 44px; padding: 4px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: var(--noir-text); color: var(--noir-background); border: 0; border-radius: 6px; font: 800 30px/1 var(--cond); clip-path: none; }
.ut .pc i { font: 600 11px/1 var(--cond); font-style: normal; }
.ut .pc u { display: block; width: 70%; height: 4px; border-radius: 2px; background: var(--noir-friendly-dark); text-decoration: none; }
.ut button.pc { cursor: pointer; } .ut button.pc:focus-visible { outline: 3px solid var(--noir-highlight); outline-offset: 2px; }
.ut button.pc[aria-pressed="true"] { transform: translateY(-6px); box-shadow: 0 0 0 3px var(--noir-highlight); }
.ut .pc.back { background: repeating-linear-gradient(135deg, var(--noir-friendly-dark) 0 6px, var(--noir-surface) 6px 12px); box-shadow: inset 0 0 0 3px var(--noir-text); }
.ut .mini { width: 16px; height: 24px; border-radius: 3px; padding: 0; }
.ut .said { font: 700 20px var(--cond); color: var(--noir-job); }
.ut .quip { color: var(--noir-muted); font-style: italic; }
.ut .rules { text-align: left; padding: 9px 12px; background: color-mix(in srgb, var(--noir-raised) 45%, transparent); border-left: 3px solid var(--noir-job); font-size: 14px; }
.ut .rules p { margin: 0 0 4px; }
@media (max-height: 460px) { .ut { gap: 6px; } .ut .pc { width: 48px; height: 64px; font-size: 24px; } }
`;
const RULES = [
  'Call: put a card face down and name it Shallow (1 to 4) or Deep (4 to 7). You may lie. A 4 is both.',
  'Answer: doubt the call (whoever was right takes 2 points), or play a card of your own.',
  `Cards: higher takes 1 point. If the two total ${UNDERTOW} or more, the undertow flips it and LOWER takes it.`,
  `A level tide rolls its point on to the next. ${TIDES} tides, callers alternating; extra ones if still level. Level to the end returns your ante.`,
];
let styled = false;

// Sit down with npc `npcId`. onEnd({ won, draw, stake, forfeit }) runs once for each match anted.
export function openCards(npcId, opts = {}) {
  // a dialogue that asked for this has to close first
  setTimeout(async () => table(await import('./sheet.js'), (await import('./ui.js')).ui, (await import('./audio.js')).audio, npcId, opts));
}
function table({ $, button, openSheet }, ui, audio, npcId, { name = 'Stranger', skill = 1, onEnd } = {}) {
  const P = persona(npcId), r = rng(Math.floor(Math.random() * 1e9));
  let s = null, stake = 0, pick = null, shown = null, quip = rematchGreeting(npcId), help = !record().played, live = false;
  const sh = openSheet({ title: 'Undertow', show: () => draw(), onClose: () => {
    if (live) { live = false; rememberForfeit(G,npcId); ui.toast(`You left the table. ${stake} cr ante forfeit.`, 'bad'); onEnd?.({ won: false, draw: false, stake, forfeit: true }); }
    G.api?.save?.();
  } });
  if (!sh) return;
  if (!styled) { styled = true; $('style', '', document.head, CSS); }
  const body = $('div', 'ut', sh.box);
  const line = () => P.call[Math.floor(r() * P.call.length)];
  function finish() {
    if(!live)return;
    live = false; payout(G, stake, s.winner,npcId); G.api?.save?.();
    audio.sfx(s.winner === 0 ? 'win' : s.winner === 1 ? 'deny' : 'ui');
    onEnd?.({ won: s.winner === 0, draw: s.winner === null, stake, forfeit: false });
  }
  function move(m) {
    if (!play(s, m)) return;
    pick = null;
    // the other side acts at once; the pause for reading is the Continue button
    if (s.phase === 'answer' && turn(s) === 1) {
      const reply = aiMove(view(s, 1), skill, npcId, r); quip = reply.type === 'doubt' ? P.sure : P.meet; play(s, reply);
    }
    if (s.phase !== 'answer') { shown = s.last; if (s.phase === 'over') { quip = s.winner === 1 ? P.win : s.winner === 0 ? P.lose : 'Level. We shall call that a draw and never mention it.'; finish(); } }
    draw();
  }
  function theirCall() {
    shown = null; if (s.phase === 'call' && s.caller === 1) { play(s, aiMove(view(s, 1), skill, npcId, r)); quip = line(); }
    draw();
  }
  function sit(n) {
    if (!ante(G, n,npcId)) return audio.sfx('deny');
    stake = n; live = true; G.api?.save?.(); quip = P.open; help = false; pick = null; shown = null;
    s = newGame(Math.floor(r() * 1e9)); theirCall();
  }
  const card = (parent, v) => { const c = $('div', 'pc' + (v ? '' : ' back'), parent); if (v) { $('span', '', c, String(v)); $('u', '', c); $('i', '', c, v < 4 ? 'shallow' : v > 4 ? 'deep' : 'either'); } else c.setAttribute('aria-label', 'face down'); return c; };
  function hand(usable) {
    const row = $('div', 'row', body);
    s.hands[0].forEach((v, i) => {
      if (!usable) return card(row, v);
      const b = button(row, '', 'pc', 'card-' + i, () => { pick = i; draw('card-' + i); });
      $('span', '', b, String(v)); $('u', '', b); $('i', '', b, v < 4 ? 'shallow' : v > 4 ? 'deep' : 'either');
      b.setAttribute('aria-pressed', String(pick === i)); b.setAttribute('aria-label', `Card ${v}`);
    });
  }
  const rules = () => {
    button(body, help ? 'Hide rules' : 'How to play', 'btn small', 'help', () => { help = !help; draw('help'); });
    if (help) { const d = $('div', 'rules', body); for (const t of RULES) $('p', '', d, t); }
  };
  function outcome(l) {
    const you = l.caller === 0, row = $('div', 'row', body);
    $('span', '', row, you ? 'Your call' : `${name}'s call`); card(row, l.card);
    if (l.reply) { $('span', '', row, you ? `${name} answered` : 'You answered'); card(row, l.reply); }
    const truth = `Called ${CLAIMS[l.claim]}, held ${l.card}: ${l.lied ? 'a lie' : 'true'}.`;
    const why = l.doubted ? `${you ? `${name} doubted` : 'You doubted'} it.` : l.reply + l.card >= UNDERTOW && l.winner !== null ? 'The undertow took it: lower wins.' : '';
    $('p', '', body, `${truth} ${why}`.trim());
    $('p', 'said', body, l.winner === null ? 'Level. The point rolls on.' : `${l.winner === 0 ? 'You take' : `${name} takes`} ${l.pts}.`);
  }
  function draw(focus) {
    let first = focus;
    sh.redraw(body, () => {
      const rec = record();
      sh.sub.textContent = !s ? `against ${name}. ${G.credits} cr in your pocket` : `${(shown ? s.tide : s.tide + 1) > TIDES ? 'Extra tide' : `Tide ${shown ? s.tide : s.tide + 1} of ${TIDES}`}. You ${s.score[0]}, ${name} ${s.score[1]}${s.swell ? `. Swell +${s.swell}` : ''}`;
      $('p', 'quip', body, `${name}: "${quip}"`);
      if (!s) {
        const row = $('div', 'row', body);
        for (const n of STAKES) { const b = button(row, `Sit for ${n} cr`, 'btn', 'stake-' + n, () => sit(n)); b.disabled = G.credits < n; if (!b.disabled) first ||= 'stake-' + n; }
        const prior=opponentRecord(npcId);
        if(prior.played)$('p','quip',body,`Your table history with ${name}: ${prior.played} match${prior.played===1?'':'es'} started, ${prior.won} won.`);
        $('p', '', body, `Win and take double. Leave mid-match and the ante stays on the table. Played ${rec.played}, won ${rec.won}${rec.best ? `, best stake won ${rec.best} cr` : ''}.`);
        return rules();
      }
      const theirs = $('div', 'row', body); theirs.setAttribute('aria-label', `${name} holds ${s.hands[1].length} cards`);
      for (let i = 0; i < s.hands[1].length; i++) $('div', 'pc back mini', theirs);
      if (shown) {
        outcome(shown);
        if (s.phase === 'over') {
          $('p', 'said', body, s.winner === 0 ? `You win the match. ${stake * 2} cr paid.` : s.winner === 1 ? `${name} wins. ${stake} cr gone.` : `Drawn. Your ${stake} cr comes back.`);
          button(body, 'Play again', 'btn primary', 'again', () => { s = shown = null; quip = rematchGreeting(npcId); draw(); }); first ||= 'again';
        } else { button(body, 'Continue', 'btn primary', 'next', theirCall); first ||= 'next'; }
        return rules();
      }
      if (s.phase === 'answer') {
        const row = $('div', 'row', body); card(row, 0); $('p', 'said', row, `${name} calls it ${CLAIMS[s.claim]}`);
        const acts = $('div', 'row', body);
        button(acts, `Doubt it (${2 + s.swell} points)`, 'btn', 'doubt', () => move({ type: 'doubt' }));
        const b = button(acts, pick === null ? 'Choose a card to answer' : `Answer with ${s.hands[0][pick]} (${1 + s.swell})`, 'btn primary', 'answer', () => move({ type: 'play', card: pick }));
        b.disabled = pick === null; first ||= pick === null ? 'card-0' : 'answer';
      } else {
        $('p', 'said', body, 'Your call. Pick a card, then say what it is.');
        const acts = $('div', 'row', body);
        for (const claim in CLAIMS) { const lie = pick !== null && !truthful(s.hands[0][pick], claim); const b = button(acts, `Call it ${CLAIMS[claim]}${lie ? ' (a lie)' : ''}`, 'btn', 'call-' + claim, () => move({ type: 'call', card: pick, claim })); b.disabled = pick === null; }
        first ||= pick === null ? 'card-0' : 'call-shallow';
      }
      hand(true);
      $('p', 'quip', body, `Leaving now forfeits your ${stake} cr ante.`);
      rules();
    });
    sh.find('close').textContent = live ? 'Forfeit' : 'Close';
    sh.find(first)?.focus({ preventScroll: true });
  }
  sh.start();
}
