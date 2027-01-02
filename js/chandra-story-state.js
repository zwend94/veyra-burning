// Saved rules for Chandra's later stories: the replacement pumps, two personal
// accounts, the old pump marks and the public record of finished work. Logic
// only (no three.js, no engine). Everything is optional data under
// flags.chandra, so a save without it reads as "not started".
import { stage } from './relations.js';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (n, max) => (Number.isInteger(n) && n >= 0 && n <= max ? n : 0);
export const trusts = (id, flags) => ['ally', 'friend', 'confidant'].includes(stage(id, flags));
export const bits = n => n.toString(2).replace(/0/g, '').length;

// ------------------------------------------------------------ the replacement pumps
export const OUTCOMES = Object.freeze(['restore', 'commons', 'recover', 'accept']);
export function cleanDelivery(raw) {
  const r = plain(raw) ? raw : {};
  let at = int(r.at, 4);
  const found = at ? int(r.found, 7) : 0;
  if (at >= 2 && !found) at = 1;
  const claim = at >= 3 ? 3 : at === 2 ? int(r.claim, 2) : 0;
  const strong = Math.min(claim, int(r.strong, 3));
  const outcome = at === 4 && OUTCOMES.includes(r.outcome) ? r.outcome : null;
  if (at === 4 && !outcome) at = 3;
  return { at, found, porters: at > 0 && r.porters === true, gauge: at > 0 && r.gauge === true, claim, strong, outcome };
}
// What the player brings to the hearing. Everything here was earned by going somewhere or listening to someone.
export function evidence(flags) {
  const f = plain(flags?.chandra) ? flags.chandra : {}, d = cleanDelivery(f.delivery);
  return { found: d.found, marks: bits(int(f.marks, 7)), response: f.response, ione: trusts('chandra-ione', flags), pel: trusts('chandra-pel', flags), essa: trusts('chandra-essa', flags), porters: d.porters, strong: d.strong };
}
// The factor's three claims. Each answer is open only with the evidence it needs; the plain
// answer is always open, so the hearing can never stall or be failed.
export const CLAIMS = Object.freeze([
  {
    say: 'Factor Corvin Stade does not sit down. “Nine pumps, new from our works, to the Assembly’s own specification. I have delivered what was bought. I am sorry about the paperwork.”',
    answers: [
      { id: 'plates', t: 'The maker’s plates on these have been restamped.', need: 'Open a crate at the landing', open: e => !!(e.found & 1), strong: true, reply: 'Stade turns the plate over, and over again. “Reconditioned stock is new to the buyer.” Nobody at the table writes that down as an answer.' },
      { id: 'marks', t: 'Old pumps all over Chandra carry the same restamp.', need: 'Read two old pump marks around Chandra', open: e => e.marks >= 2, strong: true, reply: '“Where did you… those are public fittings.” Exactly. Anyone could have read them.' },
      { id: 'inspect0', t: 'Then you will welcome an inspection.', strong: false, reply: '“By all means. Appoint one. Our diary opens in the spring.”' },
    ],
  },
  {
    say: '“Nine were ordered and nine were landed,” Stade says. “Your own people signed the barge slip.”',
    answers: [
      { id: 'count', t: 'The porters counted what came off the barge.', need: 'Get the porters’ count at the landing', open: e => !!(e.found & 2), strong: true, reply: '“Porters.” Stade looks for someone to share the joke with, and finds Rill, who is not sharing it. “One crate was ballast for trim. That is normal.” It was on the bill.' },
      { id: 'register', t: 'Ione has both payments marked in the public register.', need: 'Publish route, and Ione’s trust', open: e => e.response === 'publish' && e.ione, strong: true, reply: 'Ione slides the register across without looking up. Stade reads their own firm’s name twice, and stops talking about slips.' },
      { id: 'terms', t: 'Pel holds your signature: working pumps, not crates.', need: 'Mediation route, and Pel’s trust', open: e => e.response === 'mediate' && e.pel, strong: true, reply: 'Pel reads clause two aloud, slowly, the way you would to a tired child. “…nine pumps in working order.” Stade asks for a glass of water.' },
      { id: 'nine', t: 'Then show me nine.', strong: false, reply: '“The hold is open to you.” It is a long walk, and Stade knows the hearing will not wait for it.' },
    ],
  },
  {
    say: '“And the households have water today,” Stade says, more gently. “Where, exactly, is the harm?”',
    answers: [
      { id: 'pressure', t: 'At two-thirds pressure the top terraces go dry.', need: 'Take a pressure reading at the landing', open: e => !!(e.found & 4), strong: true, reply: 'Stade knows the number before you finish it. You can watch them decide whether to pretend otherwise, and decide against.' },
      { id: 'reserve', t: 'Essa’s reserve has no slack for a weak pump.', need: 'Essa’s trust', open: e => e.essa, strong: true, reply: 'Essa sets the low-water gauge on the table and says nothing at all. Stade looks at it for much longer than a gauge needs.' },
      { id: 'twice', t: 'The harm is that you were paid twice.', strong: false, reply: '“A matter for your accounts office.” Senn closes their eyes. It is.' },
    ],
  },
]);
export function claimAnswers(flags) {
  const d = cleanDelivery(flags?.chandra?.delivery);
  if (d.at !== 2) return null;
  const e = evidence(flags), claim = CLAIMS[d.claim];
  // The register and the signed terms belong to one route each; the other is not shown at all.
  const hidden = e.response === 'mediate' ? 'register' : 'terms';
  return { index: d.claim, say: claim.say, answers: claim.answers.filter(a => a.id !== hidden).map(a => ({ ...a, ready: !a.open || a.open(e) })) };
}
export const REMEDIES = Object.freeze({
  restore: { t: 'Have the vendor rebuild them here, under inspection', need: 'Answer at least two of the factor’s claims with evidence', open: e => e.strong >= 2, cost: 'Slow. The rebuild takes the factor’s own people and a public inspector.' },
  commons: { t: 'Hand the pumps to a households’ and porters’ co-operative', need: 'One answered claim, and the porters or Pel with you', open: e => e.strong >= 1 && (e.porters || e.pel), cost: 'The vendor owes parts. Maintenance becomes unpaid evenings for people who already work.' },
  recover: { t: 'Claw back the second payment and order again', open: () => true, cost: 'The money comes home. The top terraces wait a dry season for water.' },
  accept: { t: 'Keep these pumps at a reduced price', open: () => true, cost: 'Water today, at two-thirds pressure, and a vendor who has learned what the Assembly will settle for.' },
});
export function remedyOptions(flags) {
  const e = evidence(flags);
  return Object.entries(REMEDIES).map(([id, r]) => ({ id, ...r, ready: r.open(e) }));
}
// One validated step. Returns the new record, or null when the step does not apply now.
export function deliveryAct(flags, kind, arg) {
  const f = flags?.chandra;
  if (!plain(f) || f.step !== 9) return null;
  const d = cleanDelivery(f.delivery);
  if (kind === 'accept' && d.at === 0) return { ...d, at: 1 };
  if ((kind === 'porters' || kind === 'gauge') && d.at === 1 && !d[kind]) return { ...d, [kind]: true };
  if (kind === 'inspect' && d.at === 1) {
    const bit = { plates: 1, count: 2, pressure: 4, kit: 4 }[arg];
    if (!bit || d.found & bit || (arg === 'count' && !d.porters) || (arg === 'pressure' && !d.gauge)) return null;
    return { ...d, found: d.found | bit };
  }
  if (kind === 'report' && d.at === 1 && d.found) return { ...d, at: 2 };
  if (kind === 'answer' && d.at === 2) {
    const a = claimAnswers(flags).answers.find(a => a.id === arg);
    if (!a?.ready) return null;
    const claim = d.claim + 1;
    return { ...d, claim, strong: d.strong + (a.strong ? 1 : 0), at: claim === 3 ? 3 : 2 };
  }
  if (kind === 'settle' && d.at === 3 && remedyOptions(flags).some(r => r.id === arg && r.ready)) return { ...d, at: 4, outcome: arg };
  return null;
}

// ------------------------------------------------------------ two people's own accounts
export const THREADS = Object.freeze({
  senn: { who: 'chandra-senn', min: 3, title: 'The Second Signature', choices: ['open', 'second'] },
  mara: { who: 'chandra-mara', min: 4, title: 'The Low-Water Line', choices: ['own', 'unnamed'] },
});
export function cleanThread(id, raw) {
  const r = plain(raw) ? raw : {};
  let at = int(r.at, 3);
  const choice = at === 3 && THREADS[id].choices.includes(r.choice) ? r.choice : null;
  if (at === 3 && !choice) at = 2;
  return { at, choice };
}
export const threadOf = (flags, id) => cleanThread(id, flags?.chandra?.threads?.[id]);
export function threadAct(flags, id, kind, arg) {
  const f = flags?.chandra, q = THREADS[id];
  if (!q || !plain(f) || !(f.step >= q.min)) return null;
  const t = threadOf(flags, id);
  if (kind === 'start' && t.at === 0 && trusts(q.who, flags)) return { at: 1, choice: null };
  if (kind === 'find' && t.at === 1) return { at: 2, choice: null };
  if (kind === 'choose' && t.at === 2 && q.choices.includes(arg)) return { at: 3, choice: arg };
  return null;
}

// ------------------------------------------------------------ old pump marks
export const marksOf = flags => int(flags?.chandra?.marks, 7);

// ------------------------------------------------------------ the public record
// Finished work anywhere on Chandra, read straight from each story's own saved state.
const c = f => (plain(f?.chandra) ? f.chandra : {}), s = f => (plain(f?.sevenbridge) ? f.sevenbridge : {});
export const RECORD = Object.freeze([
  ['A ratified public hearing', 'Clerk Mara Vei, Assembly of Tables', f => c(f).step === 9],
  ['The accountability docket', 'Hall of Records or Ministry of Accounts, after the hearing', f => !!c(f).accountability],
  ['Two diplomatic copies', 'Envoy Pel Orrun, Liaison Court', f => c(f).liaison === 'done'],
  ['The Empty Margin', 'Professor Neris Aven, Civic College', f => !!c(f).immersion?.academy?.choice],
  ['A Seat at the Shore', 'Delegate Sallin Tor, Lakecrest', f => !!c(f).immersion?.culture?.choice],
  ['A Chair for the Night Shift', 'Rill Venn, Ceramic Exchange', f => !!c(f).immersion?.hearing?.choice],
  ['The Next Delivery', 'Clerk Mara Vei, after the hearing', f => cleanDelivery(c(f).delivery).at === 4],
  ['The Second Signature', 'Auditor Senn Rake, once Senn trusts you', f => cleanThread('senn', c(f).threads?.senn).at === 3],
  ['The Low-Water Line', 'Clerk Mara Vei, once Mara trusts you', f => cleanThread('mara', c(f).threads?.mara).at === 3],
  ['Three old pump marks', 'Votive west walk, Lakecrest and the Orchard field commons', f => int(c(f).marks, 7) === 7],
  ['The Unwritten Margin', 'Archivist Isha Drenn, Margin Grove in the far west', f => c(f).fold?.step === 6],
  ['Three field observations', 'Amethyst Ridge, Slate Hollow and Watershed Hamlet', f => c(f).northern?.seen === 7],
  ['The reflection circuit', 'Mira Solen, Watershed Hamlet', f => c(f).northern?.reflection?.step === 2],
  ['The Borrowed Chair', 'Ward Hall, Sevenbridge', f => s(f).step === 2],
  ['A promise that came due', 'Ottoline Crake, after the ward has voted', f => !!s(f).due],
  ['Dead Letters', 'Anselm Tidewell, Kilnside', f => s(f).letters === 15],
  ['Three Times at Dusk', 'The Glasswood ranger', f => s(f).wood?.step === 3],
  ['The Seven Bridge Walk', 'The brass tablet in Sevenbridge', f => s(f).walk?.done === true],
  ['All three regatta courses', 'Ondine Farrow, Kite Harbour above Chandra', f => f?.chandraKite?.won === 3],
]);
export const recordDone = flags => RECORD.map(([title, where, done]) => ({ title, where, done: !!done(flags) }));
// Each milestone pays once, by the shared reward ledger.
export const MILESTONES = Object.freeze([
  { n: 4, key: 'chandra-record-4', t: 'Enter four finished works', reward: { credits: 200, items: [['repair_kit', 2]] }, xp: 60 },
  { n: 9, key: 'chandra-record-9', t: 'Enter nine finished works', reward: { credits: 450, items: [['quiet_salts', 3]] }, xp: 140 },
  { n: 14, key: 'chandra-record-14', t: 'Enter fourteen finished works', reward: { credits: 900, items: [['glass_candy', 4], ['shield_cell', 3]] }, xp: 260 },
]);
