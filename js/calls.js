// Friends who ask something of you (docs/design/gameplay-depth): one request when somebody counts you a friend and one
// when they trust you completely. Meet it from your pack, or your own way if your build allows. Declining is free and the
// request waits. Each pays once and is remembered. Another world adds rows with registerCall. Tests: tests/calls.mjs.
import { G } from './core.js';
import * as R from './rpg.js';
import * as Rel from './relations.js';
import * as Checks from './checks.js';
import { grant } from './commerce.js';
import { record, recorded, registerDeeds } from './deeds.js';

const table = [];
export function registerCall(c) { if (c && !table.some(q => q.person === c.person && q.stage === c.stage)) table.push({ world: 'veyra', ...c }); }
export const calls = () => table.slice();
const AT = { friend: 30, confidant: 55 };
const key = c => `call.${c.person}.${c.stage}`;

// the one request waiting from this person, or null
export function callFrom(person, flags = G.flags) {
  const v = Rel.value(person, flags);
  const c = table.find(q => q.person === person && v >= AT[q.stage] && !recorded(key(q), flags));
  if (!c) return null;
  const have = R.itemCount(c.item);
  return { ...c, key: key(c), name: R.def(c.item)?.name || c.item, have, canGive: have >= c.n, canOwn: Checks.met(c.own.need), ownWhy: Checks.tag(c.own.need) };
}
// way: 'give' (hand over what they asked for) or 'own'
export const settled = (person, flags = G.flags) => table.filter(c => c.person === person).map(c => [c, recorded(key(c), flags)])
  .filter(([, r]) => r).map(([c, r]) => (r.value === 'own' ? c.own.after : c.after)).pop() || null;
// shown: { key, flags } as they were when the choice was drawn, so a kept button cannot settle a later request or another save
export function answer(person, way, shown) {
  if (way !== 'give' && way !== 'own') return { ok: false, why: 'Nothing is waiting' };
  const c = callFrom(person); if (!c) return { ok: false, why: 'Nothing is waiting' };
  if (shown && (shown.key !== c.key || shown.flags !== G.flags)) return { ok: false, why: 'That request has moved on' };
  if (way === 'own' ? !c.canOwn : !c.canGive) return { ok: false, why: way === 'own' ? `Needs ${c.ownWhy}` : `Needs ${c.n} ${c.name}` };
  const r = grant({ credits: c.reward.credits || 0, items: c.reward.items || [] }, key(c));
  if (!r.ok) return r;
  if (way !== 'own') R.takeItem(c.item, c.n);
  record(key(c), way === 'own' ? 'own' : 'give');
  Rel.nudge(person, 6, key(c));
  const paid = [...(c.reward.credits ? [`${c.reward.credits} cr`] : []), ...r.got];
  return { ok: true, line: (way === 'own' ? c.own.thanks : c.thanks) + (paid.length ? ` (Received: ${paid.join(', ')}.)` : ''), got: r.got };
}

registerDeeds(flags => table.flatMap(c => {
  const r = recorded(key(c), flags);
  return r ? [{ id: key(c), world: c.world, place: 'nowhere', about: [c.person], rank: 2, title: `You came through for ${c.label}.`, counter: r.value === 'own' ? c.own.after : c.after }] : [];
}));

const Q = (person, label, stage, ask, item, n, thanks, after, own, reward) => registerCall({ person, label, stage, ask, item, n, thanks, after, own, reward });
const O = (need, t, thanks, after) => ({ need, t, thanks, after });
Q('tamsin', 'Tamsin', 'friend', 'Two of mine are hurt and I will not send them to a clinic that writes names down.', 'medkit', 2,
  'Both of them will walk. I will not say their names, and neither will they say yours.', 'My two are up and about.',
  O({ spec: 'hush' }, 'Sit with them yourself', 'You did that without a kit. Do not let anyone see you do it.', 'They asked who you were. I did not tell them.'), { items: [['stim', 2]] });
Q('tamsin', 'Tamsin', 'confidant', 'There is a door I need quiet at for an hour. A stim keeps my watcher awake.', 'stim', 2,
  'He stayed up. So did I. We are both still here.', 'The door stayed quiet.',
  O({ spec: 'blade' }, 'Stand the watch yourself', 'Nobody tried it with you in the doorway.', 'They saw you standing there and went home.'), { credits: 400 });
Q('deke', 'Deke', 'friend', 'I need a circuit board and I need you not to ask why it smells of toast.', 'circuit', 2,
  'Beautiful. The toaster lives.', 'The toaster is a legend now.',
  O({ spec: 'pilot' }, 'Fly the test run for him', 'You flew it and it did not catch fire once. Twice, but not once.', 'Best test flight I ever watched from behind a wall.'), { items: [['cool_gel', 3]] });
Q('deke', 'Deke', 'confidant', 'My finch needs a core nobody will sell me. You will have one rattling around.', 'spent_core', 1,
  'That is the one. You are on my wing for as long as you want it.', 'My finch purrs.',
  O({ spec: 'gunhand' }, 'Recalibrate his guns instead', 'They shoot where I look now. That is terrifying for everyone.', 'My guns have never been so polite.'), { credits: 500 });
Q('moth', 'Moth', 'friend', 'A client wants glass candy. Do not ask which client. He is very large.', 'glass_candy', 3,
  'He is delighted. I have never seen that and hope not to again.', 'My large client sends regards.',
  O({ stand: ['syndicate', 25] }, 'Tell him the house says wait', 'He waited. Your friends carry weight I only rent.', 'He asked after you, politely.'), { credits: 350 });
Q('moth', 'Moth', 'confidant', 'Something of mine needs weaving shut before it is inspected. Fibre, and discretion.', 'weave_fibre', 3,
  'Sealed. You never saw it, which is easy, since you never did.', 'The parcel passed.',
  O({ skill: ['sense', 1] }, 'Find what the inspectors are really after', 'So that is what they want. You have saved me a fortune in guessing.', 'I still check the wall you pointed at.'), { credits: 650 });
Q('sprat', 'Sprat', 'friend', 'I found a sick kid on the barge. I have got nothing to give her. You have, probably.', 'medkit', 1,
  'She ate after. That means she is better. I checked.', 'She is running about. Faster than me, which is rude.',
  O({ skill: ['mend', 1] }, 'Mend her yourself', 'You just did it. Like that. Can you teach me? No? Fine.', 'She draws you. You have very large hands in it.'), { items: [['boost_charge', 2]] });
Q('sprat', 'Sprat', 'confidant', 'I want to fix the old lamp on the steps. Circuit. Just one. Please do not make a thing of it.', 'circuit', 1,
  'It works. Do not look at me like that.', 'The lamp is still on.',
  O({ spec: 'pilot' }, 'Lift him up to do it from your ship', 'I was on your ship! On it! The lamp also works.', 'I tell everyone I was on your ship.'), { credits: 250 });

// One request on each of the other four worlds: the same shape, so a later world is one more row
const W = (world, person, label, ask, item, n, thanks, after, own, reward) => registerCall({ world, person, label, stage: 'friend', ask, item, n, thanks, after, own, reward });
W('kharuun', 'hadda', 'Warden Hadda', 'The night crew at the well are fading. Resin keeps the seals and keeps them working.', 'dock_resin', 2,
  'The seals hold and the crew goes home by dawn.', 'The well crew speak of you at shift change.',
  O({ spec: 'pilot' }, 'Fly the supply hop yourself', 'You put it down by the wellhead without raising dust. I did not think that could be done.', 'The night crew still argue about that landing.'), { credits: 400 });
W('elyndra', 'elyndra-sere', 'Keeper Sere Iral', 'A visitor cut themselves on the reef and will not go to the port doctor. Botanicals, if you carry them.', 'botanicals', 2,
  'They will keep the hand. The reef keeps the story.', 'Your visitor has gone home whole.',
  O({ skill: ['mend', 1] }, 'Close the cut yourself', 'So that is what you are. I will say nothing, and I will remember it.', 'I have not told the port what I saw.'), { credits: 400 });
W('chandra', 'chandra-mara', 'Clerk Mara Vei', 'The review sits through the night and nobody funded the coffee.', 'night_coffee', 3,
  'Four clerks are awake and one of them is reading. Progress.', 'The review finished. People say it was actually read.',
  O({ skill: ['sway', 1] }, 'Persuade them to adjourn and sleep', 'They adjourned. I have never seen it happen before.', 'The morning sitting was kinder for it.'), { credits: 400 });
W('habes', 'habes-dara', 'Dara Vos', 'The dock crews eat last at every court function. Not tonight, if you have medicine for the two who fainted.', 'medkit', 2,
  'Both are on their feet, and the stewards are embarrassed.', 'The crews were seated first this week.',
  O({ stand: ['traders', 30] }, 'Have the traders send the crews a meal', 'A whole cart, with your name on the docket. The stewards could not refuse it.', 'The traders still send the cart.'), { credits: 400 });
