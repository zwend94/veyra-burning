// Dialogue checks: lines open only to a hero with the right skill, alignment, standing or level. Logic and content, no engine.
// need: { skill: [id, rank], align: 'calm' | 'fury', stand: [faction, value], level, blade }. A check passes or is shown greyed out with its reason.
import { G } from './core.js';
import * as R from './rpg.js';
import { note } from './journal.js';

const FAC = { kindling: 'Kindling', dominion: 'Dominion', syndicate: 'Syndicate', traders: 'Traders' };
const cap = s => s[0].toUpperCase() + s.slice(1);
export function met(need = {}) {
  const s = R.rpgState();
  if (need.skill && !(R.active(need.skill[0]) && R.rank(need.skill[0]) >= (need.skill[1] || 1))) return false;
  if (need.align && R.alignName() !== need.align) return false;
  if (need.stand && !((s.standing[need.stand[0]] || 0) >= need.stand[1])) return false;
  if (need.level && s.level < need.level) return false;
  if (need.spec && !R.hasSpec(need.spec)) return false;
  return !(need.blade && !G.flags.blade);
}
export function tag(need = {}) {
  const l = [];
  if (need.spec) l.push(need.spec === 'hush' ? 'Hush adept' : need.spec === 'blade' ? 'Blade specialist' : need.spec === 'pilot' ? 'Pilot' : 'Gunhand');
  if (need.skill) l.push(R.skill(need.skill[0]).name + (need.skill[1] > 1 ? ' ' + need.skill[1] : ''));
  if (need.align) l.push(cap(need.align) + ' 30');
  if (need.stand) l.push(`${FAC[need.stand[0]]} ${need.stand[1]}`);
  if (need.level) l.push('Level ' + need.level);
  if (need.blade) l.push('Stillblade');
  return l.join(', ');
}

// Each works once. win: { cr, item, stand: [[faction, n]], lean, calmHeat, flag }
const C = (id, need, t, pages, win, log, when) => ({ id, need, t, pages, win, log, when });
export const CHECKS = {
  hale: [
    C('hale-sway', { skill: ['sway', 1] }, 'You have the wrong pilot.', [['Inspector Hale', 'I\'ve got the wrong pilot. How embarrassing for me. I\'ll burn the file, and then the drawer.', 'Good evening, Inspector.']], { calmHeat: 1, stand: [['kindling', 3]], cr: 150 }, 'Hale burned your file, and paid you for the matches'),
    C('hale-loyal', { stand: ['dominion', 30] }, 'My record speaks for itself.', [['Inspector Hale', 'It does, and in complete sentences. Take this. It opens doors that were never locked, but the guards enjoy seeing it.', 'Order above all.']], { item: 'signet', stand: [['dominion', 3]] }, 'Hale rewarded your record with a signet'),
  ],
  brannik: [C('brannik-fury', { align: 'fury' }, 'Somebody here owes you money. Point.', [['Brannik', 'Corner table. Don\'t get up. Just look at him. There. He\'s remembered his tab, and the last three.', 'Any time.']], { cr: 220, lean: -3, stand: [['traders', 2]] }, 'You collected a debt for Brannik without standing up')],
  sable: [C('sable-mend', { skill: ['mend', 1] }, 'Let me sit with the worst one.', [['Sable', 'He wasn\'t going to see morning. Now he wants breakfast. I\'ve got questions, and I\'m not going to ask them.', 'Give him the breakfast.']], { lean: 6, item: 'medkit', n: 2, stand: [['syndicate', 5]] }, 'You mended a stranger in Sable\'s back room')],
  moth: [C('moth-sense', { skill: ['sense', 1] }, 'There is a man behind your wall.', [['Moth', 'There is. He is paid to be there, and you are the first to mention him. Here. Buy yourself some discretion.', 'Tell him he coughs.']], { item: 'chime', stand: [['syndicate', 6]] }, 'You heard the man behind Moth\'s wall')],
  quartermaster: [C('qm-sworn', { stand: ['kindling', 40] }, 'I have signed enough. Open the good locker.', [['Quartermaster', 'For you, the good locker. Don\'t tell the others there is a good locker. There are eleven lockers. Ten of them are boots.', 'What locker?']], { item: 'repair_kit', n: 3, mat: ['plating', 2] }, 'The quartermaster opened the good locker')],
  quill: [C('quill-hand', { skill: ['grip', 2] }, 'Hand me that sidearm. The balance is off.', [['Quill', 'A hair to the left. Nobody\'s caught that since my mother built it. Take the gel, and come back and argue with me.', 'Gladly.']], { item: 'cool_gel', n: 4, cr: 120, stand: [['traders', 4]] }, 'You found the fault in Quill\'s sidearm')],
  jinx: [C('jinx-pilot', { skill: ['roll', 2] }, 'Your third ring hangs a metre low.', [['Jinx', 'Eleven crashes, and every one of them blamed the wind! I owe you a round. I owe them several.', 'Raise it.']], { cr: 260, stand: [['traders', 3]] }, 'You told Jinx about the third ring')],
  fennimore: [C('fenn-sense', { skill: ['sense', 1] }, 'Those dice have a preference.', [['Fennimore', 'They\'ve got loyalties, friend, not preferences. Lower your voice, take the purse, and we\'ll call it a lucky streak.', 'Very lucky.']], { cr: 300 }, 'You felt the weight in Fennimore\'s dice')],
  contact: [C('contact-syn', { stand: ['syndicate', 25] }, 'We have friends in common, under the city.', [['The Contact', 'We do. They speak of you in numbers, which is their way of being warm. This fell off a cart somewhere.', 'I never saw it.']], { item: 'filament', n: 2 }, 'The Contact acknowledged friends in common')],
  oriel: [C('oriel-blade', { blade: 1 }, 'What do you know about this blade?', [['Dean Oriel', 'Put it away. No, slower, let me see the edge. We teach that these never existed, and I signed the syllabus.', 'Then what is it?'], ['Dean Oriel', 'An argument, I think, that one side stopped having. Take my notes. I would rather they burned with you than with me.', 'I will read them.']], { xp: 120, item: 'focus_tonic', n: 2 }, 'Dean Oriel gave up her notes on the Listeners')],
  ossel: [C('ossel-sway', { skill: ['sway', 2] }, 'Block A is due for release today.', [['Warden Ossel', 'Block A. Today. Yes, I\'ve got the order somewhere. I\'ll sign it now, to save looking.', 'How efficient.']], { lean: 8, stand: [['kindling', 8]], flag: 'blockA' }, 'Warden Ossel released Block A on an order nobody wrote')],
  brisk: [C('brisk-calm', { align: 'calm' }, 'Rest. I will take the ladle for an hour.', [['Auntie Brisk', 'Four hundred bowls, and not one argument in the queue. What did you do to them? No, keep it. Eat.', 'Good soup.']], { lean: 4, stand: [['traders', 4]], item: 'medkit' }, 'You served four hundred bowls on Keelside')],
};
// What a check gives; returns lines worth showing
export function claim(c) {
  const w = c.win, out = [], done = (G.flags.checks ||= {}); if (done[c.id]) return out; done[c.id] = 1;
  if (w.cr) { G.credits += w.cr; out.push(`+${w.cr} cr`); }
  if (w.item) { const n = w.n || 1, got = R.addItem(w.item, n); if (got) out.push(`${R.def(w.item).name}${got > 1 ? ' x' + got : ''}`); if (got < n) out.push('Pack full'); }
  if (w.mat) { const got = R.addMaterial(...w.mat); if (got) out.push(R.MATERIALS[w.mat[0]]); }
  if (w.xp) R.addXp(w.xp, 'talk'); if (w.flag) G.flags[w.flag] = 1; if (w.calmHeat) G.api.clearHeat();
  if (w.lean) out.push(R.lean(w.lean, 'talk')); for (const [f, n] of w.stand || []) { const t = R.stand(f, n); if (t) out.push(t); }
  note(c.log); return out;
}
// Options for a character's menu. converse runs the pages, then the reward is given; again reopens the menu after a miss
export function options(id, converse, say) {
  const done = G.flags.checks || {};
  return (CHECKS[id] || []).filter(c => !done[c.id] && !(c.when && !c.when())).map(c => ({ t: c.t, note: `[${tag(c.need)}]`, off: !met(c.need), f: () => converse(c.pages, () => { for (const l of claim(c)) say(l, 'good'); G.api.save(); }) }));
}
// Passers-by: one way each skill or side can turn a street conversation
export function street(who, key, converse, say) {
  const seen = (G.flags.met ||= {});
  const opt = (need, t, page, f) => ({ t, note: `[${tag(need)}]`, off: !!seen[key] || !met(need), f: () => { seen[key] = 1; f(); converse([[who, ...page]]); G.api.save(); } });
  const l = [];
  if (R.rank('sway')) l.push(opt({ skill: ['sway', 1] }, 'You never saw me here.', ['Saw who? Sorry, I was talking to someone. Was I?', 'Not at all.'], () => { G.api.addHeat(-1); say('One less heat', 'good'); }));
  if (R.rank('sense')) l.push(opt({ skill: ['sense', 1] }, 'You are frightened of someone.', ['How did you... never mind. Thank you for asking. Nobody does.', 'It will pass.'], () => { say(R.lean(2, 'talk')); R.addXp(20, 'talk'); }));
  return l;
}
