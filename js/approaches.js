// Ways into a street encounter that open because of who the pilot has become (docs/design/gameplay-depth).
// Data only, over checks.js: an approach never pays more than the usual way, it changes who remembers.
// Another world's encounters register theirs with registerApproaches.
import { recorded, registerDeeds } from './deeds.js';

const table = new Map();   // encounter id -> [approach]
export function registerApproaches(world, rows) {
  for (const a of rows) {
    const list = table.get(a.at) || [];
    if (!list.some(q => q.key === a.key)) table.set(a.at, [...list, { ...a, world }]);
  }
}
export const approachesFor = id => table.get(id) || [];

registerDeeds(flags => [...table].flatMap(([id, list]) => {
  const r = recorded('enc.' + id, flags), a = r && list.find(q => q.key === r.value);
  return a ? [{ id: 'enc.' + id, world: a.world, place: r.place, rank: 1, title: a.title, counter: a.counter, street: a.street }] : [];
}));

const A = (at, key, need, t, win, title, counter, street) => ({ at, key, need, t, ...win, title, counter, street });
registerApproaches('veyra', [
  A('valves', 'held', { spec: 'hush' }, 'Hold the leak shut with the Hush while you turn the valve', { stands: [['traders', 2]], sway: 2 },
    'You held a gas leak shut with the Hush.', 'You stopped a leak with your eyes shut. I am not asking how.', 'The pipe just went quiet when you looked at it.'),
  A('crates', 'drawn', { skill: ['pull', 1] }, 'Draw the crates back before the crowd does', { stands: [['traders', 3]], sway: 1 },
    'You pulled spilled cargo back out of a crowd\'s hands.', 'Crates walking home by themselves. I could use you on delivery day.', 'They flew back into the stack. I saw it.'),
  A('toll', 'named', { stand: ['syndicate', 25] }, 'Say who you drink with', { stands: [['syndicate', 2], ['traders', -1]], sway: -1 },
    'You ended a toll by naming your Syndicate friends.', 'Your friends lifted a toll with one name. I hope they never learn mine.', 'They left when you said a name. Which name, I would rather not know.'),
  A('toll', 'post', { spec: 'blade' }, 'Cut down the toll post and leave the collectors standing', { stands: [['traders', 3]], sway: 2 },
    'You cut down a toll post and left the collectors standing.', 'One cut, one post, no bodies. Tidy work.', 'The post is firewood now. Not a scratch on anyone.'),
  A('dice', 'felt', { skill: ['sense', 1] }, 'Feel which die is weighted and name it', { stands: [['traders', 3]], sway: 2 },
    'You found a weighted die by feel.', 'Nobody plays dice at my counter while you are in town.', 'You knew which die before it landed. My boy still talks about it.'),
  A('customs', 'vouched', { skill: ['sway', 1] }, 'Persuade the officer the bags were already checked', { stands: [['kindling', 2]], sway: 2 },
    'You talked a family\'s bags out of customs.', 'An officer apologised to a suitcase, I hear.', 'He handed our bags back and thanked us. Thank you, pilot.'),
  A('checkpoint', 'vouch', { stand: ['dominion', 20] }, 'Vouch for the whole queue', { stands: [['dominion', 2], ['kindling', -1]], sway: 1 },
    'You vouched for a queue at a Dominion checkpoint.', 'A whole queue waved through on your word. Useful friends you have.', 'They let us all through on your say. I do not know how to feel about that.'),
  A('debt', 'ledger', { spec: 'gunhand' }, 'Put one shot through the ledger slate', { stands: [['syndicate', -2], ['traders', 2]], sway: 1 },
    'You shot a collector\'s ledger out of their hand.', 'One shot, one ledger, no debt. I keep my books out of sight now.', 'No slate, no sum. They could not remember what I owed.'),
  A('burst', 'called', { spec: 'pilot' }, 'Call the relief sequence like an engine check', { stands: [['traders', 3]], sway: 2 },
    'You called a foundry crew through a pressure burst.', 'The foundry is still standing, so my deliveries still come.', 'You counted us through it like a pre-flight. Nobody ran.'),
  A('drones', 'lead', { spec: 'gunhand' }, 'Drop the lead drone and scatter the rest', { stands: [['kindling', 2]], sway: 0 },
    'You scattered a wisp swarm with one shot.', 'One shot and the sky cleared over my stall.', 'The lights all ran away at once. My children cheered.'),
  A('escape', 'turned', { spec: 'hush' }, 'Turn the wardens\' attention somewhere else', { stands: [['kindling', 3]], sway: 3 },
    'You walked a prisoner past wardens who never looked.', 'Wardens swear the alley was empty. Were you in the alley?', 'They looked right through us. I still have gooseflesh.'),
  A('runner', 'mended', { skill: ['mend', 1] }, 'Close the wound where the runner sits', { stands: [['kindling', 3]], sway: 3 },
    'You closed a wounded runner\'s cut in a doorway.', 'A runner walked in here who should not be walking. On the house, for you.', 'You mended that runner with your bare hands.'),
]);
