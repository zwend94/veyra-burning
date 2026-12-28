// Undertow's rules, money and opponents without a browser: node tests/cards.mjs (prints ok or FAIL lines, exits 1 on failure)
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { return s === 'three' ? { url: new URL('../js/vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true } : n(s, c); }`));
const { G, rng } = await import('../js/core.js');
const C = await import('../js/cards.js');

let bad = 0;
const check = (name, cond, more = '') => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond || !more ? '' : ' ' + more}`); };
const json = JSON.stringify;

check('higher wins under ten, lower wins from ten', C.beats(5, 3) === 1 && C.beats(3, 5) === -1 && C.beats(7, 3) === -1 && C.beats(3, 7) === 1 && C.beats(6, 4) === -1 && C.beats(5, 5) === 0 && C.beats(7, 2) === 1);
check('a four may be called either way', C.truthful(4, 'deep') && C.truthful(4, 'shallow') && !C.truthful(3, 'deep') && !C.truthful(5, 'shallow'));

const s0 = C.newGame(7, 0), dealt = s0.hands.flat();
check('ten cards a side, never more than four of a rank', s0.hands.every(h => h.length === C.HAND) && C.RANKS.every(v => dealt.filter(c => c === v).length <= C.COPIES));
check('same seed, same deal', json(C.newGame(7, 0)) === json(s0));
const before = json(s0);
check('illegal moves are refused and change nothing', [{ type: 'doubt' }, { type: 'play', card: 0 }, { type: 'call', card: 10, claim: 'deep' }, { type: 'call', card: 0, claim: 'maybe' }, null].every(m => !C.play(s0, m)) && json(s0) === before);
check('a call hides the card from the other side', C.play(s0, { type: 'call', card: 9, claim: 'deep' }) && !('down' in C.view(s0, 1)) && !('hands' in C.view(s0, 1)) && C.turn(s0) === 1);

// doubting: the liar pays, the honest caller is paid
for (const [card, winner] of [[1, 1], [7, 0]]) {
  const s = C.newGame(1, 0); s.hands[0][0] = card; C.play(s, { type: 'call', card: 0, claim: 'deep' }); C.play(s, { type: 'doubt' });
  check(`doubting a ${card} called Deep gives side ${winner} two points`, s.score[winner] === 2 && s.score[1 - winner] === 0, json(s.score));
}
const sw = C.newGame(1, 0); sw.hands[0][0] = 3; sw.hands[1][0] = 3; C.play(sw, { type: 'call', card: 0, claim: 'shallow' }); C.play(sw, { type: 'play', card: 0 });
check('a level tide rolls its point on', sw.swell === 1 && !sw.score[0] && !sw.score[1]);

// random AI games: every move legal, every game ends, no card appears from nowhere
function match(seed, skills, first, who = ['moth', 'jinx']) {
  const s = C.newGame(seed, first), r = rng(seed * 31 + 5); let moves = 0, illegal = 0;
  while (s.phase !== 'over' && moves < 100) { const t = C.turn(s), m = C.aiMove(C.view(s, t), skills[t], who[t], r); if (!C.play(s, m)) { illegal++; break; } moves++; }
  return { s, illegal };
}
let ended = 0, illegal = 0, counted = 0;
for (let i = 0; i < 2000; i++) {
  const { s, illegal: n } = match(i + 1, [i % 3, (i / 3 | 0) % 3], i & 1);
  illegal += n; if (s.phase === 'over' && s.tide >= C.TIDES && s.tide <= C.HAND * 2) ended++;
  if (s.seen.length + s.hands[0].length + s.hands[1].length === C.HAND * 2) counted++;
}
check('2000 games end between eight and twenty tides', ended === 2000, String(ended));
check('the opponents never try an illegal move', illegal === 0, String(illegal));
check('cards are conserved', counted === 2000, String(counted));

// strength: same deals, seats and first caller swapped
function rate(a, b, n = 3000) {
  let wins = 0, losses = 0;
  for (let i = 0; i < n; i++) { const seat = i & 1, { s } = match(1000 + (i >> 1), seat ? [b, a] : [a, b], (i >> 1) & 1, ['x', 'x']); if (s.winner === null) continue; if (s.winner === seat) wins++; else losses++; }
  return wins / (wins + losses);
}
for (const [a, b, floor] of [[1, 0, .55], [2, 0, .6], [2, 1, .52]]) { const w = rate(a, b); check(`skill ${a} beats skill ${b}`, w > floor, w.toFixed(3)); }

// money: only the ante and the payout touch credits
for (const [winner, back] of [[0, 200], [1, 0], [null, 100]]) {
  const g = { credits: 300, flags: {} };
  const ok = C.ante(g, 100) && g.credits === 200 && C.payout(g, 100, winner) === back && g.credits === 200 + back;
  check(`winner ${winner}: stake 100 pays back ${back}`, ok, json(g));
}
const poor = { credits: 20, flags: {} };
check('no ante without the money, or at an odd stake', !C.ante(poor, 25) && !C.ante({ credits: 999, flags: {} }, 7) && poor.credits === 20 && !poor.flags.cards);
const g = { credits: 1000, flags: {} }; C.ante(g, 250); C.payout(g, 250, 0); C.ante(g, 25); C.payout(g, 25, 1);
check('record counts played, won and best stake', json(g.flags.cards) === json({ played: 2, won: 1, best: 250 }), json(g.flags.cards));
check('a malformed record reads as clean numbers', [null, 3, [], { played: -1, won: 'x' }, { played: 1, won: 9, best: 1.5 }].every(c => { const o = C.record({ cards: c }); return o.won <= o.played && Object.values(o).every(n => Number.isInteger(n) && n >= 0); }) && G.flags !== null);

// Existing named table history is optional under the old aggregate cards
// record. Real fictional credits and AI rules are unchanged.
{
  const old={credits:300,flags:{cards:{played:3,won:1,best:100}}},snapshot=json(old.flags.cards);
  check('old aggregate save makes no claim of a prior named opponent', !C.opponentRecord('brannik',old.flags).played&&C.rematchGreeting('brannik',old.flags)===C.persona('brannik').open&&json(old.flags.cards)===snapshot);
  check('named table starts the same paid stake and keeps aggregate stats',C.ante(old,25,'brannik')&&old.credits===275&&C.record(old.flags).played===4&&C.opponentRecord('brannik',old.flags).last==='started');
  const pending=json(old);
  check('cannot settle a different named stake, unknown winner or different registered opponent',C.payout(old,100,0,'brannik')===0&&C.payout(old,25,3,'brannik')===0&&C.payout(old,25,0,'moth')===0&&json(old)===pending);
  const got=C.payout(old,25,0,'brannik'),paid=json(old);
  check('named winner receives exactly original double, cannot settle twice',got===50&&old.credits===325&&C.payout(old,25,0,'brannik')===0&&json(old)===paid);
  check('named winner and return-opening quip recognize the actual match',C.opponentRecord('brannik',old.flags).won===1&&C.opponentRecord('brannik',old.flags).last==='won'&&/Back to take/.test(C.rematchGreeting('brannik',old.flags)));
  check('another opponent cannot inherit that prior win',!C.opponentRecord('moth',old.flags).played&&C.rematchGreeting('moth',old.flags)===C.persona('moth').open);
  check('other named table preserves local history and draw returns same ante',C.ante(old,25,'moth')&&C.payout(old,25,null,'moth')===25&&old.credits===325&&C.opponentRecord('moth',old.flags).last==='draw'&&C.opponentRecord('brannik',old.flags).last==='won');
  const {upgrade}=await import('../js/saves.js');
  const saved=upgrade({v:2,story:0,credits:old.credits,owned:['kestrel'],ship:'kestrel',flags:JSON.parse(json(old.flags))},{kestrel:{}});
  check('returned opponent quip and table history survive actual Format-2 load', saved&&C.opponentRecord('brannik',saved.flags).won===1&&C.rematchGreeting('moth',saved.flags)===C.rematchGreeting('moth',old.flags));
  check('forfeit remembers existing loss of stake without extra charge or refund',C.ante(old,25,'brannik')&&C.rememberForfeit(old,'brannik')&&old.credits===300&&C.opponentRecord('brannik',old.flags).last==='forfeit'&&!C.rememberForfeit(old,'brannik')&&C.payout(old,25,0,'brannik')===0&&old.credits===300);
  const invalid={credits:100,flags:{cards:{played:2,won:0,best:0,opponents:{brannik:{played:-1,won:999,last:'won'},madeup:{played:99,won:99,last:'won'}}}}};
  check('malformed/unknown table memory does not give false facts or grow',C.opponentRecord('brannik',invalid.flags).played===0&&C.rematchGreeting('brannik',invalid.flags)===C.persona('brannik').open&&C.ante(invalid,25,'madeup')&&!invalid.flags.cards.opponents&&C.persona('__proto__').open==='Deal them, then.');
  const interrupted={credits:old.credits,flags:old.flags};C.ante(interrupted,25,'moth');
  const reopened=upgrade({v:2,story:0,credits:interrupted.credits,owned:['kestrel'],ship:'kestrel',flags:JSON.parse(json(interrupted.flags))},{kestrel:{}});
  check('save after ante preserves historical unfinished-hand memory, no refund',reopened.credits===275&&/unfinished/.test(C.rematchGreeting('moth',reopened.flags)));
}

console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
